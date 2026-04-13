import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

const loginAttempts = new Map<string, { count: number; lastAttempt: number }>();

function checkRateLimit(username: string): boolean {
  const now = Date.now();
  const attempts = loginAttempts.get(username);

  if (!attempts) {
    loginAttempts.set(username, { count: 1, lastAttempt: now });
    return true;
  }

  if (now - attempts.lastAttempt > 900000) {
    loginAttempts.set(username, { count: 1, lastAttempt: now });
    return true;
  }

  if (attempts.count >= 5) {
    return false;
  }

  attempts.count++;
  attempts.lastAttempt = now;
  return true;
}

function clearLoginAttempts(username: string) {
  loginAttempts.delete(username);
}

async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const url = new URL(req.url);
    const path = url.pathname.split('/admin-auth')[1];

    if (path === '/login' && req.method === 'POST') {
      const { username, password } = await req.json();

      if (!username || !password) {
        return new Response(
          JSON.stringify({ error: 'Username and password are required' }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      if (!checkRateLimit(username)) {
        return new Response(
          JSON.stringify({ error: 'Too many login attempts. Please try again in 15 minutes.' }),
          {
            status: 429,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      const { data: admin, error } = await supabase
        .from('admins')
        .select('*')
        .eq('username', username)
        .eq('is_active', true)
        .maybeSingle();

      if (error || !admin) {
        return new Response(
          JSON.stringify({ error: 'Invalid credentials' }),
          {
            status: 401,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      const hashedPassword = await hashPassword(password);
      const passwordMatch = admin.password_hash === hashedPassword;

      if (!passwordMatch) {
        await supabase.from('activity_logs').insert({
          admin_id: admin.id,
          action: 'failed_login',
          details: { username, reason: 'invalid_password' },
        });

        return new Response(
          JSON.stringify({ error: 'Invalid credentials' }),
          {
            status: 401,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      clearLoginAttempts(username);

      const token = crypto.randomUUID();
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 4);

      await supabase.from('admin_sessions').insert({
        admin_id: admin.id,
        token,
        expires_at: expiresAt.toISOString(),
      });

      await supabase.from('activity_logs').insert({
        admin_id: admin.id,
        action: 'login',
        details: { username, timestamp: new Date().toISOString() },
      });

      const { data: bio } = await supabase
        .from('admin_bio')
        .select('*')
        .eq('admin_id', admin.id)
        .maybeSingle();

      return new Response(
        JSON.stringify({
          token,
          expiresAt: expiresAt.toISOString(),
          admin: {
            id: admin.id,
            username: admin.username,
            role: admin.role,
            locationIncharge: admin.location_incharge,
            serviceIncharge: admin.service_incharge,
            accountStatusIncharge: admin.account_status_incharge,
          },
          bio: bio || null,
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (path === '/verify' && req.method === 'POST') {
      const { token } = await req.json();

      const { data: session } = await supabase
        .from('admin_sessions')
        .select('*, admins(*)')
        .eq('token', token)
        .gt('expires_at', new Date().toISOString())
        .maybeSingle();

      if (!session) {
        return new Response(
          JSON.stringify({ error: 'Invalid or expired session' }),
          {
            status: 401,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      const { data: bio } = await supabase
        .from('admin_bio')
        .select('*')
        .eq('admin_id', session.admin_id)
        .maybeSingle();

      return new Response(
        JSON.stringify({
          admin: {
            id: session.admins.id,
            username: session.admins.username,
            role: session.admins.role,
            locationIncharge: session.admins.location_incharge,
            serviceIncharge: session.admins.service_incharge,
            accountStatusIncharge: session.admins.account_status_incharge,
          },
          bio: bio || null,
          expiresAt: session.expires_at,
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (path === '/logout' && req.method === 'POST') {
      const { token } = await req.json();

      const { data: session } = await supabase
        .from('admin_sessions')
        .select('admin_id')
        .eq('token', token)
        .maybeSingle();

      if (session) {
        await supabase.from('activity_logs').insert({
          admin_id: session.admin_id,
          action: 'logout',
          details: { timestamp: new Date().toISOString() },
        });
      }

      await supabase.from('admin_sessions').delete().eq('token', token);

      return new Response(
        JSON.stringify({ success: true }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Not found' }),
      {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
