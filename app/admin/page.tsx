import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyAdminToken } from '@/lib/admin-auth';
import { getLeads, getSignups, kvReady, type Lead, type Signup } from '@/lib/storage';
import './admin.css';

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

function isNew(iso: string) {
  return Date.now() - new Date(iso).getTime() < 48 * 60 * 60 * 1000;
}

function sinceWeek(items: { createdAt: string }[]) {
  const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
  return items.filter(i => new Date(i.createdAt).getTime() > cutoff).length;
}

function initials(name: string) {
  const parts = name.trim().split(' ').filter(Boolean);
  return (parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '');
}

function modelShort(service: string) {
  if (service.includes('Fixed')) return 'Fixed';
  if (service.includes('Dedicated')) return 'Retainer';
  if (service.includes('/hr')) return 'Hourly';
  return 'TBD';
}

function KpiCard({ icon, value, label, week }: { icon: string; value: number; label: string; week: number }) {
  return (
    <div className="adm-kpi">
      <span className="adm-kpi-icon" aria-hidden="true">{icon}</span>
      <span className="adm-kpi-val">{value}</span>
      <span className="adm-kpi-label">{label}</span>
      <span className="adm-kpi-week">{week} this week</span>
    </div>
  );
}

function LeadsTable({ leads }: { leads: Lead[] }) {
  if (leads.length === 0) {
    return (
      <div className="adm-empty-state">
        <span className="adm-empty-icon" aria-hidden="true">📥</span>
        <p>No enquiries yet — they'll appear here when someone submits the hire form.</p>
      </div>
    );
  }
  return (
    <div className="adm-table-wrap">
      <table className="adm-table">
        <thead>
          <tr>
            <th>Contact</th>
            <th>Model</th>
            <th>Brief</th>
            <th>Date</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {leads.map(lead => (
            <tr key={lead.id}>
              <td>
                <div className="adm-contact">
                  <span className="adm-avatar">{initials(lead.name).toUpperCase()}</span>
                  <div className="adm-contact-info">
                    <span className="adm-contact-name">{lead.name}</span>
                    <a href={`mailto:${lead.email}`} className="adm-contact-email">{lead.email}</a>
                  </div>
                </div>
              </td>
              <td><span className="adm-badge adm-badge-model">{modelShort(lead.service)}</span></td>
              <td className="adm-td-brief" title={lead.description}>
                {lead.description.slice(0, 90)}{lead.description.length > 90 ? '…' : ''}
              </td>
              <td className="adm-td-date">
                <span>{fmtDate(lead.createdAt)}</span>
                <span className="adm-time">{fmtTime(lead.createdAt)}</span>
              </td>
              <td>{isNew(lead.createdAt) && <span className="adm-badge adm-badge-new">New</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SignupsTable({ signups }: { signups: Signup[] }) {
  if (signups.length === 0) {
    return (
      <div className="adm-empty-state">
        <span className="adm-empty-icon" aria-hidden="true">🎯</span>
        <p>No signups yet — they'll appear here when someone claims the early bird offer.</p>
      </div>
    );
  }
  return (
    <div className="adm-table-wrap">
      <table className="adm-table">
        <thead>
          <tr>
            <th>Email</th>
            <th>Date</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {signups.map(s => (
            <tr key={s.id}>
              <td><a href={`mailto:${s.email}`} className="adm-link">{s.email}</a></td>
              <td className="adm-td-date">
                <span>{fmtDate(s.createdAt)}</span>
                <span className="adm-time">{fmtTime(s.createdAt)}</span>
              </td>
              <td>{isNew(s.createdAt) && <span className="adm-badge adm-badge-new">New</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function AdminPage() {
  const jar = await cookies();
  const token = jar.get('admin_session')?.value ?? '';
  if (!verifyAdminToken(token)) redirect('/admin/login');

  const kvOk = kvReady();
  const [leads, signups] = kvOk
    ? await Promise.all([getLeads(), getSignups()])
    : [[], []];

  const newLeads = leads.filter(l => isNew(l.createdAt)).length;
  const newSignups = signups.filter(s => isNew(s.createdAt)).length;

  return (
    <div className="adm-layout">

      {/* Sidebar */}
      <aside className="adm-sidebar">
        <div className="adm-sidebar-logo">
          <span className="adm-sidebar-mark">DH</span>
          <div>
            <span className="adm-sidebar-name">Developerz Hub</span>
            <span className="adm-sidebar-role">Admin</span>
          </div>
        </div>

        <nav className="adm-nav">
          <span className="adm-nav-label">Overview</span>
          <a href="/admin" className="adm-nav-item adm-nav-active">
            <span aria-hidden="true">▪</span> Dashboard
          </a>
          <span className="adm-nav-label" style={{marginTop:'16px'}}>Data</span>
          <a href="#leads" className="adm-nav-item">
            <span aria-hidden="true">▪</span> Enquiries
            {newLeads > 0 && <span className="adm-nav-pill">{newLeads}</span>}
          </a>
          <a href="#signups" className="adm-nav-item">
            <span aria-hidden="true">▪</span> Signups
            {newSignups > 0 && <span className="adm-nav-pill">{newSignups}</span>}
          </a>
        </nav>

        <form action="/api/admin/logout" method="post" className="adm-sidebar-footer">
          <button type="submit" className="adm-signout-btn">
            <span aria-hidden="true">↩</span> Sign out
          </button>
        </form>
      </aside>

      {/* Main */}
      <div className="adm-content">
        <header className="adm-topbar">
          <div>
            <h1 className="adm-page-title">Dashboard</h1>
            <p className="adm-page-sub">Overview of enquiries and early bird signups</p>
          </div>
        </header>

        <main className="adm-main">
          {!kvOk && (
            <div className="adm-setup-banner">
              <strong>⚠ KV store not configured.</strong>
              {' '}Vercel dashboard → Storage → Create KV → Connect to project.
              Env vars <code>KV_REST_API_URL</code> and <code>KV_REST_API_TOKEN</code> are added automatically. Redeploy to activate.
            </div>
          )}

          {/* KPI row */}
          <div className="adm-kpi-row">
            <KpiCard icon="📋" value={leads.length} label="Total enquiries" week={sinceWeek(leads)} />
            <KpiCard icon="🔥" value={newLeads} label="New (48 h)" week={sinceWeek(leads)} />
            <KpiCard icon="⭐" value={signups.length} label="Early bird signups" week={sinceWeek(signups)} />
            <KpiCard icon="📈" value={newSignups} label="New signups (48 h)" week={sinceWeek(signups)} />
          </div>

          {/* Leads */}
          <section className="adm-section" id="leads">
            <div className="adm-section-header">
              <h2 className="adm-section-title">Hiring enquiries</h2>
              <span className="adm-count">{leads.length}</span>
            </div>
            <LeadsTable leads={leads} />
          </section>

          {/* Signups */}
          <section className="adm-section" id="signups">
            <div className="adm-section-header">
              <h2 className="adm-section-title">Early bird signups</h2>
              <span className="adm-count">{signups.length}</span>
            </div>
            <SignupsTable signups={signups} />
          </section>
        </main>
      </div>
    </div>
  );
}
