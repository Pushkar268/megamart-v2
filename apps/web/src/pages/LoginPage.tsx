import { useState } from 'react';
import { apiFetch } from '../lib/api';

export default function LoginPage({
  onLogin,
}: {
  onLogin: (token: string, roleName: string, userInfo: { fullName: string; email: string; roleName: string }) => void;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [adminMode, setAdminMode] = useState(true);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const data = await apiFetch<{
        accessToken: string;
        user: { fullName: string; email: string; roleName: string };
      }>('/auth/login', {
        method: 'POST',
        json: true,
        body: JSON.stringify({ email, password }),
      });

      onLogin(data.accessToken, data.user.roleName, {
        fullName: data.user.fullName,
        email: data.user.email,
        roleName: data.user.roleName,
      });
    } catch (e: any) {
      setError(e?.message || 'Login failed');
    }
  };

  return (
    <div className="login-shell">
      <div className="login-hero">
        <div className="login-badge">{adminMode ? 'Admin Console' : 'Megamart Suite'}</div>
        <h1>Operate the store with speed and clarity.</h1>
        <p>Inventory, sales, barcodes, and reporting—all in one place.</p>
        <div className="login-highlights">
          <div>Barcode‑first checkout</div>
          <div>Live stock visibility</div>
          <div>Role‑based control</div>
        </div>
      </div>

      <div className="login-card">
        <h2>{adminMode ? 'Admin Sign in' : 'Sign in'}</h2>
        <p className="muted">Use your admin or staff credentials</p>

        {error && <div className="error">{error}</div>}

        <form onSubmit={handleLogin} className="form">
          <label>
            Email
            <input value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>

          <label>
            Password
            <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" />
          </label>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={adminMode}
              onChange={(e) => setAdminMode(e.target.checked)}
            />
            Admin mode
          </label>

          <button type="submit" className="primary-btn">Login</button>
        </form>

        <div className="login-foot">Need help? Contact your Admin.</div>
      </div>
    </div>
  );
}

