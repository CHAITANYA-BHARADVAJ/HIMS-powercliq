import { useCallback, useEffect, useState } from "react";
import { StatusBadge } from "../components/common/StatusBadge";
import { api } from "../services/api";

const DEFAULT_PORTAL_COLLECTOR_UUID = "b0000000-0000-0000-0000-000000000001";

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function PaymentLinkPage({ invoiceId, navigate }) {
  const params = new URLSearchParams(window.location.search);
  const portalToken = params.get("token") || null;

  const [invoice, setInvoice] = useState(null);
  const [gateway, setGateway] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [method, setMethod] = useState("upi");
  const [referenceNo, setReferenceNo] = useState("");
  const [message, setMessage] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [inv, gw] = await Promise.all([
        api.getInvoiceById(invoiceId, portalToken),
        api.getGatewayStatus().catch(() => null),
      ]);
      setInvoice(inv);
      setGateway(gw);
    } catch (err) {
      setMessage({ text: err.message || "Unable to load invoice.", err: true });
    } finally {
      setLoading(false);
    }
  }, [invoiceId, portalToken]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const balanceDue = Number(
    invoice?.summary?.balance_due ?? invoice?.balance_due ?? 0
  );
  const totalAmount = Number(
    invoice?.summary?.total ?? invoice?.total_amount ?? 0
  );
  const canPay =
    (invoice?.status === "issued" || invoice?.status === "partially_paid") &&
    balanceDue > 0;

  async function handlePayNow() {
    if (!canPay) return;
    setMessage(null);
    setPaying(true);
    try {
      if (gateway?.serverVerified) {
        const loaded = await loadRazorpayScript();
        if (loaded && window.Razorpay) {
          const order = await api.createRazorpayOrder(
            invoice.id,
            balanceDue,
            portalToken
          );
          const rzp = new window.Razorpay({
            key: order.keyId,
            amount: order.amountInPaise,
            currency: order.currency,
            name: "PCT-HIMS",
            description: `Invoice ${String(invoice.id).slice(0, 8)}`,
            order_id: order.orderId,
            handler: async (res) => {
              try {
                await api.verifyRazorpayPayment(
                  invoice.id,
                  {
                    razorpayOrderId: res.razorpay_order_id,
                    razorpayPaymentId: res.razorpay_payment_id,
                    razorpaySignature: res.razorpay_signature,
                    collected_by: DEFAULT_PORTAL_COLLECTOR_UUID,
                  },
                  portalToken
                );
                setMessage({ text: "Payment verified and recorded!", err: false });
                loadData();
              } catch (verErr) {
                setMessage({
                  text: verErr.message || "Payment verification failed.",
                  err: true,
                });
              } finally {
                setPaying(false);
              }
            },
            modal: {
              ondismiss: () => setPaying(false),
            },
          });
          rzp.open();
          return;
        }
      }

      // Fallback / Demo settlement (or if Razorpay script blocked)
      await api.recordPayment(
        invoice.id,
        {
          amount: balanceDue,
          method,
          reference_no: referenceNo.trim() || `PORTAL-${Date.now()}`,
          collected_by: DEFAULT_PORTAL_COLLECTOR_UUID,
        },
        portalToken
      );
      setMessage({ text: "Payment recorded successfully!", err: false });
      loadData();
    } catch (err) {
      setMessage({ text: err.message || "Payment failed.", err: true });
    } finally {
      setPaying(false);
    }
  }

  return (
    <div className="auth-page-wrap">
      <div className="auth-card" style={{ maxWidth: 560 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div className="brand-mark-box is-teal">+</div>
            <div className="sidebar-brand-text">
              <strong>PCT-HIMS</strong>
              <small>Online Bill Payment</small>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-xs btn-outline"
            onClick={() => navigate("/")}
          >
            ← Home
          </button>
        </div>

        {message && (
          <div className={`alert-banner ${message.err ? "is-err" : "is-ok"}`}>
            {message.text}
          </div>
        )}

        {loading ? (
          <div className="empty-state">Loading invoice details...</div>
        ) : !invoice ? (
          <div className="empty-state">Invoice not found or invalid payment link.</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 18 }}>
                  Invoice #{String(invoice.id).slice(0, 8)}
                </h2>
                <div className="sub-detail">
                  Patient: {invoice.patient?.first_name} {invoice.patient?.last_name} (
                  {invoice.patient?.uhid}) · Visit: {invoice.visit_date}
                </div>
              </div>
              <StatusBadge status={invoice.status} />
            </div>

            {invoice.line_items?.length > 0 && (
              <div className="table-wrapper">
                <table className="hims-table">
                  <thead>
                    <tr>
                      <th>Description</th>
                      <th>Qty</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoice.line_items.map((item) => (
                      <tr key={item.id}>
                        <td>{item.description}</td>
                        <td>{item.quantity}</td>
                        <td>₹{Number(item.line_total ?? item.unit_price * item.quantity).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div
              style={{
                padding: 14,
                borderRadius: "var(--radius-md)",
                background: "var(--bg-subtle)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <div className="sub-detail">Total: ₹{totalAmount.toFixed(2)}</div>
                <strong style={{ fontSize: 18 }}>Balance Due: ₹{balanceDue.toFixed(2)}</strong>
              </div>
              {gateway && (
                <span className="role-badge is-teal">
                  Gateway: {gateway.mode}
                </span>
              )}
            </div>

            {canPay && (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {!gateway?.serverVerified && (
                  <div className="form-grid">
                    <div className="field-group">
                      <label className="field-label">Method</label>
                      <select value={method} onChange={(e) => setMethod(e.target.value)}>
                        <option value="upi">UPI</option>
                        <option value="card">Card</option>
                      </select>
                    </div>
                    <div className="field-group">
                      <label className="field-label">Reference No.</label>
                      <input
                        value={referenceNo}
                        onChange={(e) => setReferenceNo(e.target.value)}
                        placeholder="UPI / Card ref"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  className="btn btn-teal btn-lg"
                  disabled={paying}
                  onClick={handlePayNow}
                >
                  {paying ? "Processing Payment..." : `Pay ₹${balanceDue.toFixed(2)} Now`}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
