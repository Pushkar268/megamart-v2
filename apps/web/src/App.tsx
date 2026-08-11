import { useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import './App.css';

import AppShell from './components/AppShell';
import PlatformShell from './components/PlatformShell';
import LoginPage from './pages/LoginPage';
import StoreSelectorPage from './pages/StoreSelectorPage';
import DashboardPage from './pages/DashboardPage';
import InventoryPage from './pages/InventoryPage';
import SalesPage from './pages/SalesPage';
import SalesHistoryPage from './pages/SalesHistoryPage';
import UsersPage from './pages/UsersPage';
import ReportsPage from './pages/ReportsPage';
import PurchaseOrdersPage from './pages/PurchaseOrdersPage';
import MastersPage from './pages/MastersPage';
import WhatsAppPage from './pages/WhatsAppPage';
import PlatformDashboardPage from './pages/PlatformDashboardPage';
import PlatformTenantsPage from './pages/PlatformTenantsPage';
import { apiFetch, clearSession } from './lib/api';
import {
  autoSelectSingleStore,
  clearActiveStoreId,
  needsStoreSelection,
  type SessionUser,
} from './lib/session';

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

function loadUser(): SessionUser | null {
  const raw = localStorage.getItem('user');
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SessionUser;
  } catch {
    return null;
  }
}

export default function App() {
  const navigate = useNavigate();

  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [user, setUser] = useState<SessionUser | null>(() => loadUser());
  const [access, setAccess] = useState<ModuleAccess>(ACCESS_FALLBACK);

  const isPlatform = user?.scope === 'PLATFORM';

  useEffect(() => {
    if (!token || !user || isPlatform) {
      setAccess(ACCESS_FALLBACK);
      return;
    }

    (async () => {
      try {
        const data = await apiFetch('/users/me/access', { token });
        const normalized = normalizeAccess(data);
        setAccess(normalized);
        localStorage.setItem('access', JSON.stringify(normalized));
      } catch (e: any) {
        // SEC-013: do not keep privileged cached access after auth failure
        if (e?.status === 401) {
          clearSession();
          setToken(null);
          setUser(null);
          setAccess(ACCESS_FALLBACK);
          navigate('/login', { replace: true });
          return;
        }
        setAccess(ACCESS_FALLBACK);
      }
    })();
  }, [token, user, isPlatform, navigate]);

  const safeUser: SessionUser = useMemo(
    () =>
      user || {
        id: '',
        fullName: 'User',
        email: 'user@megamart.local',
        scope: 'TENANT',
        roleName: 'CASHIER',
      },
    [user],
  );

  const defaultRoute = useMemo(() => {
    if (isPlatform) return '/platform/dashboard';
    if (access.products) return '/products';
    if (access.inventory) return '/inventory';
    if (access.purchaseOrders) return '/purchase-orders';
    if (access.masters) return '/masters';
    if (access.sales) return '/sales';
    if (access.reports) return '/reports';
    if (access.users) return '/users';
    return '/sales';
  }, [access, isPlatform]);

  const handleLogin = (accessToken: string, sessionUser: SessionUser) => {
    if (!accessToken || !sessionUser) return;

    setToken(accessToken);
    setUser(sessionUser);

    localStorage.setItem('token', accessToken);
    localStorage.setItem('user', JSON.stringify(sessionUser));
    // Legacy key some older pages still read directly.
    localStorage.setItem('role', sessionUser.roleName || sessionUser.platformRoleName || '');

    clearActiveStoreId();
    autoSelectSingleStore(sessionUser);

    if (sessionUser.scope === 'PLATFORM') {
      navigate('/platform/dashboard', { replace: true });
    } else if (needsStoreSelection(sessionUser)) {
      navigate('/select-store', { replace: true });
    } else {
      navigate('/sales', { replace: true });
    }
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    setAccess(ACCESS_FALLBACK);
    clearSession();
    navigate('/login', { replace: true });
  };

  const guarded = (allowed: boolean, element: React.ReactElement) => {
    if (!token || !user) return <Navigate to="/login" replace />;
    if (isPlatform) return <Navigate to="/platform/dashboard" replace />;
    if (needsStoreSelection(user)) return <Navigate to="/select-store" replace />;
    if (!allowed) return <Navigate to={defaultRoute} replace />;
    return (
      <AppShell access={access} user={safeUser as any} onLogout={handleLogout}>
        {element}
      </AppShell>
    );
  };

  const guardedPlatform = (element: React.ReactElement) => {
    if (!token || !user) return <Navigate to="/login" replace />;
    if (!isPlatform) return <Navigate to={defaultRoute} replace />;
    return (
      <PlatformShell user={safeUser} onLogout={handleLogout}>
        {element}
      </PlatformShell>
    );
  };

  return (
    <Routes>
      <Route
        path="/login"
        element={token ? <Navigate to={defaultRoute} replace /> : <LoginPage onLogin={handleLogin} />}
      />

      <Route
        path="/select-store"
        element={
          !token || !user ? (
            <Navigate to="/login" replace />
          ) : !needsStoreSelection(user) ? (
            <Navigate to={defaultRoute} replace />
          ) : (
            <StoreSelectorPage
              token={token}
              user={user}
              onSelected={() => navigate('/sales', { replace: true })}
              onLogout={handleLogout}
            />
          )
        }
      />

      <Route path="/platform/dashboard" element={guardedPlatform(<PlatformDashboardPage token={token!} />)} />
      <Route path="/platform/tenants" element={guardedPlatform(<PlatformTenantsPage token={token!} />)} />

      <Route
        path="/products"
        element={guarded(
          access.products,
          <DashboardPage token={token!} user={safeUser as any} onLogout={handleLogout} />,
        )}
      />
      <Route
        path="/inventory"
        element={guarded(
          access.inventory,
          <InventoryPage
            token={token!}
            roleName={safeUser.roleName || ''}
            user={safeUser as any}
            onLogout={handleLogout}
          />,
        )}
      />
      <Route
        path="/purchase-orders"
        element={guarded(
          access.purchaseOrders,
          <PurchaseOrdersPage token={token!} user={safeUser as any} onLogout={handleLogout} />,
        )}
      />
      <Route
        path="/masters"
        element={guarded(
          access.masters,
          <MastersPage token={token!} user={safeUser as any} onLogout={handleLogout} />,
        )}
      />
      <Route
        path="/sales"
        element={guarded(access.sales, <SalesPage token={token!} user={safeUser as any} onLogout={handleLogout} />)}
      />
      <Route
        path="/sales-history"
        element={guarded(
          access.sales,
          <SalesHistoryPage token={token!} user={safeUser as any} onLogout={handleLogout} />,
        )}
      />
      <Route
        path="/whatsapp"
        element={guarded(
          access.whatsapp,
          <WhatsAppPage token={token!} user={safeUser as any} onLogout={handleLogout} />,
        )}
      />
      <Route
        path="/users"
        element={guarded(
          access.users,
          <UsersPage
            token={token!}
            roleName={safeUser.roleName || ''}
            user={safeUser as any}
            onLogout={handleLogout}
          />,
        )}
      />
      <Route
        path="/reports"
        element={guarded(
          access.reports,
          <ReportsPage token={token!} user={safeUser as any} onLogout={handleLogout} />,
        )}
      />

      <Route path="/" element={<Navigate to={token ? defaultRoute : '/login'} replace />} />
      <Route path="*" element={<Navigate to={token ? defaultRoute : '/login'} replace />} />
    </Routes>
  );
}
