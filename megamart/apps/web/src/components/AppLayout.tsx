import { NavLink, Outlet, useLocation } from "react-router-dom";

const links = [
  { to: "/", label: "Dashboard", icon: "◈" },
  { to: "/sales", label: "Sales", icon: "▣" },
  { to: "/products", label: "Products", icon: "▤" },
  { to: "/inventory", label: "Inventory", icon: "▦" },
  { to: "/purchase-orders", label: "Purchase Orders", icon: "☰" },
  { to: "/masters", label: "Masters", icon: "◎" },
  { to: "/whatsapp", label: "WhatsApp", icon: "✆" },
  { to: "/reports", label: "Reports", icon: "◔" },
  { to: "/users", label: "Users", icon: "☺" },
];

const titles: Record<string, { title: string; subtitle: string }> = {
  "/": {
    title: "Dashboard",
    subtitle: "Store pulse for today — stock, sales readiness, and inventory value.",
  },
  "/sales": {
    title: "Sales",
    subtitle: "Scan, bill, and checkout in one counter-friendly workspace.",
  },
  "/products": {
    title: "Products",
    subtitle: "Create and maintain SKU, barcode, price, and tax details.",
  },
  "/inventory": {
    title: "Inventory",
    subtitle: "Track available units and catch low-stock items early.",
  },
  "/purchase-orders": {
    title: "Purchase Orders",
    subtitle: "Create supplier orders and receive stock with batch details.",
  },
  "/masters": {
    title: "Masters",
    subtitle: "Customer and supplier records used across sales and purchasing.",
  },
  "/whatsapp": {
    title: "WhatsApp",
    subtitle: "Send receipts and customer messages, review log, and manage templates.",
  },
  "/reports": {
    title: "Reports",
    subtitle: "Sales, valuation, payment mix, profit, and aging summaries.",
  },
  "/users": {
    title: "Users",
    subtitle: "Invite teammates and control module-level access.",
  },
};

export function AppLayout() {
  const { pathname } = useLocation();
  const meta = titles[pathname] ?? titles["/"];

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
              end={link.to === "/"}
              className={({ isActive }) => (isActive ? "active" : undefined)}
            >
              <span className="nav-icon">{link.icon}</span>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-foot">
          <strong>Pushkar Singh</strong>
          <p>Admin · Store #01</p>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div>
            <h1>{meta.title}</h1>
            <p>{meta.subtitle}</p>
          </div>
          <div className="topbar-actions">
            <button className="btn btn-ghost" type="button">
              Shift open
            </button>
            <NavLink className="btn btn-ink" to="/login">
              Sign out
            </NavLink>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
