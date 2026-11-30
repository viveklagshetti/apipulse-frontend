import { Bell, Menu, Search, Command } from "lucide-react";

export default function Topbar({ onMenu, title }) {
  return (
    <header className="topbar">
      <button className="icon-button menu-button" onClick={onMenu} aria-label="Open navigation"><Menu size={20} /></button>
      <div className="breadcrumbs"><span>Workspace</span><b>/</b><strong>{title}</strong></div>
      <div className="topbar-actions">
        <div className="search-shortcut"><Search size={15} /><span>Quick search</span><kbd><Command size={10} /> K</kbd></div>
        <button className="icon-button notification-button" aria-label="Notifications"><Bell size={18} /><i /></button>
        <div className="topbar-status"><span className="status-dot" /> All systems operational</div>
      </div>
    </header>
  );
}