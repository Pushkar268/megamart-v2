import { useMemo, useState } from "react";
import { formatINR, products } from "../data/mock";

export function InventoryPage() {
  const [search, setSearch] = useState("");

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? products.filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
      : products;
    return [...list].sort((a, b) => a.stock - b.stock);
  }, [search]);

  return (
    <section className="panel panel-pad">
      <div className="toolbar">
        <div className="search">
          <span aria-hidden>⌕</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter inventory by product or SKU"
          />
        </div>
        <button className="btn btn-ghost" type="button">
          Post adjustment
        </button>
      </div>

      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Product</th>
              <th>SKU</th>
              <th>Available</th>
              <th>Unit cost</th>
              <th>Stock value</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{p.sku}</td>
                <td>{p.stock}</td>
                <td>{formatINR(p.cost)}</td>
                <td>{formatINR(p.cost * p.stock)}</td>
                <td>
                  <span className={p.stock < 20 ? "badge badge-warn" : "badge badge-ok"}>
                    {p.stock < 20 ? "Low stock" : "Healthy"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
