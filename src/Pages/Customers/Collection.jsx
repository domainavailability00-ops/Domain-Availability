// src/Pages/Customers/Collection.jsx
import React, { useContext, useState, useMemo, useRef, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { ShopContext } from "../../Context/ShopContext";
import ProductItem from "../../Components/ProductItem";

const categories = ["All", "Gadget", "Accessories", "Electronics"];
const sortOptions = [
  { value: "default", label: "Default" },
  { value: "low-high", label: "Price: Low → High" },
  { value: "high-low", label: "Price: High → Low" },
];

const Collection = () => {
  const { products } = useContext(ShopContext);
  const location = useLocation();
  const pageRef = useRef(null);

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("default");
  const [search, setSearch] = useState("");
  const [bestseller, setBestseller] = useState(false);
  const [showFilter, setShowFilter] = useState(false);

  useEffect(() => {
    if (pageRef.current) pageRef.current.classList.add("cl-enter");
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get("search");
    if (q) {
      setSearch(decodeURIComponent(q));
    }
  }, [location.search]);

  const filtered = useMemo(() => {
    let result = [...products];
    if (search.trim()) result = result.filter((p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category?.toLowerCase().includes(search.toLowerCase()) ||
      p.description?.toLowerCase().includes(search.toLowerCase())
    );
    if (selectedCategory !== "All") result = result.filter((p) => p.category === selectedCategory);
    if (bestseller) result = result.filter((p) => p.bestseller === true);
    if (sortBy === "low-high") result.sort((a, b) => a.price - b.price);
    else if (sortBy === "high-low") result.sort((a, b) => b.price - a.price);
    return result;
  }, [products, search, selectedCategory, bestseller, sortBy]);

  const isFiltered = selectedCategory !== "All" || bestseller || sortBy !== "default" || search;

  const clearAll = () => {
    setSelectedCategory("All");
    setBestseller(false);
    setSortBy("default");
    setSearch("");
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');

        @keyframes cl-pageIn {
          0%   { opacity:0; transform:translateY(14px); }
          100% { opacity:1; transform:translateY(0); }
        }
        @keyframes cl-fadeUp {
          0%   { opacity:0; transform:translateY(16px); }
          100% { opacity:1; transform:translateY(0); }
        }
        @keyframes cl-slideLeft {
          0%   { opacity:0; transform:translateX(-18px); }
          100% { opacity:1; transform:translateX(0); }
        }

        .cl-enter { animation: cl-pageIn 0.38s cubic-bezier(0.22,1,0.36,1) both; }
        .cl-enter .cl-header { animation: cl-fadeUp 0.44s cubic-bezier(0.22,1,0.36,1) 0.06s both; }
        .cl-enter .cl-sidebar { animation: cl-slideLeft 0.48s cubic-bezier(0.22,1,0.36,1) 0.12s both; }
        .cl-enter .cl-products { animation: cl-fadeUp 0.44s cubic-bezier(0.22,1,0.36,1) 0.18s both; }

        .cl-enter .cl-card:nth-child(1)  { animation: cl-fadeUp 0.38s cubic-bezier(0.22,1,0.36,1) 0.22s both; }
        .cl-enter .cl-card:nth-child(2)  { animation: cl-fadeUp 0.38s cubic-bezier(0.22,1,0.36,1) 0.26s both; }
        .cl-enter .cl-card:nth-child(3)  { animation: cl-fadeUp 0.38s cubic-bezier(0.22,1,0.36,1) 0.30s both; }
        .cl-enter .cl-card:nth-child(4)  { animation: cl-fadeUp 0.38s cubic-bezier(0.22,1,0.36,1) 0.34s both; }
        .cl-enter .cl-card:nth-child(5)  { animation: cl-fadeUp 0.38s cubic-bezier(0.22,1,0.36,1) 0.36s both; }
        .cl-enter .cl-card:nth-child(6)  { animation: cl-fadeUp 0.38s cubic-bezier(0.22,1,0.36,1) 0.38s both; }
        .cl-enter .cl-card:nth-child(7)  { animation: cl-fadeUp 0.38s cubic-bezier(0.22,1,0.36,1) 0.40s both; }
        .cl-enter .cl-card:nth-child(8)  { animation: cl-fadeUp 0.38s cubic-bezier(0.22,1,0.36,1) 0.42s both; }
        .cl-enter .cl-card:nth-child(n+9){ animation: cl-fadeUp 0.38s cubic-bezier(0.22,1,0.36,1) 0.44s both; }

        .cl { font-family: 'DM Sans', sans-serif; min-height: 100vh; background: #fff; }

        .cl-header { text-align: center; padding: 52px 24px 32px; border-bottom: 1px solid #efefef; }
        .cl-tag { display: inline-flex; align-items: center; gap: 10px; margin-bottom: 10px; }
        .cl-tag-line { width: 26px; height: 1.5px; background: #bbb; }
        .cl-tag-text { font-family: 'DM Sans', sans-serif; font-size: 11px; font-weight: 500; letter-spacing: 0.2em; text-transform: uppercase; color: #999; }
        .cl-title { font-family: 'Cinzel', serif; font-size: clamp(22px, 3vw, 36px); font-weight: 700; color: #1a1a1a; letter-spacing: 0.04em; }
        .cl-title span { color: #888; font-weight: 600; }

        .cl-search-wrap { max-width: 480px; margin: 24px auto 0; }
        .cl-search { display: flex; align-items: center; border: 1px solid #e0e0e0; border-radius: 3px; background: #fff; transition: border-color 0.2s, box-shadow 0.2s; overflow: hidden; }
        .cl-search:focus-within { border-color: #aaa; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
        .cl-search.has-value { border-color: #bbb; background: #fafafa; }
        .cl-search-icon { margin: 0 12px; color: #bbb; flex-shrink: 0; }
        .cl-search input { flex: 1; border: none; outline: none; font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 300; color: #333; padding: 12px 0; background: transparent; }
        .cl-search input::placeholder { color: #ccc; }
        .cl-search-clear { border: none; background: transparent; cursor: pointer; padding: 0 14px; color: #bbb; display: flex; align-items: center; transition: color 0.18s; }
        .cl-search-clear:hover { color: #333; }

        .cl-search-result-label {
          text-align: center; margin-top: 10px;
          font-size: 12px; font-weight: 300; color: #999; letter-spacing: 0.04em;
        }
        .cl-search-result-label strong { color: #333; font-weight: 500; }

        .cl-body { display: flex; gap: 0; max-width: 1280px; margin: 0 auto; padding: 0 0 64px; }

        .cl-sidebar { width: 220px; flex-shrink: 0; border-right: 1px solid #efefef; padding: 32px 24px; }

        .cl-mobile-toggle { display: none; width: 100%; align-items: center; justify-content: space-between; border: 1px solid #e0e0e0; border-radius: 3px; background: #fff; padding: 11px 16px; cursor: pointer; font-family: 'DM Sans', sans-serif; font-size: 11px; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: #555; margin: 16px 24px 0; transition: border-color 0.2s; }
        .cl-mobile-toggle:hover { border-color: #aaa; }
        .cl-mobile-toggle svg { transition: transform 0.25s; }
        .cl-mobile-toggle.open svg { transform: rotate(180deg); }

        .cl-filter-section { margin-bottom: 28px; }
        .cl-filter-label { font-family: 'Cinzel', serif; font-size: 10px; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase; color: #999; margin-bottom: 12px; display: block; }

        .cl-cat-btn { display: block; width: 100%; text-align: left; padding: 8px 12px; font-family: 'DM Sans', sans-serif; font-size: 12px; font-weight: 400; color: #777; border: 1px solid transparent; border-radius: 3px; background: transparent; cursor: pointer; margin-bottom: 4px; letter-spacing: 0.03em; transition: all 0.18s; }
        .cl-cat-btn:hover { color: #111; background: #f7f7f7; }
        .cl-cat-btn.active { background: #111; color: #fff; border-color: #111; }

        .cl-checkbox-row { display: flex; align-items: center; gap: 8px; cursor: pointer; }
        .cl-checkbox-row input[type="checkbox"] { width: 14px; height: 14px; accent-color: #111; cursor: pointer; }
        .cl-checkbox-label { font-size: 12px; font-weight: 300; color: #777; letter-spacing: 0.02em; }

        .cl-divider { height: 1px; background: #f0f0f0; margin: 20px 0; }

        .cl-clear-btn { width: 100%; padding: 9px 12px; font-family: 'DM Sans', sans-serif; font-size: 11px; font-weight: 500; letter-spacing: 0.1em; text-transform: uppercase; color: #c0392b; border: 1px solid #f5c6c2; border-radius: 3px; background: transparent; cursor: pointer; transition: background 0.18s; margin-top: 4px; }
        .cl-clear-btn:hover { background: #fff5f5; }

        .cl-products { flex: 1; padding: 28px 32px; }
        .cl-products-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; padding-bottom: 16px; border-bottom: 1px solid #f5f5f5; }
        .cl-count { font-size: 11px; font-weight: 500; letter-spacing: 0.14em; text-transform: uppercase; color: #bbb; }

        .cl-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
        .cl-card { border: 1px solid #efefef; border-radius: 3px; overflow: hidden; background: #fff; transition: border-color 0.2s, box-shadow 0.2s, transform 0.2s; cursor: pointer; }
        .cl-card:hover { border-color: #d8d8d8; box-shadow: 0 4px 18px rgba(0,0,0,0.06); transform: translateY(-2px); }

        .cl-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 80px 24px; color: #ccc; text-align: center; }
        .cl-empty svg { margin-bottom: 16px; }
        .cl-empty-title { font-family: 'Cinzel', serif; font-size: 15px; color: #ccc; letter-spacing: 0.06em; margin-bottom: 6px; }
        .cl-empty-sub { font-size: 12px; font-weight: 300; color: #ddd; }

        @media (max-width: 900px) { .cl-grid { grid-template-columns: repeat(3, 1fr); } }
        @media (max-width: 768px) {
          .cl-sidebar { display: none; width: 100%; border-right: none; border-bottom: 1px solid #efefef; padding: 16px 24px 24px; }
          .cl-sidebar.open { display: block; }
          .cl-mobile-toggle { display: flex; }
          .cl-body { flex-direction: column; }
          .cl-products { padding: 20px 16px; }
          .cl-grid { grid-template-columns: repeat(2, 1fr); gap: 10px; }
        }
        @media (max-width: 480px) {
          .cl-header { padding: 36px 16px 24px; }
          .cl-search-wrap { margin: 18px 16px 0; max-width: 100%; }
        }
      `}</style>

      <div className="cl" ref={pageRef}>
        <div className="cl-header">
          <div className="cl-tag">
            <span className="cl-tag-line" />
            <span className="cl-tag-text">Browse</span>
            <span className="cl-tag-line" />
          </div>
          <h1 className="cl-title">All <span>Collections</span></h1>
          <div className="cl-search-wrap">
            <div className={`cl-search${search ? " has-value" : ""}`}>
              <span className="cl-search-icon">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                </svg>
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
              />
              {search && (
                <button className="cl-search-clear" onClick={clearAll}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6 6 18M6 6l12 12"/></svg>
                </button>
              )}
            </div>
            {search && new URLSearchParams(location.search).get("search") === search && (
              <p className="cl-search-result-label">
                Showing results for <strong>"{search}"</strong>
              </p>
            )}
          </div>
        </div>

        <button className={`cl-mobile-toggle ${showFilter ? "open" : ""}`} onClick={() => setShowFilter(!showFilter)}>
          <span>Filters</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M6 9l6 6 6-6"/></svg>
        </button>

        <div className="cl-body">
          <aside className={`cl-sidebar ${showFilter ? "open" : ""}`}>
            <div className="cl-filter-section">
              <span className="cl-filter-label">Category</span>
              {categories.map((cat) => (
                <button key={cat} className={`cl-cat-btn ${selectedCategory === cat ? "active" : ""}`} onClick={() => setSelectedCategory(cat)}>{cat}</button>
              ))}
            </div>
            <div className="cl-divider" />
            <div className="cl-filter-section">
              <span className="cl-filter-label">Sort By</span>
              {sortOptions.map((opt) => (
                <button key={opt.value} className={`cl-cat-btn ${sortBy === opt.value ? "active" : ""}`} onClick={() => setSortBy(opt.value)}>{opt.label}</button>
              ))}
            </div>
            <div className="cl-divider" />
            <div className="cl-filter-section">
              <span className="cl-filter-label">Filter</span>
              <label className="cl-checkbox-row">
                <input type="checkbox" checked={bestseller} onChange={(e) => setBestseller(e.target.checked)} />
                <span className="cl-checkbox-label">Bestsellers only</span>
              </label>
            </div>
            {isFiltered && (<><div className="cl-divider" /><button className="cl-clear-btn" onClick={clearAll}>Clear All Filters</button></>)}
          </aside>

          <div className="cl-products">
            <div className="cl-products-top">
              <span className="cl-count">{filtered.length} product{filtered.length !== 1 ? "s" : ""}</span>
            </div>
            {filtered.length === 0 ? (
              <div className="cl-empty">
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
                <p className="cl-empty-title">No products found</p>
                <p className="cl-empty-sub">Try adjusting your filters</p>
              </div>
            ) : (
              <div className="cl-grid">
                {filtered.map((product) => (
                  <div key={product.id} className="cl-card">
                    <ProductItem id={product.id} image={product.image} name={product.name} price={product.price} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Collection;