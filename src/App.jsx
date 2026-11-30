import { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowDownRight, ArrowUpRight, ArrowUpRightFromSquare, Check,
  ChevronRight, CircleAlert, Clock3, Code2, Copy, Database, Ellipsis,
  ExternalLink, FolderPlus, Gauge, KeyRound, Layers3, Plus, RefreshCw,
  Server, ShieldCheck, Zap
} from "lucide-react";
import { apiRequest, API_BASE } from "./lib/api";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import Modal from "./components/Modal";
import StatCard from "./components/StatCard";

const fmt = (value) => new Intl.NumberFormat("en-IN").format(value || 0);
const dateFmt = (value) => value ? new Date(value).toLocaleString() : "—";

function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const update = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));
  async function submit(event) {
    event.preventDefault(); setError(""); setBusy(true);
    try {
      const result = await apiRequest(`/v1/auth/${mode}`, { method: "POST", body: form });
      onAuth(result.data);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return (
    <main className="auth-shell">
      <div className="auth-left">
        <div className="auth-brand"><div className="brand-mark"><Activity size={21} /></div><span>api<span>pulse</span></span></div>
        <div className="auth-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> APPLICATION OBSERVABILITY</div>
          <h1>Know what's happening<br />inside your <em>APIs.</em></h1>
          <p>One clear view of your application's performance, errors, and request health. Find the signal in the noise.</p>
          <div className="auth-feature-list">
            <div><span><Activity size={16} /></span> Understand every API request</div>
            <div><span><Gauge size={16} /></span> Spot latency and errors faster</div>
            <div><span><ShieldCheck size={16} /></span> Keep each project isolated</div>
          </div>
        </div>
        <div className="auth-footer">© 2026 API Pulse <span>Built for developers</span></div>
      </div>
      <div className="auth-right">
        <form className="auth-card" onSubmit={submit}>
          <div className="auth-card-kicker">{mode === "login" ? "WELCOME BACK" : "GET STARTED"}</div>
          <h2>{mode === "login" ? "Sign in to your workspace" : "Create your workspace"}</h2>
          <p className="auth-subtitle">{mode === "login" ? "Enter your details to continue to API Pulse." : "Set up your account and start monitoring your APIs."}</p>
          {mode === "register" && <label>Full name<input value={form.name} onChange={update("name")} placeholder="Your name" required minLength={2} /></label>}
          <label>Email address<input type="email" value={form.email} onChange={update("email")} placeholder="you@company.com" required /></label>
          <label>Password<input type="password" value={form.password} onChange={update("password")} placeholder="At least 8 characters" required minLength={mode === "register" ? 8 : 1} /></label>
          {error && <div className="form-error"><CircleAlert size={15} />{error}</div>}
          <button className="primary-button auth-submit" disabled={busy}>{busy ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}<ChevronRight size={17} /></button>
          <div className="auth-switch">{mode === "login" ? "New to API Pulse?" : "Already have an account?"} <button type="button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>{mode === "login" ? "Create an account" : "Sign in"}</button></div>
          <div className="auth-secure"><ShieldCheck size={14} /> Your workspace data is private and encrypted in transit.</div>
        </form>
      </div>
    </main>
  );
}

function EmptyState({ onCreate }) {
  return <div className="empty-state">
    <div className="empty-art"><div className="empty-ring ring-one" /><div className="empty-ring ring-two" /><div className="empty-icon"><Layers3 size={27} /></div></div>
    <h3>Your observability starts here</h3>
    <p>Create your first project to get an ingestion API key and start sending application telemetry to API Pulse.</p>
    <button className="primary-button" onClick={onCreate}><Plus size={17} /> Create your first project</button>
  </div>;
}

function ProjectCard({ project, onOpen }) {
  return <button className="project-card" onClick={() => onOpen(project)}>
    <div className="project-card-top"><div className="project-icon"><Code2 size={19} /></div><span className="project-menu"><Ellipsis size={18} /></span></div>
    <h3>{project.name}</h3><p>{project.environment || "production"} environment</p>
    <div className="project-card-bottom"><span><span className="status-dot" /> Ready to receive data</span><ChevronRight size={16} /></div>
  </button>;
}

function CreateProjectModal({ onClose, onCreate }) {
  const [name, setName] = useState("");
  const [environment, setEnvironment] = useState("production");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError("");
    try { await onCreate({ name, environment }); onClose(); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <Modal title="Create a project" subtitle="Projects keep telemetry from different applications separated." onClose={onClose}>
    <form className="modal-form" onSubmit={submit}>
      <label>Project name<input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Prepwise API" minLength={2} maxLength={100} required /></label>
      <label>Environment<select value={environment} onChange={(e) => setEnvironment(e.target.value)}><option value="production">Production</option><option value="staging">Staging</option><option value="development">Development</option></select></label>
      {error && <div className="form-error"><CircleAlert size={15} />{error}</div>}
      <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button" disabled={busy}>{busy ? "Creating..." : "Create project"}<ChevronRight size={16} /></button></div>
    </form>
  </Modal>;
}

function ApiKeyModal({ apiKey, onClose }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try { await navigator.clipboard.writeText(apiKey); setCopied(true); }
    catch { setCopied(false); }
  }
  return <Modal title="Your project API key" subtitle="This key is displayed only once. Copy it and store it securely." onClose={onClose} wide>
    <div className="key-warning"><ShieldCheck size={18} /><div><strong>Keep this key private</strong><span>Anyone with this key can send telemetry to this project. Never expose it in frontend code or commit it to Git.</span></div></div>
    <div className="api-key-value"><code>{apiKey}</code><button className="secondary-button copy-button" onClick={copy}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? "Copied" : "Copy key"}</button></div>
    <div className="modal-actions"><button className="primary-button" onClick={onClose}>I've saved my key <Check size={16} /></button></div>
  </Modal>;
}

function ProjectDetail({ project, token, onBack }) {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [keyBusy, setKeyBusy] = useState(false);
  const [keyError, setKeyError] = useState("");

  async function load() {
    setLoading(true); setError("");
    try { const result = await apiRequest(`/v1/projects/${project._id}/overview`, { token }); setOverview(result.data); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, [project._id]);
  async function generateKey() {
    setKeyBusy(true); setKeyError("");
    try {
      const result = await apiRequest(`/v1/projects/${project._id}/keys`, { token, method: "POST", body: { name: "Default key" } });
      setApiKey(result.data.apiKey);
    } catch (err) { setKeyError(err.message); }
    finally { setKeyBusy(false); }
  }
  const stats = overview?.last24Hours || {};
  const events = overview?.recentEvents || [];
  return <div className="page-content">
    <div className="back-row"><button className="back-button" onClick={onBack}>← All projects</button><span>/</span><span>{project.name}</span></div>
    <div className="page-heading project-heading">
      <div><div className="heading-eyebrow">PROJECT OVERVIEW <span className="live-chip"><i /> ACTIVE</span></div><h1>{project.name}</h1><p>Monitor performance and incoming telemetry for this application.</p></div>
      <div className="heading-actions"><button className="secondary-button" onClick={load}><RefreshCw size={15} /> Refresh</button><button className="primary-button" onClick={generateKey} disabled={keyBusy}><KeyRound size={16} />{keyBusy ? "Generating..." : "Generate API key"}</button></div>
    </div>
    {keyError && <div className="inline-error">{keyError}</div>}
    <div className="detail-meta"><span><Server size={14} /> {project.environment || "production"}</span><span><Clock3 size={14} /> Created {new Date(project.createdAt).toLocaleDateString()}</span><span><ShieldCheck size={14} /> Project isolated</span></div>
    <div className="section-title-row"><div><h2>Performance overview</h2><p>Activity received in the last 24 hours</p></div><span className="period-chip">Last 24 hours <ChevronRight size={13} /></span></div>
    {loading ? <div className="loading-panel"><span className="spinner" /> Loading project metrics...</div> : error ? <div className="error-panel"><CircleAlert size={18} />{error}<button className="text-button" onClick={load}>Retry</button></div> : <>
      <div className="stats-grid">
        <StatCard label="Total requests" value={fmt(stats.requests)} note="All requests in last 24h" icon={Activity} tone="violet" />
        <StatCard label="Error rate" value={`${stats.errorRate || 0}%`} note={`${fmt(stats.errors4xx || 0)} 4xx · ${fmt(stats.errors5xx || 0)} 5xx`} icon={CircleAlert} tone="rose" />
        <StatCard label="Average latency" value={`${Number(stats.avgDurationMs || 0).toFixed(1)} ms`} note="All requests in last 24h" icon={Gauge} tone="blue" />
        <StatCard label="Slow requests" value={fmt(stats.slowRequests)} note={`Threshold: ${overview?.percentileInfo?.thresholdMs || 1000} ms`} icon={Clock3} tone="amber" />
      </div>
      <section className="panel latency-panel">
        <div className="panel-header"><div><h2>Latency distribution</h2><p>P50, P95 and P99 from the latest bounded 24-hour sample</p></div><span className="table-count">{fmt(stats.percentileSampleCount)} samples</span></div>
        <div className="percentile-grid">
          <div className="percentile-card"><span>P50</span><strong>{stats.p50Ms == null ? "—" : `${Number(stats.p50Ms).toFixed(1)} ms`}</strong><small>Median latency</small></div>
          <div className="percentile-card"><span>P95</span><strong>{stats.p95Ms == null ? "—" : `${Number(stats.p95Ms).toFixed(1)} ms`}</strong><small>95% of sampled requests at or below</small></div>
          <div className="percentile-card"><span>P99</span><strong>{stats.p99Ms == null ? "—" : `${Number(stats.p99Ms).toFixed(1)} ms`}</strong><small>99% of sampled requests at or below</small></div>
        </div>
        <div className="analytics-footnote">{overview?.percentileInfo?.note || "Percentiles are calculated from a bounded recent sample."}</div>
      </section>
      <div className="breakdown-grid">
        <section className="panel breakdown-panel"><div className="panel-header"><div><h2>HTTP status breakdown</h2><p>Latest bounded sample</p></div></div>
          <div className="breakdown-items">{["2xx", "3xx", "4xx", "5xx"].map((key) => <div className="breakdown-row" key={key}><span>{key}</span><strong>{fmt(overview?.statusBreakdown?.[key] || 0)}</strong></div>)}</div>
        </section>
        <section className="panel breakdown-panel"><div className="panel-header"><div><h2>HTTP methods</h2><p>Latest bounded sample</p></div></div>
          <div className="breakdown-items">{Object.entries(overview?.methodBreakdown || {}).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([method,count]) => <div className="breakdown-row" key={method}><span>{method}</span><strong>{fmt(count)}</strong></div>)}
          {!Object.keys(overview?.methodBreakdown || {}).length && <div className="breakdown-empty">No request methods yet</div>}</div>
        </section>
      </div>
      <section className="panel events-panel endpoint-panel">
        <div className="panel-header"><div><h2>Endpoint performance</h2><p>Request volume, errors and latency by normalized route</p></div><span className="table-count">{overview?.endpointStats?.length || 0} endpoints</span></div>
        {overview?.endpointStats?.length ? <div className="table-wrap"><table className="analytics-table"><thead><tr><th>ENDPOINT</th><th>REQUESTS</th><th>4XX</th><th>5XX</th><th>SLOW</th><th>AVG</th><th>P50</th><th>P95</th><th>P99</th></tr></thead><tbody>
          {overview.endpointStats.map((row) => <tr key={`${row.method}-${row.route}`}><td className="route-cell"><span className="method-pill">{row.method}</span> {row.route}</td><td>{fmt(row.requests)}</td><td>{fmt(row.errors4xx)}</td><td>{fmt(row.errors5xx)}</td><td>{fmt(row.slowRequests)}</td><td>{Number(row.avgDurationMs || 0).toFixed(1)} ms</td><td>{row.p50Ms == null ? "—" : `${Number(row.p50Ms).toFixed(1)} ms`}</td><td>{row.p95Ms == null ? "—" : `${Number(row.p95Ms).toFixed(1)} ms`}</td><td>{row.p99Ms == null ? "—" : `${Number(row.p99Ms).toFixed(1)} ms`}</td></tr>)}
        </tbody></table></div> : <div className="table-empty"><strong>No endpoint analytics yet</strong><span>Send requests through the API Pulse SDK to populate this table.</span></div>}
      </section>
      <section className="panel events-panel slow-panel">
        <div className="panel-header"><div><h2>Slow requests</h2><p>Latest requests that crossed the configured threshold</p></div><span className="table-count">{overview?.slowRequests?.length || 0} shown</span></div>
        {overview?.slowRequests?.length ? <div className="table-wrap"><table><thead><tr><th>ENDPOINT</th><th>METHOD</th><th>STATUS</th><th>DURATION</th><th>TIME</th></tr></thead><tbody>
          {overview.slowRequests.map((event) => <tr key={`slow-${event._id}`}><td className="route-cell">{event.route}</td><td><span className="method-pill">{event.method}</span></td><td><span className={`http-status ${event.statusCode >= 500 ? "bad" : event.statusCode >= 400 ? "warn" : "good"}`}>{event.statusCode}</span></td><td className="duration-cell">{Number(event.durationMs).toFixed(1)} ms</td><td className="time-cell">{dateFmt(event.timestamp)}</td></tr>)}
        </tbody></table></div> : <div className="table-empty"><strong>No slow requests detected</strong><span>Requests above the configured threshold will appear here.</span></div>}
      </section>
      <section className="panel events-panel">
        <div className="panel-header"><div><h2>Recent requests</h2><p>Latest telemetry events received by this project</p></div><span className="table-count">{events.length} events</span></div>
        {events.length ? <div className="table-wrap"><table><thead><tr><th>ENDPOINT</th><th>METHOD</th><th>STATUS</th><th>DURATION</th><th>SERVICE</th><th>TIME</th></tr></thead><tbody>
          {events.map((event) => <tr key={event._id}><td className="route-cell">{event.route}</td><td><span className="method-pill">{event.method}</span></td><td><span className={`http-status ${event.statusCode >= 500 ? "bad" : event.statusCode >= 400 ? "warn" : "good"}`}>{event.statusCode}</span></td><td className="duration-cell">{Number(event.durationMs).toFixed(1)} ms</td><td>{event.service}</td><td className="time-cell">{dateFmt(event.timestamp)}</td></tr>)}
        </tbody></table></div> : <div className="table-empty"><div className="table-empty-icon"><Activity size={20} /></div><strong>No telemetry received yet</strong><span>Send your first event using this project's API key.</span></div>}
      </section>
    </>}
    <section className="integration-panel">
      <div className="integration-icon"><Code2 size={20} /></div><div className="integration-copy"><h3>Connect your application</h3><p>Generate a project API key, then configure your server-side SDK to send events to API Pulse.</p></div>
      <button className="secondary-button" onClick={generateKey} disabled={keyBusy}><KeyRound size={15} /> Generate key</button>
    </section>
    {apiKey && <ApiKeyModal apiKey={apiKey} onClose={() => setApiKey("")} />}
  </div>;
}

function Dashboard({ projects, onCreate, onOpen, onRefresh, loading }) {
  return <div className="page-content">
    <div className="page-heading"><div><div className="heading-eyebrow">YOUR WORKSPACE</div><h1>Overview</h1><p>Monitor the health and performance of your applications.</p></div><button className="primary-button" onClick={onCreate}><Plus size={17} /> New project</button></div>
    <div className="welcome-strip"><div className="welcome-orb"><Activity size={22} /></div><div><strong>Your observability workspace is ready.</strong><span>Connect an application to start collecting performance data and uncover issues before users do.</span></div><button className="welcome-link" onClick={onCreate}>Set up a project <ArrowUpRight size={15} /></button></div>
    <div className="section-title-row"><div><h2>Your projects</h2><p>Applications connected to this workspace</p></div><button className="subtle-action" onClick={onRefresh}><RefreshCw size={14} /> Refresh</button></div>
    {loading ? <div className="loading-panel"><span className="spinner" /> Loading projects...</div> : projects.length ? <div className="projects-grid">{projects.map((project) => <ProjectCard key={project._id} project={project} onOpen={onOpen} />)}<button className="add-project-card" onClick={onCreate}><span><Plus size={20} /></span><strong>Add another project</strong><small>Monitor a new application</small></button></div> : <EmptyState onCreate={onCreate} />}
    <div className="bottom-grid">
      <section className="panel getting-started"><div className="panel-header"><div><h2>Getting started</h2><p>Three steps to your first insight</p></div><span className="progress-label">0 / 3 complete</span></div>
        <div className="steps-list"><div className="step-row"><span className="step-number">01</span><div><strong>Create a project</strong><span>Group telemetry by application and environment.</span></div><span className="step-state">Start here</span></div><div className="step-row"><span className="step-number">02</span><div><strong>Install the SDK</strong><span>Add API Pulse instrumentation to your backend.</span></div><span className="step-state pending">Pending</span></div><div className="step-row"><span className="step-number">03</span><div><strong>Send your first event</strong><span>See requests and performance data appear here.</span></div><span className="step-state pending">Pending</span></div></div>
      </section>
      <section className="panel platform-card"><div className="platform-glow"><Activity size={23} /></div><div className="platform-label">API PULSE PLATFORM</div><h3>Clarity for every request.</h3><p>Bring traces, metrics, and logs together to understand what's happening across your services.</p><div className="platform-tags"><span><Activity size={12} /> Traces</span><span><Gauge size={12} /> Metrics</span><span><Database size={12} /> Logs</span></div></section>
    </div>
  </div>;
}

export default function App() {
  const [session, setSession] = useState(() => {
    try { return JSON.parse(localStorage.getItem("apiPulseSession") || "null"); } catch { return null; }
  });
  const [page, setPage] = useState("overview");
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  function handleAuth(data) {
    const next = { token: data.token, user: data.user };
    localStorage.setItem("apiPulseSession", JSON.stringify(next));
    setSession(next);
  }
  function logout() {
    localStorage.removeItem("apiPulseSession"); setSession(null); setProjects([]); setSelectedProject(null); setPage("overview");
  }
  async function loadProjects() {
    if (!session?.token) return;
    setLoading(true); setError("");
    try { const result = await apiRequest("/v1/projects", { token: session.token }); setProjects(result.data.projects || []); }
    catch (err) { setError(err.message); if (err.message.toLowerCase().includes("token")) logout(); }
    finally { setLoading(false); }
  }
  useEffect(() => { loadProjects(); }, [session?.token]);
  async function createProject(payload) {
    const result = await apiRequest("/v1/projects", { token: session.token, method: "POST", body: payload });
    setProjects((prev) => [result.data.project, ...prev]);
    setSelectedProject(result.data.project); setPage("project");
  }
  if (!session?.token) return <AuthScreen onAuth={handleAuth} />;

  const title = page === "project" ? selectedProject?.name || "Project" : page === "projects" ? "Projects" : "Overview";
  return <div className="app-shell">
    <Sidebar page={page} setPage={(next) => { setPage(next); setSelectedProject(null); }} user={session.user} onLogout={logout} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
    <main className="main-area">
      <Topbar title={title} onMenu={() => setMobileOpen(true)} />
      {error && <div className="global-error"><CircleAlert size={15} />{error}<button onClick={() => setError("")}>Dismiss</button></div>}
      {page === "project" && selectedProject ? <ProjectDetail project={selectedProject} token={session.token} onBack={() => { setPage("projects"); setSelectedProject(null); }} /> :
        <Dashboard projects={projects} loading={loading} onCreate={() => setCreateOpen(true)} onOpen={(project) => { setSelectedProject(project); setPage("project"); }} onRefresh={loadProjects} />}
      <footer className="app-footer"><span>API Pulse <b>v1.1.0</b></span><span>Observability, without the guesswork.</span><a href="https://opentelemetry.io/docs/" target="_blank" rel="noreferrer">OpenTelemetry docs <ExternalLink size={12} /></a></footer>
    </main>
    {createOpen && <CreateProjectModal onClose={() => setCreateOpen(false)} onCreate={createProject} />}
  </div>;
}