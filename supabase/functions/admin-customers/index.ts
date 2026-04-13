import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

async function verifyAdmin(token: string, supabase: any) {
  const { data: session } = await supabase
    .from('admin_sessions')
    .select('*, admins(*)')
    .eq('token', token)
    .gt('expires_at', new Date().toISOString())
    .maybeSingle();

  if (!session) {
    throw new Error('Unauthorized');
  }

  return session.admins;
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

    const authHeader = req.headers.get('Authorization');
    const token = authHeader?.replace('Bearer ', '');

    if (!token) {
      return new Response(
        JSON.stringify({ error: 'No token provided' }),
        {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const admin = await verifyAdmin(token, supabase);
    const url = new URL(req.url);
    const path = url.pathname.split('/admin-customers')[1];

    if (path === '/list' && req.method === 'GET') {
      const filterType = url.searchParams.get('filter') || 'my';
      const searchQuery = url.searchParams.get('search') || '';
      const startDate = url.searchParams.get('startDate');
      const endDate = url.searchParams.get('endDate');

      let query = supabase.from('customers').select('*, admins!customers_assigned_admin_id_fkey(username)');

      if (filterType === 'my') {
        query = query.eq('assigned_admin_id', admin.id);
      }

      if (searchQuery) {
        query = query.or(`full_name.ilike.%${searchQuery}%,ic_number.ilike.%${searchQuery}%,email.ilike.%${searchQuery}%,mobile_number.ilike.%${searchQuery}%`);
      }

      if (startDate) {
        query = query.gte('created_at', startDate);
      }

      if (endDate) {
        const endDateTime = new Date(endDate);
        endDateTime.setHours(23, 59, 59, 999);
        query = query.lte('created_at', endDateTime.toISOString());
      }

      query = query.order('created_at', { ascending: false });

      const { data: rawCustomers, error } = await query;

      if (error) throw error;

      const customers = rawCustomers?.map((c: any) => ({
        ...c,
        assignedAdminName: c.admins?.username || null
      })) || [];

      return new Response(
        JSON.stringify({ customers }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (path === '/update' && req.method === 'POST') {
      const { customerId, updates } = await req.json();

      const { data: customer, error } = await supabase
        .from('customers')
        .update(updates)
        .eq('id', customerId)
        .select()
        .single();

      if (error) throw error;

      await supabase.from('activity_logs').insert({
        admin_id: admin.id,
        action: 'customer_update',
        details: { customerId, updates },
      });

      return new Response(
        JSON.stringify({ customer }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (path === '/contact' && req.method === 'POST') {
      const { customerId, notes } = await req.json();

      await supabase.from('contact_history').insert({
        customer_id: customerId,
        admin_id: admin.id,
        notes,
      });

      await supabase.from('customers').update({
        is_contacted_today: true,
        last_contacted_at: new Date().toISOString(),
        contact_count: supabase.raw('contact_count + 1'),
      }).eq('id', customerId);

      await supabase.from('activity_logs').insert({
        admin_id: admin.id,
        action: 'customer_contact',
        details: { customerId },
      });

      return new Response(
        JSON.stringify({ success: true }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (path === '/psv-calendar' && req.method === 'GET') {
      const { data: customers, error } = await supabase
        .from('customers')
        .select('id, full_name, mobile_number, psv_date, psv_location, psv_status')
        .not('psv_date', 'is', null)
        .eq('assigned_admin_id', admin.id)
        .order('psv_date', { ascending: true });

      if (error) throw error;

      return new Response(
        JSON.stringify({ customers }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (path === '/insurance-list' && req.method === 'GET') {
      const { data: customers, error } = await supabase
        .from('customers')
        .select('id, full_name, mobile_number, insurance_name, insurance_status, insurance_expiry_date')
        .not('insurance_name', 'is', null)
        .eq('assigned_admin_id', admin.id)
        .order('insurance_expiry_date', { ascending: true });

      if (error) throw error;

      return new Response(
        JSON.stringify({ customers }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (path === '/stats' && req.method === 'GET') {
      const { data: allCustomers } = await supabase
        .from('customers')
        .select('*');

      const { data: myCustomers } = await supabase
        .from('customers')
        .select('*')
        .eq('assigned_admin_id', admin.id);

      const contactList = myCustomers?.filter(c => !c.is_contacted_today && c.overall_status !== 'completed').length || 0;
      const completed = myCustomers?.filter(c => c.overall_status === 'completed' && c.trips_completed >= 30).length || 0;

      return new Response(
        JSON.stringify({
          stats: {
            total: allCustomers?.length || 0,
            myCustomers: myCustomers?.length || 0,
            contactList,
            completed,
            pending: 0,
          }
        }),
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
