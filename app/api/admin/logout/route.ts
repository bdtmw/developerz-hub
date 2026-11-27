export async function POST() {
  return Response.json({ ok: true }, {
    status: 200,
    headers: {
      'Set-Cookie': 'admin_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0',
    },
  });
}
