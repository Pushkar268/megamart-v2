import { FormEvent, useState } from "react";
import { customers as seedCustomers, suppliers as seedSuppliers, type Customer, type Supplier } from "../data/mock";

export function MastersPage() {
  const [tab, setTab] = useState<"customers" | "suppliers">("customers");
  const [customers, setCustomers] = useState<Customer[]>(seedCustomers);
  const [suppliers, setSuppliers] = useState<Supplier[]>(seedSuppliers);
  const [customerForm, setCustomerForm] = useState({ name: "", mobile: "" });
  const [supplierForm, setSupplierForm] = useState({
    name: "",
    mobile: "",
    address: "",
    gst: "",
  });

  function addCustomer(event: FormEvent) {
    event.preventDefault();
    setCustomers((prev) => [
      { id: `c${Date.now()}`, name: customerForm.name.trim(), mobile: customerForm.mobile.trim() },
      ...prev,
    ]);
    setCustomerForm({ name: "", mobile: "" });
  }

  function addSupplier(event: FormEvent) {
    event.preventDefault();
    setSuppliers((prev) => [
      {
        id: `s${Date.now()}`,
        name: supplierForm.name.trim(),
        mobile: supplierForm.mobile.trim(),
        address: supplierForm.address.trim(),
        gst: supplierForm.gst.trim(),
      },
      ...prev,
    ]);
    setSupplierForm({ name: "", mobile: "", address: "", gst: "" });
  }

  return (
    <>
      <div className="tabs">
        <button
          type="button"
          className={`tab${tab === "customers" ? " active" : ""}`}
          onClick={() => setTab("customers")}
        >
          Customer master
        </button>
        <button
          type="button"
          className={`tab${tab === "suppliers" ? " active" : ""}`}
          onClick={() => setTab("suppliers")}
        >
          Supplier master
        </button>
      </div>

      {tab === "customers" ? (
        <div className="grid-2">
          <section className="panel panel-pad">
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Mobile</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((c) => (
                    <tr key={c.id}>
                      <td>{c.name}</td>
                      <td>{c.mobile || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <section className="panel panel-pad">
            <h2 className="section-title">Add customer</h2>
            <form className="grid-form" onSubmit={addCustomer}>
              <div className="field">
                <label htmlFor="cname">Customer name</label>
                <input
                  id="cname"
                  required
                  value={customerForm.name}
                  onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="cmobile">Mobile</label>
                <input
                  id="cmobile"
                  value={customerForm.mobile}
                  onChange={(e) => setCustomerForm({ ...customerForm, mobile: e.target.value })}
                />
              </div>
              <div style={{ gridColumn: "1 / -1" }}>
                <button className="btn btn-primary" type="submit">
                  Save customer
                </button>
              </div>
            </form>
          </section>
        </div>
      ) : (
        <div className="grid-2">
          <section className="panel panel-pad">
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th>Supplier</th>
                    <th>Contact</th>
                    <th>GST</th>
                  </tr>
                </thead>
                <tbody>
                  {suppliers.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <strong>{s.name}</strong>
                        <div style={{ color: "var(--muted)", fontSize: "0.8rem" }}>{s.address}</div>
                      </td>
                      <td>{s.mobile}</td>
                      <td>{s.gst}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <section className="panel panel-pad">
            <h2 className="section-title">Add supplier</h2>
            <form className="grid-form" onSubmit={addSupplier}>
              <div className="field">
                <label htmlFor="sname">Supplier name</label>
                <input
                  id="sname"
                  required
                  value={supplierForm.name}
                  onChange={(e) => setSupplierForm({ ...supplierForm, name: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="smobile">Contact number</label>
                <input
                  id="smobile"
                  value={supplierForm.mobile}
                  onChange={(e) => setSupplierForm({ ...supplierForm, mobile: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="saddress">Address</label>
                <input
                  id="saddress"
                  value={supplierForm.address}
                  onChange={(e) => setSupplierForm({ ...supplierForm, address: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="sgst">GST number</label>
                <input
                  id="sgst"
                  value={supplierForm.gst}
                  onChange={(e) => setSupplierForm({ ...supplierForm, gst: e.target.value })}
                />
              </div>
              <div style={{ gridColumn: "1 / -1" }}>
                <button className="btn btn-primary" type="submit">
                  Save supplier
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </>
  );
}
