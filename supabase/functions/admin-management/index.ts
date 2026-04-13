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
    const path = url.pathname.split('/admin-management')[1];

    if (path === '/admins' && req.method === 'GET') {
      if (admin.role !== 'it_tech' && admin.role !== 'boss') {
        return new Response(
          JSON.stringify({ error: 'Forbidden' }),
          {
            status: 403,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      const { data: admins, error } = await supabase
        .from('admins')
        .select('*, admin_bio(*)')
        .order('created_at', { ascending: false });

      if (error) throw error;

      return new Response(
        JSON.stringify({ admins }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (path === '/admins/create' && req.method === 'POST') {
      if (admin.role !== 'it_tech' && admin.role !== 'boss') {
        return new Response(
          JSON.stringify({ error: 'Forbidden' }),
          {
            status: 403,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      const { username, password, role, locationIncharge, serviceIncharge, accountStatusIncharge } = await req.json();

      const { data: newAdmin, error } = await supabase
        .from('admins')
        .insert({
          username,
          password_hash: password,
          role,
          location_incharge: locationIncharge,
          service_incharge: serviceIncharge,
          account_status_incharge: accountStatusIncharge,
        })
        .select()
        .single();

      if (error) throw error;

      await supabase.from('admin_bio').insert({
        admin_id: newAdmin.id,
        theme: 'light',
      });

      await supabase.from('activity_logs').insert({
        admin_id: admin.id,
        action: 'admin_create',
        details: { newAdminId: newAdmin.id, username },
      });

      return new Response(
        JSON.stringify({ admin: newAdmin }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (path === '/admins/update' && req.method === 'POST') {
      if (admin.role !== 'it_tech' && admin.role !== 'boss') {
        return new Response(
          JSON.stringify({ error: 'Forbidden' }),
          {
            status: 403,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      const { adminId, updates } = await req.json();

      const { data: updatedAdmin, error } = await supabase
        .from('admins')
        .update(updates)
        .eq('id', adminId)
        .select()
        .single();

      if (error) throw error;

      await supabase.from('activity_logs').insert({
        admin_id: admin.id,
        action: 'admin_update',
        details: { adminId, updates },
      });

      return new Response(
        JSON.stringify({ admin: updatedAdmin }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (path === '/admins/delete' && req.method === 'POST') {
      if (admin.role !== 'it_tech' && admin.role !== 'boss') {
        return new Response(
          JSON.stringify({ error: 'Forbidden' }),
          {
            status: 403,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      const { adminId } = await req.json();

      const { error } = await supabase
        .from('admins')
        .delete()
        .eq('id', adminId);

      if (error) throw error;

      await supabase.from('activity_logs').insert({
        admin_id: admin.id,
        action: 'admin_delete',
        details: { adminId },
      });

      return new Response(
        JSON.stringify({ success: true }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (path === '/bio/update' && req.method === 'POST') {
      const { updates } = await req.json();

      const { data: existingBio } = await supabase
        .from('admin_bio')
        .select('*')
        .eq('admin_id', admin.id)
        .maybeSingle();

      let bio;
      if (existingBio) {
        const { data, error } = await supabase
          .from('admin_bio')
          .update(updates)
          .eq('admin_id', admin.id)
          .select()
          .single();
        if (error) throw error;
        bio = data;
      } else {
        const { data, error } = await supabase
          .from('admin_bio')
          .insert({ ...updates, admin_id: admin.id })
          .select()
          .single();
        if (error) throw error;
        bio = data;
      }

      return new Response(
        JSON.stringify({ bio }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (path === '/leaves' && req.method === 'GET') {
      let query = supabase.from('admin_leaves').select('*, admins(username)');

      if (admin.role === 'admin') {
        query = query.eq('admin_id', admin.id);
      }

      query = query.order('created_at', { ascending: false });

      const { data: leaves, error } = await query;

      if (error) throw error;

      return new Response(
        JSON.stringify({ leaves }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (path === '/leaves/create' && req.method === 'POST') {
      const { leaveType, startDate, endDate, reason, documentData } = await req.json();

      const leaveInsert: any = {
        admin_id: admin.id,
        leave_type: leaveType,
        start_date: startDate,
        end_date: endDate,
        reason,
      };

      if (documentData) {
        leaveInsert.document_file_name = documentData.fileName;
        leaveInsert.document_file_type = documentData.fileType;
        leaveInsert.document_file_size = documentData.fileSize;
        leaveInsert.document_url = `data:${documentData.fileType};base64,${documentData.fileContent}`;
      }

      const { data: leave, error } = await supabase
        .from('admin_leaves')
        .insert(leaveInsert)
        .select()
        .single();

      if (error) throw error;

      return new Response(
        JSON.stringify({ leave }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (path === '/leaves/review' && req.method === 'POST') {
      if (admin.role !== 'boss') {
        return new Response(
          JSON.stringify({ error: 'Forbidden' }),
          {
            status: 403,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      const { leaveId, status } = await req.json();

      const { data: leave, error } = await supabase
        .from('admin_leaves')
        .update({
          status,
          reviewed_by: admin.id,
          reviewed_at: new Date().toISOString(),
        })
        .eq('id', leaveId)
        .select()
        .single();

      if (error) throw error;

      await supabase.from('activity_logs').insert({
        admin_id: admin.id,
        action: 'leave_review',
        details: { leaveId, status },
      });

      return new Response(
        JSON.stringify({ leave }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (path === '/analytics' && req.method === 'GET') {
      if (admin.role !== 'boss') {
        return new Response(
          JSON.stringify({ error: 'Forbidden' }),
          {
            status: 403,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      const period = url.searchParams.get('period') || 'month';
      const now = new Date();
      let startDate: Date;

      if (period === 'day') {
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      } else if (period === 'week') {
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      } else if (period === 'month') {
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      } else {
        startDate = new Date(now.getFullYear(), 0, 1);
      }

      const { data: customers } = await supabase
        .from('customers')
        .select('*')
        .gte('created_at', startDate.toISOString());

      const { data: admins } = await supabase
        .from('admins')
        .select('id, username')
        .eq('role', 'admin');

      const adminPerformance = admins?.map(a => {
        const adminCustomers = customers?.filter(c => c.assigned_admin_id === a.id) || [];
        return {
          adminId: a.id,
          username: a.username,
          total: adminCustomers.length,
          completed: adminCustomers.filter(c => c.overall_status === 'completed').length,
        };
      }) || [];

      const statusBreakdown = {
        pending: customers?.filter(c => c.overall_status === 'pending').length || 0,
        completed: customers?.filter(c => c.overall_status === 'completed').length || 0,
        acquired_in_bolt: customers?.filter(c => c.overall_status === 'acquired_in_bolt').length || 0,
        duplicate: customers?.filter(c => c.overall_status === 'duplicate').length || 0,
        error: customers?.filter(c => c.overall_status === 'error').length || 0,
      };

      return new Response(
        JSON.stringify({
          analytics: {
            totalRegistrations: customers?.length || 0,
            statusBreakdown,
            adminPerformance,
          }
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    if (path === '/logs' && req.method === 'GET') {
      if (admin.role !== 'boss') {
        return new Response(
          JSON.stringify({ error: 'Forbidden' }),
          {
            status: 403,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      const { data: logs, error } = await supabase
        .from('activity_logs')
        .select('*, admins(username)')
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;

      return new Response(
        JSON.stringify({ logs }),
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
