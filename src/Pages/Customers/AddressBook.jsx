// src/Pages/Customers/AddressBook.jsx
import React, { useState, useEffect, useContext, useRef } from "react";
import { ShopContext } from "../../Context/ShopContext";
import { db } from "../../firebase";
import { collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot, serverTimestamp } from "firebase/firestore";
import notify from "../../Components/Notify";

export const DIVISIONS = ["Dhaka","Chattogram","Rajshahi","Khulna","Barishal","Sylhet","Rangpur","Mymensingh"];
export const getShippingFee = (division = "") => division.toLowerCase().trim() === "dhaka" ? 60 : 120;

const emptyForm = { label:"Home", firstName:"", lastName:"", phone:"", street:"", city:"", division:"", isDefault:false };

const AddressBook = () => {
  const { user, navigate } = useContext(ShopContext);
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [modal, setModal]         = useState(null);
  const [form, setForm]           = useState(emptyForm);
  const [saving, setSaving]       = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const pageRef = useRef(null);

  useEffect(() => { if (pageRef.current) pageRef.current.classList.add("ab-enter"); }, []);

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    const unsub = onSnapshot(collection(db, "users", user.uid, "addresses"), snap => {
      setAddresses(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return () => unsub();
  }, [user]);

  const openAdd  = () => { setForm(emptyForm); setModal("add"); };
  const openEdit = (addr) => { setForm({ label:addr.label||"Home", firstName:addr.firstName||"", lastName:addr.lastName||"", phone:addr.phone||"", street:addr.street||"", city:addr.city||"", division:addr.division||"", isDefault:addr.isDefault||false }); setModal(addr); };

  const handleSave = async () => {
    if (!form.firstName || !form.phone || !form.street || !form.city) { notify.error("Please fill all required fields"); return; }
    setSaving(true);
    try {
      const ref = collection(db, "users", user.uid, "addresses");
      if (form.isDefault) {
        for (const a of addresses)
          if (a.isDefault && a.id !== modal?.id)
            await updateDoc(doc(db, "users", user.uid, "addresses", a.id), { isDefault: false });
      }
      if (modal === "add") { await addDoc(ref, { ...form, createdAt: serverTimestamp() }); notify.success("Address added!"); }
      else { await updateDoc(doc(db, "users", user.uid, "addresses", modal.id), form); notify.success("Address updated!"); }
      setModal(null);
    } catch { notify.error("Failed to save address"); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try { await deleteDoc(doc(db, "users", user.uid, "addresses", id)); notify.success("Address deleted"); }
    catch { notify.error("Failed to delete"); }
    finally { setDeleteConfirm(null); }
  };

  const setDefault = async (addr) => {
    try {
      for (const a of addresses)
        if (a.isDefault && a.id !== addr.id)
          await updateDoc(doc(db, "users", user.uid, "addresses", a.id), { isDefault: false });
      await updateDoc(doc(db, "users", user.uid, "addresses", addr.id), { isDefault: true });
      notify.success("Default address updated");
    } catch { notify.error("Failed"); }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');

        @keyframes ab-pageIn { 0%{opacity:0;transform:translateY(14px)} 100%{opacity:1;transform:translateY(0)} }
        @keyframes ab-fadeUp { 0%{opacity:0;transform:translateY(18px)} 100%{opacity:1;transform:translateY(0)} }
        @keyframes abFadeIn  { from{opacity:0} to{opacity:1} }
        @keyframes abSlideUp { from{opacity:0;transform:translateY(28px) scale(.95)} to{opacity:1;transform:translateY(0) scale(1)} }
        @keyframes ab-spin   { to{transform:rotate(360deg)} }

        .ab-enter { animation: ab-pageIn 0.38s cubic-bezier(0.22,1,0.36,1) both; }
        .ab-enter .ab-header { animation: ab-fadeUp 0.44s cubic-bezier(0.22,1,0.36,1) 0.06s both; }
        .ab-enter .ab-top    { animation: ab-fadeUp 0.44s cubic-bezier(0.22,1,0.36,1) 0.14s both; }
        .ab-enter .ab-card:nth-child(1) { animation: ab-fadeUp 0.4s cubic-bezier(0.22,1,0.36,1) 0.20s both; }
        .ab-enter .ab-card:nth-child(2) { animation: ab-fadeUp 0.4s cubic-bezier(0.22,1,0.36,1) 0.26s both; }
        .ab-enter .ab-card:nth-child(3) { animation: ab-fadeUp 0.4s cubic-bezier(0.22,1,0.36,1) 0.32s both; }
        .ab-enter .ab-card:nth-child(n+4){ animation: ab-fadeUp 0.4s cubic-bezier(0.22,1,0.36,1) 0.36s both; }

        .ab { font-family:'DM Sans',sans-serif; background:#fff; min-height:100vh; }

        .ab-header { text-align:center; padding:52px 24px 36px; border-bottom:1px solid #efefef; }
        .ab-tag { display:inline-flex; align-items:center; gap:10px; margin-bottom:10px; }
        .ab-tag-line { width:26px; height:1.5px; background:#bbb; }
        .ab-tag-text { font-size:11px; font-weight:500; letter-spacing:.2em; text-transform:uppercase; color:#999; }
        .ab-title { font-family:'Cinzel',serif; font-size:clamp(22px,3vw,34px); font-weight:700; color:#1a1a1a; letter-spacing:.04em; }
        .ab-title span { color:#888; font-weight:600; }

        .ab-body { max-width:780px; margin:0 auto; padding:40px 32px 72px; }
        .ab-top { display:flex; align-items:center; justify-content:space-between; margin-bottom:28px; flex-wrap:wrap; gap:12px; }
        .ab-section-title { font-family:'Cinzel',serif; font-size:11px; font-weight:700; letter-spacing:.18em; text-transform:uppercase; color:#1a1a1a; display:flex; align-items:center; gap:10px; }
        .ab-section-title::after { content:''; width:40px; height:1px; background:#efefef; }

        .ab-add-btn { display:inline-flex; align-items:center; gap:7px; background:#111; color:#fff; border:none; padding:10px 18px; font-family:'DM Sans',sans-serif; font-size:10px; font-weight:600; letter-spacing:.18em; text-transform:uppercase; cursor:pointer; border-radius:2px; transition:background .2s; }
        .ab-add-btn:hover { background:#333; }

        .ab-empty { text-align:center; padding:56px 24px; display:flex; flex-direction:column; align-items:center; }
        .ab-empty-icon { color:#e8e8e8; margin-bottom:16px; display:block; }
        .ab-empty-title { font-family:'Cinzel',serif; font-size:14px; font-weight:700; color:#ccc; letter-spacing:.08em; margin-bottom:6px; }
        .ab-empty-sub { font-size:12px; font-weight:300; color:#ddd; letter-spacing:.04em; }

        .ab-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(300px,1fr)); gap:14px; }
        .ab-card { border:1px solid #efefef; border-radius:2px; padding:20px 22px; transition:border-color .2s,box-shadow .2s; position:relative; }
        .ab-card:hover { border-color:#ccc; box-shadow:0 2px 16px rgba(0,0,0,.07); }
        .ab-card.default-card { border-color:#1a1a1a; }
        .ab-card-top { display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:14px; }
        .ab-card-label-row { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
        .ab-card-label { font-family:'Cinzel',serif; font-size:11px; font-weight:700; letter-spacing:.14em; text-transform:uppercase; color:#1a1a1a; }
        .ab-default-badge { font-size:8.5px; font-weight:600; letter-spacing:.16em; text-transform:uppercase; background:#1a1a1a; color:#fff; padding:2px 8px; border-radius:2px; }
        .ab-shipping-badge { font-size:8.5px; font-weight:600; letter-spacing:.12em; background:#f5f5f5; color:#555; border:1px solid #e8e8e8; padding:2px 8px; border-radius:2px; }
        .ab-card-actions { display:flex; gap:6px; }
        .ab-action-btn { background:none; border:1px solid #e8e8e8; padding:5px 10px; font-family:'DM Sans',sans-serif; font-size:9.5px; font-weight:600; letter-spacing:.12em; text-transform:uppercase; cursor:pointer; border-radius:2px; transition:all .15s; color:#888; }
        .ab-action-btn:hover { border-color:#999; color:#1a1a1a; }
        .ab-action-btn.danger:hover { border-color:#ef4444; color:#ef4444; background:#fff5f5; }
        .ab-card-name { font-size:13px; font-weight:500; color:#1a1a1a; margin-bottom:4px; }
        .ab-card-line { font-size:12px; font-weight:300; color:#888; line-height:1.7; }
        .ab-card-phone { font-size:11.5px; font-weight:400; color:#aaa; margin-top:8px; }
        .ab-set-default { margin-top:14px; padding-top:12px; border-top:1px solid #f5f5f5; display:flex; align-items:center; gap:7px; background:none; border-left:none; border-right:none; border-bottom:none; width:100%; cursor:pointer; font-family:'DM Sans',sans-serif; font-size:10px; font-weight:500; letter-spacing:.14em; text-transform:uppercase; color:#bbb; transition:color .15s; }
        .ab-set-default:hover { color:#1a1a1a; }

        .ab-mbk { position:fixed; inset:0; background:rgba(8,8,8,.58); backdrop-filter:blur(14px); z-index:999; display:flex; align-items:center; justify-content:center; padding:16px; animation:abFadeIn .2s ease; }
        .ab-modal { background:#fff; width:100%; max-width:500px; max-height:92vh; overflow-y:auto; border-radius:2px; box-shadow:0 2px 0 #111,0 60px 120px rgba(0,0,0,.3); animation:abSlideUp .3s cubic-bezier(.34,1.25,.64,1); }
        .ab-modal-head { display:flex; align-items:center; justify-content:space-between; padding:20px 28px 18px; border-bottom:1px solid #f0f0f0; position:sticky; top:0; background:#fff; z-index:1; }
        .ab-modal-eyebrow { font-size:9px; font-weight:600; letter-spacing:.24em; text-transform:uppercase; color:#ccc; margin-bottom:3px; }
        .ab-modal-title { font-family:'Cinzel',serif; font-size:17px; font-weight:700; color:#1a1a1a; letter-spacing:.05em; }
        .ab-modal-close { width:32px; height:32px; display:flex; align-items:center; justify-content:center; background:none; border:1px solid #efefef; cursor:pointer; color:#bbb; border-radius:2px; transition:all .15s; flex-shrink:0; }
        .ab-modal-close:hover { border-color:#bbb; color:#1a1a1a; background:#fafafa; }
        .ab-modal-body { padding:24px 28px; display:flex; flex-direction:column; gap:16px; }
        .ab-group-lbl { font-size:9px; font-weight:600; letter-spacing:.22em; text-transform:uppercase; color:#ccc; margin-bottom:8px; display:flex; align-items:center; gap:8px; }
        .ab-group-lbl::after { content:''; flex:1; height:1px; background:#f5f5f5; }
        .ab-label-seg { display:grid; grid-template-columns:1fr 1fr; border:1px solid #e4e4e4; border-radius:2px; overflow:hidden; }
        .ab-label-btn { padding:11px 0; font-family:'DM Sans',sans-serif; font-size:11px; font-weight:500; letter-spacing:.14em; text-transform:uppercase; border:none; background:#fff; cursor:pointer; transition:all .2s; color:#bbb; display:flex; align-items:center; justify-content:center; gap:8px; }
        .ab-label-btn + .ab-label-btn { border-left:1px solid #e4e4e4; }
        .ab-label-btn:hover { background:#fafafa; color:#666; }
        .ab-label-btn.on { background:#111; color:#fff; }
        .ab-label-btn.on + .ab-label-btn { border-left-color:#111; }
        .ab-finp-wrap { position:relative; }
        .ab-finp { width:100%; border:1px solid #e8e8e8; border-radius:2px; padding:18px 14px 6px; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:400; color:#1a1a1a; outline:none; background:#fafafa; transition:border-color .2s,background .2s; box-sizing:border-box; }
        .ab-finp:focus { border-color:#111; background:#fff; }
        .ab-finp-lbl { position:absolute; left:14px; top:50%; transform:translateY(-50%); font-size:10px; font-weight:500; letter-spacing:.16em; text-transform:uppercase; color:#bbb; pointer-events:none; transition:all .18s ease; transform-origin:left center; }
        .ab-finp:focus ~ .ab-finp-lbl, .ab-finp:not(:placeholder-shown) ~ .ab-finp-lbl { top:10px; transform:none; font-size:8px; color:#aaa; letter-spacing:.2em; }
        .ab-inp-row { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
        .ab-fsel-wrap { position:relative; }
        .ab-fsel-wrap::after { content:''; position:absolute; right:14px; top:50%; transform:translateY(-50%); width:0; height:0; border-left:4px solid transparent; border-right:4px solid transparent; border-top:5px solid #bbb; pointer-events:none; }
        .ab-fsel { width:100%; border:1px solid #e8e8e8; border-radius:2px; padding:18px 36px 6px 14px; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:400; color:#1a1a1a; outline:none; background:#fafafa; appearance:none; cursor:pointer; transition:border-color .2s; box-sizing:border-box; }
        .ab-fsel:focus { border-color:#111; background:#fff; }
        .ab-fsel-lbl { position:absolute; left:14px; top:10px; font-size:8px; font-weight:500; letter-spacing:.2em; text-transform:uppercase; color:#aaa; pointer-events:none; }
        .ab-ship-chip { display:flex; align-items:center; justify-content:space-between; padding:10px 14px; background:#f9f9f9; border:1px solid #e8e8e8; border-left:2px solid #111; border-radius:2px; }
        .ab-ship-chip-tag { font-size:8px; font-weight:600; letter-spacing:.22em; text-transform:uppercase; color:#bbb; margin-bottom:1px; }
        .ab-ship-chip-city { font-size:11px; color:#555; font-weight:400; }
        .ab-ship-chip-fee { font-family:'DM Sans',sans-serif; font-size:14px; font-weight:700; color:#1a1a1a; }
        .ab-default-row { display:flex; align-items:center; gap:12px; padding:13px 16px; border:1px solid #f0f0f0; border-radius:2px; cursor:pointer; transition:border-color .15s; background:#fafafa; }
        .ab-default-row:hover { border-color:#ccc; background:#fff; }
        .ab-default-chk { width:15px; height:15px; accent-color:#111; flex-shrink:0; }
        .ab-default-txt { font-size:12px; font-weight:400; color:#555; }
        .ab-default-sub { font-size:10px; font-weight:300; color:#bbb; margin-top:1px; }
        .ab-modal-foot { padding:16px 28px; border-top:1px solid #f0f0f0; display:flex; gap:10px; justify-content:flex-end; background:#fafafa; position:sticky; bottom:0; }
        .ab-modal-cancel { font-family:'DM Sans',sans-serif; font-size:10px; font-weight:600; letter-spacing:.16em; text-transform:uppercase; border:1px solid #e0e0e0; color:#888; background:#fff; padding:12px 22px; cursor:pointer; border-radius:2px; transition:all .15s; }
        .ab-modal-cancel:hover { border-color:#999; color:#1a1a1a; }
        .ab-modal-save { font-family:'DM Sans',sans-serif; font-size:10px; font-weight:600; letter-spacing:.16em; text-transform:uppercase; border:none; background:#111; color:#fff; padding:12px 28px; cursor:pointer; border-radius:2px; transition:background .15s; display:inline-flex; align-items:center; gap:8px; }
        .ab-modal-save:hover:not(:disabled) { background:#333; }
        .ab-modal-save:disabled { opacity:.4; cursor:not-allowed; }
        .ab-spin { animation:ab-spin .8s linear infinite; }

        .ab-del-mbk { position:fixed; inset:0; background:rgba(8,8,8,.65); backdrop-filter:blur(14px); z-index:1000; display:flex; align-items:center; justify-content:center; padding:16px; }
        .ab-del-modal { background:#fff; width:100%; max-width:340px; border-radius:2px; overflow:hidden; box-shadow:0 60px 120px rgba(0,0,0,.28); animation:abSlideUp .28s cubic-bezier(.34,1.3,.64,1); }
        .ab-del-strip { height:3px; background:linear-gradient(90deg,#dc2626,#ef4444,#fca5a5); }
        .ab-del-body { padding:28px 24px 22px; }
        .ab-del-ico { width:48px; height:48px; border-radius:50%; background:linear-gradient(135deg,#fff5f5,#fee2e2); border:1px solid #fecaca; display:flex; align-items:center; justify-content:center; margin:0 auto 16px; color:#dc2626; }
        .ab-del-title { font-family:'Cinzel',serif; font-size:16px; font-weight:700; color:#1a1a1a; text-align:center; margin-bottom:8px; letter-spacing:.04em; }
        .ab-del-sub { font-size:12px; font-weight:300; color:#999; text-align:center; line-height:1.6; margin-bottom:20px; }
        .ab-del-btns { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
        .ab-del-cancel { font-family:'DM Sans',sans-serif; font-size:10px; font-weight:600; letter-spacing:.18em; text-transform:uppercase; border:1px solid #e0e0e0; color:#888; background:none; padding:12px; cursor:pointer; border-radius:2px; transition:all .15s; }
        .ab-del-cancel:hover { border-color:#999; color:#1a1a1a; }
        .ab-del-confirm { font-family:'DM Sans',sans-serif; font-size:10px; font-weight:600; letter-spacing:.18em; text-transform:uppercase; border:none; background:linear-gradient(135deg,#dc2626,#b91c1c); color:#fff; padding:12px; cursor:pointer; border-radius:2px; display:flex; align-items:center; justify-content:center; gap:6px; transition:all .18s; }
        .ab-del-confirm:hover { transform:translateY(-1px); }

        @media(max-width:600px) { .ab-body { padding:28px 16px 56px; } .ab-inp-row { grid-template-columns:1fr; } .ab-modal-body { padding:20px; } .ab-modal-head { padding:18px 20px 16px; } .ab-modal-foot { padding:14px 20px; } }
        @media(max-width:480px) { .ab-header { padding:36px 16px 24px; } }
      `}</style>

      {modal && (
        <div className="ab-mbk" onClick={() => setModal(null)}>
          <div className="ab-modal" onClick={e => e.stopPropagation()}>
            <div className="ab-modal-head">
              <div>
                <div className="ab-modal-eyebrow">Address Book</div>
                <div className="ab-modal-title">{modal === "add" ? "Add New Address" : "Edit Address"}</div>
              </div>
              <button className="ab-modal-close" onClick={() => setModal(null)}>
                <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <div className="ab-modal-body">
              <div>
                <div className="ab-group-lbl">Address Type</div>
                <div className="ab-label-seg">
                  {["Home","Office"].map(l => (
                    <button key={l} type="button" className={`ab-label-btn ${form.label === l ? "on" : ""}`} onClick={() => setForm(p => ({ ...p, label: l }))}>
                      {l === "Home"
                        ? <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z"/><path d="M9 21V12h6v9"/></svg>
                        : <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="14" rx="1"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/></svg>}
                      {l}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="ab-group-lbl">Full Name</div>
                <div className="ab-inp-row">
                  <div className="ab-finp-wrap"><input value={form.firstName} onChange={e => setForm(p => ({ ...p, firstName: e.target.value }))} placeholder=" " className="ab-finp" /><label className="ab-finp-lbl">First Name *</label></div>
                  <div className="ab-finp-wrap"><input value={form.lastName} onChange={e => setForm(p => ({ ...p, lastName: e.target.value }))} placeholder=" " className="ab-finp" /><label className="ab-finp-lbl">Last Name</label></div>
                </div>
              </div>
              <div>
                <div className="ab-group-lbl">Contact</div>
                <div className="ab-finp-wrap"><input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} placeholder=" " type="tel" className="ab-finp" /><label className="ab-finp-lbl">Phone Number *</label></div>
              </div>
              <div>
                <div className="ab-group-lbl">Delivery Address</div>
                <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                  <div className="ab-finp-wrap"><input value={form.street} onChange={e => setForm(p => ({ ...p, street: e.target.value }))} placeholder=" " className="ab-finp" /><label className="ab-finp-lbl">Street Address *</label></div>
                  <div className="ab-finp-wrap"><input value={form.city} onChange={e => setForm(p => ({ ...p, city: e.target.value }))} placeholder=" " className="ab-finp" /><label className="ab-finp-lbl">City / Area *</label></div>
                  <div className="ab-fsel-wrap">
                    <label className="ab-fsel-lbl">বিভাগ (Division) *</label>
                    <select value={form.division} onChange={e => setForm(p => ({ ...p, division: e.target.value }))} className="ab-fsel">
                      <option value="">— Select Division —</option>
                      {DIVISIONS.map(d => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                </div>
              </div>
              {form.division && (
                <div className="ab-ship-chip">
                  <div><div className="ab-ship-chip-tag">Estimated Shipping Fee</div><div className="ab-ship-chip-city">{form.division} Division</div></div>
                  <div className="ab-ship-chip-fee">৳{getShippingFee(form.division)}</div>
                </div>
              )}
              <label className="ab-default-row">
                <input type="checkbox" className="ab-default-chk" checked={form.isDefault} onChange={e => setForm(p => ({ ...p, isDefault: e.target.checked }))} />
                <div><div className="ab-default-txt">Set as default address</div><div className="ab-default-sub">Used automatically at checkout</div></div>
              </label>
            </div>
            <div className="ab-modal-foot">
              <button className="ab-modal-cancel" onClick={() => setModal(null)}>Cancel</button>
              <button className="ab-modal-save" onClick={handleSave} disabled={saving}>
                {saving
                  ? <><svg className="ab-spin" width="12" height="12" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" opacity=".2"/><path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" opacity=".8"/></svg>Saving…</>
                  : <><svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>Save Address</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div className="ab-del-mbk" onClick={() => setDeleteConfirm(null)}>
          <div className="ab-del-modal" onClick={e => e.stopPropagation()}>
            <div className="ab-del-strip"/>
            <div className="ab-del-body">
              <div className="ab-del-ico"><svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg></div>
              <p className="ab-del-title">Remove Address?</p>
              <p className="ab-del-sub">This address will be permanently removed from your address book.</p>
              <div className="ab-del-btns">
                <button className="ab-del-cancel" onClick={() => setDeleteConfirm(null)}>Cancel</button>
                <button className="ab-del-confirm" onClick={() => handleDelete(deleteConfirm)}>
                  <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                  Remove
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="ab" ref={pageRef}>
        <div className="ab-header">
          <div className="ab-tag"><span className="ab-tag-line"/><span className="ab-tag-text">Account</span><span className="ab-tag-line"/></div>
          <h1 className="ab-title">Address <span>Book</span></h1>
        </div>
        <div className="ab-body">
          <div className="ab-top">
            <div className="ab-section-title">Saved Addresses</div>
            <button className="ab-add-btn" onClick={openAdd}>
              <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Add Address
            </button>
          </div>
          {loading ? (
            <div style={{ textAlign:"center", padding:"56px 0", color:"#ccc", fontSize:12, letterSpacing:".1em" }}>Loading...</div>
          ) : addresses.length === 0 ? (
            <div className="ab-empty">
              <svg className="ab-empty-icon" width="52" height="52" fill="none" stroke="currentColor" strokeWidth="1" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
              <p className="ab-empty-title">No Addresses Saved</p>
              <p className="ab-empty-sub">Add an address to speed up checkout</p>
            </div>
          ) : (
            <div className="ab-grid">
              {addresses.map(addr => (
                <div key={addr.id} className={`ab-card ${addr.isDefault ? "default-card" : ""}`}>
                  <div className="ab-card-top">
                    <div className="ab-card-label-row">
                      <span className="ab-card-label">{addr.label || "Address"}</span>
                      {addr.isDefault && <span className="ab-default-badge">Default</span>}
                      <span className="ab-shipping-badge">৳{getShippingFee(addr.division)}</span>
                    </div>
                    <div className="ab-card-actions">
                      <button className="ab-action-btn" onClick={() => openEdit(addr)}>Edit</button>
                      <button className="ab-action-btn danger" onClick={() => setDeleteConfirm(addr.id)}>Delete</button>
                    </div>
                  </div>
                  <p className="ab-card-name">{addr.firstName} {addr.lastName}</p>
                  <p className="ab-card-line">{addr.street}</p>
                  <p className="ab-card-line">{addr.city}, {addr.division} Division</p>
                  <p className="ab-card-phone">{addr.phone}</p>
                  {!addr.isDefault && (
                    <button className="ab-set-default" onClick={() => setDefault(addr)}>
                      <svg width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 8 12 12 14 14"/></svg>
                      Set as Default
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default AddressBook;