import { useMemo, useState } from "react";
import { formatINR, inventoryValue, products, totalStock } from "../data/mock";

const reports = [
  { id: "sales", title: "Sales summary", desc: "Orders, items, tax, and discount totals" },
  { id: "low", title: "Low stock", desc: "Products that need replenishment" },
  { id: "valuation", title: "Inventory valuation", desc: "Current stock value at cost" },
  { id: "payment", title: "Payment mode summary", desc: "Cash, online, and other breakup" },
  { id: "pnl", title: "Profit and loss", desc: "Gross margin from sell vs cost" },
  { id: "aging", title: "Aging report", desc: "Days in store and slow movers" },
] as const;

type ReportId = (typeof reports)[number]["id"];

export function ReportsPage() {
  const [active, setActive] = useState<ReportId>("sales");

  const body = useMemo(() => {
    if (active === "low") {
      return products
        .filter((p) => p.stock < 20)
        .map((p) => ({ label: p.name, value: `${p.stock} units` }));
    }
    if (active === "valuation") {
      return [
        { label: "Total SKUs", value: String(products.length) },
        { label: "Stock units", value: String(totalStock()) },
        { label: "Inventory value", value: formatINR(inventoryValue()) },
      ];
    }
    if (active === "payment") {
      return [
        { label: "Cash", value: formatINR(18420) },
        { label: "Online", value: formatINR(12650) },
        { label: "Others", value: formatINR(2140) },
      ];
    }
    if (active === "pnl") {
      const sales = products.reduce((s, p) => s + p.price * 3, 0);
      const cost = products.reduce((s, p) => s + p.cost * 3, 0);
      return [
        { label: "Estimated sales", value: formatINR(sales) },
        { label: "Estimated cost", value: formatINR(cost) },
        { label: "Gross profit", value: formatINR(sales - cost) },
      ];
    }
    if (active === "aging") {
      return [
        { label: "Assam Tea 250g", value: "42 days" },
        { label: "Herbal Soap Pack", value: "28 days" },
        { label: "Mango Pickle 400g", value: "19 days" },
      ];
    }
    return [
      { label: "Total orders", value: "46" },
      { label: "Total items", value: "183" },
      { label: "Total sales", value: formatINR(33210) },
      { label: "Total tax", value: formatINR(1684) },
      { label: "Total discount", value: formatINR(920) },
    ];
  }, [active]);

  return (
    <>
      <div className="report-grid">
        {reports.map((report) => (
          <button
            key={report.id}
            type="button"
            className={`report-card${active === report.id ? " active" : ""}`}
            onClick={() => setActive(report.id)}
          >
            <strong>{report.title}</strong>
            <span>{report.desc}</span>
          </button>
        ))}
      </div>

      <section className="panel panel-pad">
        <div className="toolbar">
          <h2 className="section-title" style={{ margin: 0 }}>
            {reports.find((r) => r.id === active)?.title}
          </h2>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <input type="date" defaultValue="2026-07-01" />
            <input type="date" defaultValue="2026-07-31" />
          </div>
        </div>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Metric</th>
                <th>Value</th>
              </tr>
            </thead>
            <tbody>
              {body.map((row) => (
                <tr key={row.label}>
                  <td>{row.label}</td>
                  <td>{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
