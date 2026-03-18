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

    // Build plan summary
    let planHTML = '';
    try {
      const p = typeof plan === 'string' ? JSON.parse(plan) : plan;
      if (p.fibra) planHTML += `<li><strong>Fibra:</strong> ${p.fibra.speed} — ${p.fibra.promo ? p.fibra.promo.price : p.fibra.price}€/mes</li>`;
      if (p.tv) planHTML += `<li><strong>TV:</strong> ${p.tv.name} — ${p.tv.price}€/mes</li>`;
      if (p.mobileLines?.length) {
        p.mobileLines.forEach((l: any, i: number) => {
          planHTML += `<li><strong>Móbil ${i + 1}:</strong> ${l.data} — ${l.price}€/mes</li>`;
        });
      }
      if (p.fixo) planHTML += `<li><strong>Fixo:</strong> Sí</li>`;
      if (p.satellite) planHTML += `<li><strong>Satélite:</strong> Sí</li>`;
    } catch {
      planHTML = `<li>${String(plan)}</li>`;
    }

    const adminHTML = `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px;">
        <h2 style="color:#1a5c2e;">🟢 Nova solicitude de contratación</h2>
        <table style="width:100%;border-collapse:collapse;margin:16px 0;">
          <tr><td style="padding:8px;border-bottom:1px solid #eee;font-weight:bold;">Nome</td><td style="padding:8px;border-bottom:1px solid #eee;">${nome} ${apelidos}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #eee;font-weight:bold;">Email</td><td style="padding:8px;border-bottom:1px solid #eee;">${email}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #eee;font-weight:bold;">Teléfono</td><td style="padding:8px;border-bottom:1px solid #eee;">${telefono}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #eee;font-weight:bold;">Concello</td><td style="padding:8px;border-bottom:1px solid #eee;">${concello}</td></tr>
          <tr><td style="padding:8px;border-bottom:1px solid #eee;font-weight:bold;">Total mensual</td><td style="padding:8px;border-bottom:1px solid #eee;font-weight:bold;color:#1a5c2e;">${total}€/mes</td></tr>
        </table>
        <h3 style="color:#333;">Plan seleccionado</h3>
        <ul style="padding-left:20px;">${planHTML}</ul>
        <p style="color:#888;font-size:12px;margin-top:24px;">Accede ao panel de administración para ver os documentos e datos bancarios.</p>
      </div>
    `;

    // Use onboarding@resend.dev as from address (galifibra.es not verified in Resend)
    const fromAddress = 'GaliFibra <notificacions@galifibra.es>';

    // Send admin notification
    const adminRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${resendKey}`,
      },
      body: JSON.stringify({
        from: fromAddress,
        to: ['info@galifibra.es'],
        subject: `🟢 Nova solicitude de contratación — ${nome} ${apelidos}`,
        html: adminHTML,
      }),
    });

    const adminResult = await adminRes.json();
    console.log('Admin email response:', JSON.stringify(adminResult));

    if (!adminRes.ok) {
      console.error('Admin email failed:', adminResult);
      return new Response(JSON.stringify({ error: adminResult.message || 'Email send failed', adminResult }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Send client confirmation email
    if (email) {
      const clientHTML = `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px;">
          <h2 style="color:#1a5c2e;">Recibimos a túa solicitude 🎉</h2>
          <p>Ola <strong>${nome}</strong>,</p>
          <p>Recibimos a túa solicitude de contratación. Contactarémoste en menos de 48 horas para confirmar todos os detalles e programar a instalación.</p>
          <p>Se tes calquera dúbida, podes contactarnos:</p>
          <ul>
            <li>📞 612 215 904</li>
            <li>📧 info@galifibra.es</li>
          </ul>
          <p style="margin-top:24px;">Grazas por escoller <strong>GaliFibra</strong> 💚</p>
          <p style="color:#888;font-size:12px;margin-top:32px;">GaliFibra — A túa fibra, a túa xente.</p>
        </div>
      `;

      const clientRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${resendKey}`,
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [email],
          subject: 'Recibimos a túa solicitude — GaliFibra',
          html: clientHTML,
        }),
      });

      const clientResult = await clientRes.json();
      console.log('Client email response:', JSON.stringify(clientResult));
    }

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
