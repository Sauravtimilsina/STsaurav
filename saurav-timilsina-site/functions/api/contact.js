// Cloudflare Pages Function: POST /api/contact
// Returns the email address or phone number from server-side secrets so they
// never live in the website code or the GitHub repository.
// Set CONTACT_EMAIL and CONTACT_PHONE as encrypted secrets in Cloudflare.

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex',
};

function reply(status, body) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

export async function onRequestPost({ request, env }) {
  const url = new URL(request.url);

  // Only the site itself may call this endpoint (blocks other websites).
  if (request.headers.get('Origin') !== url.origin) return reply(403, { error: 'forbidden' });
  const site = request.headers.get('Sec-Fetch-Site');
  if (site && site !== 'same-origin') return reply(403, { error: 'forbidden' });

  if (!(request.headers.get('Content-Type') || '').includes('application/json')) return reply(415, { error: 'unsupported' });

  // Refuse large bodies.
  const text = await request.text();
  if (text.length > 100) return reply(413, { error: 'too large' });

  let body;
  try { body = JSON.parse(text); } catch { return reply(400, { error: 'bad request' }); }

  // Allow-list: only these two values can ever be requested.
  const value = body && body.t === 'email' ? env.CONTACT_EMAIL
              : body && body.t === 'phone' ? env.CONTACT_PHONE
              : null;
  if (!value) return reply(404, { error: 'not available' });

  return reply(200, { v: String(value).trim() });
}

// Every other method is rejected.
export function onRequest() {
  return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST', 'Cache-Control': 'no-store' } });
}
