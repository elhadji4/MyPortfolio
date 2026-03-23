import { supabase } from './supabase';

export type TwoFactorMethod = 'otp' | 'totp' | 'none';

export interface TwoFactorStatus {
  enabled: boolean;
  method: TwoFactorMethod;
  hasTotp: boolean;
  hasOtp: boolean;
  phoneNumber?: string;
}

export async function get2FAStatus(userId: string): Promise<TwoFactorStatus> {
  try {
    const { data, error } = await supabase
      .from('user_2fa_secrets')
      .select('enabled, method, totp_secret, phone_number')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      console.error('[2FA] Error fetching 2FA status:', error);
      return {
        enabled: false,
        method: 'none',
        hasTotp: false,
        hasOtp: false,
      };
    }

    if (!data) {
      return {
        enabled: false,
        method: 'none',
        hasTotp: false,
        hasOtp: false,
      };
    }

    return {
      enabled: data.enabled || false,
      method: data.enabled ? (data.method as TwoFactorMethod) : 'none',
      hasTotp: !!data.totp_secret,
      hasOtp: data.method === 'otp' && !!data.phone_number,
      phoneNumber: data.phone_number || undefined,
    };
  } catch (err) {
    console.error('[2FA] Exception fetching 2FA status:', err);
    return {
      enabled: false,
      method: 'none',
      hasTotp: false,
      hasOtp: false,
    };
  }
}

export async function sendOTP(userId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-otp`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error('[2FA] Failed to send OTP:', errorData);
      return {
        success: false,
        error: errorData.error || 'Failed to send OTP',
      };
    }

    const data = await response.json();
    console.log('[2FA] OTP sent successfully:', data.debug);
    return { success: true };
  } catch (error) {
    console.error('[2FA] Exception sending OTP:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to send OTP',
    };
  }
}

export async function verifyOTP(token: string, code: string): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/verify-otp`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error('[2FA] Failed to verify OTP:', errorData);
      return {
        success: false,
        error: errorData.error || 'Invalid verification code',
      };
    }

    console.log('[2FA] OTP verified successfully');
    return { success: true };
  } catch (error) {
    console.error('[2FA] Exception verifying OTP:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Verification failed',
    };
  }
}

export async function verifyTOTP(token: string, code: string): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/verify-totp`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error('[2FA] Failed to verify TOTP:', errorData);
      return {
        success: false,
        error: errorData.error || 'Invalid verification code',
      };
    }

    console.log('[2FA] TOTP verified successfully');
    return { success: true };
  } catch (error) {
    console.error('[2FA] Exception verifying TOTP:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Verification failed',
    };
  }
}

export async function enable2FA(userId: string, method: 'otp' | 'totp', phoneNumber?: string): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase
      .from('user_2fa_secrets')
      .upsert({
        user_id: userId,
        method,
        phone_number: method === 'otp' ? phoneNumber : null,
        enabled: true,
      });

    if (error) {
      console.error('[2FA] Failed to enable 2FA:', error);
      return {
        success: false,
        error: error.message,
      };
    }

    console.log(`[2FA] 2FA enabled successfully with method: ${method}`);
    return { success: true };
  } catch (error) {
    console.error('[2FA] Exception enabling 2FA:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to enable 2FA',
    };
  }
}

export async function disable2FA(userId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase
      .from('user_2fa_secrets')
      .update({ enabled: false })
      .eq('user_id', userId);

    if (error) {
      console.error('[2FA] Failed to disable 2FA:', error);
      return {
        success: false,
        error: error.message,
      };
    }

    console.log('[2FA] 2FA disabled successfully');
    return { success: true };
  } catch (error) {
    console.error('[2FA] Exception disabling 2FA:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to disable 2FA',
    };
  }
}
