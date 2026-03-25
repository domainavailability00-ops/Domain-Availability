// src/Components/Notify.jsx
import React, { useState, useEffect, useCallback, useRef } from "react";

const STYLE = `
@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@700&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap');

.nfy-wrap {
  position: fixed;
  bottom: 28px;
  right: 28px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 10px;
  pointer-events: none;
}

.nfy-item {
  pointer-events: all;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  background: #fff;
  border-radius: 3px;
  padding: 14px 16px 14px 14px;
  min-width: 280px;
  max-width: 340px;
  box-shadow:
    0 4px 6px rgba(0,0,0,.04),
    0 12px 32px rgba(0,0,0,.10),
    0 0 0 1px rgba(0,0,0,.06);
  animation: nfyIn .32s cubic-bezier(.34,1.56,.64,1) forwards;
  position: relative;
  overflow: hidden;
}

.nfy-item.leaving {
  animation: nfyOut .22s ease forwards;
}

@keyframes nfyIn {
  from { opacity:0; transform:translateX(40px) scale(.95); }
  to   { opacity:1; transform:translateX(0)   scale(1);   }
}
@keyframes nfyOut {
  from { opacity:1; transform:translateX(0)  scale(1);    max-height:200px; margin-bottom:0; }
  to   { opacity:0; transform:translateX(40px) scale(.95); max-height:0;    margin-bottom:-10px; }
}

.nfy-bar {
  position: absolute;
  left: 0; top: 0; bottom: 0;
  width: 3px;
  border-radius: 3px 0 0 3px;
}

.nfy-ico {
  width: 32px; height: 32px;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}

.nfy-body { flex: 1; min-width: 0; padding-top: 1px; }

.nfy-title {
  font-family: 'Cinzel', serif;
  font-size: 11px; font-weight: 700;
  letter-spacing: .1em; text-transform: uppercase;
  color: #1a1a1a; margin-bottom: 2px;
}

.nfy-msg {
  font-family: 'DM Sans', sans-serif;
  font-size: 12px; font-weight: 300;
  color: #777; letter-spacing: .02em;
  line-height: 1.5;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}

.nfy-close {
  background: none; border: none; cursor: pointer;
  color: #ccc; padding: 2px; flex-shrink: 0;
  border-radius: 2px; transition: color .15s, background .15s;
  margin-top: -1px;
  display: flex; align-items: center; justify-content: center;
}
.nfy-close:hover { color: #888; background: #f5f5f5; }

.nfy-progress {
  position: absolute;
  bottom: 0; left: 0;
  height: 2px;
  animation: nfyProgress linear forwards;
}
@keyframes nfyProgress {
  from { width: 100%; }
  to   { width: 0%; }
}

/* Cart toast special */
.nfy-cart-img {
  width: 40px; height: 40px;
  object-fit: contain;
  border: 1px solid #f0f0f0;
  border-radius: 2px;
  background: #fafafa;
  mix-blend-mode: multiply;
  flex-shrink: 0;
}
.nfy-cart-label {
  font-family: 'DM Sans', sans-serif;
  font-size: 9.5px; font-weight: 600;
  letter-spacing: .16em; text-transform: uppercase;
  color: #22c55e; margin-bottom: 3px;
  display: flex; align-items: center; gap: 5px;
}
.nfy-cart-name {
  font-family: 'DM Sans', sans-serif;
  font-size: 12px; font-weight: 400;
  color: #1a1a1a; letter-spacing: .01em;
  display: -webkit-box; -webkit-line-clamp: 2;
  -webkit-box-orient: vertical; overflow: hidden;
  line-height: 1.4;
}

@media (max-width: 480px) {
  .nfy-wrap { bottom: 80px; right: 14px; left: 14px; }
  .nfy-item { min-width: unset; max-width: unset; width: 100%; }
}
`;

// ── Singleton event bus ───────────────────────────────────────────────────
let _emit = null;
export const notify = {
  success: (msg, opts) => _emit?.({ type:"success", msg, ...opts }),
  error:   (msg, opts) => _emit?.({ type:"error",   msg, ...opts }),
  info:    (msg, opts) => _emit?.({ type:"info",     msg, ...opts }),
  cart:    (opts)      => _emit?.({ type:"cart",     ...opts }),
};

// ── Config per type ───────────────────────────────────────────────────────
const CFG = {
  success: {
    bar:  "#22c55e",
    ico:  { bg:"#f0fdf4", color:"#22c55e" },
    title:"Success",
    svg: (
      <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
        <polyline points="20 6 9 17 4 12"/>
      </svg>
    ),
  },
  error: {
    bar:  "#ef4444",
    ico:  { bg:"#fff5f5", color:"#ef4444" },
    title:"Error",
    svg: (
      <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="10"/>
        <line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
      </svg>
    ),
  },
  info: {
    bar:  "#60a5fa",
    ico:  { bg:"#eff6ff", color:"#3b82f6" },
    title:"Info",
    svg: (
      <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="10"/>
        <line x1="12" y1="8" x2="12" y2="12"/>
        <line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
    ),
  },
};

const DURATION = 3800;

// ── Single notification item ──────────────────────────────────────────────
const NfyItem = ({ n, onRemove }) => {
  const [leaving, setLeaving] = useState(false);
  const timerRef = useRef(null);

  const dismiss = useCallback(() => {
    setLeaving(true);
    setTimeout(() => onRemove(n.id), 220);
  }, [n.id, onRemove]);

  useEffect(() => {
    timerRef.current = setTimeout(dismiss, DURATION);
    return () => clearTimeout(timerRef.current);
  }, [dismiss]);

  // Cart notification
  if (n.type === "cart") {
    return (
      <div className={`nfy-item ${leaving ? "leaving" : ""}`}>
        <div className="nfy-bar" style={{ background:"#22c55e" }} />
        {n.image && <img src={n.image} className="nfy-cart-img" alt="" />}
        <div style={{ flex:1, minWidth:0 }}>
          <div className="nfy-cart-label">
            <svg width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            Added to Cart
          </div>
          <div className="nfy-cart-name">{n.name}</div>
          {n.qty > 1 && (
            <div style={{ fontSize:10, color:"#bbb", marginTop:2, fontFamily:"'DM Sans',sans-serif", letterSpacing:".05em" }}>
              Qty: {n.qty}
            </div>
          )}
        </div>
        <button className="nfy-close" onClick={dismiss}>
          <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
        <div className="nfy-progress" style={{ background:"#22c55e", animationDuration:`${DURATION}ms`, opacity:.25 }} />
      </div>
    );
  }

  const cfg = CFG[n.type] || CFG.info;

  return (
    <div className={`nfy-item ${leaving ? "leaving" : ""}`}>
      <div className="nfy-bar" style={{ background:cfg.bar }} />
      <div className="nfy-ico" style={{ background:cfg.ico.bg, color:cfg.ico.color }}>
        {cfg.svg}
      </div>
      <div className="nfy-body">
        <div className="nfy-title">{n.title || cfg.title}</div>
        <div className="nfy-msg" title={n.msg}>{n.msg}</div>
      </div>
      <button className="nfy-close" onClick={dismiss}>
        <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
      <div className="nfy-progress" style={{ background:cfg.bar, animationDuration:`${DURATION}ms`, opacity:.2 }} />
    </div>
  );
};

// ── Container (mount once in App) ─────────────────────────────────────────
export const NotifyContainer = () => {
  const [items, setItems] = useState([]);

  useEffect(() => {
    _emit = (n) => setItems(prev => [...prev.slice(-4), { ...n, id: Date.now() + Math.random() }]);
    return () => { _emit = null; };
  }, []);

  const remove = useCallback((id) => {
    setItems(prev => prev.filter(n => n.id !== id));
  }, []);

  return (
    <>
      <style>{STYLE}</style>
      <div className="nfy-wrap">
        {items.map(n => <NfyItem key={n.id} n={n} onRemove={remove} />)}
      </div>
    </>
  );
};

export default notify;