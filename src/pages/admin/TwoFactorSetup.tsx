import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Save, Phone, Shield, Check, AlertCircle, Info, Copy, QrCode, Smartphone } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import LoadingSpinner from '../../components/LoadingSpinner';

type TwoFactorFormData = {
  method: 'otp' | 'totp';
  phoneNumber?: string;
  backupEmail?: string;
  enableTwoFactor: boolean;
  verificationCode?: string;
};

type TOTPSetup = {
  secret: string;
  otpauthUrl: string;
  backupCodes: string[];
  qrCodeUrl: string;
};

export default function TwoFactorSetup() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [currentSettings, setCurrentSettings] = useState<{
    method?: string;
    phoneNumber?: string;
    backupEmail?: string;
    twoFactorEnabled?: boolean;
  }>({});
  const [totpSetup, setTotpSetup] = useState<TOTPSetup | null>(null);
  const [showBackupCodes, setShowBackupCodes] = useState(false);
  const [verifyingTotp, setVerifyingTotp] = useState(false);
  const [totpVerificationCode, setTotpVerificationCode] = useState('');

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<TwoFactorFormData>({
    defaultValues: {
      method: 'otp',
      phoneNumber: '',
      backupEmail: '',
      enableTwoFactor: false,
      verificationCode: ''
    }
  });

  const enableTwoFactor = watch('enableTwoFactor');
  const method = watch('method');
  const phoneNumber = watch('phoneNumber');

  // Load current user settings
  useEffect(() => {
    const loadUserSettings = async () => {
      try {
        setLoading(true);

        const { data: { user }, error: userError } = await supabase.auth.getUser();

        if (userError) throw new Error(userError.message);

        if (user) {
          const { data: twoFaData, error: fetchError } = await supabase
            .from('user_2fa_secrets')
            .select('method, phone_number, enabled')
            .eq('user_id', user.id)
            .maybeSingle();

          if (!fetchError && twoFaData) {
            setCurrentSettings({
              method: twoFaData.method,
              phoneNumber: twoFaData.phone_number,
              twoFactorEnabled: twoFaData.enabled
            });

            setValue('method', twoFaData.method as 'otp' | 'totp');
            setValue('phoneNumber', twoFaData.phone_number || '');
            setValue('enableTwoFactor', twoFaData.enabled);
          }
        }
      } catch (err: any) {
        console.error('Error loading user settings:', err);
        setError('Failed to load user settings: ' + (err.message || ''));
      } finally {
        setLoading(false);
      }
    };

    loadUserSettings();
  }, [setValue]);

  const setupTotp = async () => {
    try {
      setError(null);
      const token = (await supabase.auth.getSession()).data.session?.access_token;

      if (!token) throw new Error('Not authenticated');

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/setup-totp`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to setup TOTP');
      }

      const data = await response.json();
      setTotpSetup(data);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const verifyTotp = async () => {
    try {
      setError(null);
      setVerifyingTotp(true);
      const token = (await supabase.auth.getSession()).data.session?.access_token;

      if (!token) throw new Error('Not authenticated');

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/verify-totp`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ code: totpVerificationCode }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to verify code');
      }

      setSuccess('TOTP setup verified successfully! Please enable it below.');
      setTotpSetup(null);
      setTotpVerificationCode('');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setVerifyingTotp(false);
    }
  };

  const onSubmit = async (data: TwoFactorFormData) => {
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);

      if (data.enableTwoFactor && data.method === 'otp' && (!data.phoneNumber || !data.phoneNumber.trim())) {
        throw new Error('Phone number is required for SMS-based authentication');
      }

      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw new Error('Not authenticated');

      const { error: updateError } = await supabase
        .from('user_2fa_secrets')
        .upsert({
          user_id: user.id,
          method: data.method,
          phone_number: data.method === 'otp' ? data.phoneNumber : null,
          enabled: data.enableTwoFactor,
        })
        .eq('user_id', user.id);

      if (updateError) throw new Error(updateError.message);

      setCurrentSettings({
        method: data.method,
        phoneNumber: data.method === 'otp' ? data.phoneNumber : undefined,
        twoFactorEnabled: data.enableTwoFactor
      });

      setSuccess(`Two-factor authentication ${data.enableTwoFactor ? 'enabled' : 'disabled'} successfully`);
    } catch (err: any) {
      console.error('Error updating 2FA settings:', err);
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center mb-8">
        <Shield size={32} className="text-accent mr-3" />
        <h1 className="text-3xl font-bold text-primary dark:text-white">Two-Factor Authentication</h1>
      </div>

      <p className="text-gray-600 dark:text-gray-300 mb-6">
        Enhance your account security by setting up two-factor authentication. Choose between SMS-based codes or authenticator apps.
      </p>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/50 text-red-600 dark:text-red-200 p-4 rounded-lg mb-6 flex items-start">
          <AlertCircle size={20} className="mr-2 flex-shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {success && (
        <div className="bg-green-50 dark:bg-green-900/50 text-green-600 dark:text-green-200 p-4 rounded-lg mb-6 flex items-start">
          <Check size={20} className="mr-2 flex-shrink-0 mt-0.5" />
          <p>{success}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-primary rounded-xl shadow-md p-6">
          <div className="flex items-center mb-4">
            <Phone size={24} className="text-blue-600 dark:text-blue-400 mr-3" />
            <h3 className="text-lg font-bold text-primary dark:text-white">SMS / OTP</h3>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
            Receive verification codes via text message to your phone.
          </p>
          <button
            onClick={() => setValue('method', 'otp')}
            className={`w-full py-2 px-3 rounded-lg text-sm font-medium transition ${
              method === 'otp'
                ? 'bg-accent text-white'
                : 'bg-gray-100 dark:bg-primary-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-primary-600'
            }`}
          >
            {method === 'otp' ? 'Selected' : 'Select'}
          </button>
        </div>

        <div className="bg-white dark:bg-primary rounded-xl shadow-md p-6">
          <div className="flex items-center mb-4">
            <Smartphone size={24} className="text-green-600 dark:text-green-400 mr-3" />
            <h3 className="text-lg font-bold text-primary dark:text-white">Authenticator App</h3>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
            Use Google Authenticator or similar apps for codes.
          </p>
          <button
            onClick={() => setValue('method', 'totp')}
            className={`w-full py-2 px-3 rounded-lg text-sm font-medium transition ${
              method === 'totp'
                ? 'bg-accent text-white'
                : 'bg-gray-100 dark:bg-primary-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-primary-600'
            }`}
          >
            {method === 'totp' ? 'Selected' : 'Select'}
          </button>
        </div>

        <div className="bg-white dark:bg-primary rounded-xl shadow-md p-6">
          <div className="flex items-center mb-4">
            <Shield size={24} className="text-purple-600 dark:text-purple-400 mr-3" />
            <h3 className="text-lg font-bold text-primary dark:text-white">Status</h3>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
            {currentSettings.twoFactorEnabled ? (
              <span className="flex items-center text-green-600 dark:text-green-400">
                <Check size={16} className="mr-1" />
                Currently Enabled
              </span>
            ) : (
              <span className="text-gray-500 dark:text-gray-400">Currently Disabled</span>
            )}
          </p>
        </div>
      </div>

      {method === 'totp' && (
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg mb-6 flex items-start">
          <Info size={20} className="mr-2 flex-shrink-0 mt-0.5 text-blue-600 dark:text-blue-400" />
          <p className="text-blue-700 dark:text-blue-300 text-sm">
            Authenticator apps like Google Authenticator, Authy, or Microsoft Authenticator provide time-based codes for enhanced security.
          </p>
        </div>
      )}

      {method === 'totp' && !totpSetup && !currentSettings.twoFactorEnabled && (
        <div className="bg-white dark:bg-primary rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-xl font-bold mb-4 text-primary dark:text-white">Step 1: Generate Setup Code</h2>
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            Click below to generate a QR code for your authenticator app.
          </p>
          <button
            onClick={setupTotp}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-accent hover:bg-accent/90"
          >
            <QrCode size={18} className="mr-2" />
            Generate QR Code
          </button>
        </div>
      )}

      {totpSetup && (
        <div className="bg-white dark:bg-primary rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-xl font-bold mb-4 text-primary dark:text-white">Step 2: Scan QR Code</h2>
          <div className="space-y-6">
            <div className="bg-gray-100 dark:bg-primary-700 p-4 rounded-lg inline-block">
              <img src={totpSetup.qrCodeUrl} alt="TOTP QR Code" className="w-64 h-64" />
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Secret Key (Manual Entry)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={totpSetup.secret}
                    readOnly
                    className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-gray-50 dark:bg-primary-700 text-gray-700 dark:text-gray-300 font-mono text-sm"
                  />
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(totpSetup.secret);
                      setSuccess('Secret copied to clipboard');
                    }}
                    className="inline-flex items-center px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-primary-700"
                  >
                    <Copy size={16} />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Verify Code
                </label>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Enter a 6-digit code from your authenticator app to verify setup.
                </p>
                <input
                  type="text"
                  maxLength={6}
                  value={totpVerificationCode}
                  onChange={(e) => setTotpVerificationCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                  className="block w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-700 dark:text-white text-center text-2xl tracking-widest font-mono"
                />
              </div>

              <button
                onClick={verifyTotp}
                disabled={verifyingTotp || totpVerificationCode.length !== 6}
                className="w-full inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-accent hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {verifyingTotp ? 'Verifying...' : 'Verify Code'}
              </button>
            </div>

            {showBackupCodes && (
              <div>
                <h3 className="font-semibold text-primary dark:text-white mb-2">Backup Codes</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                  Save these codes in a secure place. Each code can be used once if you lose access to your authenticator.
                </p>
                <div className="bg-gray-100 dark:bg-primary-700 p-3 rounded-lg font-mono text-sm space-y-1">
                  {totpSetup.backupCodes.map((code, idx) => (
                    <div key={idx} className="text-gray-700 dark:text-gray-300">{code}</div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-primary rounded-xl shadow-md p-6 mb-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <h2 className="text-xl font-bold text-primary dark:text-white">2FA Settings</h2>

          <div className="flex items-center p-4 bg-primary-50 dark:bg-primary-700/50 rounded-lg">
            <input
              id="enableTwoFactor"
              type="checkbox"
              {...register('enableTwoFactor')}
              className="h-5 w-5 text-accent focus:ring-accent border-gray-300 dark:border-gray-700 rounded"
            />
            <label htmlFor="enableTwoFactor" className="ml-3 block text-primary dark:text-white font-medium">
              Enable Two-Factor Authentication ({method === 'otp' ? 'SMS' : 'Authenticator App'})
            </label>
          </div>

          {method === 'otp' && (
            <div className={enableTwoFactor ? 'opacity-100' : 'opacity-50 pointer-events-none'}>
              <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Phone Number *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Phone size={18} className="text-gray-400 dark:text-gray-600" />
                </div>
                <input
                  id="phoneNumber"
                  type="tel"
                  {...register('phoneNumber', {
                    required: enableTwoFactor && method === 'otp' ? 'Phone number is required' : false,
                    pattern: {
                      value: /^\+[1-9]\d{1,14}$/,
                      message: 'Valid format: +33612345678'
                    }
                  })}
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-accent focus:border-accent dark:bg-primary-light dark:text-white"
                  placeholder="+33612345678"
                />
              </div>
              {errors.phoneNumber && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.phoneNumber.message}</p>
              )}
            </div>
          )}

          <div className="pt-4 border-t dark:border-gray-700">
            <button
              type="submit"
              disabled={saving || (enableTwoFactor && method === 'otp' && !phoneNumber)}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-accent hover:bg-accent/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </>
              ) : (
                <>
                  <Save size={18} className="mr-2" />
                  {enableTwoFactor ? 'Enable' : 'Disable'} 2FA
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white dark:bg-primary rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold mb-4 text-primary dark:text-white">How It Works</h2>
        <div className="space-y-4">
          {method === 'otp' ? (
            <>
              <div className="flex gap-4">
                <div className="flex-shrink-0 h-8 w-8 rounded-full bg-accent text-white flex items-center justify-center font-bold">1</div>
                <div>
                  <h3 className="font-medium text-primary dark:text-white">Enter Credentials</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">Sign in with your email and password</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 h-8 w-8 rounded-full bg-accent text-white flex items-center justify-center font-bold">2</div>
                <div>
                  <h3 className="font-medium text-primary dark:text-white">Receive Code</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">A 6-digit code is sent to your phone</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 h-8 w-8 rounded-full bg-accent text-white flex items-center justify-center font-bold">3</div>
                <div>
                  <h3 className="font-medium text-primary dark:text-white">Enter Code</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">Enter the code to complete sign-in</p>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="flex gap-4">
                <div className="flex-shrink-0 h-8 w-8 rounded-full bg-accent text-white flex items-center justify-center font-bold">1</div>
                <div>
                  <h3 className="font-medium text-primary dark:text-white">Enter Credentials</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">Sign in with your email and password</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 h-8 w-8 rounded-full bg-accent text-white flex items-center justify-center font-bold">2</div>
                <div>
                  <h3 className="font-medium text-primary dark:text-white">Open App</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">Open your authenticator app (Google Authenticator, Authy, etc.)</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 h-8 w-8 rounded-full bg-accent text-white flex items-center justify-center font-bold">3</div>
                <div>
                  <h3 className="font-medium text-primary dark:text-white">Enter Code</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">Enter the current 6-digit code to complete sign-in</p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}