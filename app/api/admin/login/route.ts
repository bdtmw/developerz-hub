import { checkAdminPassword, createAdminToken } from '@/lib/admin-auth';

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: 'Invalid request' }, { status: 400 });
  }

  const password = String(body.password ?? '');
  if (!checkAdminPassword(password)) {
    await new Promise(r => setTimeout(r, 400));
    return Response.json({ error: 'Invalid password' }, { status: 401 });
  }

  const token = createAdminToken();
  const isSecure = process.env.NODE_ENV === 'production';
  const cookieVal = `admin_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=86400${isSecure ? '; Secure' : ''}`;

  return Response.json({ ok: true }, {
    status: 200,
    headers: { 'Set-Cookie': cookieVal },
  });
}
