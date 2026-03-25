// src/Components/Navbar.jsx
import React, { useState, useContext, useEffect, useRef } from "react";
import { assets } from "../assets/assets";
import { Link, NavLink } from "react-router-dom";
import { ShopContext } from "../Context/ShopContext";
import { auth } from "../firebase";
import { signOut } from "firebase/auth";
import notify from "./Notify";

const Navbar = () => {
  const [visible, setVisible] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mounted, setMounted] = useState(false);
  const searchRef = useRef(null);
  const { getCartCount, user, navigate, authReady, setSearch, setShowSearch } = useContext(ShopContext);

  useEffect(() => {
    const t = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(t);
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (searchOpen && searchRef.current) searchRef.current.focus();
  }, [searchOpen]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setVisible(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      notify.success("Logged out successfully");
      navigate("/login");
      setVisible(false);
    } catch {
      notify.error("Logout failed");
    }
  };

  const handleSearchSubmit = () => {
    const q = searchQuery.trim();
    if (!q) return;
    if (typeof setSearch === "function") setSearch(q);
    if (typeof setShowSearch === "function") setShowSearch(true);
    setSearchOpen(false);
    setSearchQuery("");
    navigate(`/collection?search=${encodeURIComponent(q)}`);
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === "Enter") handleSearchSubmit();
    if (e.key === "Escape") { setSearchOpen(false); setSearchQuery(""); }
  };

  const navLinks = [
    { to: "/", label: "HOME" },
    { to: "/collection", label: "COLLECTION" },
    { to: "/about", label: "ABOUT" },
    { to: "/contact", label: "CONTACT" },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');

        @keyframes nb-slideDown { 0%{opacity:0;transform:translateY(-100%)} 100%{opacity:1;transform:translateY(0)} }
        @keyframes nb-fadeIn    { 0%{opacity:0;transform:translateY(-6px)}   100%{opacity:1;transform:translateY(0)} }
        @keyframes nb-pulse     { 0%,100%{opacity:1} 50%{opacity:0.4} }

        .nb-mounted { animation: nb-slideDown 0.42s cubic-bezier(0.22,1,0.36,1) both; }
        .nb-mounted .nb-logo { animation: nb-fadeIn 0.4s cubic-bezier(0.22,1,0.36,1) 0.18s both; }
        .nb-mounted .nb-links li:nth-child(1) a { animation: nb-fadeIn 0.38s cubic-bezier(0.22,1,0.36,1) 0.22s both; }
        .nb-mounted .nb-links li:nth-child(2) a { animation: nb-fadeIn 0.38s cubic-bezier(0.22,1,0.36,1) 0.28s both; }
        .nb-mounted .nb-links li:nth-child(3) a { animation: nb-fadeIn 0.38s cubic-bezier(0.22,1,0.36,1) 0.34s both; }
        .nb-mounted .nb-links li:nth-child(4) a { animation: nb-fadeIn 0.38s cubic-bezier(0.22,1,0.36,1) 0.40s both; }
        .nb-mounted .nb-actions > *:nth-child(1) { animation: nb-fadeIn 0.36s cubic-bezier(0.22,1,0.36,1) 0.44s both; }
        .nb-mounted .nb-actions > *:nth-child(2) { animation: nb-fadeIn 0.36s cubic-bezier(0.22,1,0.36,1) 0.49s both; }
        .nb-mounted .nb-actions > *:nth-child(3) { animation: nb-fadeIn 0.36s cubic-bezier(0.22,1,0.36,1) 0.54s both; }
        .nb-mounted .nb-actions > *:nth-child(4) { animation: nb-fadeIn 0.36s cubic-bezier(0.22,1,0.36,1) 0.58s both; }

        .nb * { box-sizing:border-box; margin:0; padding:0; }
        .nb { font-family:'Outfit',sans-serif; position:sticky; top:0; z-index:100; background:#fff; border-bottom:1px solid #efefef; transition:box-shadow 0.3s ease; }
        .nb.scrolled { box-shadow:0 2px 16px rgba(0,0,0,0.07); }
        .nb-inner { max-width:1280px; margin:0 auto; padding:0 40px; height:70px; display:flex; align-items:center; justify-content:space-between; gap:24px; }

        /* ✅ Logo size বাড়ানো হয়েছে: 36px → 52px */
        .nb-logo img { height:52px; width:auto; object-fit:contain; display:block; }

        .nb-links { display:flex; align-items:center; gap:0; list-style:none; }
        .nb-links a { font-size:13px; font-weight:500; letter-spacing:0.08em; color:#555; text-decoration:none; padding:8px 16px; position:relative; transition:color 0.2s; }
        .nb-links a::after { content:''; position:absolute; bottom:0; left:16px; right:16px; height:2px; background:#000; transform:scaleX(0); transform-origin:center; transition:transform 0.25s ease; border-radius:1px; }
        .nb-links a:hover { color:#000; }
        .nb-links a:hover::after { transform:scaleX(1); }
        .nb-links a.active { color:#000; font-weight:600; }
        .nb-links a.active::after { transform:scaleX(1); }
        .nb-actions { display:flex; align-items:center; gap:4px; }
        .nb-btn { width:38px; height:38px; display:flex; align-items:center; justify-content:center; border:none; background:transparent; cursor:pointer; border-radius:8px; color:#333; transition:background 0.18s,color 0.18s; text-decoration:none; position:relative; flex-shrink:0; }
        .nb-btn:hover { background:#f5f5f5; color:#000; }
        .nb-cart-badge { position:absolute; top:2px; right:2px; width:16px; height:16px; background:#000; color:#fff; font-size:9px; font-weight:600; border-radius:50%; display:flex; align-items:center; justify-content:center; pointer-events:none; font-family:'Outfit',sans-serif; }

        /* ── Profile ── */
        .nb-profile { position:relative; }
        .nb-dropdown { position:absolute; top:calc(100% + 10px); right:0; width:188px; background:#fff; border:1px solid #e8e8e8; border-radius:10px; padding:6px; box-shadow:0 8px 32px rgba(0,0,0,0.1); opacity:0; visibility:hidden; transform:translateY(-6px); transition:opacity 0.2s,transform 0.2s,visibility 0.2s; z-index:200; }
        .nb-profile:hover .nb-dropdown { opacity:1; visibility:visible; transform:translateY(0); }
        .nb-dropdown-header { padding:8px 10px 7px; border-bottom:1px solid #f0f0f0; margin-bottom:4px; }
        .nb-dropdown-name { font-size:12px; font-weight:600; color:#111; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; font-family:'Outfit',sans-serif; }
        .nb-dropdown-email { font-size:11px; color:#999; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; margin-top:1px; font-family:'Outfit',sans-serif; }
        .nb-dropdown-item { display:flex; align-items:center; gap:8px; width:100%; padding:8px 10px; font-size:13px; font-family:'Outfit',sans-serif; font-weight:400; color:#444; border-radius:6px; border:none; background:transparent; cursor:pointer; text-align:left; text-decoration:none; transition:background 0.15s,color 0.15s; }
        .nb-dropdown-item:hover { background:#f7f7f7; color:#000; }
        .nb-dropdown-item.logout:hover { background:#fff5f5; color:#d93025; }
        .nb-dropdown-divider { height:1px; background:#f0f0f0; margin:4px 6px; }

        /* ── Search Overlay ── */
        .nb-search-overlay { position:fixed; inset:0; background:rgba(0,0,0,0.3); backdrop-filter:blur(4px); z-index:500; display:flex; align-items:flex-start; justify-content:center; padding:100px 16px 0; opacity:0; pointer-events:none; transition:opacity 0.25s ease; box-sizing:border-box; }
        .nb-search-overlay.open { opacity:1; pointer-events:all; }
        .nb-search-box { width:100%; max-width:600px; background:#fff; border-radius:12px; padding:6px 6px 6px 16px; display:flex; align-items:center; gap:8px; box-shadow:0 20px 60px rgba(0,0,0,0.15); transform:translateY(-16px); transition:transform 0.28s cubic-bezier(0.4,0,0.2,1); border:1px solid #e8e8e8; box-sizing:border-box; min-width:0; }
        .nb-search-overlay.open .nb-search-box { transform:translateY(0); }
        .nb-search-box input { flex:1; min-width:0; border:none; outline:none; font-family:'Outfit',sans-serif; font-size:15px; color:#111; background:transparent; padding:10px 0; }
        .nb-search-box input::placeholder { color:#bbb; }
        .nb-search-go { background:#111; color:#fff; border:none; padding:10px 16px; border-radius:8px; cursor:pointer; font-family:'Outfit',sans-serif; font-size:12px; font-weight:600; letter-spacing:0.06em; white-space:nowrap; flex-shrink:0; transition:background 0.15s; }
        .nb-search-go:hover { background:#333; }
        .nb-search-close { width:34px; height:34px; min-width:34px; border-radius:8px; border:1px solid #eee; background:#f8f8f8; cursor:pointer; display:flex; align-items:center; justify-content:center; font-size:13px; color:#777; flex-shrink:0; transition:all 0.15s; }
        .nb-search-close:hover { background:#111; color:#fff; border-color:#111; }
        .nb-search-hint { display:block; text-align:center; margin-top:10px; font-family:'Outfit',sans-serif; font-size:11px; color:rgba(255,255,255,0.35); letter-spacing:0.05em; }
        @media (max-width: 480px) {
          .nb-search-overlay { padding:70px 12px 0; }
          .nb-search-box { padding:4px 4px 4px 14px; gap:6px; border-radius:10px; }
          .nb-search-box input { font-size:14px; }
          .nb-search-go { padding:9px 13px; font-size:11px; border-radius:7px; }
          .nb-search-hint { font-size:10px; }
        }

        /* ── Hamburger ── */
        .nb-hamburger { display:none; flex-direction:column; gap:5px; width:38px; height:38px; border:none; background:transparent; cursor:pointer; padding:9px 8px; border-radius:8px; transition:background 0.15s; }
        .nb-hamburger:hover { background:#f5f5f5; }
        .nb-hamburger span { display:block; height:1.5px; background:#222; border-radius:2px; transition:all 0.3s ease; transform-origin:center; }
        .nb-hamburger.open span:nth-child(1) { transform:translateY(6.5px) rotate(45deg); }
        .nb-hamburger.open span:nth-child(2) { opacity:0; }
        .nb-hamburger.open span:nth-child(3) { transform:translateY(-6.5px) rotate(-45deg); }

        /* ── Drawer ── */
        .nb-overlay { position:fixed; inset:0; background:rgba(0,0,0,0.25); z-index:200; opacity:0; pointer-events:none; transition:opacity 0.3s ease; }
        .nb-overlay.open { opacity:1; pointer-events:all; }
        .nb-drawer { position:fixed; top:0; right:0; height:100dvh; width:280px; max-width:85vw; background:#fff; z-index:300; transform:translateX(100%); transition:transform 0.35s cubic-bezier(0.4,0,0.2,1); display:flex; flex-direction:column; box-shadow:-8px 0 40px rgba(0,0,0,0.1); }
        .nb-drawer.open { transform:translateX(0); }
        .nb-drawer-head { display:flex; align-items:center; justify-content:space-between; padding:20px 20px 16px; border-bottom:1px solid #efefef; }
        .nb-drawer-title { font-family:'Outfit',sans-serif; font-size:14px; font-weight:600; letter-spacing:0.1em; color:#111; }
        .nb-drawer-x { width:32px; height:32px; border-radius:50%; border:1px solid #e0e0e0; background:transparent; cursor:pointer; display:flex; align-items:center; justify-content:center; font-size:13px; color:#555; transition:all 0.2s; }
        .nb-drawer-x:hover { background:#111; color:#fff; border-color:#111; }
        .nb-drawer-body { flex:1; overflow-y:auto; padding:12px; }
        .nb-drawer-link { display:flex; align-items:center; justify-content:space-between; padding:13px 12px; font-family:'Outfit',sans-serif; font-size:13px; font-weight:500; letter-spacing:0.08em; color:#555; text-decoration:none; border-radius:8px; transition:all 0.18s; }
        .nb-drawer-link:hover,.nb-drawer-link.active { background:#f7f7f7; color:#000; }
        .nb-drawer-link.active { font-weight:600; }
        .nb-drawer-divider { height:1px; background:#efefef; margin:10px 4px; }
        .nb-drawer-section-label { font-size:10px; font-family:'Outfit',sans-serif; font-weight:600; letter-spacing:0.18em; text-transform:uppercase; color:#bbb; padding:0 12px 6px; }
        .nb-drawer-user { display:flex; align-items:center; gap:10px; padding:10px 12px; background:#f8f8f8; border-radius:10px; margin-bottom:6px; }
        .nb-drawer-avatar { width:36px; height:36px; border-radius:50%; background:#111; color:#fff; display:flex; align-items:center; justify-content:center; font-family:'Outfit',sans-serif; font-size:14px; font-weight:600; text-transform:uppercase; flex-shrink:0; }
        .nb-drawer-user-name { font-size:13px; font-weight:600; color:#111; font-family:'Outfit',sans-serif; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .nb-drawer-user-sub { font-size:11px; color:#999; font-family:'Outfit',sans-serif; }
        .nb-drawer-action { display:flex; align-items:center; gap:10px; padding:11px 12px; font-size:13px; font-family:'Outfit',sans-serif; color:#555; border-radius:8px; border:none; background:transparent; cursor:pointer; width:100%; text-align:left; text-decoration:none; transition:all 0.18s; }
        .nb-drawer-action:hover { background:#f7f7f7; color:#000; }
        .nb-drawer-action.logout:hover { background:#fff5f5; color:#d93025; }
        .nb-drawer-skeleton { display:flex; align-items:center; gap:10px; padding:10px 12px; background:#f8f8f8; border-radius:10px; margin-bottom:6px; }
        .nb-drawer-skel-circle { width:36px; height:36px; border-radius:50%; background:#e8e8e8; flex-shrink:0; animation:nb-pulse 1.2s ease-in-out infinite; }
        .nb-drawer-skel-lines { display:flex; flex-direction:column; gap:6px; flex:1; }
        .nb-drawer-skel-line { height:10px; border-radius:4px; background:#e8e8e8; animation:nb-pulse 1.2s ease-in-out infinite; }
        .nb-drawer-foot { padding:14px 20px; border-top:1px solid #efefef; font-size:11px; font-family:'Outfit',sans-serif; color:#ccc; text-align:center; letter-spacing:0.05em; }

        /* ── Responsive ── */
        @media (max-width: 768px) {
          .nb-links     { display: none; }
          .nb-hamburger { display: flex; }
          .nb-profile   { display: none !important; }
          /* ✅ Mobile এ logo সামান্য ছোট রাখা */
          .nb-logo img  { height: 42px; }
        }
        @media (max-width: 480px) {
          .nb-inner { padding:0 16px; height:60px; }
          .nb-logo img { height: 38px; }
        }
      `}</style>

      {/* ── Search Overlay ── */}
      <div
        className={`nb-search-overlay ${searchOpen ? "open" : ""}`}
        onClick={(e) => e.target === e.currentTarget && setSearchOpen(false)}
      >
        <div>
          <div className="nb-search-box">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#bbb" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input
              ref={searchRef}
              type="text"
              placeholder="Search for products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearchKeyDown}
            />
            <button className="nb-search-go" onClick={handleSearchSubmit}>Search</button>
            <button className="nb-search-close" onClick={() => { setSearchOpen(false); setSearchQuery(""); }}>✕</button>
          </div>
          <span className="nb-search-hint">Press Enter to search · Esc to close</span>
        </div>
      </div>

      {/* Drawer Overlay */}
      <div className={`nb-overlay ${visible ? "open" : ""}`} onClick={() => setVisible(false)} />

      {/* Mobile Drawer */}
      <div className={`nb-drawer ${visible ? "open" : ""}`}>
        <div className="nb-drawer-head">
          <span className="nb-drawer-title">MENU</span>
          <button className="nb-drawer-x" onClick={() => setVisible(false)}>✕</button>
        </div>
        <div className="nb-drawer-body">
          {navLinks.map(({ to, label }) => (
            <NavLink key={to} to={to} onClick={() => setVisible(false)} className={({ isActive }) => `nb-drawer-link${isActive ? " active" : ""}`}>
              {label}
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </NavLink>
          ))}
          <div className="nb-drawer-divider" />
          <div className="nb-drawer-section-label">Account</div>
          {!authReady ? (
            <div className="nb-drawer-skeleton">
              <div className="nb-drawer-skel-circle" />
              <div className="nb-drawer-skel-lines">
                <div className="nb-drawer-skel-line" style={{ width:"60%" }} />
                <div className="nb-drawer-skel-line" style={{ width:"40%" }} />
              </div>
            </div>
          ) : user ? (
            <>
              <div className="nb-drawer-user">
                <div className="nb-drawer-avatar">{(user.displayName || user.email || "U")[0]}</div>
                <div style={{ minWidth:0 }}>
                  <div className="nb-drawer-user-name">{user.displayName || user.email}</div>
                  <div className="nb-drawer-user-sub">Signed in</div>
                </div>
              </div>
              <NavLink to="/orders" onClick={() => setVisible(false)} className="nb-drawer-action">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                My Orders
              </NavLink>
              <NavLink to="/address-book" onClick={() => setVisible(false)} className="nb-drawer-action">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                Address Book
              </NavLink>
              <button className="nb-drawer-action logout" onClick={handleLogout}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                Logout
              </button>
            </>
          ) : (
            <NavLink to="/login" onClick={() => setVisible(false)} className="nb-drawer-action">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>
              Login / Register
            </NavLink>
          )}
        </div>
        <div className="nb-drawer-foot">© 2025 · All rights reserved</div>
      </div>

      {/* ── Main Navbar ── */}
      <nav className={`nb${scrolled ? " scrolled" : ""}${mounted ? " nb-mounted" : ""}`}>
        <div className="nb-inner">
          <Link to="/" className="nb-logo">
            <img src={assets.logo} alt="Logo" />
          </Link>
          <ul className="nb-links">
            {navLinks.map(({ to, label }) => (
              <li key={to}>
                <NavLink to={to} className={({ isActive }) => isActive ? "active" : ""}>{label}</NavLink>
              </li>
            ))}
          </ul>
          <div className="nb-actions">
            {/* Search */}
            <button className="nb-btn" onClick={() => setSearchOpen(true)} aria-label="Search">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
            </button>

            {/* Profile — mobile এ CSS hide */}
            <div className="nb-profile">
              <button className="nb-btn" aria-label="Profile">
                {!authReady ? (
                  <div style={{ width:18, height:18, borderRadius:"50%", background:"#e8e8e8", animation:"nb-pulse 1.2s ease-in-out infinite" }} />
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                )}
              </button>
              {authReady && (
                <div className="nb-dropdown">
                  {user ? (
                    <>
                      <div className="nb-dropdown-header">
                        <div className="nb-dropdown-name">{user.displayName || "My Account"}</div>
                        <div className="nb-dropdown-email">{user.email}</div>
                      </div>
                      <button className="nb-dropdown-item" onClick={() => navigate("/orders")}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                        My Orders
                      </button>
                      <button className="nb-dropdown-item" onClick={() => navigate("/address-book")}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                        Address Book
                      </button>
                      <div className="nb-dropdown-divider" />
                      <button className="nb-dropdown-item logout" onClick={handleLogout}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                        Logout
                      </button>
                    </>
                  ) : (
                    <button className="nb-dropdown-item" onClick={() => navigate("/login")}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>
                      Login
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Cart */}
            <Link to="/cart" className="nb-btn" aria-label="Cart" style={{ position:"relative", textDecoration:"none", color:"#333" }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                <line x1="3" y1="6" x2="21" y2="6"/>
                <path d="M16 10a4 4 0 0 1-8 0"/>
              </svg>
              {getCartCount() > 0 && <span className="nb-cart-badge">{getCartCount()}</span>}
            </Link>

            {/* Hamburger */}
            <button className={`nb-hamburger ${visible ? "open" : ""}`} onClick={() => setVisible(!visible)} aria-label="Menu">
              <span /><span /><span />
            </button>
          </div>
        </div>
      </nav>
    </>
  );
};

export default Navbar;