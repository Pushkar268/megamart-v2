import { FormEvent, useState } from "react";
import { formatINR, products, purchaseOrders as seedPOs, suppliers, type PurchaseOrder } from "../data/mock";

export function PurchaseOrdersPage() {
  const [orders, setOrders] = useState<PurchaseOrder[]>(seedPOs);
  const [mode, setMode] = useState<"list" | "create" | "receive">("list");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [supplierName, setSupplierName] = useState(suppliers[0]?.name ?? "");
  const [lineProduct, setLineProduct] = useState(products[0]?.id ?? "");
  const [lineQty, setLineQty] = useState("10");
  const [lineCost, setLineCost] = useState(String(products[0]?.cost ?? 0));
  const [receive, setReceive] = useState({
    batch: "",
    production: "",
    expiry: "",
    qty: "",
    unitCost: "",
  });

  function createPO(event: FormEvent) {
    event.preventDefault();
    const product = products.find((p) => p.id === lineProduct);
    const qty = Number(lineQty) || 0;
    const cost = Number(lineCost) || 0;
    const next: PurchaseOrder = {
      id: `PO-${1043 + orders.length}`,
      supplier: supplierName,
      items: 1,
      total: qty * cost,
      status: "SENT",
      date: new Date().toISOString().slice(0, 10),
    };
    setOrders((prev) => [next, ...prev]);
    setMode("list");
    void product;
  }

  function submitReceive(event: FormEvent) {
    event.preventDefault();
    if (!activeId) return;
    setOrders((prev) =>
      prev.map((po) => (po.id === activeId ? { ...po, status: "RECEIVED" } : po)),
    );
    setMode("list");
    setActiveId(null);
  }

  const statusClass = (status: PurchaseOrder["status"]) => {
    if (status === "RECEIVED") return "badge badge-ok";
    if (status === "PARTIALLY_RECEIVED") return "badge badge-warn";
    return "badge badge-info";
  };

  if (mode === "create") {
    return (
      <section className="panel panel-pad">
        <div className="toolbar">
          <h2 className="section-title" style={{ margin: 0 }}>
            Create purchase order
          </h2>
          <button className="btn btn-ghost" type="button" onClick={() => setMode("list")}>
            Back
          </button>
        </div>
        <form className="grid-form" onSubmit={createPO}>
          <div className="field">
            <label htmlFor="supplier">Supplier</label>
            <select id="supplier" value={supplierName} onChange={(e) => setSupplierName(e.target.value)}>
              {suppliers.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="product">Product</label>
            <select
              id="product"
              value={lineProduct}
              onChange={(e) => {
                setLineProduct(e.target.value);
                const p = products.find((x) => x.id === e.target.value);
                if (p) setLineCost(String(p.cost));
              }}
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="qty">Quantity</label>
            <input id="qty" type="number" min={1} value={lineQty} onChange={(e) => setLineQty(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="ucost">Unit cost</label>
            <input
              id="ucost"
              type="number"
              min={0}
              value={lineCost}
              onChange={(e) => setLineCost(e.target.value)}
            />
          </div>
          <div style={{ gridColumn: "1 / -1" }}>
            <button className="btn btn-primary" type="submit">
              Create PO
            </button>
          </div>
        </form>
      </section>
    );
  }

  if (mode === "receive") {
    return (
      <section className="panel panel-pad">
        <div className="toolbar">
          <h2 className="section-title" style={{ margin: 0 }}>
            Receive {activeId}
          </h2>
          <button className="btn btn-ghost" type="button" onClick={() => setMode("list")}>
            Back
          </button>
        </div>
        <form className="grid-form" onSubmit={submitReceive}>
          <div className="field">
            <label htmlFor="batch">Batch no</label>
            <input
              id="batch"
              required
              value={receive.batch}
              onChange={(e) => setReceive({ ...receive, batch: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="qtyr">Quantity received</label>
            <input
              id="qtyr"
              type="number"
              min={1}
              required
              value={receive.qty}
              onChange={(e) => setReceive({ ...receive, qty: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="prod">Production date</label>
            <input
              id="prod"
              type="date"
              value={receive.production}
              onChange={(e) => setReceive({ ...receive, production: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="expiry">Expiry date</label>
            <input
              id="expiry"
              type="date"
              value={receive.expiry}
              onChange={(e) => setReceive({ ...receive, expiry: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="rcost">Unit cost</label>
            <input
              id="rcost"
              type="number"
              min={0}
              value={receive.unitCost}
              onChange={(e) => setReceive({ ...receive, unitCost: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Total cost</label>
            <input
              readOnly
              value={formatINR((Number(receive.qty) || 0) * (Number(receive.unitCost) || 0))}
            />
          </div>
          <div style={{ gridColumn: "1 / -1" }}>
            <button className="btn btn-primary" type="submit">
              Confirm receive
            </button>
          </div>
        </form>
      </section>
    );
  }

  return (
    <section className="panel panel-pad">
      <div className="toolbar">
        <p style={{ margin: 0, color: "var(--muted)" }}>Supplier orders and receiving workflow</p>
        <button className="btn btn-primary" type="button" onClick={() => setMode("create")}>
          Create PO
        </button>
      </div>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>PO</th>
              <th>Supplier</th>
              <th>Date</th>
              <th>Items</th>
              <th>Total</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {orders.map((po) => (
              <tr key={po.id}>
                <td>{po.id}</td>
                <td>{po.supplier}</td>
                <td>{po.date}</td>
                <td>{po.items}</td>
                <td>{formatINR(po.total)}</td>
                <td>
                  <span className={statusClass(po.status)}>{po.status.replaceAll("_", " ")}</span>
                </td>
                <td>
                  {po.status !== "RECEIVED" && (
                    <button
                      className="btn btn-ghost"
                      type="button"
                      onClick={() => {
                        setActiveId(po.id);
                        setMode("receive");
                      }}
                    >
                      Receive
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
