import { useEffect, useState } from 'react';
import UserMenu from '../components/UserMenu';

type UserInfo = {
  id?: string;
  fullName: string;
  email: string;
  roleName?: string;
};

type Customer = {
  id: string;
  name: string;
  mobile: string;
};

type Supplier = {
  id: string;
  name: string;
  contactNo: string;
  address?: string | null;
  gstNo?: string | null;
};

type Props = {
  token: string;
  user: UserInfo;
  onLogout: () => void;
};

const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';

export default function MastersPage({ token, user, onLogout }: Props) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');

  const [customerName, setCustomerName] = useState('');
  const [customerMobile, setCustomerMobile] = useState('');

  const [supplierName, setSupplierName] = useState('');
  const [supplierContactNo, setSupplierContactNo] = useState('');
  const [supplierAddress, setSupplierAddress] = useState('');
  const [supplierGstNo, setSupplierGstNo] = useState('');

  const authHeaders: HeadersInit = {
    Authorization: `Bearer ${token}`,
  };

  useEffect(() => {
    void loadAll();
  }, []);

  async function loadAll() {
    setError('');
    setOk('');
    try {
      const [cRes, sRes] = await Promise.all([
        fetch(`${apiBase}/customers`, { headers: authHeaders }),
        fetch(`${apiBase}/suppliers`, { headers: authHeaders }),
      ]);

      const cData = await cRes.json().catch(() => []);
      const sData = await sRes.json().catch(() => []);

      if (!cRes.ok) throw new Error(cData?.message || 'Failed to load customers');
      if (!sRes.ok) throw new Error(sData?.message || 'Failed to load suppliers');

      setCustomers(Array.isArray(cData) ? cData : []);
      setSuppliers(Array.isArray(sData) ? sData : []);
    } catch (e: any) {
      setError(e?.message || 'Failed to load masters');
    }
  }

  async function createCustomer() {
    setError('');
    setOk('');
    try {
      const mobile = customerMobile.replace(/\D/g, '');
      if (!customerName.trim()) throw new Error('Customer name is required');
      if (!mobile) throw new Error('Customer mobile is required');

      const res = await fetch(`${apiBase}/customers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          name: customerName.trim(),
          mobile,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Failed to create customer');

      setCustomerName('');
      setCustomerMobile('');
      setOk('Customer created');
      await loadAll();
    } catch (e: any) {
      setError(e?.message || 'Failed to create customer');
    }
  }

  async function createSupplier() {
    setError('');
    setOk('');
    try {
      if (!supplierName.trim()) throw new Error('Supplier name is required');
      if (!supplierContactNo.trim()) throw new Error('Supplier contact no is required');

      const res = await fetch(`${apiBase}/suppliers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          name: supplierName.trim(),
          contactNo: supplierContactNo.trim(),
          address: supplierAddress.trim() || undefined,
          gstNo: supplierGstNo.trim() || undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Failed to create supplier');

      setSupplierName('');
      setSupplierContactNo('');
      setSupplierAddress('');
      setSupplierGstNo('');
      setOk('Supplier created');
      await loadAll();
    } catch (e: any) {
      setError(e?.message || 'Failed to create supplier');
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Masters</h1>
          <p className="page-subtitle">Customer Master and Supplier Master</p>
        </div>
        <UserMenu user={user} token={token} onLogout={onLogout} />
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}
      {ok ? <div className="alert alert-ok">{ok}</div> : null}

      <div className="grid grid-2" style={{ marginTop: 12 }}>
        <section className="panel">
          <h3 style={{ marginTop: 0 }}>Customer Master</h3>
          <div className="grid" style={{ gap: 8 }}>
            <input
              placeholder="Customer Name"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />
            <input
              placeholder="Mobile Number"
              value={customerMobile}
              onChange={(e) => setCustomerMobile(e.target.value)}
            />
            <button onClick={() => void createCustomer()}>Save Customer</button>
          </div>

          <h4 style={{ marginTop: 14 }}>Customers</h4>
          <div className="card-list" style={{ maxHeight: 260, overflow: 'auto' }}>
            {customers.length === 0 ? <div style={{ color: 'var(--muted)' }}>No customers yet.</div> : null}
            {customers.map((c) => (
              <div key={c.id} className="card-row">
                <div style={{ fontWeight: 700 }}>{c.name}</div>
                <div style={{ color: 'var(--muted)' }}>{c.mobile}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="panel">
          <h3 style={{ marginTop: 0 }}>Supplier Master</h3>
          <div className="grid" style={{ gap: 8 }}>
            <input
              placeholder="Supplier Name"
              value={supplierName}
              onChange={(e) => setSupplierName(e.target.value)}
            />
            <input
              placeholder="Contact Number"
              value={supplierContactNo}
              onChange={(e) => setSupplierContactNo(e.target.value)}
            />
            <input
              placeholder="Address"
              value={supplierAddress}
              onChange={(e) => setSupplierAddress(e.target.value)}
            />
            <input
              placeholder="GST Number"
              value={supplierGstNo}
              onChange={(e) => setSupplierGstNo(e.target.value)}
            />
            <button onClick={() => void createSupplier()}>Save Supplier</button>
          </div>

          <h4 style={{ marginTop: 14 }}>Suppliers</h4>
          <div className="card-list" style={{ maxHeight: 260, overflow: 'auto' }}>
            {suppliers.length === 0 ? <div style={{ color: 'var(--muted)' }}>No suppliers yet.</div> : null}
            {suppliers.map((s) => (
              <div key={s.id} className="card-row">
                <div style={{ fontWeight: 700 }}>{s.name}</div>
                <div style={{ color: 'var(--muted)' }}>{s.contactNo}</div>
                <div style={{ color: 'var(--muted)' }}>{s.address || '-'}</div>
                <div style={{ color: 'var(--muted)' }}>{s.gstNo || '-'}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
