import { FormEvent, useMemo, useState } from "react";
import {
  getWhatsAppSettings,
  listWhatsAppMessages,
  saveWhatsAppSettings,
  sendWhatsAppText,
  type WhatsAppMessage,
  type WhatsAppSettings,
} from "../lib/whatsapp";
import { formatINR } from "../lib/payments";

export function WhatsAppPage() {
  const [messages, setMessages] = useState<WhatsAppMessage[]>(() => listWhatsAppMessages());
  const [settings, setSettings] = useState<WhatsAppSettings>(() => getWhatsAppSettings());
  const [tab, setTab] = useState<"compose" | "log" | "settings">("compose");
  const [mobile, setMobile] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [message, setMessage] = useState(
    () => `${getWhatsAppSettings().defaultGreeting}\n\nHow can we help you today?`,
  );
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  const templates = useMemo(
    () => [
      {
        id: "thanks",
        label: "Thank you",
        text: `${settings.defaultGreeting}\nWe hope to see you again soon.`,
      },
      {
        id: "ready",
        label: "Order ready",
        text: `Hi! Your order at ${settings.storeDisplayName} is ready for pickup.`,
      },
      {
        id: "offer",
        label: "Store offer",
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
    setError("");
    setOk("");
    const result = sendWhatsAppText({
      mobile,
      customerName,
      text: message.trim(),
      source: "whatsapp-module",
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
    setOk("WhatsApp settings saved.");
  }

  function resend(entry: WhatsAppMessage) {
    const result = sendWhatsAppText({
      mobile: entry.to,
      customerName: entry.customerName,
      text: entry.fullText,
      source: "whatsapp-module",
      invoiceId: entry.invoiceId,
    });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setOk(`Resent to ${entry.to}`);
    refreshLog();
  }

  return (
    <>
      <div className="tabs">
        <button
          type="button"
          className={`tab${tab === "compose" ? " active" : ""}`}
          onClick={() => setTab("compose")}
        >
          Compose
        </button>
        <button type="button" className={`tab${tab === "log" ? " active" : ""}`} onClick={() => setTab("log")}>
          Message log
        </button>
        <button
          type="button"
          className={`tab${tab === "settings" ? " active" : ""}`}
          onClick={() => setTab("settings")}
        >
          Settings
        </button>
      </div>

      {error ? <div className="form-error" style={{ marginBottom: "1rem" }}>{error}</div> : null}
      {ok ? <div className="form-ok" style={{ marginBottom: "1rem" }}>{ok}</div> : null}

      {tab === "compose" && (
        <div className="grid-2">
          <section className="panel panel-pad">
            <h2 className="section-title">Send WhatsApp message</h2>
            <form className="grid-form" onSubmit={onSend}>
              <div className="field">
                <label htmlFor="wa-name">Customer name</label>
                <input
                  id="wa-name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Optional"
                />
              </div>
              <div className="field">
                <label htmlFor="wa-mobile">Mobile number</label>
                <input
                  id="wa-mobile"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="10-digit mobile"
                />
              </div>
              <div className="field" style={{ gridColumn: "1 / -1" }}>
                <label htmlFor="wa-message">Message</label>
                <textarea
                  id="wa-message"
                  required
                  rows={8}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>
              <div style={{ gridColumn: "1 / -1" }}>
                <button className="btn btn-primary" type="submit">
                  Open WhatsApp
                </button>
              </div>
            </form>
          </section>

          <section className="panel panel-pad">
            <h2 className="section-title">Templates</h2>
            <div className="access-grid">
              {templates.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className="access-row wa-template"
                  onClick={() => setMessage(t.text)}
                >
                  <div>
                    <strong>{t.label}</strong>
                    <p style={{ margin: "0.25rem 0 0", color: "var(--muted)", fontSize: "0.82rem" }}>
                      {t.text}
                    </p>
                  </div>
                </button>
              ))}
            </div>
            <p className="pay-hint" style={{ marginTop: "1rem" }}>
              Sales receipts are generated as PDF. Online payment auto-opens WhatsApp with the PDF
              flow; Cash / Others use manual Print PDF from the receipt.
            </p>
          </section>
        </div>
      )}

      {tab === "log" && (
        <section className="panel panel-pad">
          <div className="toolbar">
            <h2 className="section-title" style={{ margin: 0 }}>
              Recent WhatsApp messages
            </h2>
            <button className="btn btn-ghost" type="button" onClick={refreshLog}>
              Refresh
            </button>
          </div>
          <div className="table-wrap">
            <table className="data">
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
                    <td colSpan={8}>
                      <div className="empty">No WhatsApp messages yet.</div>
                    </td>
                  </tr>
                ) : (
                  messages.map((m) => (
                    <tr key={m.id}>
                      <td>{new Date(m.createdAt).toLocaleString("en-IN")}</td>
                      <td>{m.customerName}</td>
                      <td>{m.to}</td>
                      <td>
                        <span className="badge badge-info">{m.source}</span>
                      </td>
                      <td>{m.invoiceId || "—"}</td>
                      <td>{m.pdfFilename || "—"}</td>
                      <td>{m.preview}</td>
                      <td>
                        <button className="btn btn-ghost" type="button" onClick={() => resend(m)}>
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
      )}

      {tab === "settings" && (
        <section className="panel panel-pad" style={{ maxWidth: 560 }}>
          <h2 className="section-title">WhatsApp settings</h2>
          <form className="grid-form" onSubmit={onSaveSettings}>
            <div className="field" style={{ gridColumn: "1 / -1" }}>
              <label htmlFor="store-name">Store display name</label>
              <input
                id="store-name"
                value={settings.storeDisplayName}
                onChange={(e) => setSettings({ ...settings, storeDisplayName: e.target.value })}
              />
            </div>
            <div className="field" style={{ gridColumn: "1 / -1" }}>
              <label htmlFor="greeting">Default greeting</label>
              <textarea
                id="greeting"
                rows={3}
                value={settings.defaultGreeting}
                onChange={(e) => setSettings({ ...settings, defaultGreeting: e.target.value })}
              />
            </div>
            <label className="wa-check" style={{ gridColumn: "1 / -1" }}>
              <input
                type="checkbox"
                checked={settings.autoSendOnOnlinePayment}
                onChange={(e) =>
                  setSettings({ ...settings, autoSendOnOnlinePayment: e.target.checked })
                }
              />
              Auto-send PDF receipt on successful online (PhonePe) payment
            </label>
            <div style={{ gridColumn: "1 / -1" }}>
              <button className="btn btn-primary" type="submit">
                Save settings
              </button>
            </div>
          </form>
          <p className="pay-hint">
            WhatsApp cannot attach files via `wa.me` alone. MegaMart downloads/shares the PDF, then
            opens WhatsApp Business so staff can attach it in one tap. Sample: {formatINR(100)}.
          </p>
        </section>
      )}
    </>
  );
}
