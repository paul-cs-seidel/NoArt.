const LIMITS = { name: 100, email: 254, subject: 150, message: 5000 };
const EMAIL = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/;

export default {
  async fetch(request, env) {
    const cors = { 'Access-Control-Allow-Origin': env.ORIGIN, Vary: 'Origin' };
    const fail = (status, error) => Response.json({ error }, { status, headers: cors });

    if (request.headers.get('Origin') !== env.ORIGIN) return fail(403, 'Diese Anfrage ist nicht erlaubt.');
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: { ...cors, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type' },
      });
    }
    if (request.method !== 'POST') return fail(405, 'Diese Anfrage ist nicht erlaubt.');

    const { success } = await env.LIMITER.limit({ key: request.headers.get('CF-Connecting-IP') ?? '' });
    if (!success) return fail(429, 'Zu viele Nachrichten. Bitte versuchen Sie es in einer Minute erneut.');

    const input = await request.json().catch(() => null);
    const data = {};
    for (const [field, limit] of Object.entries(LIMITS)) {
      const value = typeof input?.[field] === 'string' ? input[field].trim() : '';
      if (!value) return fail(400, 'Bitte füllen Sie alle Felder aus.');
      if (value.length > limit) return fail(400, 'Ihre Eingabe ist zu lang.');
      data[field] = field === 'message' ? value : value.replace(/\s+/g, ' ');
    }
    if (!EMAIL.test(data.email)) return fail(400, 'Bitte geben Sie eine gültige E-Mail-Adresse ein.');

    try {
      await env.EMAIL.send({
        to: 'info@paul-seidel.com',
        from: { email: 'kontakt@noart.paul-seidel.com', name: 'NoArt Kontaktformular' },
        replyTo: data.email,
        subject: `NoArt: ${data.subject}`,
        text: `${data.message}\n\n${data.name}\n${data.email}`,
      });
    } catch (error) {
      console.error(error.code, error.message);
      return fail(502, 'Die Nachricht konnte nicht zugestellt werden. Bitte schreiben Sie an info@paul-seidel.com.');
    }
    return Response.json({ ok: true }, { headers: cors });
  },
};
