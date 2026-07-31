import { FormEvent, useMemo, useState } from "react";
import { formatINR, products as seedProducts, type Product } from "../data/mock";

export function ProductsPage() {
  const [items, setItems] = useState<Product[]>(seedProducts);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    sku: "",
    name: "",
    barcode: "",
    price: "",
    cost: "",
    tax: "5",
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.barcode.includes(q),
    );
  }, [items, search]);

  function onCreate(event: FormEvent) {
    event.preventDefault();
    const next: Product = {
      id: `p${Date.now()}`,
      sku: form.sku.trim(),
      name: form.name.trim(),
      barcode: form.barcode.trim(),
      price: Number(form.price) || 0,
      cost: Number(form.cost) || 0,
      tax: Number(form.tax) || 0,
      stock: 0,
    };
    setItems((prev) => [next, ...prev]);
    setForm({ sku: "", name: "", barcode: "", price: "", cost: "", tax: "5" });
  }

  return (
    <div className="grid-2">
      <section className="panel panel-pad">
        <div className="toolbar">
          <div className="search">
            <span aria-hidden>⌕</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, SKU, or barcode"
            />
          </div>
        </div>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Barcode</th>
                <th>Price</th>
                <th>Tax</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>{p.sku}</td>
                  <td>{p.barcode}</td>
                  <td>{formatINR(p.price)}</td>
                  <td>{p.tax}%</td>
                  <td>
                    <button className="btn btn-ghost" type="button">
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel panel-pad">
        <h2 className="section-title">Create product</h2>
        <form className="grid-form" onSubmit={onCreate}>
          <div className="field">
            <label htmlFor="sku">SKU</label>
            <input id="sku" required value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="pname">Product name</label>
            <input id="pname" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="barcode">Barcode</label>
            <input
              id="barcode"
              required
              value={form.barcode}
              onChange={(e) => setForm({ ...form, barcode: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="tax">Tax %</label>
            <input
              id="tax"
              type="number"
              min={0}
              value={form.tax}
              onChange={(e) => setForm({ ...form, tax: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="price">Selling price</label>
            <input
              id="price"
              type="number"
              min={0}
              required
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="cost">Cost</label>
            <input
              id="cost"
              type="number"
              min={0}
              required
              value={form.cost}
              onChange={(e) => setForm({ ...form, cost: e.target.value })}
            />
          </div>
          <div style={{ gridColumn: "1 / -1" }}>
            <button className="btn btn-primary" type="submit">
              Create product
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
