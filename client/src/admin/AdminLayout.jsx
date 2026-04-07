import { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import './Admin.css';

const NAV = [
  { to: '/admin',          label: 'Dashboard',    icon: '📊', end: true },
  { to: '/admin/projects', label: 'Projects',     icon: '🏡' },
  { to: '/admin/leads',    label: 'Leads',        icon: '📬' },
  { to: '/admin/content',  label: 'Site Content', icon: '✏️' },
  { to: '/admin/theme',    label: 'Theme',        icon: '🎨' },
];

const PAGE_TITLES = {
  '/admin':          'Dashboard',
  '/admin/projects': 'Manage Projects',
  '/admin/leads':    'Manage Leads',
  '/admin/content':  'Site Content',
  '/admin/theme':    'Theme Editor',
};

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate         = useNavigate();
  const location         = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/admin/login'); };

  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2)
    : 'A';

  const title = PAGE_TITLES[location.pathname] || 'Admin';

  return (
    <div className="admin-shell">
      {/* Mobile toggle */}
      <button
        className="admin-sidebar-toggle"
        onClick={() => setSidebarOpen(v => !v)}
        aria-label="Toggle sidebar"
      >
        {sidebarOpen ? '✕' : '☰'}
      </button>

      {/* Sidebar overlay on mobile */}
      {sidebarOpen && (
        <div
          style={{ position:'fixed',inset:0,zIndex:99,background:'rgba(0,0,0,0.3)' }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Sidebar ── */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <Link to="/" className="admin-sidebar__logo">
          <span className="logo-mark">✦</span> VillaCraft
        </Link>

        <nav className="admin-sidebar__nav">
          {NAV.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `admin-nav-link${isActive ? ' active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar__footer">
          <div className="admin-sidebar__user">
            <div className="admin-sidebar__avatar">{initials}</div>
            <div className="admin-sidebar__user-info">
              <div className="admin-sidebar__user-name">{user?.name || 'Admin'}</div>
              <div className="admin-sidebar__user-role">Administrator</div>
            </div>
          </div>
          <button className="admin-logout-btn" onClick={handleLogout}>
            <span>🚪</span> Sign Out
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="admin-main">
        <div className="admin-topbar">
          <span className="admin-topbar__title">{title}</span>
          <div className="admin-topbar__right">
            <Link to="/" target="_blank" className="admin-topbar__view-site">
              ↗ View Site
            </Link>
          </div>
        </div>

        <div className="admin-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
