import { useState, useEffect } from 'react';
import { Shield, AlertCircle, CheckCircle, Info, RefreshCw, AlertTriangle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { get2FAStatus, TwoFactorStatus } from '../../lib/twoFactorAuth';
import LoadingSpinner from '../../components/LoadingSpinner';
import { Link } from 'react-router-dom';

export default function TwoFactorDiagnostic() {
  const [loading, setLoading] = useState(true);
  const [twoFAStatus, setTwoFAStatus] = useState<TwoFactorStatus | null>(null);
  const [userEmail, setUserEmail] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const loadDiagnostics = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: { user }, error: userError } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error('Not authenticated');
      }

      setUserEmail(user.email || 'Unknown');

      const status = await get2FAStatus(user.id);
      setTwoFAStatus(status);
    } catch (err: any) {
      console.error('Error loading diagnostics:', err);
      setError(err.message || 'Failed to load diagnostics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDiagnostics();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  const getStatusColor = (enabled: boolean) => {
    return enabled ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';
  };

  const getMethodBadge = (method: string) => {
    const colors = {
      totp: 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300',
      otp: 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300',
      none: 'bg-gray-100 dark:bg-gray-900/30 text-gray-800 dark:text-gray-300',
    };
    return colors[method as keyof typeof colors] || colors.none;
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center">
          <Shield size={32} className="text-accent mr-3" />
          <h1 className="text-3xl font-bold text-primary dark:text-white">2FA Diagnostics</h1>
        </div>
        <button
          onClick={loadDiagnostics}
          className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-primary hover:bg-gray-50 dark:hover:bg-primary-700"
        >
          <RefreshCw size={16} className="mr-2" />
          Refresh
        </button>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/50 text-red-600 dark:text-red-200 p-4 rounded-lg mb-6 flex items-start">
          <AlertCircle size={20} className="mr-2 flex-shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      <div className="space-y-6">
        <div className="bg-white dark:bg-primary rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold mb-4 text-primary dark:text-white">Account Information</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b dark:border-gray-700">
              <span className="text-gray-600 dark:text-gray-300">Email</span>
              <span className="font-medium text-primary dark:text-white">{userEmail}</span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-primary rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold mb-4 text-primary dark:text-white">2FA Status</h2>

          {twoFAStatus && (
            <div className="space-y-4">
              <div className="flex justify-between items-center py-3 border-b dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-300 font-medium">2FA Enabled</span>
                <div className="flex items-center">
                  {twoFAStatus.enabled ? (
                    <CheckCircle size={20} className={getStatusColor(true)} />
                  ) : (
                    <AlertTriangle size={20} className={getStatusColor(false)} />
                  )}
                  <span className={`ml-2 font-bold ${getStatusColor(twoFAStatus.enabled)}`}>
                    {twoFAStatus.enabled ? 'YES' : 'NO'}
                  </span>
                </div>
              </div>

              <div className="flex justify-between items-center py-3 border-b dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-300 font-medium">Active Method</span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getMethodBadge(twoFAStatus.method)}`}>
                  {twoFAStatus.method === 'totp' ? 'TOTP (Authenticator App)' : twoFAStatus.method === 'otp' ? 'OTP (SMS/Email)' : 'None'}
                </span>
              </div>

              <div className="flex justify-between items-center py-3 border-b dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-300 font-medium">TOTP Configured</span>
                <div className="flex items-center">
                  {twoFAStatus.hasTotp ? (
                    <CheckCircle size={20} className="text-green-600 dark:text-green-400" />
                  ) : (
                    <AlertCircle size={20} className="text-gray-400 dark:text-gray-600" />
                  )}
                  <span className={`ml-2 ${twoFAStatus.hasTotp ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'}`}>
                    {twoFAStatus.hasTotp ? 'YES' : 'NO'}
                  </span>
                </div>
              </div>

              <div className="flex justify-between items-center py-3 border-b dark:border-gray-700">
                <span className="text-gray-600 dark:text-gray-300 font-medium">OTP Configured</span>
                <div className="flex items-center">
                  {twoFAStatus.hasOtp ? (
                    <CheckCircle size={20} className="text-green-600 dark:text-green-400" />
                  ) : (
                    <AlertCircle size={20} className="text-gray-400 dark:text-gray-600" />
                  )}
                  <span className={`ml-2 ${twoFAStatus.hasOtp ? 'text-green-600 dark:text-green-400' : 'text-gray-500 dark:text-gray-400'}`}>
                    {twoFAStatus.hasOtp ? 'YES' : 'NO'}
                  </span>
                </div>
              </div>

              {twoFAStatus.phoneNumber && (
                <div className="flex justify-between items-center py-3">
                  <span className="text-gray-600 dark:text-gray-300 font-medium">Phone Number</span>
                  <span className="text-primary dark:text-white font-mono">{twoFAStatus.phoneNumber}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {twoFAStatus && !twoFAStatus.enabled && (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <AlertTriangle className="h-5 w-5 text-yellow-400" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-yellow-700 dark:text-yellow-300">
                  <strong>Warning:</strong> Two-factor authentication is not enabled for your account.
                  Your account security can be significantly improved by enabling 2FA.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6">
          <div className="flex items-start">
            <Info size={20} className="text-blue-600 dark:text-blue-400 mr-3 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="font-bold text-blue-900 dark:text-blue-100 mb-2">How 2FA Works</h3>
              <div className="text-sm text-blue-800 dark:text-blue-200 space-y-2">
                <p>
                  <strong>TOTP (Recommended):</strong> Uses an authenticator app (Google Authenticator, Authy, etc.)
                  to generate time-based codes. This is the most secure method and works offline.
                </p>
                <p>
                  <strong>OTP Fallback:</strong> If TOTP is not configured, the system will send a one-time code
                  via email or SMS. This code expires after 15 minutes.
                </p>
                <p className="pt-2 font-medium">
                  <strong>Important:</strong> Email/SMS delivery must be configured by the system administrator
                  for OTP to work properly. Check server logs for OTP codes during testing.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-primary rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold mb-4 text-primary dark:text-white">Next Steps</h2>
          <div className="space-y-3">
            <Link
              to="/admin/two-factor"
              className="block p-4 bg-accent/10 hover:bg-accent/20 rounded-lg transition-colors"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-primary dark:text-white">Configure 2FA Settings</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                    Set up TOTP or configure OTP settings
                  </p>
                </div>
                <Shield size={24} className="text-accent" />
              </div>
            </Link>

            {!twoFAStatus?.enabled && (
              <div className="p-4 bg-gray-50 dark:bg-primary-700 rounded-lg">
                <h3 className="font-medium text-primary dark:text-white mb-2">Enable 2FA Now</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                  Protect your admin account with an extra layer of security. We recommend using TOTP with
                  an authenticator app.
                </p>
                <Link
                  to="/admin/two-factor"
                  className="inline-flex items-center px-4 py-2 bg-accent text-white rounded-md hover:bg-accent/90"
                >
                  Enable 2FA
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-primary rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold mb-4 text-primary dark:text-white">Troubleshooting</h2>
          <div className="space-y-4 text-sm text-gray-600 dark:text-gray-300">
            <div>
              <h3 className="font-medium text-primary dark:text-white mb-1">Not receiving OTP codes?</h3>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li>Check your server logs (OTP codes are logged to console if email/SMS is not configured)</li>
                <li>Verify email/SMS provider settings with your system administrator</li>
                <li>Try using TOTP (authenticator app) instead - it works offline</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-primary dark:text-white mb-1">TOTP code not working?</h3>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li>Make sure your device's time is synced correctly</li>
                <li>Try waiting for the next code (codes refresh every 30 seconds)</li>
                <li>Verify you're using the correct account in your authenticator app</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-primary dark:text-white mb-1">Can't log in at all?</h3>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li>Check the database directly: <code className="bg-gray-100 dark:bg-primary-700 px-1 rounded">user_2fa_secrets</code> table</li>
                <li>Temporarily disable 2FA by setting <code className="bg-gray-100 dark:bg-primary-700 px-1 rounded">enabled = false</code> in the database</li>
                <li>Contact your system administrator for assistance</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
