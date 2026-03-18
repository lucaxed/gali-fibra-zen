import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  );

  let workersToCreate: any[];

  try {
    const body = await req.json();
    workersToCreate = body.workers;
  } catch {
    // Default seed data
    workersToCreate = [
      { email: 'fabio@galifibra.es', password: 'Fabio2026#', full_name: 'Fabio', color: '#3b82f6', role: 'trabajador' },
      { email: 'ivan@galifibra.es', password: 'Ivan2026#', full_name: 'Ivan', color: '#8b5cf6', role: 'trabajador' },
      { email: 'wellington@galifibra.es', password: 'Wellington2026#', full_name: 'Wellington', color: '#14b8a6', role: 'trabajador' },
      { email: 'gestion@galifibra.es', password: 'Gestion2026#', full_name: 'Gestión', color: null, role: 'gestion' },
    ];
  }

  const results = [];

  for (const w of workersToCreate) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: w.email,
      password: w.password,
      email_confirm: true,
      user_metadata: { full_name: w.full_name },
    });

    if (error) {
      results.push({ email: w.email, error: error.message });
      continue;
    }

    const { error: profileError } = await supabase.from('profiles').insert({
      id: data.user.id,
      full_name: w.full_name,
      role: w.role,
      color: w.color || null,
      phone: w.phone || null,
      is_active: true,
    });

    results.push({
      email: w.email,
      success: !profileError,
      userId: data.user.id,
      profileError: profileError?.message,
    });
  }

  return new Response(JSON.stringify({ results }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
});
