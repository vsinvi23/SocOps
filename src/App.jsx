import { useMemo, useState } from 'react';

const ROLES = ['CISO', 'Analyst', 'Expert'];
const TABS = ['Overview', 'Timeline', 'Assets', 'Users', 'Technical Details', 'Data Sources'];

const roleCapabilities = {
  CISO: {
    canInvestigate: false,
    canUseWorkbench: false,
    canUseDam: false,
    canUseNdr: false,
    technicalDetails: false,
  },
  Analyst: {
    canInvestigate: true,
    canUseWorkbench: true,
    canUseDam: false,
    canUseNdr: false,
    technicalDetails: true,
  },
  Expert: {
    canInvestigate: true,
    canUseWorkbench: true,
    canUseDam: true,
    canUseNdr: true,
    technicalDetails: true,
  },
};

const summaryCards = [
  { label: 'Severity', value: 'Critical' },
  { label: 'Confidence', value: '94%' },
  { label: 'Risk Score', value: '8.9 / 10' },
  { label: 'Business Impact', value: 'Order API + Payroll DB at risk' },
];

const correlatedEvents = [
  '08:21 - Endpoint alert: suspicious PowerShell on HR-LAP-22',
  '08:24 - NDR alert: unusual outbound traffic to rare ASN',
  '08:29 - DAM alert: high-entropy SQL query against payroll table',
  '08:33 - TI enrichment: C2 IP matched MISP high-confidence indicator',
];

const assets = ['HR-LAP-22', 'PAYROLL-DB-01', 'App Gateway A', 'Identity Provider'];
const users = ['jane.doe', 'svc-payroll-sync', 'priv-admin-12'];

const dataSources = [
  'Endpoint (Wazuh / EDR)',
  'Network (NDR / NBAD - Zeek, Suricata)',
  'Database (DAM)',
  'Data Loss (DLP)',
  'Access Control (NAC - PacketFence)',
  'User Behavior (UEBA)',
  'Threat Intelligence (MISP / TI feeds)',
  'Vulnerability & Compliance (Wazuh / scanners)',
  'Application & API Activity (App logs / WAF)',
  'Cloud & Identity (IAM / Cloud logs)',
];

function AccessGuard({ allowed, label, children }) {
  if (allowed) {
    return children;
  }

  return (
    <div className="guard">
      <h4>{label}</h4>
      <p>Insufficient permissions. Contact your administrator for access.</p>
    </div>
  );
}

function DeepDivePanel({ mode }) {
  if (mode !== 'Expert') {
    return null;
  }

  return (
    <aside className="deep-dive">
      <h3>Deep Dive Evidence</h3>
      <span className="badge">Advanced Data</span>
      <div className="evidence-grid">
        <section>
          <h4>SIEM Raw Logs</h4>
          <pre>{`timestamp=08:33 src=HR-LAP-22 rule=PS_Suspicious_EncodedCommand`}</pre>
        </section>
        <section>
          <h4>DAM Query Trace</h4>
          <pre>{`SELECT salary, ssn FROM payroll.employees WHERE dept='FIN';`}</pre>
        </section>
        <section>
          <h4>NDR Flow</h4>
          <pre>{`10.4.5.27:52144 -> 185.199.108.153:443 bytes_out=4.2MB proto=tls`}</pre>
        </section>
        <section>
          <h4>EDR Telemetry</h4>
          <pre>{`powershell.exe -> rundll32.exe -> regsvr32.exe`}</pre>
        </section>
      </div>
    </aside>
  );
}

export default function App() {
  const [role, setRole] = useState('Analyst');
  const [mode, setMode] = useState('Context');
  const [tab, setTab] = useState('Overview');
  const [timeRange, setTimeRange] = useState('Last 24h');

  const capabilities = roleCapabilities[role];

  const headerSubtitle = useMemo(
    () =>
      `${role} · ${mode} View · ${timeRange} · Incident INC-2026-0415-001`,
    [role, mode, timeRange],
  );

  const canEnterExpertMode = role !== 'CISO';
  const effectiveTabs = role === 'CISO' ? TABS.filter((item) => item !== 'Technical Details') : TABS;

  return (
    <main className="app-shell">
      <header className="page-header">
        <div>
          <h1>SocOps Incident Console</h1>
          <p>{headerSubtitle}</p>
        </div>

        <div className="header-controls">
          <label>
            Role
            <select value={role} onChange={(event) => setRole(event.target.value)}>
              {ROLES.map((entry) => (
                <option value={entry} key={entry}>
                  {entry}
                </option>
              ))}
            </select>
          </label>

          <label>
            Time
            <select value={timeRange} onChange={(event) => setTimeRange(event.target.value)}>
              <option>Last 4h</option>
              <option>Last 24h</option>
              <option>Last 7d</option>
            </select>
          </label>

          <div className="mode-toggle" role="tablist" aria-label="Mode toggle">
            <button className={mode === 'Context' ? 'active' : ''} onClick={() => setMode('Context')}>
              Context
            </button>
            <button
              className={mode === 'Expert' ? 'active' : ''}
              onClick={() => (canEnterExpertMode ? setMode('Expert') : null)}
              disabled={!canEnterExpertMode}
            >
              Expert
            </button>
          </div>
        </div>
      </header>

      <section className="summary-grid">
        {summaryCards.map((card) => (
          <article className="card" key={card.label}>
            <h3>{card.label}</h3>
            <p>{card.value}</p>
          </article>
        ))}
      </section>

      <section className="cta-row">
        <button disabled={!capabilities.canInvestigate} onClick={() => setTab('Timeline')}>
          Investigate
        </button>
        <button
          disabled={!canEnterExpertMode}
          onClick={() => {
            setMode('Expert');
            setTab('Technical Details');
          }}
        >
          Deep Dive
        </button>
        {!capabilities.canInvestigate && <span className="hint">CISO view is intentionally high-level.</span>}
      </section>

      <nav className="tab-row" aria-label="Incident detail tabs">
        {effectiveTabs.map((entry) => (
          <button className={tab === entry ? 'active' : ''} key={entry} onClick={() => setTab(entry)}>
            {entry}
          </button>
        ))}
      </nav>

      <section className="content">
        {tab === 'Overview' && (
          <article className="panel">
            <h2>Executive Summary</h2>
            <p>
              Potential data exfiltration campaign targeting payroll records. Current blast radius is limited to two
              systems but business impact is high if privileged credentials are reused.
            </p>
            <ul>
              <li>Recommended action: isolate HR-LAP-22 and rotate privileged tokens.</li>
              <li>Owner: Tier-2 analyst squad · SLA breach in 47 minutes.</li>
            </ul>
          </article>
        )}

        {tab === 'Timeline' && (
          <article className="panel">
            <h2>Correlated Timeline</h2>
            <ul>
              {correlatedEvents.map((event) => (
                <li key={event}>{event}</li>
              ))}
            </ul>
          </article>
        )}

        {tab === 'Assets' && (
          <article className="panel">
            <h2>Assets in Scope</h2>
            <ul>
              {assets.map((asset) => (
                <li key={asset}>{asset}</li>
              ))}
            </ul>
          </article>
        )}

        {tab === 'Users' && (
          <article className="panel">
            <h2>Users in Scope</h2>
            <ul>
              {users.map((user) => (
                <li key={user}>{user}</li>
              ))}
            </ul>
          </article>
        )}

        {tab === 'Technical Details' && (
          <AccessGuard allowed={capabilities.technicalDetails} label="Technical Details">
            <article className="panel">
              <h2>Technical Details</h2>
              <p>Drill into endpoint, network, and database evidence with context-aware pivots.</p>
              <div className="chip-row">
                <span>Asset: HR-LAP-22</span>
                <span>User: jane.doe</span>
                <span>Session: 3fa85f64</span>
              </div>
              <DeepDivePanel mode={mode} />
            </article>
          </AccessGuard>
        )}

        {tab === 'Data Sources' && (
          <article className="panel">
            <h2>Data Source Coverage</h2>
            <div className="source-list">
              {dataSources.map((source) => (
                <div className="source-card" key={source}>
                  <h4>{source}</h4>
                  <p>Status: Healthy · Last seen: 2 minutes ago</p>
                  <button onClick={() => setTab('Technical Details')}>Open in Technical Details</button>
                </div>
              ))}
            </div>
          </article>
        )}
      </section>

      <section className="module-row">
        <h2>Advanced Modules</h2>
        <div className="module-grid">
          <AccessGuard allowed={capabilities.canUseWorkbench} label="SIEM Workbench">
            <article className="module-card">
              <h3>SIEM Workbench</h3>
              <p>Run log search, saved queries, and rule correlation drill-downs.</p>
            </article>
          </AccessGuard>

          <AccessGuard allowed={capabilities.canUseDam} label="DAM Console">
            <article className="module-card">
              <h3>DAM Console</h3>
              <p>Inspect query traces, policy violations, and anomalous DB behavior.</p>
            </article>
          </AccessGuard>

          <AccessGuard allowed={capabilities.canUseNdr} label="NDR Console">
            <article className="module-card">
              <h3>NDR Console</h3>
              <p>Analyze flows, sessions, and protocol anomalies from network telemetry.</p>
            </article>
          </AccessGuard>
        </div>
      </section>
    </main>
  );
}
