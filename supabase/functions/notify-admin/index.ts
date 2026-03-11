const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { nome, apelidos, email, telefono, concello, plan, total } = await req.json();

    const resendKey = Deno.env.get('RESEND_API_KEY');
    if (!resendKey) {
      console.error('RESEND_API_KEY not configured');
      return new Response(JSON.stringify({ error: 'Email not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    let planText = '';
    try {
      const p = typeof plan === 'string' ? JSON.parse(plan) : plan;
      if (p.fibra) planText += `Fibra: ${p.fibra.speed}\n`;
      if (p.tv) planText += `TV: ${p.tv.name}\n`;
      if (p.mobileLines?.length) planText += `Móbil: ${p.mobileLines.length} liña(s)\n`;
      if (p.fixo) planText += `Fixo: Sí\n`;
      if (p.satellite) planText += `Satélite: Sí\n`;
    } catch {
      planText = String(plan);
    }

    const body = `
Nova solicitude de contratación:

Nome: ${nome} ${apelidos}
Email: ${email}
Teléfono: ${telefono}
Concello: ${concello}

Plan seleccionado:
${planText}
Total mensual: ${total}€

Accede ao panel de administración para ver os detalles completos.
    `.trim();

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${resendKey}`,
      },
      body: JSON.stringify({
        from: 'GaliFibra <noreply@galifibra.es>',
        to: ['info@galifibra.es'],
        subject: `🟢 Nova solicitude de contratación — ${nome} ${apelidos}`,
        text: body,
      }),
    });

    const result = await res.json();
    console.log('Resend response:', result);

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in notify-admin:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
