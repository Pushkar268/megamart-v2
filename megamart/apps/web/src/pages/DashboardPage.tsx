import { formatINR, inventoryValue, products, purchaseOrders, totalStock } from "../data/mock";

export function DashboardPage() {
  const lowStock = products.filter((p) => p.stock < 20).length;
  const openPOs = purchaseOrders.filter((p) => p.status !== "RECEIVED").length;

  return (
    <>
      <div className="stats">
        <article className="stat-card">
          <p className="stat-label">Total products</p>
          <p className="stat-value">{products.length}</p>
          <p className="stat-meta">Active catalog items</p>
        </article>
        <article className="stat-card">
          <p className="stat-label">Stock units</p>
          <p className="stat-value">{totalStock()}</p>
          <p className="stat-meta">{lowStock} items below threshold</p>
        </article>
        <article className="stat-card">
          <p className="stat-label">Inventory value</p>
          <p className="stat-value">{formatINR(inventoryValue())}</p>
          <p className="stat-meta">{openPOs} purchase orders in progress</p>
        </article>
      </div>

      <div className="grid-2">
        <section className="panel panel-pad">
          <h2 className="section-title">Low stock watch</h2>
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Qty</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {products
                  .filter((p) => p.stock < 40)
                  .sort((a, b) => a.stock - b.stock)
                  .map((p) => (
                    <tr key={p.id}>
                      <td>{p.name}</td>
                      <td>{p.sku}</td>
                      <td>{p.stock}</td>
                      <td>
                        <span className={p.stock < 20 ? "badge badge-warn" : "badge badge-info"}>
                          {p.stock < 20 ? "Reorder" : "Watch"}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel panel-pad">
          <h2 className="section-title">Today’s counter tips</h2>
          <div className="access-grid">
            <div className="access-row">
              <div>
                <strong>Prefer barcode first</strong>
                <p style={{ margin: "0.2rem 0 0", color: "var(--muted)", fontSize: "0.85rem" }}>
                  Keep the sales scan field focused for faster billing.
                </p>
              </div>
            </div>
            <div className="access-row">
              <div>
                <strong>Capture customer mobile</strong>
                <p style={{ margin: "0.2rem 0 0", color: "var(--muted)", fontSize: "0.85rem" }}>
                  Repeat buyers auto-fill from masters during checkout.
                </p>
              </div>
            </div>
            <div className="access-row">
              <div>
                <strong>Receive POs with batch data</strong>
                <p style={{ margin: "0.2rem 0 0", color: "var(--muted)", fontSize: "0.85rem" }}>
                  Expiry and batch tracking keeps aging reports accurate.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
