import { useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import './App.css';

import AppShell from './components/AppShell';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import InventoryPage from './pages/InventoryPage';
import SalesPage from './pages/SalesPage';
import SalesHistoryPage from './pages/SalesHistoryPage';
import UsersPage from './pages/UsersPage';
import ReportsPage from './pages/ReportsPage';
import PurchaseOrdersPage from './pages/PurchaseOrdersPage';
import MastersPage from './pages/MastersPage';
import WhatsAppPage from './pages/WhatsAppPage';

type UserInfo = {
  id?: string;
  fullName: string;
  email: string;
  roleName: string;
};

type ModuleAccess = {
  products: boolean;
  inventory: boolean;
  sales: boolean;
  users: boolean;
  reports: boolean;
  purchaseOrders: boolean;
  masters: boolean;
  whatsapp: boolean;
};

const ACCESS_FALLBACK: ModuleAccess = {
  products: false,
  inventory: false,
  sales: true,
  users: false,
  reports: false,
  purchaseOrders: false,
  masters: false,
  whatsapp: true,
};

const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';

function normalizeAccess(raw: any): ModuleAccess {
  const usersAccess = !!raw?.users;
  const salesAccess = raw?.sales !== false;
  return {
    products: !!raw?.products,
    inventory: !!raw?.inventory,
    sales: salesAccess,
    users: usersAccess,
    reports: !!raw?.reports,
    purchaseOrders: !!raw?.purchaseOrders || !!raw?.purchase_orders,
    masters: !!raw?.masters || usersAccess,
    whatsapp: raw?.whatsapp !== false && salesAccess,
  };
}

export default function App() {
  const navigate = useNavigate();

  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [role, setRole] = useState<string>(() => localStorage.getItem('role') || '');
  const [user, setUser] = useState<UserInfo | null>(() => {
    const raw = localStorage.getItem('user');
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UserInfo;
    } catch {
      return null;
    }
  });
  const [access, setAccess] = useState<ModuleAccess>(ACCESS_FALLBACK);

  useEffect(() => {
    if (!token) {
      setAccess(ACCESS_FALLBACK);
      return;
    }

    (async () => {
      try {
        const res = await fetch(`${apiBase}/users/me/access`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Failed to load access');
        const data = await res.json();
        const normalized = normalizeAccess(data);
        setAccess(normalized);
        localStorage.setItem('access', JSON.stringify(normalized));
      } catch {
        const cached = localStorage.getItem('access');
        if (cached) {
          try {
            setAccess(normalizeAccess(JSON.parse(cached)));
            return;
          } catch {
            // ignore
          }
        }
        setAccess(ACCESS_FALLBACK);
      }
    })();
  }, [token]);

  const safeUser: UserInfo = useMemo(
    () =>
      user || {
        fullName: 'User',
        email: 'user@megamart.local',
        roleName: role || 'STAFF',
      },
    [user, role],
  );

  const defaultRoute = useMemo(() => {
    if (access.products) return '/products';
    if (access.inventory) return '/inventory';
    if (access.purchaseOrders) return '/purchase-orders';
    if (access.masters) return '/masters';
    if (access.sales) return '/sales';
    if (access.reports) return '/reports';
    if (access.users) return '/users';
    return '/sales';
  }, [access]);

  const handleLogin = (...args: any[]) => {
    let accessToken = '';
    let roleName = '';
    let userInfo: UserInfo | null = null;

    if (args.length === 1 && args[0]?.accessToken) {
      accessToken = args[0].accessToken;
      roleName = args[0].roleName || '';
      userInfo = args[0].user || null;
    } else {
      accessToken = args[0] || '';
      roleName = args[1] || '';
      userInfo = args[2] || null;
    }

    if (!accessToken) return;

    const normalizedUser: UserInfo = userInfo
      ? {
          ...userInfo,
          roleName: userInfo.roleName || roleName || 'STAFF',
        }
      : {
          fullName: 'User',
          email: 'user@megamart.local',
          roleName: roleName || 'STAFF',
        };

    setToken(accessToken);
    setRole(roleName);
    setUser(normalizedUser);

    localStorage.setItem('token', accessToken);
    localStorage.setItem('role', roleName);
    localStorage.setItem('user', JSON.stringify(normalizedUser));

    navigate('/sales', { replace: true });
  };

  const handleLogout = () => {
    setToken(null);
    setRole('');
    setUser(null);
    setAccess(ACCESS_FALLBACK);

    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('user');
    localStorage.removeItem('access');

    navigate('/login', { replace: true });
  };

  const guarded = (allowed: boolean, element: React.ReactElement) => {
    if (!token) return <Navigate to="/login" replace />;
    if (!allowed) return <Navigate to={defaultRoute} replace />;
    return (
      <AppShell access={access} user={safeUser} onLogout={handleLogout}>
        {element}
      </AppShell>
    );
  };

  return (
    <Routes>
      <Route
        path="/login"
        element={token ? <Navigate to={defaultRoute} replace /> : <LoginPage onLogin={handleLogin as any} />}
      />

      <Route
        path="/products"
        element={guarded(
          access.products,
          <DashboardPage token={token!} user={safeUser} onLogout={handleLogout} />,
        )}
      />
      <Route
        path="/inventory"
        element={guarded(
          access.inventory,
          <InventoryPage
            token={token!}
            roleName={safeUser.roleName}
            user={safeUser}
            onLogout={handleLogout}
          />,
        )}
      />
      <Route
        path="/purchase-orders"
        element={guarded(
          access.purchaseOrders,
          <PurchaseOrdersPage token={token!} user={safeUser} onLogout={handleLogout} />,
        )}
      />
      <Route
        path="/masters"
        element={guarded(
          access.masters,
          <MastersPage token={token!} user={safeUser} onLogout={handleLogout} />,
        )}
      />
      <Route
        path="/sales"
        element={guarded(access.sales, <SalesPage token={token!} user={safeUser} onLogout={handleLogout} />)}
      />
      <Route
        path="/sales-history"
        element={guarded(
          access.sales,
          <SalesHistoryPage token={token!} user={safeUser} onLogout={handleLogout} />,
        )}
      />
      <Route
        path="/whatsapp"
        element={guarded(
          access.whatsapp,
          <WhatsAppPage token={token!} user={safeUser} onLogout={handleLogout} />,
        )}
      />
      <Route
        path="/users"
        element={guarded(
          access.users,
          <UsersPage
            token={token!}
            roleName={safeUser.roleName}
            user={safeUser}
            onLogout={handleLogout}
          />,
        )}
      />
      <Route
        path="/reports"
        element={guarded(
          access.reports,
          <ReportsPage token={token!} user={safeUser} onLogout={handleLogout} />,
        )}
      />

      <Route path="/" element={<Navigate to={token ? defaultRoute : '/login'} replace />} />
      <Route path="*" element={<Navigate to={token ? defaultRoute : '/login'} replace />} />
    </Routes>
  );
}
