import { kv } from '@vercel/kv';

export type Lead = {
  id: string;
  name: string;
  email: string;
  service: string;
  description: string;
  createdAt: string;
};

export type Signup = {
  id: string;
  email: string;
  createdAt: string;
};

function kvReady() {
  return !!(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}

export async function saveLead(data: Omit<Lead, 'id' | 'createdAt'>): Promise<Lead> {
  const record: Lead = { id: crypto.randomUUID(), ...data, createdAt: new Date().toISOString() };
  if (kvReady()) {
    await kv.lpush('dh:leads', JSON.stringify(record));
  }
  return record;
}

export async function getLeads(limit = 200): Promise<Lead[]> {
  if (!kvReady()) return [];
  const items = await kv.lrange('dh:leads', 0, limit - 1);
  return (items as string[]).map(i => (typeof i === 'string' ? JSON.parse(i) : i));
}

export async function saveSignup(email: string): Promise<Signup> {
  const record: Signup = { id: crypto.randomUUID(), email, createdAt: new Date().toISOString() };
  if (kvReady()) {
    await kv.lpush('dh:signups', JSON.stringify(record));
  }
  return record;
}

export async function getSignups(limit = 200): Promise<Signup[]> {
  if (!kvReady()) return [];
  const items = await kv.lrange('dh:signups', 0, limit - 1);
  return (items as string[]).map(i => (typeof i === 'string' ? JSON.parse(i) : i));
}

export { kvReady };
