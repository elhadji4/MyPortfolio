import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from 'npm:@supabase/supabase-js@2.39.7';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const MAX_OTP_ATTEMPTS = 5;

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      console.error('[verify-otp] No authorization token provided');
      throw new Error('No authorization token provided');
    }

    const { data: { user }, error: userError } = await supabaseClient.auth.getUser(
      authHeader.replace('Bearer ', '')
    );

    if (userError || !user) {
      console.error('[verify-otp] Invalid authorization token:', userError?.message);
      throw new Error('Invalid authorization token');
    }

    console.log(`[verify-otp] Verifying OTP for user: ${user.email}`);

    const { code } = await req.json();
    if (!code) {
      console.error('[verify-otp] Verification code is missing');
      throw new Error('Verification code is required');
    }

    const storedOtp = user.user_metadata?.current_otp;
    const otpExpiresAt = user.user_metadata?.otp_expires_at;
    const otpAttempts = user.user_metadata?.otp_attempts || 0;

    if (!storedOtp || !otpExpiresAt) {
      console.error('[verify-otp] No verification code found for user');
      throw new Error('No verification code found. Please request a new code.');
    }

    if (otpAttempts >= MAX_OTP_ATTEMPTS) {
      console.error('[verify-otp] Too many failed attempts');
      await supabaseClient.auth.admin.updateUserById(
        user.id,
        {
          user_metadata: {
            ...user.user_metadata,
            current_otp: null,
            otp_expires_at: null,
            otp_attempts: 0
          }
        }
      );
      throw new Error('Too many failed attempts. Please request a new code.');
    }

    if (new Date() > new Date(otpExpiresAt)) {
      console.error('[verify-otp] Verification code has expired');
      throw new Error('Verification code has expired. Please request a new code.');
    }

    if (code !== storedOtp) {
      console.error('[verify-otp] Invalid verification code attempt');
      await supabaseClient.auth.admin.updateUserById(
        user.id,
        {
          user_metadata: {
            ...user.user_metadata,
            otp_attempts: otpAttempts + 1
          }
        }
      );
      throw new Error(`Invalid verification code. ${MAX_OTP_ATTEMPTS - otpAttempts - 1} attempts remaining.`);
    }

    console.log(`[verify-otp] Code verified successfully for ${user.email}`);

    await supabaseClient.auth.admin.updateUserById(
      user.id,
      {
        user_metadata: {
          ...user.user_metadata,
          current_otp: null,
          otp_expires_at: null,
          otp_attempts: 0
        }
      }
    );

    return new Response(
      JSON.stringify({ message: 'Code verified successfully' }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('[verify-otp] Error:', error instanceof Error ? error.message : 'Unknown error');
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Verification failed',
        details: 'Check server logs for more information'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
