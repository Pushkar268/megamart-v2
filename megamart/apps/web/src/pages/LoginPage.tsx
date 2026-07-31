import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@megamart.local");
  const [password, setPassword] = useState("demo");

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    navigate("/");
  }

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={onSubmit}>
        <div className="brand">
          <div className="brand-mark">M</div>
          <div className="brand-text">
            <strong>MegaMart</strong>
            <span>Sign in to continue</span>
          </div>
        </div>

        <h1>Welcome back</h1>
        <p>Run billing, stock, and purchasing from one retail console.</p>

        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            required
          />
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </div>

        <button className="btn btn-primary" type="submit">
          Login
        </button>
        <p className="hint">Demo UI — any credentials continue to the app.</p>
      </form>
    </div>
  );
}
