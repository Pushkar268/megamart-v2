import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import UserMenu from '../components/UserMenu';
import {
  getWhatsAppSettings,
  listWhatsAppMessages,
  saveWhatsAppSettings,
  sendWhatsAppText,
  type WhatsAppMessage,
  type WhatsAppSettings,
} from '../lib/whatsapp';

type UserInfo = {
  id?: string;
  fullName: string;
  email: string;
  roleName?: string;
};

type Props = {
  token: string;
  user: UserInfo;
  onLogout: () => void;
};

export default function WhatsAppPage({ token, user, onLogout }: Props) {
  const [messages, setMessages] = useState<WhatsAppMessage[]>(() => listWhatsAppMessages());
  const [settings, setSettings] = useState<WhatsAppSettings>(() => getWhatsAppSettings());
  const [tab, setTab] = useState<'compose' | 'log' | 'settings'>('compose');
  const [mobile, setMobile] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [message, setMessage] = useState(
    () => `${getWhatsAppSettings().defaultGreeting}\n\nHow can we help you today?`,
  );
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');

  const templates = useMemo(
    () => [
      {
        id: 'thanks',
        label: 'Thank you',
        text: `${settings.defaultGreeting}\nWe hope to see you again soon.`,
      },
      {
        id: 'ready',
        label: 'Order ready',
        text: `Hi! Your order at ${settings.storeDisplayName} is ready for pickup.`,
      },
      {
        id: 'offer',
        label: 'Store offer',
        text: `${settings.storeDisplayName}: Special offer running this week. Visit the store to know more!`,
      },
    ],
    [settings.defaultGreeting, settings.storeDisplayName],
  );

  function refreshLog() {
    setMessages(listWhatsAppMessages());
  }

  function onSend(event: FormEvent) {
    event.preventDefault();
    setError('');
    setOk('');
    const result = sendWhatsAppText({
      mobile,
      customerName,
      text: message.trim(),
      source: 'whatsapp-module',
    });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setOk(`WhatsApp opened for ${result.entry.to}`);
    refreshLog();
  }

  function onSaveSettings(event: FormEvent) {
    event.preventDefault();
    saveWhatsAppSettings(settings);
    setOk('WhatsApp settings saved.');
  }

  function resend(entry: WhatsAppMessage) {
    const result = sendWhatsAppText({
      mobile: entry.to,
      customerName: entry.customerName,
      text: entry.fullText,
      source: 'whatsapp-module',
      invoiceId: entry.invoiceId,
      pdfFilename: entry.pdfFilename,
    });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setOk(`Resent to ${entry.to}`);
    refreshLog();
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">WhatsApp</h1>
          <p className="page-subtitle">
            Client-side helper (opens WhatsApp). No server-side WhatsApp API — compose, PDF receipt sends, and local settings only.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <div className="top-links">
            <Link to="/sales">Sales</Link>
            <Link to="/sales-history">Sales History</Link>
          </div>
          <UserMenu user={user} token={token} onLogout={onLogout} />
        </div>
      </div>

      <div className="module-tabs" style={{ marginBottom: 12 }}>
        <button type="button" className={`tab${tab === 'compose' ? ' active' : ''}`} onClick={() => setTab('compose')}>
          Compose
        </button>
        <button type="button" className={`tab${tab === 'log' ? ' active' : ''}`} onClick={() => setTab('log')}>
          Message log
        </button>
        <button
          type="button"
          className={`tab${tab === 'settings' ? ' active' : ''}`}
          onClick={() => setTab('settings')}
        >
          Settings
        </button>
      </div>

      {error ? <div className="alert alert-error">{error}</div> : null}
      {ok ? <div className="alert alert-ok">{ok}</div> : null}

      {tab === 'compose' ? (
        <div className="grid grid-2">
          <section className="panel">
            <h3 style={{ marginTop: 0 }}>Send WhatsApp message</h3>
            <form className="grid" onSubmit={onSend}>
              <input
                placeholder="Customer name (optional)"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
              <input
                placeholder="Mobile number"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
              />
              <textarea rows={8} required value={message} onChange={(e) => setMessage(e.target.value)} />
              <button type="submit">Open WhatsApp</button>
            </form>
          </section>
          <section className="panel">
            <h3 style={{ marginTop: 0 }}>Templates</h3>
            <div className="card-list">
              {templates.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className="card-row"
                  style={{ textAlign: 'left', width: '100%' }}
                  onClick={() => setMessage(t.text)}
                >
                  <strong>{t.label}</strong>
                  <div style={{ color: 'var(--muted)', marginTop: 4 }}>{t.text}</div>
                </button>
              ))}
            </div>
            <p className="pay-hint" style={{ marginTop: 12 }}>
              Online sales auto-prepare PDF receipts for WhatsApp after PhonePe confirmation. Cash/Others
              use manual Print PDF from Sales.
            </p>
          </section>
        </div>
      ) : null}

      {tab === 'log' ? (
        <section className="panel">
          <div className="page-header" style={{ marginBottom: 8 }}>
            <h3 style={{ margin: 0 }}>Recent WhatsApp messages</h3>
            <button type="button" className="btn-secondary" onClick={refreshLog}>
              Refresh
            </button>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Customer</th>
                  <th>Mobile</th>
                  <th>Source</th>
                  <th>Invoice</th>
                  <th>PDF</th>
                  <th>Preview</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {messages.length === 0 ? (
                  <tr>
                    <td colSpan={8}>No WhatsApp messages yet.</td>
                  </tr>
                ) : (
                  messages.map((m) => (
                    <tr key={m.id}>
                      <td>{new Date(m.createdAt).toLocaleString('en-IN')}</td>
                      <td>{m.customerName}</td>
                      <td>{m.to}</td>
                      <td>{m.source}</td>
                      <td>{m.invoiceId || '—'}</td>
                      <td>{m.pdfFilename || '—'}</td>
                      <td>{m.preview}</td>
                      <td>
                        <button type="button" className="btn-secondary" onClick={() => resend(m)}>
                          Resend
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {tab === 'settings' ? (
        <section className="panel" style={{ maxWidth: 560 }}>
          <h3 style={{ marginTop: 0 }}>WhatsApp settings</h3>
          <form className="grid" onSubmit={onSaveSettings}>
            <label>
              Store display name
              <input
                value={settings.storeDisplayName}
                onChange={(e) => setSettings({ ...settings, storeDisplayName: e.target.value })}
              />
            </label>
            <label>
              Default greeting
              <textarea
                rows={3}
                value={settings.defaultGreeting}
                onChange={(e) => setSettings({ ...settings, defaultGreeting: e.target.value })}
              />
            </label>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                type="checkbox"
                checked={settings.autoSendOnOnlinePayment}
                onChange={(e) => setSettings({ ...settings, autoSendOnOnlinePayment: e.target.checked })}
              />
              Auto-send PDF receipt after successful online (PhonePe) payment
            </label>
            <button type="submit">Save settings</button>
          </form>
        </section>
      ) : null}
    </div>
  );
}
