import { saveLead } from '@/lib/storage';
import { Resend } from 'resend';

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const name = String(body.name ?? '').trim().slice(0, 100);
  const email = String(body.email ?? '').trim().slice(0, 200);
  const service = String(body.service ?? '').trim().slice(0, 200);
  const description = String(body.description ?? '').trim().slice(0, 2000);

  if (!name || !email || !email.includes('@') || description.length < 5) {
    return Response.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const lead = await saveLead({ name, email, service, description });

  if (process.env.RESEND_API_KEY) {
    const resend = new Resend(process.env.RESEND_API_KEY);
    await resend.emails.send({
      from: 'Developerz Hub <noreply@developerzhub.com>',
      to: 'info@developerzhub.com',
      subject: `New enquiry from ${name}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:32px 24px">
          <p style="font-size:12px;color:#888;text-transform:uppercase;letter-spacing:.06em;margin:0 0 24px">New hire enquiry</p>
          <table style="width:100%;border-collapse:collapse;font-size:14px">
            <tr><td style="padding:8px 0;color:#888;width:120px">Name</td><td style="padding:8px 0;color:#111">${name}</td></tr>
            <tr><td style="padding:8px 0;color:#888">Email</td><td style="padding:8px 0;color:#111">${email}</td></tr>
            <tr><td style="padding:8px 0;color:#888">Model</td><td style="padding:8px 0;color:#111">${service}</td></tr>
            <tr><td style="padding:8px 0;color:#888;vertical-align:top">Brief</td><td style="padding:8px 0;color:#111;white-space:pre-wrap">${description}</td></tr>
          </table>
        </div>`,
    }).catch(() => {});
  }

  return Response.json({ ok: true, id: lead.id }, { status: 201 });
}
