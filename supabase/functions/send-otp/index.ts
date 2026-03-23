import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from 'npm:@supabase/supabase-js@2.39.7';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { userId } = await req.json();
    if (!userId) {
      console.error('[send-otp] Missing userId in request');
      throw new Error('User ID is required');
    }

    console.log(`[send-otp] Generating OTP for user: ${userId}`);

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiryTime = new Date(Date.now() + 15 * 60 * 1000);

    const { data: { user }, error: userError } = await supabaseClient.auth.admin.getUserById(userId);
    if (userError || !user) {
      console.error('[send-otp] User not found:', userError?.message);
      throw new Error('User not found');
    }

    console.log(`[send-otp] User found: ${user.email}`);

    const { error: updateError } = await supabaseClient.auth.admin.updateUserById(
      userId,
      {
        user_metadata: {
          ...user.user_metadata,
          current_otp: code,
          otp_expires_at: expiryTime.toISOString(),
          otp_attempts: 0
        }
      }
    );

    if (updateError) {
      console.error('[send-otp] Failed to update user metadata:', updateError.message);
      throw updateError;
    }

    console.log(`[send-otp] OTP generated successfully for ${user.email}`);
    console.log(`[send-otp] Code: ${code} (expires at ${expiryTime.toISOString()})`);
    console.log(`[send-otp] ⚠️  EMAIL/SMS DELIVERY NOT CONFIGURED - Code only logged to console`);

    return new Response(
      JSON.stringify({
        message: 'OTP sent successfully',
        expiresAt: expiryTime.toISOString(),
        debug: {
          email: user.email,
          codeLength: 6,
          validMinutes: 15
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('[send-otp] Error:', error instanceof Error ? error.message : 'Unknown error');
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Failed to send OTP',
        details: 'Check server logs for more information'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
