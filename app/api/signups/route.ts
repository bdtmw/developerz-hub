import { saveSignup } from '@/lib/storage';
import { Resend } from 'resend';

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const email = String(body.email ?? '').trim().slice(0, 200);
  if (!email || !email.includes('@')) {
    return Response.json({ error: 'Valid email required' }, { status: 400 });
  }

  const signup = await saveSignup(email);

  if (process.env.RESEND_API_KEY) {
    const resend = new Resend(process.env.RESEND_API_KEY);
    await resend.emails.send({
      from: 'Developerz Hub <noreply@developerzhub.com>',
      to: 'info@developerzhub.com',
      subject: `Early bird signup: ${email}`,
      html: `<div style="font-family:Arial,sans-serif;padding:32px 24px"><p style="font-size:14px;color:#444">New early bird signup:<br><strong>${email}</strong></p></div>`,
    }).catch(() => {});
  }

  return Response.json({ ok: true, id: signup.id }, { status: 201 });
}
