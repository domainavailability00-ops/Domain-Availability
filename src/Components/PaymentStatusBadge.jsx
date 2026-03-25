// src/Components/PaymentStatusBadge.jsx
// ── এই component customer এর Orders page এ import করো ──
// Usage: <PaymentStatusBadge order={order} />

import React from "react";

const PAYMENT_COLORS = {
  BKASH:  { color: "#E2136E", bg: "#fff0f6", border: "#F5B8D8", name: "bKash" },
  NAGAD:  { color: "#F4821F", bg: "#fff7f0", border: "#fddbb4", name: "Nagad" },
  ROCKET: { color: "#8B1FA9", bg: "#faf0ff", border: "#DBAEF0", name: "Rocket" },
  COD:    { color: "#374151", bg: "#f9fafb", border: "#e5e7eb", name: "Cash on Delivery" },
};

const CSS = `
.psb-wrap {
  margin-top: 10px;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid #f0f0f0;
  font-family: inherit;
}
.psb-head {
  padding: 9px 14px;
  display: flex; align-items: center; gap: 8px;
  font-size: 10px; font-weight: 600; letter-spacing: .14em; text-transform: uppercase;
  color: #999; background: #fafaf8; border-bottom: 1px solid #f0f0f0;
}
.psb-body { padding: 12px 14px; display: flex; flex-direction: column; gap: 6px; }
.psb-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.psb-lbl { font-size: 9px; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; color: #c0c0c0; min-width: 76px; }
.psb-val { font-size: 12px; font-weight: 600; font-family: monospace; background: #f5f5f3; padding: 2px 9px; border-radius: 5px; color: #1a1a1a; letter-spacing: .03em; }
.psb-val.phone { font-family: inherit; }

/* Status bar */
.psb-status {
  margin-top: 6px; padding: 9px 12px; border-radius: 8px; border: 1px solid;
  display: flex; align-items: center; gap: 8px;
  font-size: 12px; font-weight: 500; line-height: 1.4;
}
.psb-status.verified  { background: #f0fdf4; border-color: #bbf7d0; color: #166534; }
.psb-status.rejected  { background: #fff5f5; border-color: #fecaca; color: #dc2626; }
.psb-status.pending   { background: #fffbeb; border-color: #fde68a; color: #92400e; }
.psb-status.cod       { background: #f9fafb; border-color: #e5e7eb; color: #6b7280; }

.psb-dot {
  width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0;
}
.psb-method-tag {
  display: inline-flex; align-items: center; gap: 4px;
  font-size: 9px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase;
  padding: 2px 8px; border-radius: 20px; border: 1px solid;
}
`;

const CheckIcon = () => (
  <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
    <polyline strokeLinecap="round" strokeLinejoin="round" points="20 6 9 17 4 12"/>
  </svg>
);
const ClockIcon = () => (
  <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
  </svg>
);
const XIcon = () => (
  <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10"/>
    <line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
  </svg>
);

const PaymentStatusBadge = ({ order }) => {
  if (!order) return null;

  const method   = order.paymentMethod || "COD";
  const isCOD    = method === "COD";
  const details  = order.paymentDetails;
  const cfg      = PAYMENT_COLORS[method] || PAYMENT_COLORS.COD;

  const verified = order.paymentVerified === true;
  const rejected = order.paymentVerified === false && order.paymentVerified !== undefined && order.paymentVerified !== null;
  const pending  = !verified && !rejected && !isCOD;

  if (isCOD) {
    return (
      <>
        <style>{CSS}</style>
        <div className="psb-wrap">
          <div className="psb-body">
            <div className="psb-status cod">
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <rect x="1" y="4" width="22" height="16" rx="2"/><path d="M1 10h22"/>
              </svg>
              Cash on Delivery — payment collected upon delivery
            </div>
          </div>
        </div>
      </>
    );
  }

  if (!details) return null;

  return (
    <>
      <style>{CSS}</style>
      <div className="psb-wrap">
        <div className="psb-head">
          <svg width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <rect x="1" y="4" width="22" height="16" rx="2"/><path d="M1 10h22"/>
          </svg>
          Payment Details
          <span className="psb-method-tag" style={{ color: cfg.color, borderColor: cfg.color+"44", background: cfg.color+"0f" }}>
            {cfg.name}
          </span>
        </div>
        <div className="psb-body">
          <div className="psb-row">
            <span className="psb-lbl">Your Number</span>
            <span className="psb-val phone">{details.senderNumber || "—"}</span>
          </div>
          <div className="psb-row">
            <span className="psb-lbl">TxID</span>
            <span className="psb-val">{details.txId || "—"}</span>
          </div>

          {/* Payment Verification Status */}
          {verified && (
            <div className="psb-status verified">
              <CheckIcon/>
              Payment verified — your transaction has been confirmed
            </div>
          )}
          {rejected && (
            <div className="psb-status rejected">
              <XIcon/>
              Payment could not be verified — please contact support with your TxID
            </div>
          )}
          {pending && (
            <div className="psb-status pending">
              <ClockIcon/>
              Payment verification pending — we'll confirm your transaction shortly
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default PaymentStatusBadge;