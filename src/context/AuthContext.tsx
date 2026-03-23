import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { User } from '@supabase/supabase-js';

type AuthContextType = {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any; needsVerification?: boolean }>;
  verifyCode: (code: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  countdown: number;
  resendCode: () => Promise<void>;
  loginAttempts: number;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const MAX_LOGIN_ATTEMPTS = 3;
const LOCKOUT_DURATION = 15 * 60 * 1000; // 15 minutes in milliseconds

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [countdown, setCountdown] = useState(900); // 15 minutes in seconds
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [lastFailedLogin, setLastFailedLogin] = useState<number | null>(null);
  const [twoFactorMethod, setTwoFactorMethod] = useState<'otp' | 'totp' | null>(null);

  useEffect(() => {
    // Load login attempts from localStorage
    const storedAttempts = localStorage.getItem('loginAttempts');
    const storedLastFailed = localStorage.getItem('lastFailedLogin');
    
    if (storedAttempts) {
      setLoginAttempts(parseInt(storedAttempts));
    }
    if (storedLastFailed) {
      setLastFailedLogin(parseInt(storedLastFailed));
    }

    // Start countdown timer
    const interval = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 0) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    // Initial session check
    const checkSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user) {
          // Verify user's role/permissions using service role client
          const { data: userRoles, error: rolesError } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', session.user.id)
            .maybeSingle();

          if (rolesError) {
            console.error('Error fetching user role:', rolesError);
            // Don't sign out immediately on role fetch error
            if (rolesError.message.includes('infinite recursion')) {
              console.error('RLS policy error detected. Please contact system administrator.');
            }
            setUser(null);
            return;
          }

          if (!userRoles || userRoles.role !== 'admin') {
            await signOut();
            return;
          }

          setUser(session.user);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error('Session check error:', error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    
    checkSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      (async () => {
        if (session?.user) {
          // Verify user's role on auth state change
          const { data: userRoles, error: rolesError } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', session.user.id)
            .maybeSingle();

          if (rolesError) {
            console.error('Error fetching user role:', rolesError);
            // Don't sign out immediately on role fetch error
            if (rolesError.message.includes('infinite recursion')) {
              console.error('RLS policy error detected. Please contact system administrator.');
            }
            setUser(null);
            return;
          }

          if (!userRoles || userRoles.role !== 'admin') {
            await supabase.auth.signOut();
            setUser(null);
            return;
          }

          setUser(session.user);
        } else {
          setUser(null);
        }
        setLoading(false);
      })();
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const incrementLoginAttempts = () => {
    const newAttempts = loginAttempts + 1;
    setLoginAttempts(newAttempts);
    setLastFailedLogin(Date.now());
    localStorage.setItem('loginAttempts', newAttempts.toString());
    localStorage.setItem('lastFailedLogin', Date.now().toString());
  };

  const checkLockout = () => {
    if (loginAttempts >= MAX_LOGIN_ATTEMPTS && lastFailedLogin) {
      const timeSinceLastAttempt = Date.now() - lastFailedLogin;
      if (timeSinceLastAttempt < LOCKOUT_DURATION) {
        const remainingLockout = Math.ceil((LOCKOUT_DURATION - timeSinceLastAttempt) / 1000 / 60);
        throw new Error(`Account temporarily locked. Please try again in ${remainingLockout} minutes.`);
      } else {
        // Reset attempts after lockout period
        setLoginAttempts(0);
        setLastFailedLogin(null);
        localStorage.removeItem('loginAttempts');
        localStorage.removeItem('lastFailedLogin');
      }
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      // Check for account lockout
      checkLockout();

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });
      
      if (error) {
        incrementLoginAttempts();
        throw error;
      }

      // Verify admin role
      const { data: userRoles, error: rolesError } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', data.user.id)
        .maybeSingle();

      if (rolesError) {
        console.error('Error fetching user role:', rolesError);
        if (rolesError.message.includes('infinite recursion')) {
          throw new Error('System error. Please contact administrator.');
        }
        throw new Error('Error verifying user role');
      }

      if (!userRoles || userRoles.role !== 'admin') {
        await signOut();
        throw new Error('Unauthorized access');
      }

      // Check user's 2FA configuration to determine authentication method
      // TOTP (Authenticator App) is the PRIMARY and RECOMMENDED method
      // SMS OTP is used only as a fallback for users without TOTP configured
      // If no 2FA is configured, skip verification entirely
      const { data: twoFaConfig, error: twoFaError } = await supabase
        .from('user_2fa_secrets')
        .select('method, enabled')
        .eq('user_id', data.user.id)
        .maybeSingle();

      if (twoFaError) {
        console.error('Error fetching 2FA config:', twoFaError);
      }

      // If 2FA is not configured, not enabled, or table doesn't exist, skip verification
      if (twoFaError || !twoFaConfig || twoFaConfig.enabled !== true) {
        console.log('2FA not configured or not enabled - logging in directly');
        // Reset login attempts on successful login
        setLoginAttempts(0);
        localStorage.removeItem('loginAttempts');
        localStorage.removeItem('lastFailedLogin');
        setUser(data.user);
        return { error: null, needsVerification: false };
      }

      // Determine 2FA method with TOTP as priority:
      // 1. If user has TOTP enabled (method='totp' AND enabled=true) -> use TOTP
      // 2. Otherwise -> fallback to SMS OTP
      let method: 'otp' | 'totp' = 'otp';

      if (twoFaConfig.method === 'totp') {
        method = 'totp';
        console.log('User has TOTP enabled - using Authenticator App verification');
      } else {
        method = 'otp';
        console.log('User has SMS OTP enabled - using SMS OTP verification');
      }

      setTwoFactorMethod(method);

      // Only send SMS OTP if user is NOT using TOTP
      // TOTP codes are time-based and generated by the user's authenticator app
      if (method === 'otp') {
        const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-otp`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${data.session?.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ userId: data.user.id }),
        });

        if (!response.ok) {
          throw new Error('Failed to send verification code');
        }
        console.log('SMS OTP sent successfully');
      }

      // Reset countdown (15 minutes for OTP expiry)
      setCountdown(900);

      return { error: null, needsVerification: true };
    } catch (error) {
      console.error('Error signing in:', error);
      return { error };
    }
  };

  const verifyCode = async (code: string) => {
    try {
      const { data: { user: currentUser } } = await supabase.auth.getUser();

      if (!currentUser) {
        throw new Error('No active session');
      }

      // Validate that 2FA method was set during login
      if (!twoFactorMethod) {
        console.error('2FA method not set - this should not happen');
        throw new Error('Authentication method not determined');
      }

      // Determine which verification endpoint to use based on 2FA method
      // This ensures each user only uses ONE verification method per login attempt
      const verificationEndpoint = twoFactorMethod === 'totp'
        ? 'verify-totp'
        : 'verify-otp';

      console.log(`Verifying code using ${verificationEndpoint} endpoint`);

      // Verify the code using the appropriate endpoint
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/${verificationEndpoint}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || error.message || 'Invalid verification code');
      }

      console.log('Verification successful');

      // Reset login attempts on successful verification
      setLoginAttempts(0);
      localStorage.removeItem('loginAttempts');
      localStorage.removeItem('lastFailedLogin');

      // Clear 2FA method after successful verification
      setTwoFactorMethod(null);

      return { error: null };
    } catch (err) {
      console.error('Error verifying code:', err);
      return { error: err instanceof Error ? err : new Error('Unknown error during verification') };
    }
  };

  const resendCode = async () => {
    try {
      const { data: { user: currentUser } } = await supabase.auth.getUser();

      if (!currentUser) {
        throw new Error('No active session');
      }

      // Only allow resending for SMS OTP method
      // TOTP codes are time-based and generated by the authenticator app, they cannot be resent
      if (twoFactorMethod === 'totp') {
        console.log('Resend blocked: User is using TOTP (Authenticator App)');
        throw new Error('Code resend is only available for SMS verification');
      }

      if (twoFactorMethod !== 'otp') {
        console.error('Unexpected 2FA method for resend:', twoFactorMethod);
        throw new Error('Code resend is not available for this authentication method');
      }

      console.log('Resending SMS OTP code');

      // Resend SMS OTP
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-otp`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: currentUser.id }),
      });

      if (!response.ok) {
        throw new Error('Failed to resend verification code');
      }

      console.log('SMS OTP resent successfully');

      // Reset countdown (15 minutes for OTP expiry)
      setCountdown(900);
    } catch (err) {
      console.error('Error resending code:', err);
      throw err;
    }
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      // Clear 2FA method state on sign out
      setTwoFactorMethod(null);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      signIn,
      verifyCode,
      signOut,
      countdown,
      resendCode,
      loginAttempts
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}