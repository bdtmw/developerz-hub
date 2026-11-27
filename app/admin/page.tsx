import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyAdminToken } from '@/lib/admin-auth';
import { getLeads, getSignups, kvReady } from '@/lib/storage';
import './admin.css';

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function sinceWeek(items: { createdAt: string }[]) {
  const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
  return items.filter(i => new Date(i.createdAt).getTime() > cutoff).length;
}

export default async function AdminPage() {
  const jar = await cookies();
  const token = jar.get('admin_session')?.value ?? '';
  if (!verifyAdminToken(token)) redirect('/admin/login');

  const kvOk = kvReady();
  const [leads, signups] = kvOk
    ? await Promise.all([getLeads(), getSignups()])
    : [[], []];

  return (
    <div className="adm-wrap">
      <header className="adm-header">
        <span className="adm-brand">Developerz Hub</span>
        <span className="adm-header-title">Admin</span>
        <form action="/api/admin/logout" method="post" className="adm-logout-form">
          <button type="submit" className="adm-logout-btn">Sign out</button>
        </form>
      </header>

      <main className="adm-main">
        {!kvOk && (
          <div className="adm-setup-banner">
            <strong>KV store not configured.</strong>
            {' '}Go to your Vercel dashboard → Storage → Create a KV store → Connect to this project. The env vars <code>KV_REST_API_URL</code> and <code>KV_REST_API_TOKEN</code> will be added automatically. Redeploy to start capturing leads.
          </div>
        )}

        <div className="adm-stats-row">
          <div className="adm-stat">
            <span className="adm-stat-num">{leads.length}</span>
            <span className="adm-stat-label">Total enquiries</span>
          </div>
          <div className="adm-stat">
            <span className="adm-stat-num">{sinceWeek(leads)}</span>
            <span className="adm-stat-label">This week</span>
          </div>
          <div className="adm-stat adm-stat-divider">
            <span className="adm-stat-num">{signups.length}</span>
            <span className="adm-stat-label">Early bird signups</span>
          </div>
          <div className="adm-stat">
            <span className="adm-stat-num">{sinceWeek(signups)}</span>
            <span className="adm-stat-label">Signups this week</span>
          </div>
        </div>

        <section className="adm-section">
          <h2 className="adm-section-title">Hiring enquiries</h2>
          {leads.length === 0 ? (
            <p className="adm-empty">{kvOk ? 'No enquiries yet.' : 'Set up KV to start capturing enquiries.'}</p>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Hiring model</th>
                    <th>Brief</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map(lead => (
                    <tr key={lead.id}>
                      <td className="adm-td-date">{fmtDate(lead.createdAt)}</td>
                      <td>{lead.name}</td>
                      <td><a href={`mailto:${lead.email}`} className="adm-link">{lead.email}</a></td>
                      <td className="adm-td-model">{lead.service}</td>
                      <td className="adm-td-brief" title={lead.description}>{lead.description.slice(0, 80)}{lead.description.length > 80 ? '…' : ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="adm-section">
          <h2 className="adm-section-title">Early bird signups</h2>
          {signups.length === 0 ? (
            <p className="adm-empty">{kvOk ? 'No signups yet.' : 'Set up KV to start capturing signups.'}</p>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Email</th>
                  </tr>
                </thead>
                <tbody>
                  {signups.map(s => (
                    <tr key={s.id}>
                      <td className="adm-td-date">{fmtDate(s.createdAt)}</td>
                      <td><a href={`mailto:${s.email}`} className="adm-link">{s.email}</a></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
