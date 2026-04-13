import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

function sanitizeInput(input: string): string {
  return input.trim().replace(/[<>]/g, '');
}

function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@gmail\.com$/;
  return emailRegex.test(email);
}

function validateIC(ic: string): boolean {
  const icRegex = /^\d{12}$/;
  return icRegex.test(ic);
}

function validateMobile(mobile: string): boolean {
  const mobileRegex = /^601\d{7,9}$/;
  return mobileRegex.test(mobile);
}

async function assignAdminRoundRobin(
  supabase: any,
  criteria: { role: string; location: string; account_status: string }
): Promise<any> {
  const { data: eligibleAdmins } = await supabase
    .from('admins')
    .select('id, username, service_incharge, location_incharge, account_status_incharge')
    .eq('role', 'admin')
    .eq('is_active', true);

  if (!eligibleAdmins || eligibleAdmins.length === 0) {
    return null;
  }

  const filtered = eligibleAdmins.filter((admin: any) => {
    const matchesService = admin.service_incharge?.includes(criteria.role);
    const matchesLocation = admin.location_incharge?.includes(criteria.location);
    const matchesStatus = admin.account_status_incharge?.includes(criteria.account_status);
    return matchesService && matchesLocation && matchesStatus;
  });

  if (filtered.length === 0) {
    return null;
  }

  const { data: queue } = await supabase
    .from('admin_assignment_queue')
    .select('*')
    .single();

  let nextAdminIndex = 0;

  if (queue?.last_assigned_admin_id) {
    const lastIndex = filtered.findIndex((a: any) => a.id === queue.last_assigned_admin_id);
    nextAdminIndex = (lastIndex + 1) % filtered.length;
  }

  const selectedAdmin = filtered[nextAdminIndex];

  await supabase
    .from('admin_assignment_queue')
    .update({
      last_assigned_admin_id: selectedAdmin.id,
      assignment_count: (queue?.assignment_count || 0) + 1,
    })
    .eq('id', queue.id);

  return selectedAdmin;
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
    const path = url.pathname.split('/customer-registration')[1];

    if (path === '/submit' && req.method === 'POST') {
      const data = await req.json();

      if (!validateEmail(data.email)) {
        return new Response(
          JSON.stringify({ error: 'Invalid email format. Please use a Gmail address.' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      if (!validateIC(data.ic_number)) {
        return new Response(
          JSON.stringify({ error: 'Invalid IC number format. Must be 12 digits.' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      if (!validateMobile(data.mobile_number)) {
        return new Response(
          JSON.stringify({ error: 'Invalid mobile number. Must start with 601.' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const sanitizedData = {
        ...data,
        full_name: sanitizeInput(data.full_name),
        email: sanitizeInput(data.email),
        ic_number: sanitizeInput(data.ic_number),
        mobile_number: sanitizeInput(data.mobile_number),
        state: sanitizeInput(data.state),
        car_model: data.car_model ? sanitizeInput(data.car_model) : null,
        notes: data.notes ? sanitizeInput(data.notes) : null,
      };

      const assignedAdmin = await assignAdminRoundRobin(supabase, {
        role: data.role,
        location: data.location,
        account_status: data.account_status
      });

      sanitizedData.assigned_admin_id = assignedAdmin?.id || null;

      const { error: insertError } = await supabase
        .from('customers')
        .insert([sanitizedData]);

      if (insertError) throw insertError;

      return new Response(
        JSON.stringify({ success: true }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Not found' }),
      { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
