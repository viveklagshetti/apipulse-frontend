import { Activity, LayoutDashboard, FolderKanban, Settings2, CircleHelp, LogOut, X } from "lucide-react";

export default function Sidebar({ page, setPage, user, onLogout, mobileOpen, setMobileOpen }) {
  const items = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "projects", label: "Projects", icon: FolderKanban }
  ];
  return (
    <>
      {mobileOpen && <button className="mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand-row">
          <div className="brand-mark"><Activity size={20} strokeWidth={2.6} /></div>
          <div className="brand-name">api<span>pulse</span><small>OBSERVABILITY</small></div>
          <button className="icon-button mobile-close" onClick={() => setMobileOpen(false)}><X size={18} /></button>
        </div>
        <div className="workspace-switch">
          <div className="workspace-avatar">AP</div>
          <div><strong>Personal workspace</strong><span>Free workspace</span></div>
          <span className="workspace-chevron">⌄</span>
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav className="nav-list">
          {items.map(({ id, label, icon: Icon }) => (
            <button key={id} className={`nav-item ${page === id || (id === "projects" && page === "project") ? "active" : ""}`}
              onClick={() => { setPage(id); setMobileOpen(false); }}>
              <Icon size={17} /><span>{label}</span>
              {id === "projects" && <span className="nav-count"> </span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="nav-label">SUPPORT</div>
          <button className="nav-item muted"><CircleHelp size={17} /><span>Documentation</span><span className="external-mark">↗</span></button>
          <button className="nav-item muted"><Settings2 size={17} /><span>Settings</span></button>
          <div className="sidebar-user">
            <div className="user-avatar">{(user?.name || user?.email || "U").slice(0, 1).toUpperCase()}</div>
            <div className="user-meta"><strong>{user?.name || "Account"}</strong><span>{user?.email || ""}</span></div>
            <button className="icon-button logout-button" title="Sign out" onClick={onLogout}><LogOut size={16} /></button>
          </div>
        </div>
      </aside>
    </>
  );
}