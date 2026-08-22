import { NavLink } from 'react-router-dom';
import type { SessionUser } from '../lib/session';

type Props = {
  user: SessionUser;
  onLogout: () => void;
  children: React.ReactNode;
};

const links = [
  { to: '/platform/dashboard', label: 'Platform Dashboard', icon: '◆' },
  { to: '/platform/tenants', label: 'Tenants', icon: '▤' },
];

// Deliberately separate from AppShell: platform staff never see tenant
// module-access-driven navigation (products/inventory/sales/etc.) — those
// links only exist for tenant users, and this shell only ever renders for
// scope === 'PLATFORM' (enforced in App.tsx's route guard, not just here).
export default function PlatformShell({ user, onLogout, children }: Props) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">M</div>
          <div className="brand-text">
            <strong>MegaMart</strong>
            <span>Platform administration</span>
          </div>
        </div>

        <nav className="nav">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={({ isActive }) => (isActive ? 'active' : undefined)}>
              <span className="nav-icon">{link.icon}</span>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-foot">
          <strong>{user.fullName}</strong>
          <p>{user.platformRoleName || 'Platform'} · {user.email}</p>
          <button type="button" className="btn-logout" onClick={onLogout}>
            Sign out
          </button>
        </div>
      </aside>

      <div className="main">
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
