// src/Pages/Customers/Orders.jsx
import React, { useContext, useEffect, useState, useRef } from "react";
import { ShopContext } from "../../Context/ShopContext";
import { db } from "../../firebase";
import { collection, query, where, orderBy, onSnapshot, updateDoc, doc } from "firebase/firestore";
import notify from "../../Components/Notify";

const statusConfig = {
  "Pending":          { color: "#d4a843", bg: "#fffbf0", border: "#f5e9c8" },
  "Order Placed":     { color: "#f59e0b", bg: "#fffbf0", border: "#fde68a" },
  "Packing":          { color: "#3b82f6", bg: "#eff6ff", border: "#bfdbfe" },
  "Shipped":          { color: "#8b5cf6", bg: "#f5f3ff", border: "#ddd6fe" },
  "Out for delivery": { color: "#f97316", bg: "#fff7ed", border: "#fed7aa" },
  "Delivered":        { color: "#22c55e", bg: "#f0fdf4", border: "#bbf7d0" },
  "Cancelled":        { color: "#ef4444", bg: "#fef2f2", border: "#fecaca" },
};

const PAYMENT_CFG = {
  BKASH:  { color: "#E2136E", bg: "#fff0f6", border: "#F5B8D8", name: "bKash" },
  NAGAD:  { color: "#F4821F", bg: "#fff7f0", border: "#fddbb4", name: "Nagad" },
  ROCKET: { color: "#8B1FA9", bg: "#faf0ff", border: "#DBAEF0", name: "Rocket" },
  COD:    { color: "#374151", bg: "#f9fafb", border: "#e5e7eb", name: "Cash on Delivery" },
};

const PaymentBlock = ({ order }) => {
  const method  = order.paymentMethod || "COD";
  const isCOD   = method === "COD";
  const details = order.paymentDetails;
  const cfg     = PAYMENT_CFG[method] || PAYMENT_CFG.COD;

  const verified = order.paymentVerified === true;
  const rejected = order.paymentVerified === false && order.paymentVerified !== undefined && order.paymentVerified !== null;
  const pending  = !verified && !rejected && !isCOD;

  if (isCOD) return (
    <div className="or-pay-block" style={{ background:"#f9fafb", borderColor:"#e5e7eb" }}>
      <div className="or-pay-block-row">
        <svg width="13" height="13" fill="none" stroke="#9ca3af" strokeWidth="1.8" viewBox="0 0 24 24">
          <rect x="1" y="4" width="22" height="16" rx="2"/><path d="M1 10h22"/>
        </svg>
        <span style={{ fontSize:12, color:"#6b7280", fontWeight:400 }}>Cash on Delivery — payment collected upon delivery</span>
      </div>
    </div>
  );

  if (!details) return null;

  return (
    <div className="or-pay-block" style={{ background: cfg.bg, borderColor: cfg.border }}>
      <div className="or-pay-block-head">
        <span style={{ fontSize:9, fontWeight:700, letterSpacing:".16em", textTransform:"uppercase", color: cfg.color }}>
          {cfg.name} Payment
        </span>
      </div>
      <div className="or-pay-detail-row">
        <span className="or-pay-detail-lbl">Your Number</span>
        <span className="or-pay-detail-val">{details.senderNumber || "—"}</span>
      </div>
      <div className="or-pay-detail-row">
        <span className="or-pay-detail-lbl">TxID</span>
        <span className="or-pay-detail-val mono">{details.txId || "—"}</span>
      </div>
      {verified && (
        <div className="or-pay-status verified">
          <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <polyline strokeLinecap="round" strokeLinejoin="round" points="20 6 9 17 4 12"/>
          </svg>
          Payment verified — your transaction has been confirmed
        </div>
      )}
      {rejected && (
        <div className="or-pay-status rejected">
          <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
          </svg>
          Payment could not be verified — please contact support with your TxID
        </div>
      )}
      {pending && (
        <div className="or-pay-status pending">
          <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
          </svg>
          Payment verification pending — we'll confirm your transaction shortly
        </div>
      )}
    </div>
  );
};

const Orders = () => {
  const { currency, user, loading: authLoading, navigate } = useContext(ShopContext);
  const [orders, setOrders]               = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [cancelModal, setCancelModal]     = useState(null);
  const [cancelling, setCancelling]       = useState(false);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const pageRef = useRef(null);

  useEffect(() => { if (pageRef.current) pageRef.current.classList.add("or-enter"); }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { navigate("/login"); return; }
    setOrdersLoading(true);
    const q = query(collection(db, "orders"), where("userId", "==", user.uid), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q,
      (snap) => { setOrders(snap.docs.map((d) => ({ id: d.id, ...d.data() }))); setOrdersLoading(false); },
      (err) => { console.error(err); setOrdersLoading(false); }
    );
    return () => unsub();
  }, [user, authLoading]);

  useEffect(() => {
    if (!ordersLoading) return;
    const t = setTimeout(() => setOrdersLoading(false), 8000);
    return () => clearTimeout(t);
  }, [ordersLoading]);

  const handleCancel = async () => {
    if (!cancelModal) return;
    setCancelling(true);
    try {
      await updateDoc(doc(db, "orders", cancelModal.orderId), { status: "Cancelled" });
      notify.success("Order cancelled.");
      setCancelModal(null);
    } catch { notify.error("Failed to cancel order."); }
    finally { setCancelling(false); }
  };

  const isLoading = authLoading || ordersLoading;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');

        @keyframes or-pageIn { 0%{opacity:0;transform:translateY(14px)} 100%{opacity:1;transform:translateY(0)} }
        @keyframes or-fadeUp { 0%{opacity:0;transform:translateY(18px)} 100%{opacity:1;transform:translateY(0)} }
        @keyframes or-spin   { to{transform:rotate(360deg)} }
        @keyframes or-pulse  { 0%,100%{opacity:1} 50%{opacity:.4} }

        .or-enter { animation: or-pageIn 0.38s cubic-bezier(0.22,1,0.36,1) both; }
        .or-enter .or-header  { animation: or-fadeUp 0.44s cubic-bezier(0.22,1,0.36,1) 0.06s both; }
        .or-enter .or-list    { animation: or-fadeUp 0.44s cubic-bezier(0.22,1,0.36,1) 0.14s both; }
        .or-enter .or-card:nth-child(1) { animation: or-fadeUp 0.4s cubic-bezier(0.22,1,0.36,1) 0.18s both; }
        .or-enter .or-card:nth-child(2) { animation: or-fadeUp 0.4s cubic-bezier(0.22,1,0.36,1) 0.24s both; }
        .or-enter .or-card:nth-child(3) { animation: or-fadeUp 0.4s cubic-bezier(0.22,1,0.36,1) 0.30s both; }
        .or-enter .or-card:nth-child(n+4){ animation: or-fadeUp 0.4s cubic-bezier(0.22,1,0.36,1) 0.34s both; }

        .or { font-family:'DM Sans',sans-serif; background:#fff; min-height:100vh; }

        .or-header { text-align:center; padding:52px 24px 36px; border-bottom:1px solid #efefef; }
        .or-tag { display:inline-flex; align-items:center; gap:10px; margin-bottom:10px; }
        .or-tag-line { width:26px; height:1.5px; background:#bbb; }
        .or-tag-text { font-size:11px; font-weight:500; letter-spacing:.2em; text-transform:uppercase; color:#999; }
        .or-title { font-family:'Cinzel',serif; font-size:clamp(22px,3vw,34px); font-weight:700; color:#1a1a1a; letter-spacing:.04em; }
        .or-title span { color:#888; font-weight:600; }

        .or-state { display:flex; flex-direction:column; align-items:center; justify-content:center; min-height:52vh; gap:14px; padding:40px 24px; }
        .or-state-icon { color:#e0e0e0; margin-bottom:4px; }
        .or-state-title { font-family:'Cinzel',serif; font-size:15px; font-weight:700; letter-spacing:.08em; color:#ccc; }
        .or-state-sub { font-size:12px; font-weight:300; color:#ddd; letter-spacing:.04em; }
        .or-state-btn { margin-top:8px; padding:12px 32px; background:#111; color:#fff; border:none; font-family:'DM Sans',sans-serif; font-size:11px; font-weight:600; letter-spacing:.18em; text-transform:uppercase; cursor:pointer; border-radius:2px; transition:background 0.2s; }
        .or-state-btn:hover { background:#333; }
        .or-loading-dot { width:8px; height:8px; border-radius:50%; background:#ddd; animation:or-pulse 1.2s ease-in-out infinite; display:inline-block; margin:0 3px; }
        .or-loading-dot:nth-child(2) { animation-delay:.2s; }
        .or-loading-dot:nth-child(3) { animation-delay:.4s; }

        .or-list { max-width:760px; margin:0 auto; padding:0 32px 64px; }
        .or-list-head { display:flex; align-items:center; justify-content:space-between; padding:24px 0 20px; border-bottom:1px solid #f0f0f0; margin-bottom:8px; }
        .or-count { font-size:11px; font-weight:500; letter-spacing:.16em; text-transform:uppercase; color:#bbb; }

        .or-card { margin-top:12px; border:1px solid #efefef; border-radius:4px; overflow:hidden; transition:border-color 0.2s, box-shadow 0.2s; }
        .or-card:hover { border-color:#ddd; box-shadow:0 2px 16px rgba(0,0,0,.05); }
        .or-card.cancelled { opacity:.7; border-color:#fee2e2; background:#fffafa; }

        .or-card-head { display:flex; align-items:center; justify-content:space-between; padding:14px 18px; gap:12px; flex-wrap:wrap; cursor:pointer; user-select:none; transition:background 0.15s; }
        .or-card-head:hover { background:#fafafa; }
        .or-card.cancelled .or-card-head { background:#fff8f8; }
        .or-card-head-left { display:flex; align-items:center; gap:14px; flex-wrap:wrap; min-width:0; }

        .or-status-pill { display:inline-flex; align-items:center; gap:6px; padding:4px 10px; border-radius:20px; border:1px solid; font-size:10px; font-weight:600; letter-spacing:.1em; text-transform:uppercase; white-space:nowrap; }
        .or-dot { width:6px; height:6px; border-radius:50%; flex-shrink:0; }
        .or-order-date { font-size:11px; font-weight:300; color:#bbb; letter-spacing:.04em; white-space:nowrap; }

        .or-card-head-right { display:flex; align-items:center; gap:8px; flex-shrink:0; }
        .or-chevron { transition:transform 0.25s; color:#ccc; flex-shrink:0; }
        .or-card.expanded .or-chevron { transform:rotate(180deg); }

        .or-cancel-btn { background:none; border:1px solid #e8e8e8; color:#ccc; padding:5px 12px; font-family:'DM Sans',sans-serif; font-size:9px; font-weight:600; letter-spacing:.14em; text-transform:uppercase; cursor:pointer; border-radius:20px; transition:all 0.2s; white-space:nowrap; }
        .or-cancel-btn:hover { border-color:#ef4444; color:#ef4444; background:#fff5f5; }

        .or-card-body { border-top:1px solid #f5f5f5; }
        .or-status-banner { display:flex; align-items:center; gap:10px; padding:10px 18px; font-size:11px; font-weight:300; letter-spacing:.03em; border-bottom:1px solid; }

        .or-items {}
        .or-item { display:grid; grid-template-columns:60px 1fr auto; gap:14px; align-items:center; padding:14px 18px; border-bottom:1px solid #f8f8f8; }
        .or-item:last-of-type { border-bottom:none; }
        .or-img-wrap { width:60px; height:68px; background:#f9f9f9; display:flex; align-items:center; justify-content:center; overflow:hidden; flex-shrink:0; border-radius:2px; }
        .or-img { width:100%; height:100%; object-fit:contain; mix-blend-mode:multiply; padding:4px; }
        .or-item-name { font-size:13px; font-weight:400; color:#1a1a1a; margin-bottom:4px; }
        .or-item-meta { display:flex; flex-wrap:wrap; gap:6px; font-size:11px; font-weight:300; color:#aaa; align-items:center; }
        .or-item-sep { color:#e0e0e0; }
        .or-item-subtotal { font-size:13px; font-weight:600; color:#1a1a1a; white-space:nowrap; }

        .or-item-color-pill {
          display:inline-flex; align-items:center; gap:4px;
          background:#f0f0f0; border:1px solid #e0e0e0;
          border-radius:20px; padding:2px 8px;
          font-size:10px; font-weight:500; letter-spacing:.06em;
          color:#555;
        }
        .or-item-color-dot {
          width:5px; height:5px; border-radius:50%;
          background:#555; flex-shrink:0;
        }

        .or-pay-block { margin:12px 18px; border-radius:10px; border:1px solid; padding:12px 14px; display:flex; flex-direction:column; gap:8px; }
        .or-pay-block-head { margin-bottom:2px; }
        .or-pay-block-row { display:flex; align-items:center; gap:8px; }
        .or-pay-detail-row { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
        .or-pay-detail-lbl { font-size:9px; font-weight:600; letter-spacing:.14em; text-transform:uppercase; color:#bbb; min-width:72px; }
        .or-pay-detail-val { font-size:12px; font-weight:600; color:#1a1a1a; background:#fff; border:1px solid #ebebeb; padding:2px 9px; border-radius:5px; }
        .or-pay-detail-val.mono { font-family:monospace; letter-spacing:.04em; }
        .or-pay-status { display:flex; align-items:center; gap:7px; padding:8px 10px; border-radius:7px; border:1px solid; font-size:11.5px; font-weight:400; margin-top:2px; line-height:1.4; }
        .or-pay-status.verified { background:#f0fdf4; border-color:#bbf7d0; color:#166534; }
        .or-pay-status.rejected { background:#fff5f5; border-color:#fecaca; color:#dc2626; }
        .or-pay-status.pending  { background:#fffbeb; border-color:#fde68a; color:#92400e; }

        .or-card-foot { display:flex; align-items:center; justify-content:space-between; padding:14px 18px; background:#fafafa; border-top:1px solid #f0f0f0; flex-wrap:wrap; gap:10px; }
        .or-foot-left { display:flex; flex-direction:column; gap:2px; }
        .or-foot-subtotal { font-size:11px; font-weight:300; color:#bbb; }
        .or-foot-total { font-size:15px; font-weight:700; color:#1a1a1a; }
        .or-foot-total-pending { font-size:12px; font-weight:300; color:#d4a843; }
        .or-foot-method { font-size:10px; font-weight:600; letter-spacing:.1em; text-transform:uppercase; background:#f0f0f0; color:#888; padding:3px 9px; border-radius:20px; }

        .or-modal-backdrop { position:fixed; inset:0; background:rgba(0,0,0,.45); backdrop-filter:blur(3px); z-index:999; display:flex; align-items:center; justify-content:center; padding:16px; }
        .or-modal { background:#fff; width:100%; max-width:380px; padding:32px 28px; border-radius:4px; box-shadow:0 40px 80px rgba(0,0,0,.2); }
        .or-modal-icon { width:40px; height:40px; background:#fef2f2; border-radius:50%; display:flex; align-items:center; justify-content:center; margin-bottom:16px; }
        .or-modal-title { font-family:'Cinzel',serif; font-size:16px; font-weight:700; color:#1a1a1a; letter-spacing:.04em; margin-bottom:8px; }
        .or-modal-text { font-size:13px; font-weight:300; color:#888; line-height:1.6; margin-bottom:24px; }
        .or-modal-btns { display:flex; gap:10px; }
        .or-modal-keep { flex:1; padding:12px; background:none; border:1px solid #e0e0e0; color:#888; font-family:'DM Sans',sans-serif; font-size:11px; font-weight:500; letter-spacing:.14em; text-transform:uppercase; cursor:pointer; border-radius:2px; }
        .or-modal-confirm { flex:1; padding:12px; background:#ef4444; border:none; color:#fff; font-family:'DM Sans',sans-serif; font-size:11px; font-weight:600; letter-spacing:.14em; text-transform:uppercase; cursor:pointer; border-radius:2px; }
        .or-modal-confirm:disabled { opacity:.5; cursor:not-allowed; }

        @media(max-width:600px) { .or-list{padding:0 16px 48px;} .or-item{grid-template-columns:52px 1fr;} .or-item-subtotal{display:none;} }
        @media(max-width:480px) { .or-header{padding:36px 16px 24px;} }
      `}</style>

      {cancelModal && (
        <div className="or-modal-backdrop" onClick={() => setCancelModal(null)}>
          <div className="or-modal" onClick={e => e.stopPropagation()}>
            <div className="or-modal-icon">
              <svg width="18" height="18" fill="none" stroke="#ef4444" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
              </svg>
            </div>
            <p className="or-modal-title">Cancel Order?</p>
            <p className="or-modal-text">Are you sure you want to cancel this order? The admin will be notified.</p>
            <div className="or-modal-btns">
              <button className="or-modal-keep" onClick={() => setCancelModal(null)}>Keep Order</button>
              <button className="or-modal-confirm" onClick={handleCancel} disabled={cancelling}>
                {cancelling ? "Cancelling..." : "Yes, Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="or" ref={pageRef}>
        <div className="or-header">
          <div className="or-tag">
            <span className="or-tag-line"/>
            <span className="or-tag-text">Account</span>
            <span className="or-tag-line"/>
          </div>
          <h1 className="or-title">My <span>Orders</span></h1>
        </div>

        {isLoading && (
          <div className="or-state">
            <span className="or-loading-dot"/>
            <span className="or-loading-dot"/>
            <span className="or-loading-dot"/>
          </div>
        )}

        {!isLoading && orders.length === 0 && (
          <div className="or-state">
            <svg className="or-state-icon" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <path d="M16 10a4 4 0 0 1-8 0"/>
            </svg>
            <p className="or-state-title">No Orders Yet</p>
            <p className="or-state-sub">You haven't placed any orders</p>
            <button className="or-state-btn" onClick={() => navigate("/collection")}>Start Shopping</button>
          </div>
        )}

        {!isLoading && orders.length > 0 && (
          <div className="or-list">
            <div className="or-list-head">
              <span className="or-count">{orders.length} order{orders.length !== 1 ? "s" : ""}</span>
            </div>

            {orders.map((order) => {
              const cfg         = statusConfig[order.status] || { color:"#999", bg:"#f9f9f9", border:"#efefef" };
              const date        = order.createdAt?.toDate?.()?.toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"}) || "—";
              const shippingSet = order.shippingFee !== null && order.shippingFee !== undefined;
              const isCancelled = order.status === "Cancelled";
              const canCancel   = order.status === "Pending" || order.status === "Order Placed";
              const isExpanded  = expandedOrder === order.id;

              return (
                <div key={order.id} className={`or-card${isCancelled?" cancelled":""}${isExpanded?" expanded":""}`}>
                  <div className="or-card-head" onClick={() => setExpandedOrder(isExpanded ? null : order.id)}>
                    <div className="or-card-head-left">
                      <span className="or-status-pill" style={{ color:cfg.color, background:cfg.bg, borderColor:cfg.border }}>
                        <span className="or-dot" style={{ background:cfg.color }}/>
                        {order.status}
                      </span>
                      <span className="or-order-date">{date}</span>
                      <span style={{ fontSize:13, fontWeight:700, color:"#1a1a1a" }}>
                        {isCancelled
                          ? <span style={{ fontSize:11, color:"#ef4444", fontWeight:300 }}>Cancelled</span>
                          : shippingSet
                            ? `${currency}${order.totalAmount}`
                            : <span style={{ fontSize:11, color:"#d4a843", fontWeight:300 }}>Total pending</span>
                        }
                      </span>
                    </div>
                    <div className="or-card-head-right">
                      {canCancel && (
                        <button className="or-cancel-btn" onClick={e => { e.stopPropagation(); setCancelModal({ orderId: order.id }); }}>
                          Cancel
                        </button>
                      )}
                      <svg className="or-chevron" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path d="M6 9l6 6 6-6"/>
                      </svg>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="or-card-body">
                      {isCancelled ? (
                        <div className="or-status-banner" style={{ background:cfg.bg, borderColor:cfg.border, color:cfg.color }}>
                          <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
                          This order has been cancelled.
                        </div>
                      ) : !shippingSet ? (
                        <div className="or-status-banner" style={{ background:"#fffbf0", borderColor:"#f5e9c8", color:"#b8882a" }}>
                          <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                          Shipping fee being calculated — we'll confirm your total soon.
                        </div>
                      ) : (
                        <div className="or-status-banner" style={{ background:"#f0fdf4", borderColor:"#c6e8d4", color:"#1e7a45" }}>
                          <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
                          Shipping confirmed — {currency}{order.shippingFee} delivery fee applied.
                        </div>
                      )}

                      <div className="or-items">
                        {order.items?.map((item, i) => {
                          const colorToShow = item.color && item.color !== "default" ? item.color : null;
                          return (
                            <div key={i} className="or-item">
                              <div className="or-img-wrap">
                                <img src={item.image} alt={item.name} className="or-img"/>
                              </div>
                              <div>
                                <p className="or-item-name">{item.name}</p>
                                <div className="or-item-meta">
                                  <span>{currency}{item.price}</span>
                                  <span className="or-item-sep">·</span>
                                  <span>Qty: {item.quantity}</span>
                                  {colorToShow && (
                                    <>
                                      <span className="or-item-sep">·</span>
                                      <span className="or-item-color-pill">
                                        <span className="or-item-color-dot"/>
                                        {colorToShow}
                                      </span>
                                    </>
                                  )}
                                </div>
                              </div>
                              <span className="or-item-subtotal">{currency}{item.price * item.quantity}</span>
                            </div>
                          );
                        })}
                      </div>

                      <PaymentBlock order={order}/>

                      <div className="or-card-foot">
                        <div className="or-foot-left">
                          <span className="or-foot-subtotal">Subtotal: {currency}{order.subtotal ?? order.amount}</span>
                          {isCancelled
                            ? <span style={{ fontSize:11, color:"#ef4444", fontWeight:300 }}>Order Cancelled</span>
                            : shippingSet
                              ? <span className="or-foot-total">Total: {currency}{order.totalAmount}</span>
                              : <span className="or-foot-total-pending">Total: Pending shipping</span>
                          }
                        </div>
                        <span className="or-foot-method">{order.paymentMethod || "COD"}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
};

export default Orders;