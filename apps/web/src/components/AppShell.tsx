import { NavLink } from 'react-router-dom';

export type ModuleAccess = {
  products: boolean;
  inventory: boolean;
  sales: boolean;
  users: boolean;
  reports: boolean;
  purchaseOrders: boolean;
  masters: boolean;
  whatsapp: boolean;
};

type UserInfo = {
  fullName: string;
  email: string;
  roleName: string;
};

type Props = {
  access: ModuleAccess;
  user: UserInfo;
  onLogout: () => void;
  children: React.ReactNode;
};

const allLinks: Array<{
  to: string;
  label: string;
  icon: string;
  key: keyof ModuleAccess;
}> = [
  { to: '/products', label: 'Products', icon: '▤', key: 'products' },
  { to: '/inventory', label: 'Inventory', icon: '▦', key: 'inventory' },
  { to: '/purchase-orders', label: 'Purchase Orders', icon: '☰', key: 'purchaseOrders' },
  { to: '/masters', label: 'Masters', icon: '◎', key: 'masters' },
  { to: '/sales', label: 'Sales', icon: '▣', key: 'sales' },
  { to: '/sales-history', label: 'Sales History', icon: '◔', key: 'sales' },
  { to: '/whatsapp', label: 'WhatsApp', icon: '✆', key: 'whatsapp' },
  { to: '/reports', label: 'Reports', icon: '◔', key: 'reports' },
  { to: '/users', label: 'Users', icon: '☺', key: 'users' },
];

export default function AppShell({ access, user, onLogout, children }: Props) {
  const links = allLinks.filter((l) => access[l.key]);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">M</div>
          <div className="brand-text">
            <strong>MegaMart</strong>
            <span>Retail operations</span>
          </div>
        </div>

        <nav className="nav">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => (isActive ? 'active' : undefined)}
            >
              <span className="nav-icon">{link.icon}</span>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-foot">
          <strong>{user.fullName}</strong>
          <p>
            {user.roleName} · {user.email}
          </p>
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
