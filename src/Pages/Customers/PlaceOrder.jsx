// src/Pages/Customers/PlaceOrder.jsx
import React, { useState, useEffect, useContext, useRef } from "react";
import { ShopContext } from "../../Context/ShopContext";
import { db } from "../../firebase";
import { collection, addDoc, onSnapshot, serverTimestamp, doc } from "firebase/firestore";
import notify from "../../Components/Notify";
import { getShippingFee, DIVISIONS } from "./AddressBook";

const PAYMENT_METHODS = [
  {
    id: "bkash",
    label: "bKash",
    color: "#E2136E",
    lightBg: "#FDF0F6",
    border: "#F5B8D8",
    logo: "https://download.logo.wine/logo/BKash/BKash-Icon-Logo.wine.png",
    fallback: "bKash",
  },
  {
    id: "nagad",
    label: "Nagad",
    color: "#F4821F",
    lightBg: "#FEF5EC",
    border: "#FDDBB4",
    logo: "https://download.logo.wine/logo/Nagad/Nagad-Logo.wine.png",
    fallback: "Nagad",
  },
  {
    id: "rocket",
    label: "Rocket",
    color: "#8B1FA9",
    lightBg: "#F8F0FC",
    border: "#DBAEF0",
    logo: "https://static.vecteezy.com/system/resources/thumbnails/068/706/013/small_2x/rocket-color-logo-mobile-banking-icon-free-png.png",
    fallback: "Rocket",
  },
  {
    id: "cod",
    label: "Cash on Delivery",
    color: "#374151",
    lightBg: "#F9FAFB",
    border: "#E5E7EB",
    logo: null,
    fallback: "COD",
  },
];

const PlaceOrder = () => {
  const { cartItems, products, getCartAmount, currency, user, clearCart, navigate } = useContext(ShopContext);

  const [addresses, setAddresses]         = useState([]);
  const [addrLoading, setAddrLoading]     = useState(true);
  const [selectedAddr, setSelectedAddr]   = useState(null);
  const [showNewForm, setShowNewForm]     = useState(false);
  const [loading, setLoading]             = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [senderNumber, setSenderNumber]   = useState("");
  const [txId, setTxId]                   = useState("");
  const [logoErrors, setLogoErrors]       = useState({});

  // ── Payment numbers from Firestore (set by admin) ──
  const [paymentNumbers, setPaymentNumbers] = useState({
    bkash: "01XXXXXXXXX",
    nagad: "01XXXXXXXXX",
    rocket: "01XXXXXXXXX",
  });

  const [newForm, setNewForm] = useState({
    label:"Home", firstName:"", lastName:"",
    phone:"", street:"", city:"", division:"",
  });

  // Fetch payment numbers from admin settings
  useEffect(() => {
    let unsub = () => {};
    try {
      unsub = onSnapshot(
        doc(db, "settings", "paymentNumbers"),
        snap => {
          if (snap.exists()) {
            const data = snap.data();
            setPaymentNumbers({
              bkash:  data.bkash  || "01XXXXXXXXX",
              nagad:  data.nagad  || "01XXXXXXXXX",
              rocket: data.rocket || "01XXXXXXXXX",
            });
          }
        },
        (err) => {
          console.warn("Could not load payment numbers:", err.message);
        }
      );
    } catch (e) {
      console.warn("Payment numbers fetch failed:", e);
    }
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(
      collection(db, "users", user.uid, "addresses"),
      snap => {
        const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        setAddresses(list);
        const def = list.find(a => a.isDefault) || list[0];
        if (def && !selectedAddr) setSelectedAddr(def);
        setAddrLoading(false);
        if (list.length === 0) setShowNewForm(true);
      }
    );
    return () => unsub();
  }, [user]);

  const activeDivision = showNewForm
    ? newForm.division
    : selectedAddr?.division ?? "";

  const shippingFee     = activeDivision.trim() ? getShippingFee(activeDivision) : null;
  const subtotal        = getCartAmount();
  const total           = shippingFee !== null ? subtotal + shippingFee : subtotal;
  const selectedPayment = PAYMENT_METHODS.find(m => m.id === paymentMethod) || PAYMENT_METHODS[3];
  const isMobilePay     = paymentMethod !== "cod" && paymentMethod !== "";

  // Get the merchant number for selected payment method
  const merchantNumber = (paymentMethod && paymentNumbers[paymentMethod])
    ? paymentNumbers[paymentMethod]
    : "01XXXXXXXXX";

  // ── Page entry animation (same as admin dashboard adm-pageIn) ──
  const pageRef = useRef(null);
  useEffect(() => {
    if (pageRef.current) {
      pageRef.current.classList.add("po-page-enter");
    }
  }, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!user) { notify.error("Please login to place an order"); navigate("/login"); return; }

    const address = selectedAddr && !showNewForm
      ? { firstName: selectedAddr.firstName, lastName: selectedAddr.lastName,
          phone: selectedAddr.phone, street: selectedAddr.street,
          city: selectedAddr.city, division: selectedAddr.division, email: user.email }
      : { ...newForm, email: user.email };

    if (!address.firstName || !address.phone || !address.street || !address.city) {
      notify.error("Please fill all required address fields"); return;
    }
    if (!paymentMethod) { notify.error("Please select a payment method"); return; }
    if (isMobilePay) {
      if (!senderNumber.trim()) { notify.error("Please enter your sender number"); return; }
      if (!txId.trim())         { notify.error("Please enter the Transaction ID"); return; }
    }

    const orderItems = [];
    for (const itemId in cartItems) {
      const product = products.find(p => p.id === itemId);
      if (product) {
        for (const size in cartItems[itemId]) {
          if (cartItems[itemId][size] > 0) {
            orderItems.push({
              productId: itemId, name: product.name, price: product.price,
              image: product.image?.[0] || "",
              size: size === "default" ? null : size,
              quantity: cartItems[itemId][size],
            });
          }
        }
      }
    }
    if (orderItems.length === 0) { notify.error("Your cart is empty"); return; }

    setLoading(true);
    try {
      await addDoc(collection(db, "orders"), {
        userId: user.uid, userEmail: user.email,
        items: orderItems, address, subtotal, shippingFee, totalAmount: total,
        status: "Order Placed",
        paymentMethod: paymentMethod.toUpperCase(),
        payment: false,
        paymentDetails: isMobilePay
          ? { senderNumber: senderNumber.trim(), txId: txId.trim(), method: paymentMethod, merchantNumber }
          : null,
        createdAt: serverTimestamp(),
      });
      await clearCart();
      notify.success("Order placed successfully!");
      navigate("/orders");
    } catch (err) {
      console.error(err);
      notify.error("Failed to place order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');

        @keyframes po-pageIn {
          0%   { opacity:0; transform: translateY(14px); }
          100% { opacity:1; transform: translateY(0); }
        }
        @keyframes po-fadeUp {
          0%   { opacity:0; transform: translateY(20px); }
          100% { opacity:1; transform: translateY(0); }
        }
        @keyframes po-fadeIn {
          from { opacity:0; }
          to   { opacity:1; }
        }

        .po-page-enter {
          animation: po-pageIn 0.38s cubic-bezier(0.22,1,0.36,1) both;
        }
        /* Staggered children */
        .po-page-enter .po-header {
          animation: po-fadeUp 0.42s cubic-bezier(0.22,1,0.36,1) 0.04s both;
        }
        .po-page-enter .po-body > *:nth-child(1) {
          animation: po-fadeUp 0.44s cubic-bezier(0.22,1,0.36,1) 0.10s both;
        }
        .po-page-enter .po-body > *:nth-child(2) {
          animation: po-fadeUp 0.44s cubic-bezier(0.22,1,0.36,1) 0.18s both;
        }

        .po { font-family:'DM Sans',sans-serif; background:#fff; min-height:100vh; }
        .po-header { text-align:center; padding:52px 24px 36px; border-bottom:1px solid #efefef; }
        .po-tag { display:inline-flex; align-items:center; gap:10px; margin-bottom:10px; }
        .po-tag-line { width:26px; height:1.5px; background:#bbb; }
        .po-tag-text { font-size:11px; font-weight:500; letter-spacing:.2em; text-transform:uppercase; color:#999; }
        .po-title { font-family:'Cinzel',serif; font-size:clamp(22px,3vw,34px); font-weight:700; color:#1a1a1a; letter-spacing:.04em; }
        .po-title span { color:#888; font-weight:600; }

        .po-body { max-width:1100px; margin:0 auto; padding:48px 40px 72px; display:grid; grid-template-columns:1fr 360px; gap:56px; align-items:start; }
        .po-section-title { font-family:'Cinzel',serif; font-size:11px; font-weight:700; letter-spacing:.18em; text-transform:uppercase; color:#1a1a1a; margin-bottom:18px; display:flex; align-items:center; gap:10px; }
        .po-section-title::after { content:''; flex:1; height:1px; background:#efefef; }

        /* Address cards */
        .po-addr-grid { display:flex; flex-direction:column; gap:10px; margin-bottom:16px; }
        .po-addr-card { border:1px solid #e8e8e8; border-radius:2px; padding:14px 16px; cursor:pointer; transition:border-color .2s,box-shadow .2s; display:flex; align-items:flex-start; gap:14px; }
        .po-addr-card:hover { border-color:#ccc; }
        .po-addr-card.selected { border-color:#1a1a1a; box-shadow:0 0 0 1px #1a1a1a; }
        .po-addr-radio { width:17px; height:17px; border-radius:50%; border:2px solid #ddd; flex-shrink:0; margin-top:2px; display:flex; align-items:center; justify-content:center; transition:border-color .2s; }
        .po-addr-card.selected .po-addr-radio { border-color:#1a1a1a; }
        .po-addr-radio-dot { width:8px; height:8px; border-radius:50%; background:#1a1a1a; opacity:0; transition:opacity .15s; }
        .po-addr-card.selected .po-addr-radio-dot { opacity:1; }
        .po-addr-info { flex:1; }
        .po-addr-label-row { display:flex; align-items:center; gap:7px; margin-bottom:4px; flex-wrap:wrap; }
        .po-addr-label { font-family:'Cinzel',serif; font-size:10px; font-weight:700; letter-spacing:.14em; text-transform:uppercase; color:#1a1a1a; }
        .po-addr-default-badge { font-size:8px; font-weight:600; letter-spacing:.14em; text-transform:uppercase; background:#1a1a1a; color:#fff; padding:2px 7px; border-radius:2px; }
        .po-addr-shipping-badge { font-size:8.5px; font-weight:600; background:#f5f5f5; color:#555; border:1px solid #e8e8e8; padding:2px 7px; border-radius:2px; }
        .po-addr-name { font-size:12.5px; font-weight:500; color:#1a1a1a; }
        .po-addr-line { font-size:11.5px; font-weight:300; color:#888; line-height:1.7; }
        .po-addr-phone { font-size:11px; font-weight:400; color:#aaa; margin-top:3px; }

        /* New address toggle */
        .po-new-addr-btn { display:flex; align-items:center; gap:8px; width:100%; padding:12px 16px; border:1.5px dashed #e0e0e0; background:none; cursor:pointer; font-family:'DM Sans',sans-serif; font-size:11px; font-weight:500; letter-spacing:.1em; color:#aaa; border-radius:2px; transition:all .2s; margin-bottom:14px; }
        .po-new-addr-btn:hover { border-color:#999; color:#555; }
        .po-new-addr-btn.active { border-color:#1a1a1a; color:#1a1a1a; border-style:solid; }

        /* New address form */
        .po-new-form { background:#fafaf9; border:1px solid #efefef; border-radius:2px; padding:20px; display:flex; flex-direction:column; gap:12px; margin-bottom:16px; }
        .po-form-row { display:grid; grid-template-columns:1fr 1fr; gap:12px; }

        .po-finp-wrap { position:relative; }
        .po-finp {
          width:100%; border:1px solid #e0e0e0; border-radius:2px;
          padding:18px 13px 6px; font-family:'DM Sans',sans-serif;
          font-size:13px; font-weight:400; color:#222;
          outline:none; background:#fff;
          transition:border-color .2s; box-sizing:border-box;
        }
        .po-finp:focus { border-color:#111; }
        .po-finp-lbl {
          position:absolute; left:13px; top:50%; transform:translateY(-50%);
          font-size:10px; font-weight:500; letter-spacing:.14em; text-transform:uppercase;
          color:#bbb; pointer-events:none; transition:all .18s; transform-origin:left center;
        }
        .po-finp:focus ~ .po-finp-lbl,
        .po-finp:not(:placeholder-shown) ~ .po-finp-lbl {
          top:10px; transform:none; font-size:8px; color:#aaa; letter-spacing:.18em;
        }

        /* Select */
        .po-fsel-wrap { position:relative; }
        .po-fsel-wrap::after { content:''; position:absolute; right:13px; top:50%; transform:translateY(-50%); width:0; height:0; border-left:4px solid transparent; border-right:4px solid transparent; border-top:5px solid #bbb; pointer-events:none; }
        .po-fsel {
          width:100%; border:1px solid #e0e0e0; border-radius:2px;
          padding:18px 36px 6px 13px; font-family:'DM Sans',sans-serif;
          font-size:13px; font-weight:400; color:#222;
          outline:none; background:#fff; appearance:none; cursor:pointer;
          transition:border-color .2s; box-sizing:border-box;
        }
        .po-fsel:focus { border-color:#111; }
        .po-fsel-lbl { position:absolute; left:13px; top:10px; font-size:8px; font-weight:500; letter-spacing:.18em; text-transform:uppercase; color:#aaa; pointer-events:none; }

        .po-manage-link { display:inline-flex; align-items:center; gap:6px; font-size:11px; font-weight:400; color:#aaa; letter-spacing:.04em; background:none; border:none; cursor:pointer; padding:0; transition:color .15s; margin-top:4px; }
        .po-manage-link:hover { color:#1a1a1a; }

        /* ── Payment Cards ── */
        .po-pay-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-bottom:18px; }
        .po-pay-card { position:relative; border:2px solid #EBEBEB; border-radius:14px; padding:20px 10px 14px; cursor:pointer; background:#fff; transition:border-color .22s,box-shadow .22s,transform .18s,background .22s; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; min-height:108px; }
        .po-pay-card:hover { transform:translateY(-3px); box-shadow:0 8px 24px rgba(0,0,0,.09); border-color:#D0D0D0; }
        .po-pay-card.sel { border-color:var(--pc); background:var(--pb); box-shadow:0 0 0 1.5px var(--pc),0 8px 28px rgba(0,0,0,.1); transform:translateY(-2px); }
        .po-pay-radio { position:absolute; top:9px; right:9px; width:17px; height:17px; border-radius:50%; border:2px solid #D1D5DB; display:flex; align-items:center; justify-content:center; background:#fff; transition:border-color .2s; }
        .po-pay-card.sel .po-pay-radio { border-color:var(--pc); }
        .po-pay-rdot { width:8px; height:8px; border-radius:50%; background:var(--pc); opacity:0; transform:scale(0.3); transition:opacity .2s,transform .22s cubic-bezier(.34,1.56,.64,1); }
        .po-pay-card.sel .po-pay-rdot { opacity:1; transform:scale(1); }
        .po-pay-logo-box { width:56px; height:40px; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
        .po-pay-lname { font-size:11px; font-weight:600; letter-spacing:.04em; color:#666; text-align:center; line-height:1.3; transition:color .2s; }
        .po-pay-card.sel .po-pay-lname { color:var(--pc); font-weight:700; }
        .po-cod-icon { width:52px; height:36px; background:linear-gradient(135deg,#374151,#111827); border-radius:8px; display:flex; align-items:center; justify-content:center; box-shadow:0 2px 8px rgba(0,0,0,.18); }

        /* Payment instructions */
        .po-pay-box { border-radius:12px; padding:18px 18px 20px; margin-bottom:20px; border:1.5px solid; animation:payIn .26s cubic-bezier(.34,1.4,.64,1); }
        @keyframes payIn { from{opacity:0;transform:translateY(-10px) scale(.97)} to{opacity:1;transform:translateY(0) scale(1)} }
        .po-pay-box-head { display:flex; align-items:center; gap:10px; margin-bottom:16px; }
        .po-pay-box-icon { width:38px; height:38px; border-radius:10px; background:#fff; box-shadow:0 2px 8px rgba(0,0,0,.1); display:flex; align-items:center; justify-content:center; overflow:hidden; flex-shrink:0; }
        .po-pay-box-title { font-size:11.5px; font-weight:700; letter-spacing:.14em; text-transform:uppercase; }
        .po-step { display:flex; align-items:flex-start; gap:10px; margin-bottom:11px; font-size:12.5px; font-weight:300; color:#555; line-height:1.55; }
        .po-step-n { width:22px; height:22px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:10px; font-weight:700; flex-shrink:0; margin-top:1px; }
        .po-merchant { display:flex; align-items:center; gap:8px; background:#fff; border:1.5px solid; border-radius:9px; padding:11px 14px; margin:6px 0 14px; font-size:15px; font-weight:700; letter-spacing:.02em; }
        .po-pay-inputs { display:flex; flex-direction:column; gap:11px; margin-top:14px; }
        .po-pay-input { width:100%; border:1.5px solid #E4E4E4; border-radius:9px; padding:12px 14px; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:400; color:#222; outline:none; background:#fff; transition:border-color .2s,box-shadow .2s; box-sizing:border-box; }
        .po-pay-input:focus { border-color:#111; box-shadow:0 0 0 3px rgba(0,0,0,.06); }
        .po-pay-input::placeholder { color:#C8C8C8; font-weight:300; }
        .po-pay-input.ok { border-color:#22c55e; background:#f9fef9; }
        .po-lbl { font-size:9.5px; font-weight:600; letter-spacing:.16em; text-transform:uppercase; color:#bbb; margin-bottom:5px; display:block; }

        /* Right panel */
        .po-panel { border:1px solid #efefef; border-radius:2px; padding:26px 22px; background:#fafafa; position:sticky; top:90px; }
        .po-sum-row { display:flex; justify-content:space-between; align-items:center; padding:10px 0; border-bottom:1px solid #f0f0f0; font-size:12.5px; font-weight:300; color:#888; }
        .po-sum-row:last-child { border-bottom:none; }
        .po-sum-row.tot { font-family:'Cinzel',serif; font-size:15px; font-weight:700; color:#1a1a1a; padding-top:14px; }

        .po-ship-pending { font-size:11px; font-weight:400; color:#bbb; display:flex; align-items:center; gap:5px; }

        .po-badge { display:flex; align-items:center; gap:10px; border-radius:9px; padding:10px 13px; margin:14px 0 4px; border:1.5px solid; }
        .po-badge-icon { width:30px; height:30px; border-radius:7px; background:#fff; box-shadow:0 1px 5px rgba(0,0,0,.1); display:flex; align-items:center; justify-content:center; overflow:hidden; flex-shrink:0; }
        .po-badge-name { font-size:11px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; }
        .po-badge-check { margin-left:auto; font-size:10px; font-weight:600; color:#22c55e; letter-spacing:.06em; display:flex; align-items:center; gap:3px; }

        .po-submit { width:100%; background:#111; color:#fff; border:none; padding:14px; font-family:'DM Sans',sans-serif; font-size:11px; font-weight:600; letter-spacing:.18em; text-transform:uppercase; cursor:pointer; border-radius:6px; transition:background .2s; display:flex; align-items:center; justify-content:center; gap:8px; margin-top:14px; }
        .po-submit:hover:not(:disabled) { background:#333; }
        .po-submit:disabled { opacity:.5; cursor:not-allowed; }
        .po-secure { text-align:center; font-size:10px; font-weight:300; color:#ccc; letter-spacing:.18em; text-transform:uppercase; margin-top:12px; }

        @keyframes spin { to{transform:rotate(360deg)} }
        .po-spin { animation:spin .8s linear infinite; }

        @media(max-width:900px) { .po-body{grid-template-columns:1fr;gap:32px;padding:36px 24px 56px;} .po-panel{position:static;} }
        @media(max-width:600px) { .po-pay-grid{grid-template-columns:repeat(2,1fr);} }
        @media(max-width:480px) { .po-header{padding:36px 16px 24px;} .po-body{padding:28px 16px 48px;} .po-form-row{grid-template-columns:1fr;} }
      `}</style>

      <div className="po" ref={pageRef}>
        <div className="po-header">
          <div className="po-tag">
            <span className="po-tag-line"/>
            <span className="po-tag-text">Checkout</span>
            <span className="po-tag-line"/>
          </div>
          <h1 className="po-title">Place <span>Order</span></h1>
        </div>

        <form onSubmit={onSubmit}>
          <div className="po-body">

            {/* ── LEFT ── */}
            <div>
              <div className="po-section-title">Delivery Address</div>

              {!addrLoading && addresses.length > 0 && (
                <div className="po-addr-grid">
                  {addresses.map(addr => (
                    <div
                      key={addr.id}
                      className={`po-addr-card ${selectedAddr?.id === addr.id && !showNewForm ? "selected" : ""}`}
                      onClick={() => { setSelectedAddr(addr); setShowNewForm(false); }}
                    >
                      <div className="po-addr-radio"><div className="po-addr-radio-dot"/></div>
                      <div className="po-addr-info">
                        <div className="po-addr-label-row">
                          <span className="po-addr-label">{addr.label || "Address"}</span>
                          {addr.isDefault && <span className="po-addr-default-badge">Default</span>}
                          <span className="po-addr-shipping-badge">৳{getShippingFee(addr.division)} delivery</span>
                        </div>
                        <p className="po-addr-name">{addr.firstName} {addr.lastName}</p>
                        <p className="po-addr-line">{addr.street}, {addr.city}, {addr.division} Division</p>
                        <p className="po-addr-phone">{addr.phone}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                className={`po-new-addr-btn ${showNewForm ? "active" : ""}`}
                onClick={() => {
                  const next = !showNewForm;
                  setShowNewForm(next);
                  if (next) setSelectedAddr(null);
                  else {
                    const def = addresses.find(a => a.isDefault) || addresses[0];
                    if (def) setSelectedAddr(def);
                  }
                }}
              >
                <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
                {addresses.length > 0 ? "Use a different address" : "Add delivery address"}
              </button>

              {showNewForm && (
                <div className="po-new-form">
                  <div className="po-form-row">
                    <div className="po-finp-wrap">
                      <input className="po-finp" placeholder=" " value={newForm.firstName} onChange={e=>setNewForm(p=>({...p,firstName:e.target.value}))} />
                      <label className="po-finp-lbl">First Name *</label>
                    </div>
                    <div className="po-finp-wrap">
                      <input className="po-finp" placeholder=" " value={newForm.lastName} onChange={e=>setNewForm(p=>({...p,lastName:e.target.value}))} />
                      <label className="po-finp-lbl">Last Name</label>
                    </div>
                  </div>
                  <div className="po-finp-wrap">
                    <input className="po-finp" placeholder=" " type="tel" value={newForm.phone} onChange={e=>setNewForm(p=>({...p,phone:e.target.value}))} />
                    <label className="po-finp-lbl">Phone Number *</label>
                  </div>
                  <div className="po-finp-wrap">
                    <input className="po-finp" placeholder=" " value={newForm.street} onChange={e=>setNewForm(p=>({...p,street:e.target.value}))} />
                    <label className="po-finp-lbl">Street Address *</label>
                  </div>
                  <div className="po-finp-wrap">
                    <input className="po-finp" placeholder=" " value={newForm.city} onChange={e=>setNewForm(p=>({...p,city:e.target.value}))} />
                    <label className="po-finp-lbl">City / Area *</label>
                  </div>
                  <div className="po-fsel-wrap">
                    <label className="po-fsel-lbl">বিভাগ (Division) *</label>
                    <select className="po-fsel" value={newForm.division} onChange={e=>setNewForm(p=>({...p,division:e.target.value}))}>
                      <option value="">— Select Division —</option>
                      {DIVISIONS.map(d=><option key={d}>{d}</option>)}
                    </select>
                  </div>
                </div>
              )}

              <button type="button" className="po-manage-link" onClick={() => navigate("/address-book")}>
                <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                </svg>
                Manage Address Book
              </button>

              {/* ── Payment Method ── */}
              <div className="po-section-title" style={{ marginTop:36 }}>Payment Method</div>

              <div className="po-pay-grid">
                {PAYMENT_METHODS.map(m => (
                  <div
                    key={m.id}
                    className={`po-pay-card ${paymentMethod === m.id ? "sel" : ""}`}
                    style={{ "--pc": m.color, "--pb": m.lightBg }}
                    onClick={() => setPaymentMethod(m.id)}
                  >
                    <div className="po-pay-radio"><div className="po-pay-rdot"/></div>
                    <div className="po-pay-logo-box">
                      {m.id === "cod" ? (
                        <div className="po-cod-icon">
                          <svg width="28" height="20" viewBox="0 0 28 20" fill="none">
                            <rect x=".5" y=".5" width="27" height="19" rx="3" stroke="#6B7280"/>
                            <rect y="5" width="28" height="6" fill="#4B5563"/>
                            <rect x="2" y="14" width="6" height="2.5" rx="1" fill="#6B7280"/>
                            <rect x="10" y="14" width="4" height="2.5" rx="1" fill="#6B7280"/>
                          </svg>
                        </div>
                      ) : !logoErrors[m.id] ? (
                        <img
                          src={m.logo} alt={m.label}
                          style={{ maxHeight:38, maxWidth:68, objectFit:"contain" }}
                          onError={() => setLogoErrors(p => ({ ...p, [m.id]: true }))}
                        />
                      ) : (
                        <span style={{ fontWeight:800, fontSize:13, color:m.color }}>{m.fallback}</span>
                      )}
                    </div>
                    <span className="po-pay-lname">{m.label}</span>
                  </div>
                ))}
              </div>

              {/* Payment instructions — now uses dynamic merchant number */}
              {isMobilePay && (
                <div className="po-pay-box" style={{ background:selectedPayment.lightBg, borderColor:selectedPayment.border }}>
                  <div className="po-pay-box-head">
                    <div className="po-pay-box-icon">
                      {!logoErrors[selectedPayment.id] ? (
                        <img src={selectedPayment.logo} alt={selectedPayment.label} style={{ width:30, height:30, objectFit:"contain" }} onError={() => setLogoErrors(p => ({ ...p, [selectedPayment.id]: true }))} />
                      ) : (
                        <span style={{ fontWeight:800, fontSize:11, color:selectedPayment.color }}>{selectedPayment.fallback[0]}</span>
                      )}
                    </div>
                    <span className="po-pay-box-title" style={{ color:selectedPayment.color }}>
                      How to pay via {selectedPayment.label}
                    </span>
                  </div>
                  <div className="po-step">
                    <div className="po-step-n" style={{ background:selectedPayment.color, color:"#fff" }}>1</div>
                    <span>Open your <strong>{selectedPayment.label}</strong> app → tap <strong>Send Money</strong></span>
                  </div>
                  <div className="po-step">
                    <div className="po-step-n" style={{ background:selectedPayment.color, color:"#fff" }}>2</div>
                    <span>Send exactly <strong style={{ color:selectedPayment.color }}>{currency}{shippingFee !== null ? total : `${subtotal}+`}</strong> to our number:</span>
                  </div>
                  {/* Dynamic merchant number from Firestore */}
                  <div className="po-merchant" style={{ borderColor:selectedPayment.border, color:selectedPayment.color }}>
                    <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.8 19.79 19.79 0 01.22 1.18 2 2 0 012.22 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.09a16 16 0 006 6l.66-.66a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92z"/></svg>
                    {merchantNumber}
                    <span style={{ fontSize:10, fontWeight:400, color:"#aaa", marginLeft:4 }}>
                      ({selectedPayment.id === "rocket" ? "Personal" : "Merchant / Personal"})
                    </span>
                  </div>
                  <div className="po-step">
                    <div className="po-step-n" style={{ background:selectedPayment.color, color:"#fff" }}>3</div>
                    <span>Copy the <strong>Transaction ID</strong> from your app and fill below</span>
                  </div>
                  <div className="po-pay-inputs">
                    <div>
                      <label className="po-lbl">Your {selectedPayment.label} Number *</label>
                      <input className={`po-pay-input ${senderNumber.length >= 11 ? "ok" : ""}`} placeholder="01XXXXXXXXX" value={senderNumber} onChange={e => setSenderNumber(e.target.value)} type="tel" maxLength={14} />
                    </div>
                    <div>
                      <label className="po-lbl">Transaction ID (TxID) *</label>
                      <input className={`po-pay-input ${txId.length >= 6 ? "ok" : ""}`}
                        placeholder={selectedPayment.id === "bkash" ? "e.g. ABC1234567" : selectedPayment.id === "nagad" ? "e.g. 1234567890" : "e.g. DBBL1234567"}
                        value={txId} onChange={e => setTxId(e.target.value)} />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* ── RIGHT — Summary ── */}
            <div className="po-panel">
              <div className="po-section-title">Order Summary</div>
              <div>
                <div className="po-sum-row">
                  <span>Subtotal</span><span>{currency}{subtotal}</span>
                </div>
                <div className="po-sum-row">
                  <span>Delivery Fee</span>
                  <span>
                    {shippingFee !== null
                      ? <span style={{ color:"#16a34a", fontWeight:500 }}>{currency}{shippingFee}</span>
                      : <span className="po-ship-pending">
                          <svg width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                          Enter address
                        </span>
                    }
                  </span>
                </div>
                <div className="po-sum-row tot">
                  <span>Total</span>
                  <span>{shippingFee !== null ? `${currency}${total}` : `${currency}${subtotal}+`}</span>
                </div>
              </div>

              {shippingFee !== null && (
                <div style={{ marginTop:10, padding:"9px 14px", background:"#f9f9f9", border:"1px solid #e8e8e8", borderLeft:"2px solid #111", borderRadius:2, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <div>
                    <div style={{ fontSize:8, fontWeight:600, letterSpacing:".22em", textTransform:"uppercase", color:"#bbb", marginBottom:1 }}>Estimated Shipping Fee</div>
                    <div style={{ fontSize:11, color:"#555", fontWeight:400 }}>{shippingFee === 60 ? "Dhaka Division" : "Outside Dhaka Division"}</div>
                  </div>
                  <div style={{ fontFamily:"'Cinzel',serif", fontSize:14, fontWeight:700, color:"#1a1a1a" }}>৳{shippingFee}</div>
                </div>
              )}

              <div className="po-badge" style={{ background:selectedPayment.lightBg, borderColor:selectedPayment.border }}>
                <div className="po-badge-icon">
                  {selectedPayment.id === "cod" ? (
                    <svg width="18" height="13" viewBox="0 0 28 20" fill="none"><rect x=".5" y=".5" width="27" height="19" rx="3" stroke="#6B7280"/><rect y="5" width="28" height="6" fill="#4B5563"/><rect x="2" y="14" width="6" height="2.5" rx="1" fill="#6B7280"/></svg>
                  ) : !logoErrors[selectedPayment.id] ? (
                    <img src={selectedPayment.logo} alt={selectedPayment.label} style={{ width:26, height:26, objectFit:"contain" }} onError={() => setLogoErrors(p => ({ ...p, [selectedPayment.id]: true }))} />
                  ) : (
                    <span style={{ fontSize:9, fontWeight:800, color:selectedPayment.color }}>{selectedPayment.fallback[0]}</span>
                  )}
                </div>
                <span className="po-badge-name" style={{ color:selectedPayment.color }}>{selectedPayment.label}</span>
                {isMobilePay && txId && (
                  <span className="po-badge-check">
                    <svg width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
                    TxID added
                  </span>
                )}
              </div>

              <button type="submit" className="po-submit" disabled={loading}>
                {loading
                  ? <><svg className="po-spin" width="13" height="13" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" opacity=".25"/><path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" opacity=".75"/></svg>Placing Order...</>
                  : isMobilePay ? "Pay & Place Order" : "Place Order"
                }
              </button>
              <p className="po-secure">Secure · Encrypted · Trusted</p>
            </div>

          </div>
        </form>
      </div>
    </>
  );
};

export default PlaceOrder;