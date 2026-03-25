// src/Pages/Admin/Dashboard.jsx
import React, { useState, useContext, useEffect, useRef } from "react";
import { ShopContext } from "../../Context/ShopContext";
import { db } from "../../firebase";
import logo from "../../assets/logo.png";
import {
  collection, addDoc, deleteDoc, doc,
  getDoc, updateDoc, onSnapshot,
  serverTimestamp, orderBy, query, setDoc, getDocs,
} from "firebase/firestore";
import {
  getAuth,
  updateEmail,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
} from "firebase/auth";
import notify from "../../Components/Notify";

const CLOUDINARY_CLOUD_NAME    = "dxmmmzrvx";
const CLOUDINARY_UPLOAD_PRESET = "Domain_Availability";

const STATUS_CFG = {
  "Pending":          { dot:"#f59e0b", bg:"#fffbeb", color:"#92400e", border:"#fde68a" },
  "Order Placed":     { dot:"#f0b429", bg:"#fffbeb", color:"#92400e", border:"#fde68a" },
  "Packing":          { dot:"#60a5fa", bg:"#eff6ff", color:"#1e40af", border:"#bfdbfe" },
  "Shipped":          { dot:"#9ca3af", bg:"#f9fafb", color:"#374151", border:"#e5e7eb" },
  "Out for delivery": { dot:"#fb923c", bg:"#fff7ed", color:"#9a3412", border:"#fed7aa" },
  "Delivered":        { dot:"#22c55e", bg:"#f0fdf4", color:"#166534", border:"#bbf7d0" },
  "Cancelled":        { dot:"#ef4444", bg:"#fef2f2", color:"#dc2626", border:"#fecaca" },
};
const ORDER_STATUSES = Object.keys(STATUS_CFG);

const IPlus     = () => <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" strokeWidth="1.5"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8v8m-4-4h8"/></svg>;
const IList     = () => <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v11a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/></svg>;
const IOrders   = () => <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v11a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>;
const IUsers    = () => <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>;
const ISettings = () => <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>;
const IPayment  = () => <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect x="1" y="4" width="22" height="16" rx="2" ry="2" strokeWidth="1.5"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M1 10h22"/></svg>;
const ISpin     = () => <svg className="adm-spin" width="15" height="15" fill="none" viewBox="0 0 24 24"><circle style={{opacity:.25}} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path style={{opacity:.75}} fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>;
const IUpload   = () => <svg width="28" height="28" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/></svg>;
const ITrash    = () => <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>;
const IEdit     = () => <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>;
const IChev     = () => <svg width="12" height="12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"/></svg>;
const IClose    = () => <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>;
const ICheck    = () => <svg width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24"><polyline strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" points="20 6 9 17 4 12"/></svg>;
const IMenu     = () => <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"/></svg>;
const IWarn     = () => <svg width="22" height="22" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>;
const IBox      = () => <svg width="40" height="40" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>;
const ISave     = () => <svg width="13" height="13" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"/></svg>;
const IPhone    = () => <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 7V5z"/></svg>;
const ILock     = () => <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" strokeWidth="1.5"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 11V7a5 5 0 0110 0v4"/></svg>;
const IEyeOpen  = () => <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>;
const IEyeOff   = () => <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>;

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Playfair+Display:wght@700;800&display=swap');

@keyframes adm-spin    { to { transform: rotate(360deg); } }
@keyframes adm-fadeIn  { from{opacity:0} to{opacity:1} }
@keyframes adm-slideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
@keyframes adm-pageIn {
  0%   { opacity:0; transform: translateY(14px); }
  100% { opacity:1; transform: translateY(0); }
}
.adm-page-enter { animation: adm-pageIn 0.38s cubic-bezier(0.22,1,0.36,1) both; }

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
.adm-spin { animation: adm-spin .75s linear infinite; }

.adm-root { font-family: 'Outfit', sans-serif; background: #f0efec; min-height: 100vh; color: #1a1a1a; }

.adm-header { position: fixed; top: 0; left: 0; right: 0; height: 66px; background: #fff; border-bottom: 1px solid #e8e8e8; display: flex; align-items: center; justify-content: space-between; padding: 0 28px; z-index: 100; }
.adm-brand { display: flex; align-items: center; gap: 14px; }
.adm-brand-logo img { height: 30px; object-fit: contain; object-position: left; display: block; }
.adm-brand-divider { width: 1px; height: 28px; background: #e8e8e8; }
.adm-brand-text { display: flex; flex-direction: column; gap: 1px; }
.adm-brand-title { font-family: 'Playfair Display', serif; font-size: 13px; font-weight: 700; letter-spacing: .04em; color: #1a1a1a; line-height: 1; }
.adm-brand-sub { font-size: 8.5px; font-weight: 500; letter-spacing: .28em; text-transform: uppercase; color: #d4687a; line-height: 1; }
.adm-logout-btn { background: #2c333e; color: #fff; border: none; padding: 9px 24px; border-radius: 50px; font-family: 'Outfit', sans-serif; font-size: 13px; font-weight: 500; cursor: pointer; transition: background .15s, transform .15s; letter-spacing: .01em; }
.adm-logout-btn:hover { background: #1a1f28; transform: scale(1.02); }
.adm-menu-btn { display: none; background: none; border: none; cursor: pointer; color: #888; padding: 6px; border-radius: 6px; }
.adm-menu-btn:hover { background: #f0efec; }

.adm-body { display: flex; padding-top: 66px; min-height: 100vh; }
.adm-sidebar { width: 256px; flex-shrink: 0; background: #fff; border-right: 1px solid #e8e8e8; min-height: calc(100vh - 66px); position: sticky; top: 66px; height: calc(100vh - 66px); overflow-y: auto; padding: 16px 12px; display: flex; flex-direction: column; gap: 4px; }

.adm-nav-btn { display: flex; align-items: center; gap: 11px; width: 100%; padding: 11px 14px; border: 1px solid #ebebeb; border-radius: 8px; background: transparent; cursor: pointer; font-family: 'Outfit', sans-serif; font-size: 13.5px; font-weight: 400; color: #666; text-align: left; transition: background .15s, border-color .15s, color .15s, transform .15s; }
.adm-nav-btn svg { color: #c0c0c0; flex-shrink: 0; transition: color .18s; }
.adm-nav-btn:hover { background: #f7f6f3; border-color: #ddd; color: #1a1a1a; transform: translateX(2px); }
.adm-nav-btn:hover svg { color: #888; }
.adm-nav-btn.active { background: #f0efec; border-color: #d5d4d0; color: #1a1a1a; font-weight: 500; }
.adm-nav-btn.active svg { color: #1a1a1a; }
.adm-nav-count { margin-left: auto; background: #ebebeb; color: #888; font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 20px; transition: all .18s; }
.adm-nav-btn.active .adm-nav-count { background: #d8d8d8; color: #555; }

.adm-main { flex: 1; min-width: 0; padding: 28px 30px 60px; }
.adm-sec-label { font-size: 10px; font-weight: 600; letter-spacing: .22em; text-transform: uppercase; color: #c0c0c0; margin-bottom: 14px; display: flex; align-items: center; gap: 10px; }
.adm-sec-label::after { content:''; flex:1; height:1px; background:#e8e8e8; }
.adm-panel { background: #fff; border: 1px solid #e8e8e8; border-radius: 12px; padding: 26px; }
.adm-lbl { display: block; font-size: 10px; font-weight: 600; letter-spacing: .16em; text-transform: uppercase; color: #b0b0b0; margin-bottom: 7px; }
.adm-inp { width: 100%; border: 1px solid #e4e4e4; border-radius: 8px; padding: 11px 14px; font-family: 'Outfit', sans-serif; font-size: 14px; font-weight: 300; color: #222; outline: none; background: #fff; transition: border-color .18s, box-shadow .18s; }
.adm-inp:focus { border-color: #c0c0c0; box-shadow: 0 0 0 3px rgba(0,0,0,.04); }
.adm-inp::placeholder { color: #d8d8d8; }

.adm-upload-zone { display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100%; height: 106px; border: 1.5px dashed #ddd; border-radius: 10px; cursor: pointer; background: #fafaf9; color: #ccc; transition: all .18s; }
.adm-upload-zone:hover { border-color: #aaa; background: #f4f3f0; color: #888; }
.adm-upload-zone p { font-size: 12px; margin-top: 8px; letter-spacing: .03em; }

.adm-color-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.adm-color-tag { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; font-weight: 500; color: #555; background: #f5f5f5; border: 1px solid #e4e4e4; padding: 4px 10px 4px 8px; border-radius: 20px; }
.adm-color-tag-remove { background: none; border: none; cursor: pointer; color: #bbb; padding: 0; line-height: 1; font-size: 14px; display: flex; align-items: center; transition: color .13s; }
.adm-color-tag-remove:hover { color: #dc2626; }
.adm-color-input-row { display: flex; gap: 8px; align-items: center; }
.adm-color-add-btn { background: #1a1a1a; color: #fff; border: none; padding: 11px 16px; border-radius: 8px; font-family: 'Outfit', sans-serif; font-size: 12px; font-weight: 600; cursor: pointer; white-space: nowrap; transition: background .14px; flex-shrink: 0; }
.adm-color-add-btn:hover { background: #333; }

.adm-submit-btn { width: 100%; padding: 13px; background: #1a1a1a; color: #fff; border: none; border-radius: 9px; font-family: 'Outfit', sans-serif; font-size: 12px; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; cursor: pointer; transition: background .18s, transform .14s; display: inline-flex; align-items: center; justify-content: center; gap: 8px; }
.adm-submit-btn:hover:not(:disabled) { background: #333; transform: scale(1.005); }
.adm-submit-btn:disabled { opacity: .45; cursor: not-allowed; transform: none; }

/* Custom RichTextarea CSS */
.adm-rte-wrap { display: flex; flex-direction: column; border: 1px solid #e4e4e4; border-radius: 8px; overflow: hidden; transition: border-color .18s, box-shadow .18s; background: #fff; }
.adm-rte-wrap:focus-within { border-color: #c0c0c0; box-shadow: 0 0 0 3px rgba(0,0,0,.04); }
.adm-rte-toolbar { display: flex; align-items: center; gap: 2px; padding: 6px 8px; background: #fafaf9; border-bottom: 1px solid #f0f0f0; flex-wrap: wrap; }
.adm-rte-tool { background: none; border: 1px solid transparent; border-radius: 5px; padding: 4px 10px; cursor: pointer; font-family: 'Outfit', sans-serif; font-size: 11px; font-weight: 600; color: #666; line-height: 1; transition: all .13s; white-space: nowrap; }
.adm-rte-tool:hover { background: #efefef; border-color: #e0e0e0; color: #1a1a1a; }
.adm-rte-sep { width: 1px; height: 16px; background: #e8e8e8; margin: 0 4px; flex-shrink: 0; }
.adm-rte-textarea { width: 100%; border: none; outline: none; padding: 12px 14px; font-family: 'Outfit', sans-serif; font-size: 14px; font-weight: 300; color: #222; background: #fff; min-height: 130px; line-height: 1.6; }
.adm-rte-textarea[contenteditable]:empty::before { content: attr(data-placeholder); color: #d8d8d8; pointer-events: none; display: block; }
.adm-rte-textarea ul, .adm-rte-textarea ol { margin-left: 20px; padding-left: 10px; margin-bottom: 8px; }
.adm-rte-textarea b, .adm-rte-textarea strong { font-weight: 700; }
.adm-rte-textarea i, .adm-rte-textarea em { font-style: italic; }
.adm-rte-textarea h1, .adm-rte-textarea h2, .adm-rte-textarea h3 { margin: 8px 0; font-weight: 600; font-size: 16px; }

.adm-prow { background: #fff; border: 1px solid #e8e8e8; border-radius: 10px; padding: 14px 16px; display: flex; align-items: center; justify-content: space-between; gap: 12px; transition: border-color .14s, box-shadow .14s, transform .14s; }
.adm-prow:hover { border-color: #ccc; box-shadow: 0 3px 14px rgba(0,0,0,.06); transform: translateY(-1px); }
.adm-pimg { width: 52px; height: 52px; object-fit: cover; border-radius: 7px; border: 1px solid #f0f0f0; flex-shrink: 0; }
.adm-pname  { font-size: 13.5px; font-weight: 500; }
.adm-pcat   { font-size: 11px; color: #c0c0c0; font-weight: 300; margin-top: 2px; }
.adm-pprice { font-size: 13px; font-weight: 600; margin-top: 4px; }

.adm-btn-edit { display: inline-flex; align-items: center; gap: 5px; font-family: 'Outfit', sans-serif; font-size: 11px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: #555; border: 1px solid #e0e0e0; background: none; padding: 7px 12px; border-radius: 7px; cursor: pointer; transition: all .13s; }
.adm-btn-edit:hover { background: #f5f5f5; border-color: #bbb; }
.adm-btn-del { display: inline-flex; align-items: center; gap: 5px; font-family: 'Outfit', sans-serif; font-size: 11px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: #dc2626; border: 1px solid #fecaca; background: none; padding: 7px 12px; border-radius: 7px; cursor: pointer; transition: all .13s; }
.adm-btn-del:hover { background: #fff5f5; border-color: #dc2626; }

.adm-oc { background: #fff; border: 1px solid #e8e8e8; border-radius: 12px; overflow: hidden; transition: border-color .18s, box-shadow .18s; }
.adm-oc:hover { border-color: #ccc; box-shadow: 0 2px 12px rgba(0,0,0,.05); }
.adm-oc-cancelled { border-color: #fecaca !important; opacity: .8; background: #fffafa; }
.adm-oc-expanded  { border-color: #d0d0d0; box-shadow: 0 4px 20px rgba(0,0,0,.07); }
.adm-oc-chead { display: flex; align-items: center; justify-content: space-between; padding: 13px 16px; cursor: pointer; user-select: none; transition: background .15s; gap: 10px; }
.adm-oc-chead:hover { background: #fafaf8; }
.adm-oc-chead-left  { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0; flex: 1; }
.adm-oc-chead-right { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
.adm-oc-chevron { transition: transform .25s; display: flex; align-items: center; }
.adm-oc-body { border-top: 1px solid #f0f0f0; padding: 16px 16px 18px; display: flex; flex-direction: column; gap: 10px; }
.adm-oc-info-grid { display: grid; grid-template-columns: 1fr auto; gap: 12px; align-items: start; }

.adm-badge { display: inline-flex; align-items: center; gap: 5px; font-size: 10px; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; padding: 4px 10px; border: 1px solid; border-radius: 20px; white-space: nowrap; }
.adm-dot  { width: 5px; height: 5px; border-radius: 50%; flex-shrink: 0; }
.adm-oamt   { font-size: 20px; font-weight: 700; }
.adm-oemail { font-size: 11px; color: #999; margin-bottom: 2px; }
.adm-oaddr  { font-size: 11px; color: #c0c0c0; }
.adm-oitems { display: flex; flex-wrap: wrap; gap: 5px; }
.adm-oitag  { font-size: 10px; color: #888; background: #f8f8f7; border: 1px solid #efefef; padding: 3px 9px; border-radius: 6px; }
.adm-oitag-color { display: inline-flex; align-items: center; gap: 4px; font-size: 10px; color: #555; background: #f0f0f0; border: 1px solid #e4e4e4; padding: 3px 8px 3px 6px; border-radius: 20px; font-weight: 500; }
.adm-oitag-colordot { width: 6px; height: 6px; border-radius: 50%; background: #aaa; flex-shrink: 0; border: 1px solid rgba(0,0,0,.08); }

.adm-sel { appearance: none; border: 1px solid #e4e4e4; border-radius: 8px; font-family: 'Outfit', sans-serif; font-size: 12px; font-weight: 500; padding: 8px 30px 8px 12px; outline: none; background: #fff; color: #444; cursor: pointer; transition: border-color .13s; min-width: 150px; }
.adm-sel:focus { border-color: #999; }
.adm-ship-box { background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 12px 14px; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.adm-ship-label { font-size: 10px; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; color: #b45309; }
.adm-ship-inp { border: 1px solid #fde68a; border-radius: 7px; padding: 7px 10px; font-family: 'Outfit', sans-serif; font-size: 13px; color: #222; outline: none; background: #fff; width: 110px; transition: border-color .17s; }
.adm-ship-inp:focus { border-color: #f59e0b; }
.adm-ship-confirm-btn { background: #d97706; color: #fff; border: none; padding: 8px 14px; border-radius: 7px; font-family: 'Outfit', sans-serif; font-size: 11px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; cursor: pointer; transition: background .17s; }
.adm-ship-confirm-btn:hover { background: #b45309; }
.adm-confirmed-bar { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 8px 12px; font-size: 12px; color: #166534; display: flex; align-items: center; gap: 7px; }
.adm-cancelled-bar { background: #fff5f5; border: 1px solid #fecaca; border-radius: 8px; padding: 8px 12px; font-size: 12px; color: #dc2626; display: flex; align-items: center; gap: 7px; }

.adm-txid-box { border-radius: 10px; overflow: hidden; border: 1px solid #e8e8e8; }
.adm-txid-head { padding: 10px 14px; display: flex; align-items: center; gap: 8px; background: #fafaf8; border-bottom: 1px solid #f0f0f0; font-size: 10px; font-weight: 600; letter-spacing: .16em; text-transform: uppercase; color: #888; }
.adm-txid-body { padding: 12px 14px; display: flex; flex-direction: column; gap: 8px; }
.adm-txid-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.adm-txid-label { font-size: 9px; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; color: #bbb; min-width: 60px; }
.adm-txid-val { font-size: 13px; font-weight: 600; color: #1a1a1a; font-family: monospace; background: #f5f5f3; padding: 3px 10px; border-radius: 6px; letter-spacing: .04em; }
.adm-txid-val.phone { font-family: 'Outfit', sans-serif; }
.adm-pay-method-badge { display: inline-flex; align-items: center; gap: 5px; font-size: 9px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; padding: 3px 9px; border-radius: 20px; border: 1px solid; }
.adm-verify-row { padding-top: 10px; border-top: 1px solid #f0f0f0; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.adm-verify-inp { flex: 1; min-width: 140px; border: 1.5px solid #e4e4e4; border-radius: 9px; padding: 10px 14px; font-family: monospace; font-size: 13px; font-weight: 500; color: #222; outline: none; background: #fff; letter-spacing: .04em; transition: border-color .18s, box-shadow .18s; }
.adm-verify-inp:focus { border-color: #999; box-shadow: 0 0 0 3px rgba(0,0,0,.05); }
.adm-verify-inp::placeholder { color: #d0d0d0; font-family: 'Outfit',sans-serif; letter-spacing: 0; font-weight: 300; font-size: 12px; }
.adm-vbtn { display: inline-flex; align-items: center; gap: 6px; font-family: 'Outfit', sans-serif; font-size: 11px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; border: none; border-radius: 9px; padding: 10px 18px; cursor: pointer; white-space: nowrap; transition: transform .15s, box-shadow .15s, filter .15s; position: relative; overflow: hidden; }
.adm-vbtn:active { transform: scale(.97) !important; }
.adm-vbtn-match { background: linear-gradient(135deg,#22c55e,#16a34a); color: #fff; box-shadow: 0 3px 12px rgba(34,197,94,.35); }
.adm-vbtn-match:hover { filter: brightness(1.08); transform: translateY(-1px); box-shadow: 0 6px 18px rgba(34,197,94,.4); }
.adm-vbtn-wrong { background: linear-gradient(135deg,#f87171,#dc2626); color: #fff; box-shadow: 0 3px 12px rgba(220,38,38,.32); }
.adm-vbtn-wrong:hover { filter: brightness(1.08); transform: translateY(-1px); box-shadow: 0 6px 18px rgba(220,38,38,.38); }
.adm-verified-bar { background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 9px 14px; font-size: 12px; color: #166534; display: flex; align-items: center; gap: 7px; font-weight: 500; }
.adm-mismatch-bar { background: #fff5f5; border: 1px solid #fecaca; border-radius: 8px; padding: 9px 14px; font-size: 12px; color: #dc2626; display: flex; align-items: center; gap: 7px; font-weight: 500; }
.adm-cod-bar { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 8px 12px; font-size: 12px; color: #6b7280; display: flex; align-items: center; gap: 7px; }

.adm-urow { background: #fff; border: 1px solid #e8e8e8; border-radius: 10px; padding: 14px 16px; display: flex; align-items: center; justify-content: space-between; gap: 12px; transition: border-color .14s, transform .14s; }
.adm-urow:hover { border-color: #ccc; transform: translateY(-1px); }
.adm-urow.banned { border-color: #fecaca; background: #fff5f5; }
.adm-avatar { width: 40px; height: 40px; border-radius: 50%; background: #f0f0f0; display: flex; align-items: center; justify-content: center; overflow: hidden; flex-shrink: 0; font-size: 16px; font-weight: 600; color: #888; border: 1px solid #e8e8e8; }
.adm-avatar img { width: 100%; height: 100%; object-fit: cover; }
.adm-uname { font-size: 13.5px; font-weight: 500; }
.adm-umail { font-size: 11px; color: #c0c0c0; margin-top: 2px; }
.adm-banned-tag { font-size: 9px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; background: #fee2e2; color: #dc2626; border: 1px solid #fecaca; padding: 2px 7px; border-radius: 4px; }
.adm-ban-btn { font-family: 'Outfit', sans-serif; font-size: 11px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; border: 1px solid #fecaca; color: #dc2626; background: none; padding: 7px 14px; border-radius: 7px; cursor: pointer; transition: all .13s; }
.adm-ban-btn:hover { background: #fff5f5; }
.adm-unban-btn { font-family: 'Outfit', sans-serif; font-size: 11px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; border: 1px solid #bbf7d0; color: #16a34a; background: none; padding: 7px 14px; border-radius: 7px; cursor: pointer; transition: all .13s; }
.adm-unban-btn:hover { background: #f0fdf4; }
.adm-user-del-btn { font-family: 'Outfit', sans-serif; font-size: 11px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; border: 1px solid #e0e0e0; color: #888; background: none; padding: 7px 12px; border-radius: 7px; cursor: pointer; transition: all .13s; display: inline-flex; align-items: center; gap: 5px; }
.adm-user-del-btn:hover { border-color: #dc2626; color: #dc2626; background: #fff5f5; }
.adm-user-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }

.adm-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 80px 24px; color: #e0e0e0; }
.adm-empty p { font-size: 11px; color: #ccc; letter-spacing: .16em; margin-top: 14px; text-transform: uppercase; }

.adm-modal-bk { position: fixed; inset: 0; z-index: 9999; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(0,0,0,.4); backdrop-filter: blur(8px); animation: adm-fadeIn .18s ease; }
.adm-modal { background: #fff; border-radius: 14px; width: 100%; max-width: 360px; overflow: hidden; box-shadow: 0 32px 80px rgba(0,0,0,.2); animation: adm-slideUp .22s ease; }
.adm-modal-strip { height: 3px; background: linear-gradient(90deg,#dc2626,#f87171); }
.adm-modal-body { padding: 28px 26px 24px; }
.adm-modal-ico { width: 50px; height: 50px; border-radius: 50%; background: #fff5f5; border: 1px solid #fecaca; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px; color: #dc2626; }
.adm-modal-title { font-size: 17px; font-weight: 700; text-align: center; margin-bottom: 8px; }
.adm-modal-info { text-align: center; font-size: 13px; color: #888; line-height: 1.6; margin-bottom: 3px; }
.adm-modal-info strong { font-weight: 600; color: #444; }
.adm-modal-warn { display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 10px; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; color: #dc2626; background: #fff5f5; border: 1px solid #fecaca; padding: 9px 14px; margin: 16px 0 22px; border-radius: 8px; }
.adm-modal-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.adm-modal-cancel { font-family: 'Outfit', sans-serif; font-size: 12px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; border: 1px solid #e0e0e0; color: #888; background: none; padding: 12px; border-radius: 8px; cursor: pointer; transition: all .13s; }
.adm-modal-cancel:hover { border-color: #999; color: #1a1a1a; }
.adm-modal-del { font-family: 'Outfit', sans-serif; font-size: 12px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; border: none; background: #dc2626; color: #fff; padding: 12px; border-radius: 8px; cursor: pointer; transition: background .15s; display: flex; align-items: center; justify-content: center; gap: 6px; }
.adm-modal-del:hover { background: #b91c1c; }

.adm-emodal-bk { position: fixed; inset: 0; background: rgba(0,0,0,.4); backdrop-filter: blur(8px); z-index: 9999; display: flex; align-items: center; justify-content: center; padding: 16px; animation: adm-fadeIn .18s ease; }
.adm-emodal { background: #fff; width: 100%; max-width: 560px; max-height: 90vh; overflow-y: auto; border-radius: 14px; box-shadow: 0 32px 80px rgba(0,0,0,.2); animation: adm-slideUp .22s ease; }
.adm-emodal-head { display: flex; align-items: center; justify-content: space-between; padding: 18px 22px 16px; border-bottom: 1px solid #f0f0f0; position: sticky; top: 0; background: #fff; z-index: 1; }
.adm-emodal-title { font-size: 15px; font-weight: 700; }
.adm-icon-btn { background: none; border: none; cursor: pointer; padding: 5px; border-radius: 6px; color: #888; }
.adm-icon-btn:hover { background: #f4f4f4; }
.adm-emodal-body { padding: 22px; display: flex; flex-direction: column; gap: 18px; }
.adm-emodal-foot { padding: 14px 22px; border-top: 1px solid #f0f0f0; display: flex; gap: 10px; justify-content: flex-end; position: sticky; bottom: 0; background: #fff; }
.adm-save-btn { font-family: 'Outfit', sans-serif; font-size: 12px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; border: none; background: #111; color: #fff; padding: 11px 20px; border-radius: 8px; cursor: pointer; transition: background .13s; display: inline-flex; align-items: center; gap: 7px; }
.adm-save-btn:hover:not(:disabled) { background: #333; }
.adm-save-btn:disabled { opacity: .5; cursor: not-allowed; }
.adm-cancel-btn { font-family: 'Outfit', sans-serif; font-size: 12px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; border: 1px solid #e0e0e0; color: #888; background: none; padding: 11px 20px; border-radius: 8px; cursor: pointer; transition: all .13s; }
.adm-cancel-btn:hover { border-color: #999; color: #1a1a1a; }

.adm-settings-grid { display: flex; flex-direction: column; gap: 24px; }
.adm-settings-card { background: #fff; border: 1px solid #e8e8e8; border-radius: 12px; overflow: hidden; }
.adm-settings-card-head { padding: 16px 20px; border-bottom: 1px solid #f0f0f0; display: flex; align-items: center; gap: 10px; }
.adm-settings-card-icon { width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.adm-settings-card-title { font-size: 13px; font-weight: 600; }
.adm-settings-card-sub { font-size: 11px; color: #aaa; margin-top: 1px; }
.adm-settings-card-body { padding: 20px; display: flex; flex-direction: column; gap: 14px; }
.adm-settings-field { display: flex; flex-direction: column; gap: 6px; }
.adm-settings-inp-wrap { position: relative; flex: 1; }
.adm-settings-inp-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: #ccc; pointer-events: none; }
.adm-settings-inp { width: 100%; border: 1px solid #e4e4e4; border-radius: 8px; padding: 10px 12px 10px 36px; font-family: 'Outfit', sans-serif; font-size: 13px; font-weight: 400; color: #222; outline: none; background: #fff; transition: border-color .18s, box-shadow .18s; }
.adm-settings-inp:focus { border-color: #bbb; box-shadow: 0 0 0 3px rgba(0,0,0,.04); }
.adm-settings-inp::placeholder { color: #d0d0d0; }
.adm-settings-save-btn { background: #1a1a1a; color: #fff; border: none; padding: 10px 18px; border-radius: 8px; font-family: 'Outfit', sans-serif; font-size: 11px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; cursor: pointer; transition: background .15s; display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
.adm-settings-save-btn:hover:not(:disabled) { background: #333; }
.adm-settings-save-btn:disabled { opacity: .5; cursor: not-allowed; }
.adm-pay-field { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.adm-cred-row  { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

/* ── REVIEWS ── */
.adm-rv-card { background: #fff; border: 1px solid #e8e8e8; border-radius: 10px; padding: 14px 16px; display: flex; align-items: flex-start; gap: 14px; transition: border-color .14s, box-shadow .14s; }
.adm-rv-card:hover { border-color: #ccc; box-shadow: 0 2px 10px rgba(0,0,0,.05); }
.adm-rv-avatar { width: 36px; height: 36px; border-radius: 50%; background: #f0f0f0; display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 14px; font-weight: 600; color: #888; border: 1px solid #e8e8e8; overflow: hidden; }
.adm-rv-avatar img { width: 100%; height: 100%; object-fit: cover; }
.adm-rv-product { font-size: 10px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; color: #bbb; margin-bottom: 3px; }
.adm-rv-user { font-size: 12px; font-weight: 500; color: #1a1a1a; }
.adm-rv-date { font-size: 10px; font-weight: 300; color: #ccc; margin-left: 8px; }
.adm-rv-text { font-size: 12px; font-weight: 300; color: #666; line-height: 1.7; margin-top: 4px; }
.adm-rv-stars { display: flex; gap: 2px; margin: 4px 0; }

.adm-mobile-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.4); z-index: 150; }
.adm-drawer { position: fixed; left: 0; top: 0; bottom: 0; width: 255px; background: #fff; z-index: 151; overflow-y: auto; box-shadow: 4px 0 24px rgba(0,0,0,.12); padding: 78px 12px 24px; display: flex; flex-direction: column; gap: 4px; }

@media(max-width:900px) {
  .adm-sidebar    { display: none !important; }
  .adm-menu-btn   { display: flex !important; }
  .adm-main       { padding: 20px 18px 60px; }
}
@media(max-width:560px) {
  .adm-header  { padding: 0 14px; }
  .adm-main    { padding: 16px 14px 60px; }
  .adm-panel   { padding: 18px 14px; }
  .adm-btn-edit span, .adm-btn-del span { display: none; }
  .adm-pay-field { grid-template-columns: 1fr; }
  .adm-cred-row  { grid-template-columns: 1fr; }
  .adm-oc-info-grid { grid-template-columns: 1fr; }
  .adm-oc-chead-left { gap: 6px; }
  .adm-vbtn { padding: 9px 13px; font-size: 10px; }
  .adm-verify-inp { min-width: 100px; }
  .adm-oamt { font-size: 16px; }
  .adm-user-del-btn span { display: none; }
}
`;

const PageWrap = ({ children, k }) => {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) {
      ref.current.classList.remove("adm-page-enter");
      void ref.current.offsetWidth;
      ref.current.classList.add("adm-page-enter");
    }
  }, [k]);
  return <div ref={ref} className="adm-page-enter">{children}</div>;
};

const Empty = ({ msg }) => (
  <div className="adm-empty"><IBox /><p>{msg}</p></div>
);

const DeleteModal = ({ onConfirm, onCancel, info, amount, title, warn }) => (
  <div className="adm-modal-bk" onClick={onCancel}>
    <div className="adm-modal" onClick={e => e.stopPropagation()}>
      <div className="adm-modal-strip"/>
      <div className="adm-modal-body">
        <div className="adm-modal-ico"><IWarn/></div>
        <p className="adm-modal-title">{title || "Delete Permanently"}</p>
        {info   && <p className="adm-modal-info"><strong>{info}</strong></p>}
        {amount && <p className="adm-modal-info">Amount: <strong>৳{amount}</strong></p>}
        <div className="adm-modal-warn"><IWarn/> {warn || "This action cannot be undone"}</div>
        <div className="adm-modal-btns">
          <button className="adm-modal-cancel" onClick={onCancel}>Cancel</button>
          <button className="adm-modal-del"    onClick={onConfirm}><ITrash/> Delete</button>
        </div>
      </div>
    </div>
  </div>
);

const ColorInput = ({ colors, onChange }) => {
  const [val, setVal] = useState("");
  const add = () => {
    const trimmed = val.trim();
    if (!trimmed) return;
    if (colors.includes(trimmed)) { setVal(""); return; }
    onChange([...colors, trimmed]);
    setVal("");
  };
  const remove = c => onChange(colors.filter(x => x !== c));
  return (
    <div>
      <div className="adm-color-input-row">
        <input value={val} onChange={e => setVal(e.target.value)} onKeyDown={e => e.key === "Enter" && (e.preventDefault(), add())} className="adm-inp" placeholder="e.g. Red, Ocean Blue…"/>
        <button type="button" className="adm-color-add-btn" onClick={add}>Add</button>
      </div>
      {colors.length > 0 && (
        <div className="adm-color-tags">
          {colors.map(c => (
            <span key={c} className="adm-color-tag">
              {c}
              <button type="button" className="adm-color-tag-remove" onClick={() => remove(c)}>×</button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

// ── NEW WYSIWYG RICH TEXTAREA ──
const RichTextarea = ({ value, onChange, placeholder = "Write a short product description…" }) => {
  const editorRef = useRef(null);
  const isInitialMount = useRef(true);

  // Sync value to editor only on mount or when externally reset
  useEffect(() => {
    if (editorRef.current && (isInitialMount.current || value === "")) {
      editorRef.current.innerHTML = value || "";
      isInitialMount.current = false;
    } else if (editorRef.current && value !== editorRef.current.innerHTML && document.activeElement !== editorRef.current) {
      editorRef.current.innerHTML = value || "";
    }
  }, [value]);

  const handleInput = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const execCmd = (cmd, arg = null) => {
    document.execCommand(cmd, false, arg);
    editorRef.current.focus();
    handleInput();
  };

  const tools = [
    { label: "B", title: "Bold", style: { fontWeight: 800 }, action: () => execCmd("bold") },
    { label: "I", title: "Italic", style: { fontStyle: "italic" }, action: () => execCmd("italic") },
    { sep: true },
    { label: "• Bullet", title: "Bullet list", action: () => execCmd("insertUnorderedList") },
    { label: "1. List", title: "Numbered list", action: () => execCmd("insertOrderedList") },
    { label: "Heading", title: "Heading", action: () => execCmd("formatBlock", "H3") },
    { sep: true },
    { label: "Clear Format", title: "Remove formatting", action: () => execCmd("removeFormat") },
  ];

  return (
    <div className="adm-rte-wrap">
      <div className="adm-rte-toolbar">
        {tools.map((t, i) =>
          t.sep ? <div key={i} className="adm-rte-sep"/> :
          <button 
            key={i} 
            type="button" 
            className="adm-rte-tool" 
            title={t.title} 
            style={t.style||{}} 
            onMouseDown={e => { e.preventDefault(); t.action(); }} // use onMouseDown to prevent losing focus
          >
            {t.label}
          </button>
        )}
      </div>
      <div
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        onBlur={handleInput}
        className="adm-rte-textarea"
        data-placeholder={placeholder}
      />
    </div>
  );
};

const EditModal = ({ product, onClose }) => {
  const [form, setForm] = useState({
    name: product.name||"", description: product.description||"",
    price: product.price||"", category: product.category||"Gadget",
    subCategory: product.subCategory||"",
    colors: product.colors||[], bestseller: product.bestseller||false,
  });
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!form.name.trim()||!form.price) { notify.error("Name and price required"); return; }
    if (!form.description || form.description.trim() === "" || form.description === "<br>") { notify.error("Description is required"); return; }
    
    setSaving(true);
    try {
      await updateDoc(doc(db,"products",product.id), {
        name:form.name.trim(), description:form.description, price:Number(form.price),
        category:form.category, subCategory:form.subCategory,
        sizes: [],
        colors: form.colors,
        bestseller:form.bestseller,
      });
      notify.success("Product updated!"); onClose();
    } catch { notify.error("Failed to update"); }
    finally { setSaving(false); }
  };
  return (
    <div className="adm-emodal-bk" onClick={onClose}>
      <div className="adm-emodal" onClick={e=>e.stopPropagation()}>
        <div className="adm-emodal-head">
          <span className="adm-emodal-title">Edit Product</span>
          <button className="adm-icon-btn" onClick={onClose}><IClose/></button>
        </div>
        <div className="adm-emodal-body">
          {product.image?.[0] && (
            <div style={{display:"flex",gap:8,flexWrap:"wrap",alignItems:"center"}}>
              {product.image.map((img,i)=><img key={i} src={img} style={{width:52,height:52,objectFit:"cover",borderRadius:7,border:"1px solid #efefef"}} alt=""/>)}
              <span style={{fontSize:10,color:"#ccc"}}>Images cannot be changed after upload</span>
            </div>
          )}
          <div><label className="adm-lbl">Product Name</label><input value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} className="adm-inp" placeholder="Product name"/></div>
          <div>
            <label className="adm-lbl">Description</label>
            <RichTextarea value={form.description} onChange={v => setForm(p => ({ ...p, description: v }))} placeholder="Paste or write description here..."/>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12}}>
            <div><label className="adm-lbl">Category</label>
              <select value={form.category} onChange={e=>setForm(p=>({...p,category:e.target.value}))} className="adm-inp" style={{appearance:"none"}}>
                <option>Gadget</option><option>Accessories</option><option>Electronics</option>
              </select>
            </div>
            <div><label className="adm-lbl">Sub-category</label><input value={form.subCategory} onChange={e=>setForm(p=>({...p,subCategory:e.target.value}))} className="adm-inp" placeholder="e.g. Charger"/></div>
            <div><label className="adm-lbl">Price (৳)</label><input type="number" min="0" value={form.price} onChange={e=>setForm(p=>({...p,price:e.target.value}))} className="adm-inp" placeholder="999"/></div>
          </div>
          <div>
            <label className="adm-lbl">Colors <span style={{textTransform:"none",fontWeight:300,letterSpacing:0,fontSize:11}}>(optional)</span></label>
            <ColorInput colors={form.colors} onChange={colors=>setForm(p=>({...p,colors}))}/>
          </div>
          <label style={{display:"flex",alignItems:"center",gap:9,cursor:"pointer",fontSize:13,color:"#666"}}>
            <input type="checkbox" checked={form.bestseller} onChange={e=>setForm(p=>({...p,bestseller:e.target.checked}))} style={{width:14,height:14,accentColor:"#111"}}/>
            Mark as Bestseller
          </label>
        </div>
        <div className="adm-emodal-foot">
          <button className="adm-cancel-btn" onClick={onClose}>Cancel</button>
          <button className="adm-save-btn" onClick={save} disabled={saving}>
            {saving?<><ISpin/>Saving…</>:<><ISave/>Save Changes</>}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── REVIEWS TAB ────────────────────────────────────────────────────────────
const ReviewsTab = ({ products, onRequestDelete }) => {
  const [allReviews, setAllReviews] = useState([]);
  const [loading, setLoading]       = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const result = [];
        for (const product of products) {
          const snap = await getDocs(
            query(collection(db, "products", product.id, "reviews"), orderBy("createdAt", "desc"))
          );
          snap.docs.forEach(d => {
            result.push({ id: d.id, productId: product.id, productName: product.name, productImg: product.image?.[0], ...d.data() });
          });
        }
        result.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
        setAllReviews(result);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    if (products.length > 0) fetchAll();
    else setLoading(false);
  }, [products]);

  ReviewsTab._removeReview = (id) => {
    setAllReviews(prev => prev.filter(r => r.id !== id));
  };

  if (loading) return (
    <div style={{ display:"flex", alignItems:"center", gap:10, paddingTop:40, color:"#bbb" }}>
      <ISpin/><span style={{ fontSize:13 }}>Loading reviews…</span>
    </div>
  );

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
      <div className="adm-sec-label">All Reviews ({allReviews.length})</div>
      {allReviews.length === 0 ? <Empty msg="No reviews yet"/> : allReviews.map(r => (
        <div key={`${r.productId}-${r.id}`} className="adm-rv-card">
          <div className="adm-rv-avatar">
            {r.userPhoto ? <img src={r.userPhoto} alt=""/> : (r.userName?.charAt(0)?.toUpperCase() || "?")}
          </div>
          <div style={{ flex:1, minWidth:0 }}>
            <div className="adm-rv-product">{r.productName}</div>
            <div style={{ display:"flex", alignItems:"center", flexWrap:"wrap", gap:4 }}>
              <span className="adm-rv-user">{r.userName}</span>
              <span className="adm-rv-date">{r.createdAt?.toDate?.()?.toLocaleDateString("en-GB") || "—"}</span>
            </div>
            <div className="adm-rv-stars">
              {[1,2,3,4,5].map(s => (
                <svg key={s} width="11" height="11" fill={s <= r.rating ? "#f0b429" : "#e8e8e8"} viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                </svg>
              ))}
            </div>
            <p className="adm-rv-text">{r.text}</p>
          </div>
          {r.productImg && (
            <img src={r.productImg} style={{ width:40, height:40, objectFit:"cover", borderRadius:6, border:"1px solid #f0f0f0", flexShrink:0 }} alt=""/>
          )}
          <button className="adm-btn-del" style={{ flexShrink:0 }} onClick={() => onRequestDelete(r)}>
            <ITrash/><span>Delete</span>
          </button>
        </div>
      ))}
    </div>
  );
};

const SettingsTab = () => {
  const auth        = getAuth();
  const currentUser = auth.currentUser;
  const currentEmail = currentUser?.email || "";
  const [emailForm, setEmailForm] = useState({ currentPass: "", newEmail: "" });
  const [savingEmail, setSavingEmail] = useState(false);
  const [showEmailPass, setShowEmailPass] = useState(false);
  const [passForm, setPassForm] = useState({ currentPass: "", newPass: "", confirmPass: "" });
  const [savingPass, setSavingPass]   = useState(false);
  const [showPasses, setShowPasses]   = useState({ current: false, newPass: false, confirm: false });

  const saveEmail = async () => {
    if (!emailForm.currentPass)  { notify.error("Enter your current password"); return; }
    if (!emailForm.newEmail)     { notify.error("Enter a new email address"); return; }
    if (emailForm.newEmail === currentEmail) { notify.error("New email is same as current email"); return; }
    setSavingEmail(true);
    try {
      const credential = EmailAuthProvider.credential(currentEmail, emailForm.currentPass);
      await reauthenticateWithCredential(currentUser, credential);
      await updateEmail(currentUser, emailForm.newEmail);
      notify.success("Email updated! Please re-login.");
      setEmailForm({ currentPass: "", newEmail: "" });
    } catch (err) {
      if (err.code === "auth/wrong-password" || err.code === "auth/invalid-credential") notify.error("Current password is incorrect");
      else if (err.code === "auth/email-already-in-use") notify.error("Email is already in use");
      else if (err.code === "auth/invalid-email") notify.error("Invalid email address");
      else notify.error("Failed to update email");
    }
    finally { setSavingEmail(false); }
  };

  const savePassword = async () => {
    if (!passForm.currentPass)  { notify.error("Enter your current password"); return; }
    if (!passForm.newPass)      { notify.error("Enter a new password"); return; }
    if (passForm.newPass.length < 6) { notify.error("Password must be at least 6 characters"); return; }
    if (passForm.newPass !== passForm.confirmPass) { notify.error("Passwords do not match"); return; }
    setSavingPass(true);
    try {
      const credential = EmailAuthProvider.credential(currentEmail, passForm.currentPass);
      await reauthenticateWithCredential(currentUser, credential);
      await updatePassword(currentUser, passForm.newPass);
      notify.success("Password updated! Please re-login.");
      setPassForm({ currentPass: "", newPass: "", confirmPass: "" });
    } catch (err) {
      if (err.code === "auth/wrong-password" || err.code === "auth/invalid-credential") notify.error("Current password is incorrect");
      else notify.error("Failed to update password");
    }
    finally { setSavingPass(false); }
  };

  const EyeBtn = ({ show, onToggle }) => (
    <button type="button" onClick={onToggle} style={{ position:"absolute", right:10, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", cursor:"pointer", color:"#bbb", padding:0, display:"flex", alignItems:"center" }}>
      {show ? <IEyeOpen/> : <IEyeOff/>}
    </button>
  );
  const LockIcon = () => (
    <svg width="13" height="13" fill="none" stroke="#aaa" strokeWidth="2" viewBox="0 0 24 24">
      <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
    </svg>
  );

  return (
    <div className="adm-settings-grid">
      <div className="adm-sec-label">Admin Credentials</div>
      <div style={{ background:"#fff", border:"1px solid #e8e8e8", borderRadius:12, padding:"16px 20px", display:"flex", alignItems:"center", gap:14 }}>
        <div style={{ width:38, height:38, borderRadius:10, background:"#f0f9ff", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
          <svg width="16" height="16" fill="none" stroke="#3b82f6" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
        </div>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ fontSize:10, fontWeight:600, letterSpacing:".16em", textTransform:"uppercase", color:"#b0b0b0", marginBottom:3 }}>Current Admin Email</div>
          <div style={{ fontSize:14, fontWeight:500, color:"#1a1a1a", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{currentEmail}</div>
        </div>
        <div style={{ fontSize:9, fontWeight:700, letterSpacing:".14em", textTransform:"uppercase", background:"#f0fdf4", color:"#16a34a", border:"1px solid #bbf7d0", padding:"3px 9px", borderRadius:20, flexShrink:0 }}>Active</div>
      </div>
      <div className="adm-settings-card">
        <div className="adm-settings-card-head">
          <div className="adm-settings-card-icon" style={{ background:"#eff6ff" }}>
            <svg width="15" height="15" fill="none" stroke="#3b82f6" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
          </div>
          <div>
            <div className="adm-settings-card-title">Change Email</div>
            <div className="adm-settings-card-sub">Update your admin login email address</div>
          </div>
        </div>
        <div className="adm-settings-card-body">
          <div className="adm-settings-field">
            <label className="adm-lbl">Current Password <span style={{ color:"#dc2626" }}>*</span></label>
            <div className="adm-settings-inp-wrap">
              <span className="adm-settings-inp-icon"><LockIcon/></span>
              <input className="adm-settings-inp" type={showEmailPass ? "text" : "password"} value={emailForm.currentPass} onChange={e => setEmailForm(p => ({ ...p, currentPass: e.target.value }))} placeholder="Confirm your current password" style={{ paddingRight: 38 }}/>
              <EyeBtn show={showEmailPass} onToggle={() => setShowEmailPass(v => !v)}/>
            </div>
          </div>
          <div className="adm-settings-field">
            <label className="adm-lbl">New Email Address</label>
            <div className="adm-settings-inp-wrap">
              <span className="adm-settings-inp-icon"><svg width="13" height="13" fill="none" stroke="#aaa" strokeWidth="2" viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg></span>
              <input className="adm-settings-inp" type="email" value={emailForm.newEmail} onChange={e => setEmailForm(p => ({ ...p, newEmail: e.target.value }))} placeholder="Enter new email address"/>
            </div>
          </div>
          <div style={{ display:"flex", justifyContent:"flex-end" }}>
            <button className="adm-settings-save-btn" onClick={saveEmail} disabled={savingEmail} style={{ background:"#1d4ed8" }}>
              {savingEmail ? <><ISpin/>Updating…</> : <><ISave/>Update Email</>}
            </button>
          </div>
        </div>
      </div>
      <div className="adm-settings-card">
        <div className="adm-settings-card-head">
          <div className="adm-settings-card-icon" style={{ background:"#f0fdf4" }}><ILock/></div>
          <div>
            <div className="adm-settings-card-title">Change Password</div>
            <div className="adm-settings-card-sub">Update your admin login password</div>
          </div>
        </div>
        <div className="adm-settings-card-body">
          <div className="adm-settings-field">
            <label className="adm-lbl">Current Password <span style={{ color:"#dc2626" }}>*</span></label>
            <div className="adm-settings-inp-wrap">
              <span className="adm-settings-inp-icon"><LockIcon/></span>
              <input className="adm-settings-inp" type={showPasses.current ? "text" : "password"} value={passForm.currentPass} onChange={e => setPassForm(p => ({ ...p, currentPass: e.target.value }))} placeholder="Confirm your current password" style={{ paddingRight: 38 }}/>
              <EyeBtn show={showPasses.current} onToggle={() => setShowPasses(p => ({ ...p, current: !p.current }))}/>
            </div>
          </div>
          <div className="adm-cred-row">
            <div className="adm-settings-field">
              <label className="adm-lbl">New Password <span style={{ fontWeight:300, textTransform:"none", letterSpacing:0, fontSize:11 }}>(min 6 chars)</span></label>
              <div className="adm-settings-inp-wrap">
                <span className="adm-settings-inp-icon"><LockIcon/></span>
                <input className="adm-settings-inp" type={showPasses.newPass ? "text" : "password"} value={passForm.newPass} onChange={e => setPassForm(p => ({ ...p, newPass: e.target.value }))} placeholder="Enter new password" style={{ paddingRight: 38 }}/>
                <EyeBtn show={showPasses.newPass} onToggle={() => setShowPasses(p => ({ ...p, newPass: !p.newPass }))}/>
              </div>
            </div>
            <div className="adm-settings-field">
              <label className="adm-lbl">Confirm New Password</label>
              <div className="adm-settings-inp-wrap">
                <span className="adm-settings-inp-icon"><LockIcon/></span>
                <input className="adm-settings-inp" type={showPasses.confirm ? "text" : "password"} value={passForm.confirmPass} onChange={e => setPassForm(p => ({ ...p, confirmPass: e.target.value }))} placeholder="Re-enter new password" style={{ paddingRight: 38 }}/>
                <EyeBtn show={showPasses.confirm} onToggle={() => setShowPasses(p => ({ ...p, confirm: !p.confirm }))}/>
              </div>
            </div>
          </div>
          {passForm.newPass && passForm.confirmPass && (
            <div style={{ fontSize:11, fontWeight:500, color: passForm.newPass === passForm.confirmPass ? "#16a34a" : "#dc2626", display:"flex", alignItems:"center", gap:5 }}>
              {passForm.newPass === passForm.confirmPass
                ? <><ICheck/> Passwords match</>
                : <><svg width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg> Passwords do not match</>
              }
            </div>
          )}
          <div style={{ padding:"10px 14px", background:"#fffbeb", border:"1px solid #fde68a", borderRadius:8, fontSize:12, color:"#92400e", display:"flex", alignItems:"flex-start", gap:8 }}>
            <IWarn/><span>You will be required to re-login after changing your password.</span>
          </div>
          <div style={{ display:"flex", justifyContent:"flex-end" }}>
            <button className="adm-settings-save-btn" onClick={savePassword} disabled={savingPass}>
              {savingPass ? <><ISpin/>Updating…</> : <><ISave/>Update Password</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const PaymentTab = () => {
  const [paymentNumbers, setPaymentNumbers] = useState({ bkash: "", nagad: "", rocket: "" });
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [loadErr, setLoadErr] = useState(false);

  useEffect(() => {
    let unsub = () => {};
    const load = async () => {
      try {
        const snap = await getDoc(doc(db, "settings", "paymentNumbers"));
        if (snap.exists()) setPaymentNumbers(prev => ({ ...prev, ...snap.data() }));
        setLoaded(true);
      } catch (e) { console.error("Payment load error:", e); setLoadErr(true); setLoaded(true); }
      try {
        unsub = onSnapshot(doc(db, "settings", "paymentNumbers"), snap => {
          if (snap.exists()) setPaymentNumbers(prev => ({ ...prev, ...snap.data() }));
        }, () => {});
      } catch {}
    };
    load();
    return () => unsub();
  }, []);

  const savePaymentNumbers = async () => {
    setSaving(true);
    try {
      await setDoc(doc(db, "settings", "paymentNumbers"), paymentNumbers, { merge: true });
      notify.success("Payment numbers updated!");
      setLoadErr(false);
    } catch (e) {
      console.error("Save error:", e);
      notify.error("Failed to save. Check Firestore rules for 'settings' collection.");
    }
    finally { setSaving(false); }
  };

  const paymentFields = [
    { key: "bkash",  label: "bKash Number",  placeholder: "01XXXXXXXXX", color: "#E2136E", bg: "#fff0f6" },
    { key: "nagad",  label: "Nagad Number",  placeholder: "01XXXXXXXXX", color: "#F4821F", bg: "#fff7f0" },
    { key: "rocket", label: "Rocket Number", placeholder: "01XXXXXXXXX", color: "#8B1FA9", bg: "#faf0ff" },
  ];

  if (!loaded) return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", minHeight:"60vh", gap:14, color:"#bbb" }}>
      <ISpin/>
      <p style={{ fontSize:10, letterSpacing:".22em", textTransform:"uppercase", fontFamily:"'Outfit',sans-serif" }}>Loading…</p>
    </div>
  );

  return (
    <div className="adm-settings-grid">
      <div className="adm-sec-label">Mobile Banking</div>
      {loadErr && (
        <div style={{ padding:"12px 16px", background:"#fef2f2", border:"1px solid #fecaca", borderRadius:10, fontSize:12, color:"#dc2626", display:"flex", alignItems:"flex-start", gap:8 }}>
          <IWarn/>
          <div>
            <div style={{ fontWeight:600, marginBottom:3 }}>Firestore Rules Issue</div>
            <div style={{ fontWeight:300, lineHeight:1.6 }}>Allow read/write for <code style={{ background:"#fee2e2", padding:"1px 5px", borderRadius:3 }}>settings</code> collection in Firebase Console → Firestore → Rules.</div>
          </div>
        </div>
      )}
      <div className="adm-settings-card">
        <div className="adm-settings-card-head">
          <div className="adm-settings-card-icon" style={{ background:"#fdf4ff" }}><IPayment/></div>
          <div>
            <div className="adm-settings-card-title">Payment Numbers</div>
            <div className="adm-settings-card-sub">Mobile banking numbers shown to customers during checkout</div>
          </div>
        </div>
        <div className="adm-settings-card-body">
          {paymentFields.map(f => (
            <div key={f.key} className="adm-settings-field">
              <label className="adm-lbl" style={{ color: f.color }}>{f.label}</label>
              <div className="adm-settings-inp-wrap">
                <span className="adm-settings-inp-icon"><IPhone/></span>
                <input className="adm-settings-inp" value={paymentNumbers[f.key] || ""} onChange={e => setPaymentNumbers(p => ({ ...p, [f.key]: e.target.value }))} placeholder={f.placeholder} type="tel" maxLength={14} style={{ borderColor: paymentNumbers[f.key] ? f.color + "55" : undefined }}/>
              </div>
            </div>
          ))}
          <div style={{ padding:"12px 14px", background:"#fffbeb", border:"1px solid #fde68a", borderRadius:8, fontSize:12, color:"#92400e", display:"flex", alignItems:"center", gap:8 }}>
            <IWarn/><span>These numbers will be visible to customers when they choose mobile payment at checkout.</span>
          </div>
          <div style={{ display:"flex", justifyContent:"flex-end", marginTop:4 }}>
            <button className="adm-settings-save-btn" onClick={savePaymentNumbers} disabled={saving}>
              {saving ? <><ISpin/>Saving…</> : <><ISave/>Save Payment Numbers</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Main ───────────────────────────────────────────────────────────────────
const Admin = () => {
  const { user, products, navigate } = useContext(ShopContext);
  const [isAdmin,      setIsAdmin]      = useState(false);
  const [checking,     setChecking]     = useState(true);
  const [tab,          setTab]          = useState("add");
  const [loading,      setLoading]      = useState(false);
  const [drawerOpen,   setDrawerOpen]   = useState(false);
  const [imageFiles,   setImageFiles]   = useState([]);
  const [previews,     setPreviews]     = useState([]);
  const [form,         setForm]         = useState({
    name:"", description:"", price:"",
    category:"Gadget", subCategory:"", colors:[], bestseller:false,
  });
  const [users,        setUsers]        = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [orders,         setOrders]         = useState([]);
  const [delModal,       setDelModal]       = useState(null);
  const [editProd,       setEditProd]       = useState(null);
  const [shipInputs,     setShipInputs]     = useState({});
  const [txVerifyInputs, setTxVerifyInputs] = useState({});
  const [expandedOrder,  setExpandedOrder]  = useState(null);

  useEffect(()=>{
    const check = async () => {
      if (!user) { navigate("/admin-login"); return; }
      try {
        const d = await getDoc(doc(db,"admins",user.uid));
        if (d.exists()&&d.data().role==="admin") setIsAdmin(true);
        else { notify.error("Access denied!"); navigate("/"); }
      } catch { navigate("/"); }
      finally { setChecking(false); }
    };
    check();
  },[user]);

  useEffect(()=>{
    if (!isAdmin||tab!=="users") return;
    setUsersLoading(true);
    const unsub = onSnapshot(query(collection(db,"users"),orderBy("createdAt","desc")), snap=>{
      setUsers(snap.docs.map(d=>({id:d.id,...d.data()}))); setUsersLoading(false);
    });
    return ()=>unsub();
  },[isAdmin,tab]);

  useEffect(()=>{
    if (!isAdmin||tab!=="orders") return;
    const unsub = onSnapshot(query(collection(db,"orders"),orderBy("createdAt","desc")), snap=>{
      setOrders(snap.docs.map(d=>({id:d.id,...d.data()})));
    });
    return ()=>unsub();
  },[isAdmin,tab]);

  const toggleBan = async (uid, banned) => {
    try { await updateDoc(doc(db,"users",uid),{banned:!banned}); notify.success(banned?"User unbanned":"User banned"); }
    catch { notify.error("Failed"); }
  };

  const handleDeleteUser = async () => {
    if (!delModal || delModal.type !== "user") return;
    try {
      await deleteDoc(doc(db, "users", delModal.id));
      notify.success("User deleted");
    } catch { notify.error("Failed to delete user"); }
    finally { setDelModal(null); }
  };

  const updateStatus = async (id,status) => {
    try { await updateDoc(doc(db,"orders",id),{status}); notify.success("Status updated"); }
    catch { notify.error("Failed"); }
  };
  const confirmShipping = async (order) => {
    const fee = Number(shipInputs[order.id]);
    if (!fee||fee<=0) { notify.error("Enter a valid shipping fee"); return; }
    try {
      await updateDoc(doc(db,"orders",order.id),{
        shippingFee:fee, totalAmount:(order.subtotal??order.amount??0)+fee, status:"Order Placed",
      });
      notify.success("Shipping confirmed!");
      setShipInputs(p=>({...p,[order.id]:""}));
    } catch { notify.error("Failed"); }
  };

  const verifyTxId = async (orderId, storedTxId, inputTxId, shouldMatch) => {
    if (shouldMatch) {
      const input = (inputTxId||"").trim().toLowerCase();
      const stored = (storedTxId||"").trim().toLowerCase();
      if (!input) { notify.error("Enter a TxID to verify"); return; }
      if (input !== stored) { notify.error(`TxID mismatch! Customer's: ${storedTxId}`); return; }
      try {
        await updateDoc(doc(db,"orders",orderId),{ paymentVerified: true, payment: true });
        notify.success("TxID matched! Payment verified ✓");
        setTxVerifyInputs(p=>({...p,[orderId]:""}));
      } catch { notify.error("Failed to update"); }
    } else {
      try {
        await updateDoc(doc(db,"orders",orderId),{ paymentVerified: false, payment: false });
        notify.success("Payment marked as rejected");
        setTxVerifyInputs(p=>({...p,[orderId]:""}));
      } catch { notify.error("Failed to update"); }
    }
  };

  const resetTxVerify = async (orderId) => {
    try { await updateDoc(doc(db,"orders",orderId),{ paymentVerified: null, payment: false }); notify.success("Verification reset"); }
    catch { notify.error("Failed"); }
  };
  const handleDeleteOrder = async () => {
    if (!delModal) return;
    try { await deleteDoc(doc(db,"orders",delModal.id)); notify.success("Order deleted"); }
    catch { notify.error("Failed"); }
    finally { setDelModal(null); }
  };
  const handleDeleteProduct = async (id) => {
    try { await deleteDoc(doc(db,"products",id)); notify.success("Product deleted"); }
    catch { notify.error("Failed"); }
    finally { setDelModal(null); }
  };

  const handleDeleteReview = async () => {
    if (!delModal || delModal.type !== "review") return;
    try {
      await deleteDoc(doc(db, "products", delModal.productId, "reviews", delModal.id));
      if (ReviewsTab._removeReview) ReviewsTab._removeReview(delModal.id);
      notify.success("Review deleted!");
    } catch { notify.error("Failed to delete review"); }
    finally { setDelModal(null); }
  };

  const handleImages = e => {
    const files = Array.from(e.target.files).slice(0,4);
    setImageFiles(files); setPreviews(files.map(f=>URL.createObjectURL(f)));
  };

  const handleAdd = async e => {
    e.preventDefault();
    if (!imageFiles.length) { notify.error("Select at least one image"); return; }
    if (!form.name.trim() || !form.price) { notify.error("Name and price required"); return; }
    if (!form.description || form.description.trim() === "" || form.description === "<br>") { notify.error("Description is required"); return; }

    setLoading(true);
    try {
      const urls = await Promise.all(imageFiles.map(async file=>{
        const fd = new FormData();
        fd.append("file",file); fd.append("upload_preset",CLOUDINARY_UPLOAD_PRESET);
        const r = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,{method:"POST",body:fd});
        const d = await r.json();
        if (!d.secure_url) throw new Error();
        return d.secure_url;
      }));
      await addDoc(collection(db,"products"),{
        ...form, price:Number(form.price), image:urls,
        sizes: [],
        colors: form.colors,
        createdAt:serverTimestamp(),
      });
      notify.success("Product added!");
      setForm({name:"",description:"",price:"",category:"Gadget",subCategory:"",colors:[],bestseller:false});
      setImageFiles([]); setPreviews([]);
    } catch { notify.error("Failed to add product"); }
    finally { setLoading(false); }
  };

  const handleDelModalConfirm = () => {
    if (!delModal) return;
    if (delModal.type === "order")   handleDeleteOrder();
    else if (delModal.type === "user") handleDeleteUser();
    else if (delModal.type === "review") handleDeleteReview();
    else handleDeleteProduct(delModal.id);
  };

  if (checking) return (
    <>
      <style>{CSS}</style>
      <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"#f0efec"}}>
        <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:14}}>
          <ISpin/>
          <p style={{fontSize:10,letterSpacing:".22em",textTransform:"uppercase",color:"#bbb",fontFamily:"'Outfit',sans-serif"}}>Verifying Access</p>
        </div>
      </div>
    </>
  );
  if (!isAdmin) return null;

  const IReviews = () => <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"/></svg>;

  const navItems = [
    { key:"add",      label:"Add Items",    Icon:IPlus,     count:null },
    { key:"list",     label:"List Items",   Icon:IList,     count:products.length||null },
    { key:"orders",   label:"Orders",       Icon:IOrders,   count:orders.length||null },
    { key:"users",    label:"Users",        Icon:IUsers,    count:users.length||null },
    { key:"reviews",  label:"Reviews",      Icon:IReviews,  count:null },
    { key:"payment",  label:"Payment",      Icon:IPayment,  count:null },
    { key:"settings", label:"Settings",     Icon:ISettings, count:null },
  ];

  const goTab = k => { setTab(k); setDrawerOpen(false); };

  return (
    <>
      <style>{CSS}</style>

      {delModal && (
        <DeleteModal
          info={delModal.info}
          amount={delModal.amount}
          title={delModal.title}
          warn={delModal.warn}
          onConfirm={handleDelModalConfirm}
          onCancel={() => setDelModal(null)}
        />
      )}
      {editProd && <EditModal product={editProd} onClose={() => setEditProd(null)}/>}

      <div className="adm-root">
        <header className="adm-header">
          <div className="adm-brand">
            <button className="adm-menu-btn" onClick={()=>setDrawerOpen(true)}><IMenu/></button>
            <div className="adm-brand-logo"><img src={logo} alt="Logo"/></div>
            <div className="adm-brand-divider"/>
            <div className="adm-brand-text">
              <span className="adm-brand-title">Admin Panel</span>
              <span className="adm-brand-sub">Control Center</span>
            </div>
          </div>
          <button className="adm-logout-btn" onClick={async()=>{ try{ const {getAuth,signOut}=await import("firebase/auth"); await signOut(getAuth()); }catch(e){} navigate("/admin-login"); }}>Logout</button>
        </header>

        {drawerOpen&&(
          <>
            <div className="adm-mobile-overlay" onClick={()=>setDrawerOpen(false)}/>
            <div className="adm-drawer">
              {navItems.map(({key,label,Icon,count})=>(
                <button key={key} onClick={()=>goTab(key)} className={`adm-nav-btn${tab===key?" active":""}`}>
                  <Icon/> {label}
                  {count&&<span className="adm-nav-count">{count}</span>}
                </button>
              ))}
            </div>
          </>
        )}

        <div className="adm-body">
          <aside className="adm-sidebar">
            {navItems.map(({key,label,Icon,count})=>(
              <button key={key} onClick={()=>goTab(key)} className={`adm-nav-btn${tab===key?" active":""}`}>
                <Icon/> {label}
                {count&&<span className="adm-nav-count">{count}</span>}
              </button>
            ))}
          </aside>

          <main className="adm-main">
            <PageWrap k={tab}>

              {/* ── ADD ── */}
              {tab==="add"&&(
                <>
                  <div className="adm-sec-label">Add New Product</div>
                  <div className="adm-panel">
                    <form onSubmit={handleAdd} style={{display:"flex",flexDirection:"column",gap:20}}>
                      <div>
                        <label className="adm-lbl">Images <span style={{textTransform:"none",fontWeight:300,letterSpacing:0,fontSize:11}}>(max 4)</span></label>
                        <label className="adm-upload-zone">
                          <input type="file" accept="image/*" multiple onChange={handleImages} style={{display:"none"}}/>
                          <IUpload/><p>Click to upload images</p>
                        </label>
                        {previews.length>0&&(
                          <div style={{display:"flex",gap:8,marginTop:10,flexWrap:"wrap"}}>
                            {previews.map((src,i)=><img key={i} src={src} style={{width:54,height:54,objectFit:"cover",borderRadius:7,border:"1px solid #efefef"}} alt=""/>)}
                          </div>
                        )}
                      </div>
                      <div>
                        <label className="adm-lbl">Product Name</label>
                        <input value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} className="adm-inp" placeholder="e.g. Wireless Earbuds Pro"/>
                      </div>
                      <div>
                        <label className="adm-lbl">Description</label>
                        <RichTextarea value={form.description} onChange={v => setForm(p => ({ ...p, description: v }))} placeholder="Paste or write description here..."/>
                      </div>
                      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12}}>
                        <div>
                          <label className="adm-lbl">Category</label>
                          <div style={{position:"relative"}}>
                            <select value={form.category} onChange={e=>setForm(p=>({...p,category:e.target.value,colors:[]}))} className="adm-inp" style={{appearance:"none"}}>
                              <option>Gadget</option><option>Accessories</option><option>Electronics</option>
                            </select>
                            <div style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",pointerEvents:"none",color:"#bbb"}}><IChev/></div>
                          </div>
                        </div>
                        <div><label className="adm-lbl">Sub-category</label><input value={form.subCategory} onChange={e=>setForm(p=>({...p,subCategory:e.target.value}))} className="adm-inp" placeholder="e.g. Charger"/></div>
                        <div><label className="adm-lbl">Price (৳)</label><input type="number" min="0" value={form.price} onChange={e=>setForm(p=>({...p,price:e.target.value}))} className="adm-inp" placeholder="999"/></div>
                      </div>
                      <div>
                        <label className="adm-lbl">Colors <span style={{textTransform:"none",fontWeight:300,letterSpacing:0,fontSize:11}}>(optional)</span></label>
                        <ColorInput colors={form.colors} onChange={colors=>setForm(p=>({...p,colors}))}/>
                      </div>
                      <label style={{display:"flex",alignItems:"center",gap:9,cursor:"pointer",fontSize:13,color:"#666"}}>
                        <input type="checkbox" checked={form.bestseller} onChange={e=>setForm(p=>({...p,bestseller:e.target.checked}))} style={{width:14,height:14,accentColor:"#111"}}/>
                        Mark as Bestseller
                      </label>
                      <button type="submit" disabled={loading} className="adm-submit-btn">
                        {loading?<><ISpin/>Uploading…</>:"Add Product"}
                      </button>
                    </form>
                  </div>
                </>
              )}

              {/* ── LIST ── */}
              {tab==="list"&&(
                products.length===0?<Empty msg="No products listed yet"/>:(
                  <div style={{display:"flex",flexDirection:"column",gap:8}}>
                    <div className="adm-sec-label">All Products</div>
                    {products.map(p=>(
                      <div key={p.id} className="adm-prow">
                        <div style={{display:"flex",alignItems:"center",gap:13,minWidth:0,flex:1}}>
                          <img src={p.image?.[0]} className="adm-pimg" alt={p.name}/>
                          <div style={{minWidth:0}}>
                            <div className="adm-pname">{p.name}</div>
                            <div className="adm-pcat">{p.category}{p.subCategory?` · ${p.subCategory}`:""}</div>
                            <div className="adm-pprice">৳{p.price}</div>
                            {p.colors?.length>0&&(
                              <div style={{display:"flex",gap:4,marginTop:5,flexWrap:"wrap"}}>
                                {p.colors.map(c=><span key={c} style={{fontSize:9,background:"#f0f0f0",color:"#666",padding:"1px 6px",borderRadius:3,fontWeight:500}}>{c}</span>)}
                              </div>
                            )}
                          </div>
                        </div>
                        <div style={{display:"flex",gap:8,flexShrink:0}}>
                          <button onClick={()=>setEditProd(p)} className="adm-btn-edit"><IEdit/><span>Edit</span></button>
                          <button onClick={()=>setDelModal({type:"product",id:p.id,info:p.name})} className="adm-btn-del"><ITrash/><span>Delete</span></button>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              )}

              {/* ── ORDERS ── */}
              {tab==="orders"&&(
                orders.length===0?<Empty msg="No orders yet"/>:(
                  <div style={{display:"flex",flexDirection:"column",gap:8}}>
                    <div className="adm-sec-label">All Orders</div>
                    {orders.map(order=>{
                      const cfg        = STATUS_CFG[order.status]||STATUS_CFG["Shipped"];
                      const isPending  = order.status==="Pending";
                      const isCancelled= order.status==="Cancelled";
                      const shippingSet= order.shippingFee!=null;
                      const isMobilePay= order.paymentDetails && order.paymentMethod !== "COD";
                      const isCOD      = order.paymentMethod === "COD";
                      const payVerified= order.paymentVerified === true;
                      const payRejected= order.paymentVerified === false && order.paymentVerified !== null && order.paymentVerified !== undefined;
                      const isExpanded = expandedOrder === order.id;
                      const PAY_COLOR  = { BKASH:"#E2136E", NAGAD:"#F4821F", ROCKET:"#8B1FA9" };
                      const payColor   = PAY_COLOR[order.paymentMethod] || "#374151";
                      const date       = order.createdAt?.toDate?.()?.toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"})||"—";

                      return (
                        <div key={order.id} className={`adm-oc${isCancelled?" adm-oc-cancelled":""}${isExpanded?" adm-oc-expanded":""}`}>
                          <div className="adm-oc-chead" onClick={()=>setExpandedOrder(isExpanded?null:order.id)}>
                            <div className="adm-oc-chead-left">
                              <span className="adm-badge" style={{background:cfg.bg,color:cfg.color,borderColor:cfg.border,flexShrink:0}}>
                                <span className="adm-dot" style={{background:cfg.dot}}/>{order.status}
                              </span>
                              {order.paymentMethod && (
                                <span className="adm-pay-method-badge" style={{color:payColor,borderColor:payColor+"44",background:payColor+"12",flexShrink:0}}>
                                  {order.paymentMethod}
                                </span>
                              )}
                              {isMobilePay && payVerified && (
                                <span style={{fontSize:9,fontWeight:700,letterSpacing:".12em",textTransform:"uppercase",color:"#16a34a",background:"#f0fdf4",border:"1px solid #bbf7d0",padding:"3px 9px",borderRadius:20,flexShrink:0}}>✓ Verified</span>
                              )}
                              {isMobilePay && payRejected && (
                                <span style={{fontSize:9,fontWeight:700,letterSpacing:".12em",textTransform:"uppercase",color:"#dc2626",background:"#fff5f5",border:"1px solid #fecaca",padding:"3px 9px",borderRadius:20,flexShrink:0}}>✗ Rejected</span>
                              )}
                              <span style={{fontSize:11,color:"#c0c0c0",fontWeight:300}}>{date}</span>
                              <span style={{fontSize:13,fontWeight:700,color:"#1a1a1a",marginLeft:4}}>
                                ৳{shippingSet ? order.totalAmount : (order.subtotal??order.amount)}
                                {!shippingSet && <span style={{fontSize:10,fontWeight:400,color:"#d4a843",marginLeft:4}}>+ship</span>}
                              </span>
                            </div>
                            <div className="adm-oc-chead-right">
                              <button className="adm-btn-del" onClick={e=>{e.stopPropagation();setDelModal({type:"order",id:order.id,info:order.userEmail,amount:order.subtotal??order.amount})}}>
                                <ITrash/><span>Delete</span>
                              </button>
                              <span className="adm-oc-chevron" style={{transform:isExpanded?"rotate(180deg)":"rotate(0deg)"}}>
                                <svg width="14" height="14" fill="none" stroke="#bbb" strokeWidth="2" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>
                              </span>
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="adm-oc-body">
                              <div className="adm-oc-info-grid">
                                <div>
                                  <p className="adm-oemail">{order.userEmail}</p>
                                  <p className="adm-oaddr">{order.address?.firstName} {order.address?.lastName} · {order.address?.phone}</p>
                                  <p className="adm-oaddr">{order.address?.street}, {order.address?.city}</p>
                                </div>
                                <div style={{display:"flex",justifyContent:"flex-end",alignItems:"flex-start"}}>
                                  <div style={{position:"relative"}}>
                                    <select value={order.status} onChange={e=>updateStatus(order.id,e.target.value)} className="adm-sel" onClick={e=>e.stopPropagation()}>
                                      {ORDER_STATUSES.map(s=><option key={s}>{s}</option>)}
                                    </select>
                                    <div style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",pointerEvents:"none",color:"#bbb"}}><IChev/></div>
                                  </div>
                                </div>
                              </div>
                              <p className="adm-oamt">
                                ৳{order.subtotal??order.amount}
                                {shippingSet&&<span style={{fontSize:13,fontWeight:400,color:"#aaa",marginLeft:10}}>+ ৳{order.shippingFee} shipping = <strong style={{color:"#1a1a1a"}}>৳{order.totalAmount}</strong></span>}
                              </p>
                              <div className="adm-oitems">
                                {order.items?.map((item, i) => {
                                  const hasRealColor = item.color && item.color !== "default";
                                  const colorToShow = hasRealColor ? item.color : null;
                                  return (
                                    <React.Fragment key={i}>
                                      <span className="adm-oitag">
                                        {item.name} × {item.quantity}
                                      </span>
                                      {colorToShow && (
                                        <span className="adm-oitag-color">
                                          <span className="adm-oitag-colordot"/>
                                          {colorToShow}
                                        </span>
                                      )}
                                    </React.Fragment>
                                  );
                                })}
                              </div>
                              {isMobilePay && (
                                <div className="adm-txid-box">
                                  <div className="adm-txid-head">
                                    <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="1" y="4" width="22" height="16" rx="2"/><path d="M1 10h22"/></svg>
                                    Payment Details
                                  </div>
                                  <div className="adm-txid-body">
                                    <div className="adm-txid-row">
                                      <span className="adm-txid-label">Sender</span>
                                      <span className="adm-txid-val phone">{order.paymentDetails?.senderNumber||"—"}</span>
                                    </div>
                                    <div className="adm-txid-row">
                                      <span className="adm-txid-label">TxID</span>
                                      <span className="adm-txid-val">{order.paymentDetails?.txId||"—"}</span>
                                    </div>
                                    <div className="adm-txid-row">
                                      <span className="adm-txid-label">Sent To</span>
                                      <span className="adm-txid-val phone">{order.paymentDetails?.merchantNumber||"—"}</span>
                                    </div>
                                    {!payVerified && !payRejected && (
                                      <div className="adm-verify-row">
                                        <input className="adm-verify-inp" placeholder="Enter TxID to verify…" value={txVerifyInputs[order.id]||""} onChange={e=>setTxVerifyInputs(p=>({...p,[order.id]:e.target.value}))}/>
                                        <button className="adm-vbtn adm-vbtn-match" onClick={()=>verifyTxId(order.id,order.paymentDetails?.txId,txVerifyInputs[order.id],true)}>
                                          <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><polyline strokeLinecap="round" strokeLinejoin="round" points="20 6 9 17 4 12"/></svg>
                                          Match
                                        </button>
                                        <button className="adm-vbtn adm-vbtn-wrong" onClick={()=>verifyTxId(order.id,order.paymentDetails?.txId,txVerifyInputs[order.id],false)}>
                                          <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><line strokeLinecap="round" x1="18" y1="6" x2="6" y2="18"/><line strokeLinecap="round" x1="6" y1="6" x2="18" y2="18"/></svg>
                                          Wrong
                                        </button>
                                      </div>
                                    )}
                                    {payVerified && (
                                      <div className="adm-verified-bar">
                                        <ICheck/> TxID verified — payment confirmed
                                        <button onClick={()=>resetTxVerify(order.id)} style={{marginLeft:"auto",background:"none",border:"1px solid #bbf7d0",borderRadius:6,padding:"3px 10px",fontSize:10,color:"#16a34a",cursor:"pointer",fontWeight:600,fontFamily:"'Outfit',sans-serif"}}>Reset</button>
                                      </div>
                                    )}
                                    {payRejected && (
                                      <div className="adm-mismatch-bar">
                                        <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
                                        Payment rejected — TxID not confirmed
                                        <button onClick={()=>resetTxVerify(order.id)} style={{marginLeft:"auto",background:"none",border:"1px solid #fecaca",borderRadius:6,padding:"3px 10px",fontSize:10,color:"#dc2626",cursor:"pointer",fontWeight:600,fontFamily:"'Outfit',sans-serif"}}>Reset</button>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )}
                              {isCOD && (
                                <div className="adm-cod-bar">
                                  <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><rect x="1" y="4" width="22" height="16" rx="2"/><path d="M1 10h22"/></svg>
                                  Cash on Delivery — collect payment on delivery
                                </div>
                              )}
                              {isPending&&!shippingSet&&(
                                <div className="adm-ship-box">
                                  <span className="adm-ship-label">Set Shipping</span>
                                  <input type="number" min="0" placeholder="e.g. 80" className="adm-ship-inp" value={shipInputs[order.id]||""} onChange={e=>setShipInputs(p=>({...p,[order.id]:e.target.value}))}/>
                                  <button className="adm-ship-confirm-btn" onClick={()=>confirmShipping(order)}>Confirm ✓</button>
                                </div>
                              )}
                              {shippingSet&&!isCancelled&&(
                                <div className="adm-confirmed-bar"><ICheck/> Shipping confirmed: ৳{order.shippingFee}</div>
                              )}
                              {isCancelled&&(
                                <div className="adm-cancelled-bar">
                                  <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
                                  Cancelled by customer
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )
              )}

              {/* ── USERS ── */}
              {tab==="users"&&(
                usersLoading?(
                  <div style={{display:"flex",alignItems:"center",gap:10,paddingTop:40,color:"#bbb"}}>
                    <ISpin/><span style={{fontSize:13}}>Loading users…</span>
                  </div>
                ):users.length===0?<Empty msg="No users registered yet"/>:(
                  <div style={{display:"flex",flexDirection:"column",gap:8}}>
                    <div className="adm-sec-label">All Users</div>
                    {users.map(u=>(
                      <div key={u.id} className={`adm-urow${u.banned?" banned":""}`}>
                        <div style={{display:"flex",alignItems:"center",gap:12,minWidth:0}}>
                          <div className="adm-avatar">
                            {u.photoURL?<img src={u.photoURL} alt=""/>:(u.name?.charAt(0)?.toUpperCase()||"?")}
                          </div>
                          <div style={{minWidth:0}}>
                            <div style={{display:"flex",alignItems:"center",gap:7,flexWrap:"wrap"}}>
                              <span className="adm-uname">{u.name}</span>
                              {u.banned&&<span className="adm-banned-tag">Banned</span>}
                            </div>
                            <div className="adm-umail">{u.email}</div>
                            <div style={{display:"flex",gap:6,marginTop:4,flexWrap:"wrap"}}>
                              <span style={{fontSize:10,color:"#bbb",background:"#f5f5f5",border:"1px solid #efefef",padding:"2px 7px",borderRadius:4}}>
                                {u.provider==="google"?"Google":"Email"}
                              </span>
                              <span style={{fontSize:10,color:"#ccc"}}>
                                {u.createdAt?.toDate?.()?.toLocaleDateString("en-GB")||"N/A"}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="adm-user-actions">
                          <button onClick={() => toggleBan(u.id, u.banned)} className={u.banned ? "adm-unban-btn" : "adm-ban-btn"}>
                            {u.banned ? "Unban" : "Ban"}
                          </button>
                          <button
                            onClick={() => setDelModal({ type:"user", id:u.id, info:u.email||u.name, title:"Delete User", warn:"User data will be removed from Firestore. This cannot be undone." })}
                            className="adm-user-del-btn"
                          >
                            <ITrash/><span>Delete</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              )}

              {/* ── REVIEWS ── */}
              {tab==="reviews" && (
                <ReviewsTab
                  products={products}
                  onRequestDelete={(review) => setDelModal({
                    type: "review",
                    id: review.id,
                    productId: review.productId,
                    info: `"${review.text?.slice(0, 60)}${review.text?.length > 60 ? "…" : ""}"`,
                    title: "Delete Review",
                    warn: "This review will be permanently deleted.",
                  })}
                />
              )}

              {tab==="payment"&&<PaymentTab/>}
              {tab==="settings"&&<SettingsTab/>}

            </PageWrap>
          </main>
        </div>
      </div>
    </>
  );
};

export default Admin;