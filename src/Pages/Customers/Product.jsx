// src/Pages/Customers/Product.jsx
import React, { useContext, useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import { ShopContext } from "../../Context/ShopContext";
import { db } from "../../firebase";
import {
  collection, addDoc, getDocs, query,
  orderBy, serverTimestamp, deleteDoc, doc,
} from "firebase/firestore";
import { toast } from "react-toastify";

const Product = () => {
  const { productID } = useParams();
  const { products, addToCart, user, navigate, currency } = useContext(ShopContext);

  const [mainImage, setMainImage]           = useState(0);
  const [quantity, setQuantity]             = useState(1);
  const [selectedColor, setSelectedColor]   = useState(null);
  const [selectedSize, setSelectedSize]     = useState(null);
  const [reviews, setReviews]               = useState([]);
  const [reviewText, setReviewText]         = useState("");
  const [rating, setRating]                 = useState(5);
  const [reviewLoading, setReviewLoading]   = useState(false);
  const [activeTab, setActiveTab]           = useState("description");
  const [zoomStyle, setZoomStyle]           = useState({});
  const [lightbox, setLightbox]             = useState(false);
  const [lbIdx, setLbIdx]                   = useState(0);
  const [mobileIdx, setMobileIdx]           = useState(0);
  const [pageKey, setPageKey]               = useState(0);
  const touchStartX                         = useRef(null);
  const mobileStripRef                      = useRef(null);
  const ZOOM = 1.65;

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomStyle({ transform: `scale(${ZOOM})`, transformOrigin: `${x}% ${y}%` });
  };
  const handleMouseLeave = () => setZoomStyle({});

  const openLightbox  = (i) => { setLbIdx(i); setLightbox(true); };
  const closeLightbox = ()  => setLightbox(false);
  const lbPrev = () => setLbIdx(i => (i - 1 + (product?.image?.length || 1)) % (product?.image?.length || 1));
  const lbNext = () => setLbIdx(i => (i + 1) % (product?.image?.length || 1));

  const onTouchStart = (e) => { touchStartX.current = e.touches[0].clientX; };
  const onTouchEnd   = (e) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) diff > 0 ? lbNext() : lbPrev();
    touchStartX.current = null;
  };

  const onMobileScroll = () => {
    if (!mobileStripRef.current) return;
    const { scrollLeft, clientWidth } = mobileStripRef.current;
    const idx = Math.round(scrollLeft / clientWidth);
    setMobileIdx(idx);
    setMainImage(idx);
  };

  const goMobileSlide = (i) => {
    setMobileIdx(i);
    setMainImage(i);
    if (mobileStripRef.current) {
      mobileStripRef.current.scrollTo({ left: i * mobileStripRef.current.clientWidth, behavior: "smooth" });
    }
  };

  const product = products.find((p) => p.id === productID);
  const related = products
    .filter((p) => p.category === product?.category && p.id !== productID)
    .slice(0, 4);

  useEffect(() => {
    setMainImage(0); setQuantity(1); setReviews([]);
    setReviewText(""); setRating(5); setActiveTab("description");
    setZoomStyle({}); setLightbox(false); setLbIdx(0);
    setMobileIdx(0); setPageKey(k => k + 1);
    setSelectedColor(null);
    setSelectedSize(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [productID]);

  useEffect(() => {
    if (!productID) return;
    const fetchReviews = async () => {
      const q = query(collection(db, "products", productID, "reviews"), orderBy("createdAt", "desc"));
      const snap = await getDocs(q);
      setReviews(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    };
    fetchReviews();
  }, [productID]);

  const handleAddToCart = () => {
    const hasColors = product?.colors?.length > 0;
    const hasSizes  = product?.sizes?.length > 0;
    if (hasColors && !selectedColor) { toast.error("Please select a color first"); return; }
    if (hasSizes && !selectedSize)   { toast.error("Please select a size first"); return; }
    const slot = hasColors ? selectedColor : hasSizes ? selectedSize : "default";
    addToCart(product.id, quantity, slot);
    toast.success("Added to cart!");
  };

  const handleReviewSubmit = async () => {
    if (!user) { toast.error("Please login to leave a review"); navigate("/login"); return; }
    if (!reviewText.trim()) { toast.error("Please write a review"); return; }
    setReviewLoading(true);
    try {
      const newReview = {
        text: reviewText, rating,
        userName: user.displayName || user.email,
        userPhoto: user.photoURL || null,
        userId: user.uid,
        createdAt: serverTimestamp(),
      };
      const docRef = await addDoc(collection(db, "products", productID, "reviews"), newReview);
      setReviews((prev) => [{ ...newReview, id: docRef.id, createdAt: { toDate: () => new Date() } }, ...prev]);
      setReviewText(""); setRating(5);
      toast.success("Review submitted!");
    } catch (e) {
      console.error(e);
      toast.error("Failed to submit review");
    }
    finally { setReviewLoading(false); }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm("Delete your review?")) return;
    try {
      await deleteDoc(doc(db, "products", productID, "reviews", reviewId));
      setReviews(prev => prev.filter(r => r.id !== reviewId));
      toast.success("Review deleted!");
    } catch (e) {
      console.error(e);
      toast.error("Failed to delete review");
    }
  };

  const isMyReview = (r) => {
    if (!user) return false;
    if (r.userId && r.userId === user.uid) return true;
    return r.userName === (user.displayName || user.email);
  };

  const avgRating = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  const StarSVG = ({ filled, size = 14 }) => (
    <svg width={size} height={size} fill={filled ? "#f0b429" : "#e8e8e8"} viewBox="0 0 20 20">
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
    </svg>
  );

  if (!product) {
    return (
      <>
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');`}</style>
        <div style={{ fontFamily:"'DM Sans',sans-serif", minHeight:"60vh", display:"flex", alignItems:"center", justifyContent:"center" }}>
          <p style={{ color:"#bbb", fontSize:"13px", letterSpacing:"0.1em" }}>Product not found.</p>
        </div>
      </>
    );
  }

  const hasColors = product?.colors?.length > 0;
  const hasSizes  = product?.sizes?.length > 0;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');

        @keyframes pd-fadeUp {
          from { opacity: 0; transform: translateY(18px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes pd-fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes pd-slideLeft {
          from { opacity: 0; transform: translateX(-14px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes pd-slideRight {
          from { opacity: 0; transform: translateX(14px); }
          to   { opacity: 1; transform: translateX(0); }
        }

        .pd-anim-header  { animation: pd-fadeUp   .45s cubic-bezier(.22,1,.36,1) .05s both; }
        .pd-anim-images  { animation: pd-slideLeft .5s  cubic-bezier(.22,1,.36,1) .15s both; }
        .pd-anim-info    { animation: pd-slideRight .5s cubic-bezier(.22,1,.36,1) .22s both; }
        .pd-anim-tabs    { animation: pd-fadeUp   .45s cubic-bezier(.22,1,.36,1) .3s  both; }
        .pd-anim-related { animation: pd-fadeUp   .45s cubic-bezier(.22,1,.36,1) .35s both; }

        .pd { font-family: 'DM Sans', sans-serif; background: #fff; min-height: 100vh; }

        .pd-breadcrumb { display: flex; align-items: center; gap: 8px; padding: 20px 0 28px; font-size: 10px; font-weight: 400; letter-spacing: 0.14em; text-transform: uppercase; color: #ccc; }
        .pd-breadcrumb span.link { cursor: pointer; transition: color 0.2s; }
        .pd-breadcrumb span.link:hover { color: #111; }
        .pd-breadcrumb span.sep { color: #e0e0e0; }
        .pd-breadcrumb span.current { color: #888; }

        .pd-header { text-align: center; padding: 40px 24px 32px; border-bottom: 1px solid #efefef; margin-bottom: 48px; }
        .pd-tag { display: inline-flex; align-items: center; gap: 10px; margin-bottom: 10px; }
        .pd-tag-line { width: 26px; height: 1.5px; background: #bbb; }
        .pd-tag-text { font-size: 11px; font-weight: 500; letter-spacing: 0.2em; text-transform: uppercase; color: #999; }
        .pd-title { font-family: 'Cinzel', serif; font-size: clamp(22px, 3vw, 34px); font-weight: 700; color: #1a1a1a; letter-spacing: 0.04em; }
        .pd-title span { color: #888; font-weight: 600; }

        .pd-main { max-width: 1100px; margin: 0 auto; padding: 0 40px; display: grid; grid-template-columns: 1fr 1fr; gap: 64px; align-items: start; }

        .pd-images { display: flex; flex-direction: column; gap: 12px; max-width: 420px; }
        .pd-img-wrap { width: 100%; aspect-ratio: 1/1; overflow: hidden; position: relative; cursor: crosshair; background: #f9f9f9; display: flex; align-items: center; justify-content: center; }
        .pd-main-img { width: 100%; height: 100%; object-fit: contain; display: block; padding: 16px; mix-blend-mode: multiply; transform-origin: center center; transition: transform 0.1s ease-out; will-change: transform; pointer-events: none; }
        .pd-zoom-hint { position: absolute; bottom: 12px; right: 12px; background: rgba(255,255,255,0.88); backdrop-filter: blur(4px); border: 1px solid #e8e8e8; padding: 5px 10px; font-family: 'DM Sans', sans-serif; font-size: 9px; font-weight: 500; letter-spacing: 0.14em; text-transform: uppercase; color: #aaa; border-radius: 2px; pointer-events: none; opacity: 1; transition: opacity 0.25s; }
        .pd-img-wrap:hover .pd-zoom-hint { opacity: 0; }

        .pd-thumbs { display: flex; gap: 8px; }
        .pd-thumb { width: 56px; height: 56px; object-fit: contain; cursor: pointer; border: 2px solid transparent; transition: border-color 0.2s, opacity 0.2s; flex-shrink: 0; opacity: 0.65; background: #f9f9f9; mix-blend-mode: multiply; padding: 4px; }
        .pd-thumb.active { border-color: #111; opacity: 1; }
        .pd-thumb:hover { opacity: 1; }
        .pd-thumb:hover:not(.active) { border-color: #ddd; }

        .pd-mobile-imgs { display: none; position: relative; }
        .pd-mobile-strip { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; -webkit-overflow-scrolling: touch; }
        .pd-mobile-strip::-webkit-scrollbar { display: none; }
        .pd-mobile-slide { flex: 0 0 100%; scroll-snap-align: start; width: 100%; aspect-ratio: 4/5; background: #f9f9f9; display: flex; align-items: center; justify-content: center; overflow: hidden; }
        .pd-mobile-slide img { width: 100%; height: 100%; object-fit: contain; padding: 20px; mix-blend-mode: multiply; display: block; }
        .pd-mobile-expand { position: absolute; bottom: 48px; right: 12px; background: rgba(255,255,255,.88); backdrop-filter: blur(4px); border: 1px solid #e0e0e0; border-radius: 4px; padding: 6px 10px; cursor: pointer; font-size: 9px; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; color: #888; transition: all .15s; }
        .pd-mobile-expand:hover { background: #fff; color: #111; }
        .pd-mobile-counter { position: absolute; bottom: 48px; left: 12px; background: rgba(0,0,0,.45); color: #fff; font-size: 10px; font-weight: 500; letter-spacing: .08em; padding: 4px 9px; border-radius: 20px; }
        .pd-mobile-dots { display: flex; justify-content: center; gap: 6px; padding: 10px 0 4px; }
        .pd-mobile-dot { width: 7px; height: 7px; border-radius: 50%; background: #e0e0e0; border: none; padding: 0; cursor: pointer; transition: background .2s, transform .2s; }
        .pd-mobile-dot.active { background: #111; transform: scale(1.2); }

        .pd-lightbox { position: fixed; inset: 0; background: rgba(0,0,0,0.95); z-index: 9999; display: flex; align-items: center; justify-content: center; flex-direction: column; animation: pd-fadeIn .2s ease; }
        .pd-lb-img { max-width: 92vw; max-height: 78vh; object-fit: contain; display: block; user-select: none; -webkit-user-drag: none; border-radius: 2px; }
        .pd-lb-close { position: absolute; top: 16px; right: 18px; background: none; border: none; color: #fff; font-size: 30px; font-weight: 200; cursor: pointer; line-height: 1; opacity: 0.6; transition: opacity 0.2s; padding: 4px 8px; }
        .pd-lb-close:hover { opacity: 1; }
        .pd-lb-nav { position: absolute; top: 50%; transform: translateY(-50%); background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12); color: #fff; font-size: 20px; font-weight: 300; width: 42px; height: 42px; display: flex; align-items: center; justify-content: center; cursor: pointer; border-radius: 2px; transition: background 0.2s; line-height: 1; }
        .pd-lb-nav:hover { background: rgba(255,255,255,0.18); }
        .pd-lb-prev { left: 14px; }
        .pd-lb-next { right: 14px; }
        .pd-lb-dots { display: flex; gap: 6px; margin-top: 20px; }
        .pd-lb-dot { width: 5px; height: 5px; border-radius: 50%; background: rgba(255,255,255,0.25); border: none; padding: 0; cursor: pointer; transition: background 0.2s; }
        .pd-lb-dot.active { background: #fff; }
        .pd-lb-counter { position: absolute; bottom: 18px; left: 50%; transform: translateX(-50%); font-family: 'DM Sans', sans-serif; font-size: 11px; font-weight: 300; color: rgba(255,255,255,0.35); letter-spacing: 0.14em; }

        .pd-info { display: flex; flex-direction: column; gap: 0; }
        .pd-section-title { font-family: 'Cinzel', serif; font-size: 12px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: #1a1a1a; margin-bottom: 16px; display: flex; align-items: center; gap: 10px; }
        .pd-section-title::after { content: ''; flex: 1; height: 1px; background: #efefef; }
        .pd-category { font-size: 10px; font-weight: 500; letter-spacing: 0.2em; text-transform: uppercase; color: #bbb; margin-bottom: 8px; }
        .pd-name { font-family: 'Cinzel', serif; font-size: clamp(18px, 2.2vw, 26px); font-weight: 700; color: #1a1a1a; letter-spacing: 0.04em; line-height: 1.3; margin-bottom: 14px; }
        .pd-stars { display: flex; gap: 2px; }
        .pd-rating-row { display: flex; align-items: center; gap: 8px; margin-bottom: 20px; }
        .pd-rating-text { font-size: 11px; font-weight: 300; color: #999; letter-spacing: 0.04em; }
        .pd-divider { height: 1px; background: #efefef; margin: 20px 0; }
        .pd-price { font-family: 'DM Sans', sans-serif; font-size: 26px; font-weight: 600; color: #1a1a1a; letter-spacing: 0.01em; margin-bottom: 20px; }
        .pd-badge { display: inline-block; font-size: 9px; font-weight: 600; letter-spacing: 0.2em; text-transform: uppercase; background: #111; color: #fff; padding: 4px 12px; margin-bottom: 20px; }

        .pd-variants-label { font-size: 10px; font-weight: 500; letter-spacing: 0.2em; text-transform: uppercase; color: #bbb; margin-bottom: 10px; }

        .pd-colors-wrap { display: flex; flex-wrap: wrap; gap: 7px; margin-bottom: 20px; }
        .pd-color-btn { font-size: 11px; font-weight: 500; color: #555; background: #f7f6f3; border: 1.5px solid #e4e4e4; padding: 7px 16px; border-radius: 20px; letter-spacing: .02em; cursor: pointer; transition: all .18s; }
        .pd-color-btn:hover { background: #efefed; border-color: #bbb; color: #111; }
        .pd-color-btn.selected { background: #111; color: #fff; border-color: #111; box-shadow: 0 2px 8px rgba(0,0,0,.18); }
        .pd-color-btn.selected::after { content: ''; display: inline-block; width: 5px; height: 5px; border-radius: 50%; background: #fff; margin-left: 7px; vertical-align: middle; opacity: 0.7; }

        .pd-sizes-wrap { display: flex; gap: 7px; flex-wrap: wrap; margin-bottom: 20px; }
        .pd-size-btn { font-size: 11px; font-weight: 600; color: #555; background: #fff; border: 1.5px solid #e0e0e0; padding: 7px 16px; border-radius: 6px; letter-spacing: .05em; cursor: pointer; transition: all .18s; font-family: 'DM Sans', sans-serif; }
        .pd-size-btn:hover { border-color: #999; color: #111; background: #f8f8f8; }
        .pd-size-btn.selected { background: #111; color: #fff; border-color: #111; box-shadow: 0 2px 8px rgba(0,0,0,.15); }

        .pd-selected-strip { display: flex; align-items: center; gap: 8px; font-size: 11px; font-weight: 300; color: #888; margin-top: -14px; margin-bottom: 14px; letter-spacing: .03em; }
        .pd-selected-dot { width: 8px; height: 8px; border-radius: 50%; background: #1a1a1a; flex-shrink: 0; }

        .pd-qty-label { font-size: 10px; font-weight: 500; letter-spacing: 0.2em; text-transform: uppercase; color: #bbb; margin-bottom: 10px; }
        .pd-qty-ctrl { display: flex; align-items: center; border: 1px solid #e0e0e0; width: fit-content; margin-bottom: 20px; }
        .pd-qty-btn { width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 300; color: #555; cursor: pointer; background: none; border: none; transition: background 0.15s; }
        .pd-qty-btn:hover { background: #f7f7f7; }
        .pd-qty-num { width: 40px; text-align: center; font-size: 13px; font-weight: 400; color: #1a1a1a; border-left: 1px solid #e0e0e0; border-right: 1px solid #e0e0e0; line-height: 40px; }

        .pd-cart-btn { width: 100%; background: #111; color: #fff; border: none; padding: 15px; font-family: 'DM Sans', sans-serif; font-size: 11px; font-weight: 600; letter-spacing: 0.18em; text-transform: uppercase; cursor: pointer; border-radius: 2px; transition: background 0.2s; margin-bottom: 20px; }
        .pd-cart-btn:hover { background: #333; }

        .pd-perks { display: flex; flex-direction: column; gap: 8px; }
        .pd-perk { display: flex; align-items: center; gap: 10px; font-size: 11px; font-weight: 300; color: #999; letter-spacing: 0.04em; }
        .pd-perk-dot { width: 4px; height: 4px; border-radius: 50%; background: #ccc; flex-shrink: 0; }

        .pd-tabs-wrap { max-width: 1100px; margin: 56px auto 0; padding: 0 40px 72px; }
        .pd-tabs { display: flex; border-bottom: 1px solid #efefef; margin-bottom: 36px; }
        .pd-tab-btn { padding: 12px 24px; font-family: 'DM Sans', sans-serif; font-size: 10px; font-weight: 600; letter-spacing: 0.18em; text-transform: uppercase; cursor: pointer; background: none; border: none; border-bottom: 2px solid transparent; color: #ccc; transition: color 0.2s, border-color 0.2s; margin-bottom: -1px; }
        .pd-tab-btn.active { color: #111; border-bottom-color: #111; }
        .pd-tab-btn:hover:not(.active) { color: #888; }
        
        /* HTML Description Styles */
        .pd-desc { max-width: 640px; }
        .pd-desc p { margin: 0 0 12px; font-size: 13px; font-weight: 300; color: #666; line-height: 1.8; }
        .pd-desc b, .pd-desc strong { font-weight: 600; color: #1a1a1a; }
        .pd-desc i, .pd-desc em { font-style: italic; }
        .pd-desc ul, .pd-desc ol { margin: 0 0 16px 20px; padding-left: 10px; }
        .pd-desc li { font-size: 13px; font-weight: 300; color: #666; line-height: 1.75; margin-bottom: 6px; }
        .pd-desc li::marker { color: #aaa; font-size: 11px; }
        .pd-desc h1, .pd-desc h2, .pd-desc h3, .pd-desc h4 { margin: 24px 0 12px; font-weight: 600; color: #1a1a1a; font-family: 'Cinzel', serif; letter-spacing: 0.04em; }
        .pd-desc br { margin-bottom: 8px; }

        .pd-review-form { border: 1px solid #efefef; border-radius: 2px; padding: 28px 24px; background: #fafafa; margin-bottom: 32px; max-width: 640px; }
        .pd-review-stars { display: flex; gap: 4px; margin-bottom: 14px; }
        .pd-review-star-btn { background: none; border: none; cursor: pointer; padding: 2px; }
        .pd-review-textarea { width: 100%; border: 1px solid #e0e0e0; border-radius: 2px; padding: 12px 14px; font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 300; color: #222; outline: none; resize: none; background: #fff; transition: border-color 0.2s; box-sizing: border-box; margin-bottom: 14px; }
        .pd-review-textarea:focus { border-color: #111; }
        .pd-review-textarea::placeholder { color: #ccc; }
        .pd-review-submit { background: #111; color: #fff; border: none; padding: 12px 28px; font-family: 'DM Sans', sans-serif; font-size: 10px; font-weight: 600; letter-spacing: 0.18em; text-transform: uppercase; cursor: pointer; border-radius: 2px; transition: background 0.2s; }
        .pd-review-submit:hover:not(:disabled) { background: #333; }
        .pd-review-submit:disabled { opacity: 0.5; cursor: not-allowed; }
        .pd-reviews-list { display: flex; flex-direction: column; gap: 0; max-width: 640px; }
        .pd-review-item { display: flex; gap: 14px; padding: 22px 0; border-bottom: 1px solid #f0f0f0; }
        .pd-review-avatar { width: 36px; height: 36px; border-radius: 50%; background: #f0f0f0; display: flex; align-items: center; justify-content: center; flex-shrink: 0; overflow: hidden; font-size: 13px; font-weight: 500; color: #888; }
        .pd-review-avatar img { width: 100%; height: 100%; object-fit: cover; }
        .pd-review-name { font-size: 12px; font-weight: 500; color: #1a1a1a; letter-spacing: 0.04em; }
        .pd-review-date { font-size: 10px; font-weight: 300; color: #ccc; letter-spacing: 0.08em; margin-left: 8px; }
        .pd-review-text { font-size: 12px; font-weight: 300; color: #666; line-height: 1.7; margin-top: 4px; }
        .pd-no-reviews { font-size: 12px; font-weight: 300; color: #bbb; letter-spacing: 0.06em; padding: 24px 0; }
        .pd-review-del-btn { margin-left: auto; background: none; border: 1px solid #f0f0f0; border-radius: 5px; padding: 3px 10px; font-size: 10px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: #ccc; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all .15s; white-space: nowrap; flex-shrink: 0; }
        .pd-review-del-btn:hover { border-color: #fecaca; color: #dc2626; background: #fff5f5; }

        .pd-related { max-width: 1100px; margin: 0 auto; padding: 0 40px 72px; }
        .pd-related-header { text-align: center; padding: 0 0 36px; }
        .pd-related-tag { display: inline-flex; align-items: center; gap: 10px; margin-bottom: 8px; }
        .pd-related-tag-line { width: 26px; height: 1.5px; background: #bbb; }
        .pd-related-tag-text { font-size: 11px; font-weight: 500; letter-spacing: 0.2em; text-transform: uppercase; color: #999; }
        .pd-related-title { font-family: 'Cinzel', serif; font-size: clamp(18px, 2.5vw, 26px); font-weight: 700; color: #1a1a1a; letter-spacing: 0.06em; }
        .pd-related-title span { color: #888; font-weight: 600; }
        .pd-related-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; }
        .pd-rel-card { cursor: pointer; border: 1px solid #efefef; transition: border-color 0.2s, box-shadow 0.2s; background: #fff; }
        .pd-rel-card:hover { border-color: #bbb; box-shadow: 0 4px 20px rgba(0,0,0,0.07); }
        .pd-rel-img-wrap { width: 100%; aspect-ratio: 1/1; background: #f9f9f9; display: flex; align-items: center; justify-content: center; overflow: hidden; padding: 14px; box-sizing: border-box; }
        .pd-rel-img { width: 100%; height: 100%; object-fit: contain; display: block; mix-blend-mode: multiply; transition: transform 0.4s cubic-bezier(0.25,0.46,0.45,0.94); }
        .pd-rel-card:hover .pd-rel-img { transform: scale(1.07); }
        .pd-rel-body { padding: 12px 14px 16px; border-top: 1px solid #f0f0f0; background: #fff; }
        .pd-rel-name { font-size: 12px; font-weight: 400; color: #1a1a1a; letter-spacing: 0.03em; line-height: 1.5; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; min-height: 36px; margin-bottom: 8px; }
        .pd-rel-price { font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600; color: #1a1a1a; letter-spacing: 0.01em; }

        @media (max-width: 900px) {
          .pd-main { grid-template-columns: 1fr; gap: 28px; padding: 0 20px; }
          .pd-tabs-wrap { padding: 0 20px 56px; }
          .pd-related { padding: 0 20px 56px; }
          .pd-related-grid { grid-template-columns: repeat(2, 1fr); }
          .pd-img-wrap { display: none; }
          .pd-thumbs { display: none; }
          .pd-mobile-imgs { display: block; }
          .pd-images { max-width: 100%; }
        }
        @media (max-width: 480px) {
          .pd-header { padding: 28px 16px 24px; }
          .pd-main { padding: 0 0; }
          .pd-tabs-wrap { padding: 0 16px 48px; }
          .pd-related { padding: 0 16px 48px; }
          .pd-lb-nav { display: none; }
          .pd-anim-images { animation: pd-fadeUp .45s cubic-bezier(.22,1,.36,1) .1s both; }
          .pd-anim-info    { animation: pd-fadeUp .45s cubic-bezier(.22,1,.36,1) .2s both; }
        }
      `}</style>

      <div className="pd" key={pageKey}>

        {lightbox && (
          <div className="pd-lightbox" onClick={closeLightbox} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
            <button className="pd-lb-close" onClick={closeLightbox}>×</button>
            {product.image.length > 1 && (
              <>
                <button className="pd-lb-nav pd-lb-prev" onClick={e => { e.stopPropagation(); lbPrev(); }}>‹</button>
                <button className="pd-lb-nav pd-lb-next" onClick={e => { e.stopPropagation(); lbNext(); }}>›</button>
              </>
            )}
            <img src={product.image[lbIdx]} alt={product.name} className="pd-lb-img" onClick={e => e.stopPropagation()} />
            {product.image.length > 1 && (
              <div className="pd-lb-dots">
                {product.image.map((_, i) => (
                  <button key={i} className={`pd-lb-dot ${i === lbIdx ? "active" : ""}`} onClick={e => { e.stopPropagation(); setLbIdx(i); }} />
                ))}
              </div>
            )}
            <span className="pd-lb-counter">{lbIdx + 1} / {product.image.length}</span>
          </div>
        )}

        <div className="pd-anim-header">
          <div className="pd-header">
            <div className="pd-tag">
              <span className="pd-tag-line" />
              <span className="pd-tag-text">{product.category}</span>
              <span className="pd-tag-line" />
            </div>
            <h1 className="pd-title">Product <span>Detail</span></h1>
          </div>
        </div>

        <div style={{ maxWidth:"1100px", margin:"0 auto", padding:"0 40px" }}>
          <div className="pd-breadcrumb">
            <span className="link" onClick={() => navigate("/")}>Home</span>
            <span className="sep">/</span>
            <span className="link" onClick={() => navigate("/collection")}>Collection</span>
            <span className="sep">/</span>
            <span className="current">{product.name}</span>
          </div>
        </div>

        <div className="pd-main">
          <div className="pd-images pd-anim-images">
            <div className="pd-img-wrap" onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave}>
              <img src={product.image?.[mainImage]} alt={product.name} className="pd-main-img" style={zoomStyle} />
              <span className="pd-zoom-hint">Hover to zoom</span>
            </div>
            <div className="pd-thumbs">
              {product.image?.map((img, i) => (
                <img key={i} src={img} onClick={() => setMainImage(i)} className={`pd-thumb ${mainImage === i ? "active" : ""}`} alt="" />
              ))}
            </div>
          </div>

          <div className="pd-mobile-imgs pd-anim-images">
            <div className="pd-mobile-strip" ref={mobileStripRef} onScroll={onMobileScroll}>
              {product.image?.map((img, i) => (
                <div key={i} className="pd-mobile-slide" onClick={() => openLightbox(i)}>
                  <img src={img} alt={product.name} />
                </div>
              ))}
            </div>
            {product.image?.length > 1 && (
              <span className="pd-mobile-counter">{mobileIdx + 1} / {product.image.length}</span>
            )}
            <button className="pd-mobile-expand" onClick={() => openLightbox(mobileIdx)}>⤢ Expand</button>
            {product.image?.length > 1 && (
              <div className="pd-mobile-dots">
                {product.image.map((_, i) => (
                  <button key={i} className={`pd-mobile-dot ${i === mobileIdx ? "active" : ""}`} onClick={() => goMobileSlide(i)} />
                ))}
              </div>
            )}
          </div>

          <div className="pd-info pd-anim-info">
            <p className="pd-category">{product.category}{product.subCategory ? ` · ${product.subCategory}` : ""}</p>
            <h1 className="pd-name">{product.name}</h1>

            {avgRating && (
              <div className="pd-rating-row">
                <div className="pd-stars">
                  {[1,2,3,4,5].map(s => <StarSVG key={s} filled={s <= Math.round(avgRating)} size={14} />)}
                </div>
                <span className="pd-rating-text">{avgRating} · {reviews.length} review{reviews.length !== 1 ? "s" : ""}</span>
              </div>
            )}

            <div className="pd-divider" />
            <p className="pd-price">{currency}{product.price}</p>
            {product.bestseller && <span className="pd-badge">Bestseller</span>}
            <div className="pd-divider" />

            {hasColors && (
              <>
                <p className="pd-variants-label">
                  Available Colors
                  {selectedColor && <span style={{ fontWeight:500, color:"#1a1a1a", letterSpacing:0, textTransform:"none", marginLeft:8 }}>— {selectedColor}</span>}
                </p>
                <div className="pd-colors-wrap">
                  {product.colors.map(c => (
                    <button key={c} className={`pd-color-btn${selectedColor === c ? " selected" : ""}`} onClick={() => setSelectedColor(prev => prev === c ? null : c)}>{c}</button>
                  ))}
                </div>
                {selectedColor && (
                  <div className="pd-selected-strip">
                    <span className="pd-selected-dot" />
                    Selected: <strong style={{ color:"#1a1a1a", fontWeight:500 }}>{selectedColor}</strong>
                  </div>
                )}
              </>
            )}

            {hasSizes && (
              <>
                <p className="pd-variants-label">
                  Available Sizes
                  {selectedSize && <span style={{ fontWeight:500, color:"#1a1a1a", letterSpacing:0, textTransform:"none", marginLeft:8 }}>— {selectedSize}</span>}
                </p>
                <div className="pd-sizes-wrap">
                  {product.sizes.map(s => (
                    <button key={s} className={`pd-size-btn${selectedSize === s ? " selected" : ""}`} onClick={() => setSelectedSize(prev => prev === s ? null : s)}>{s}</button>
                  ))}
                </div>
                {selectedSize && (
                  <div className="pd-selected-strip">
                    <span className="pd-selected-dot" />
                    Selected size: <strong style={{ color:"#1a1a1a", fontWeight:500 }}>{selectedSize}</strong>
                  </div>
                )}
              </>
            )}

            <p className="pd-qty-label">Quantity</p>
            <div className="pd-qty-ctrl">
              <button className="pd-qty-btn" onClick={() => setQuantity(q => Math.max(1, q - 1))}>−</button>
              <span className="pd-qty-num">{quantity}</span>
              <button className="pd-qty-btn" onClick={() => setQuantity(q => q + 1)}>+</button>
            </div>

            <button className="pd-cart-btn" onClick={handleAddToCart}>Add to Cart</button>

            <div className="pd-divider" />

            <div className="pd-perks">
              {["100% Original product guaranteed.", "Cash on delivery available.", "Easy return & exchange within 7 days."].map((text, i) => (
                <div key={i} className="pd-perk">
                  <span className="pd-perk-dot" />
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── TABS ── */}
        <div className="pd-tabs-wrap pd-anim-tabs">
          <div className="pd-tabs">
            {["description", "reviews"].map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)} className={`pd-tab-btn ${activeTab === tab ? "active" : ""}`}>
                {tab === "reviews" ? `Reviews (${reviews.length})` : "Description"}
              </button>
            ))}
          </div>

          {activeTab === "description" && (
            <div 
              className="pd-desc" 
              dangerouslySetInnerHTML={{ __html: product.description || "" }} 
            />
          )}

          {activeTab === "reviews" && (
            <div>
              <div className="pd-review-form">
                <div className="pd-section-title">Write a Review</div>
                <div className="pd-review-stars">
                  {[1,2,3,4,5].map(s => (
                    <button key={s} className="pd-review-star-btn" onClick={() => setRating(s)}>
                      <StarSVG filled={s <= rating} size={20} />
                    </button>
                  ))}
                </div>
                <textarea value={reviewText} onChange={e => setReviewText(e.target.value)} rows={3} placeholder="Share your experience..." className="pd-review-textarea" />
                <button onClick={handleReviewSubmit} disabled={reviewLoading} className="pd-review-submit">
                  {reviewLoading ? "Submitting..." : "Submit Review"}
                </button>
              </div>

              {reviews.length === 0 ? (
                <p className="pd-no-reviews">No reviews yet. Be the first to share your experience.</p>
              ) : (
                <div className="pd-reviews-list">
                  {reviews.map(r => (
                    <div key={r.id} className="pd-review-item">
                      <div className="pd-review-avatar">
                        {r.userPhoto ? <img src={r.userPhoto} alt="" /> : (r.userName?.charAt(0)?.toUpperCase() || "?")}
                      </div>
                      <div style={{ flex:1 }}>
                        <div style={{ display:"flex", alignItems:"center", flexWrap:"wrap", gap:4 }}>
                          <span className="pd-review-name">{r.userName}</span>
                          <span className="pd-review-date">{r.createdAt?.toDate?.()?.toLocaleDateString("en-GB") || ""}</span>
                          {isMyReview(r) && (
                            <button className="pd-review-del-btn" onClick={() => handleDeleteReview(r.id)}>
                              Delete
                            </button>
                          )}
                        </div>
                        <div className="pd-stars" style={{ margin:"4px 0 6px" }}>
                          {[1,2,3,4,5].map(s => <StarSVG key={s} filled={s <= r.rating} size={12} />)}
                        </div>
                        <p className="pd-review-text">{r.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── RELATED ── */}
        {related.length > 0 && (
          <div className="pd-related pd-anim-related">
            <div className="pd-related-header">
              <div className="pd-related-tag">
                <span className="pd-related-tag-line" />
                <span className="pd-related-tag-text">You May Also Like</span>
                <span className="pd-related-tag-line" />
              </div>
              <h2 className="pd-related-title"> <span>Products</span></h2>
            </div>
            <div className="pd-related-grid">
              {related.map(p => (
                <div key={p.id} className="pd-rel-card" onClick={() => navigate(`/product/${p.id}`)}>
                  <div className="pd-rel-img-wrap">
                    <img src={p.image?.[0]} alt={p.name} className="pd-rel-img" />
                  </div>
                  <div className="pd-rel-body">
                    <p className="pd-rel-name">{p.name}</p>
                    <p className="pd-rel-price">{currency}{p.price}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </>
  );
};

export default Product;