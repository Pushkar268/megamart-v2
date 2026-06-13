import { useState } from 'react';

type UserInfo = {
  id?: string;
  email: string;
  fullName: string;
  roleName?: string;
};

type Props = {
  user: UserInfo;
  onLogout: () => void;
  token?: string | null;
};

const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';

export default function UserMenu({ user, onLogout, token }: Props) {
  const [open, setOpen] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const initials = (user.fullName || user.email).slice(0, 1).toUpperCase();

  async function submitChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setMsg('');

    if (!token) {
      setMsg('Session missing. Please login again.');
      return;
    }
    if (newPassword.length < 8) {
      setMsg('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setMsg('New and confirm password do not match.');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${apiBase}/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'Failed to change password');

      setMsg('Password changed successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setShowPwd(false), 700);
    } catch (err: any) {
      setMsg(err?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="user-menu">
      <button className="avatar" onClick={() => setOpen((s) => !s)} title="User menu">
        {initials}
      </button>

      {open && (
        <div className="user-dropdown">
          <div className="user-name">{user.fullName}</div>
          <div className="user-email">{user.email}</div>
          <div className="user-role">{user.roleName || 'USER'}</div>

          <button
            className="user-action-btn"
            onClick={() => {
              setShowPwd(true);
              setOpen(false);
              setMsg('');
            }}
          >
            Change Password
          </button>

          <button className="logout-btn" onClick={onLogout}>
            Logout
          </button>
        </div>
      )}

      {showPwd && (
        <div className="modal-backdrop" onClick={() => setShowPwd(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3>Change Password</h3>
            <form onSubmit={submitChangePassword} className="pwd-form">
              <input
                type="password"
                placeholder="Current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
              <input
                type="password"
                placeholder="New password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <input
                type="password"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              {msg ? <div className="form-msg">{msg}</div> : null}
              <div className="modal-actions">
                <button type="button" onClick={() => setShowPwd(false)}>
                  Cancel
                </button>
                <button type="submit" disabled={loading}>
                  {loading ? 'Updating...' : 'Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

