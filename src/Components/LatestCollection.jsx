// src/Components/LatestCollection.jsx
import React, { useContext, useEffect, useState, useRef } from 'react';
import { ShopContext } from '../Context/ShopContext';
import ProductItem from './ProductItem';

const LatestCollection = () => {
    const { products } = useContext(ShopContext);
    const [latestProducts, setLatestProducts] = useState([]);
    const sectionRef = useRef(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        if (products && products.length > 0) {
            setLatestProducts(products.slice(0, 10));
        }
    }, [products]);

    // IntersectionObserver — triggers animation when section scrolls into view
    useEffect(() => {
        const el = sectionRef.current;
        if (!el) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.08 }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return (
        <>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');

                /* ── ANIMATIONS ── */
                @keyframes lc-pageIn {
                    0%   { opacity: 0; transform: translateY(14px); }
                    100% { opacity: 1; transform: translateY(0); }
                }
                @keyframes lc-fadeUp {
                    0%   { opacity: 0; transform: translateY(20px); }
                    100% { opacity: 1; transform: translateY(0); }
                }
                @keyframes lc-lineGrow {
                    0%   { width: 0; opacity: 0; }
                    100% { width: 28px; opacity: 1; }
                }

                /* Section enters */
                .lc-visible {
                    animation: lc-pageIn 0.38s cubic-bezier(0.22,1,0.36,1) both;
                }

                /* Header children stagger */
                .lc-visible .lc-tag-line {
                    animation: lc-lineGrow 0.5s cubic-bezier(0.22,1,0.36,1) 0.10s both;
                }
                .lc-visible .lc-tag-text {
                    animation: lc-fadeUp 0.44s cubic-bezier(0.22,1,0.36,1) 0.14s both;
                }
                .lc-visible .lc-title {
                    animation: lc-fadeUp 0.48s cubic-bezier(0.22,1,0.36,1) 0.20s both;
                }
                .lc-visible .lc-desc {
                    animation: lc-fadeUp 0.44s cubic-bezier(0.22,1,0.36,1) 0.26s both;
                }

                /* Each card staggers in — first 10 items */
                .lc-visible .lc-card:nth-child(1)  { animation: lc-fadeUp 0.42s cubic-bezier(0.22,1,0.36,1) 0.28s both; }
                .lc-visible .lc-card:nth-child(2)  { animation: lc-fadeUp 0.42s cubic-bezier(0.22,1,0.36,1) 0.33s both; }
                .lc-visible .lc-card:nth-child(3)  { animation: lc-fadeUp 0.42s cubic-bezier(0.22,1,0.36,1) 0.38s both; }
                .lc-visible .lc-card:nth-child(4)  { animation: lc-fadeUp 0.42s cubic-bezier(0.22,1,0.36,1) 0.43s both; }
                .lc-visible .lc-card:nth-child(5)  { animation: lc-fadeUp 0.42s cubic-bezier(0.22,1,0.36,1) 0.48s both; }
                .lc-visible .lc-card:nth-child(6)  { animation: lc-fadeUp 0.42s cubic-bezier(0.22,1,0.36,1) 0.52s both; }
                .lc-visible .lc-card:nth-child(7)  { animation: lc-fadeUp 0.42s cubic-bezier(0.22,1,0.36,1) 0.56s both; }
                .lc-visible .lc-card:nth-child(8)  { animation: lc-fadeUp 0.42s cubic-bezier(0.22,1,0.36,1) 0.60s both; }
                .lc-visible .lc-card:nth-child(9)  { animation: lc-fadeUp 0.42s cubic-bezier(0.22,1,0.36,1) 0.64s both; }
                .lc-visible .lc-card:nth-child(10) { animation: lc-fadeUp 0.42s cubic-bezier(0.22,1,0.36,1) 0.68s both; }

                /* ── COMPONENT STYLES ── */
                .lc { font-family: 'DM Sans', sans-serif; }

                .lc-header {
                    text-align: center;
                    padding: 60px 16px 36px;
                }
                .lc-tag {
                    display: inline-flex;
                    align-items: center;
                    gap: 10px;
                    margin-bottom: 12px;
                }
                .lc-tag-line {
                    width: 28px;
                    height: 1.5px;
                    background: #bbb;
                }
                .lc-tag-text {
                    font-family: 'DM Sans', sans-serif;
                    font-size: 11px;
                    font-weight: 500;
                    letter-spacing: 0.2em;
                    text-transform: uppercase;
                    color: #999;
                }
                .lc-title {
                    font-family: 'Cinzel', serif;
                    font-size: clamp(24px, 3vw, 38px);
                    font-weight: 700;
                    color: #1a1a1a;
                    letter-spacing: 0.04em;
                    line-height: 1.2;
                    margin-bottom: 12px;
                }
                .lc-title span { color: #888; font-weight: 600; }
                .lc-desc {
                    font-size: 13px;
                    font-weight: 300;
                    color: #aaa;
                    letter-spacing: 0.03em;
                    max-width: 400px;
                    margin: 0 auto;
                    line-height: 1.7;
                }

                .lc-grid {
                    max-width: 1280px;
                    margin: 0 auto;
                    padding: 0 24px 60px;
                    display: grid;
                    grid-template-columns: repeat(5, 1fr);
                    gap: 16px;
                }

                .lc-card {
                    background: #fff;
                    border: 1px solid #efefef;
                    border-radius: 4px;
                    overflow: hidden;
                    cursor: pointer;
                    transition: border-color 0.22s ease, box-shadow 0.22s ease, transform 0.22s ease;
                }
                .lc-card:hover {
                    border-color: #d8d8d8;
                    box-shadow: 0 6px 24px rgba(0,0,0,0.07);
                    transform: translateY(-2px);
                }

                @media (max-width: 1024px) {
                    .lc-grid { grid-template-columns: repeat(4, 1fr); }
                }
                @media (max-width: 768px) {
                    .lc-grid { grid-template-columns: repeat(3, 1fr); gap: 12px; padding: 0 16px 48px; }
                }
                @media (max-width: 480px) {
                    .lc-grid { grid-template-columns: repeat(2, 1fr); gap: 10px; padding: 0 12px 40px; }
                    .lc-header { padding: 44px 16px 28px; }
                }
            `}</style>

            <section className={`lc${visible ? ' lc-visible' : ''}`} ref={sectionRef}>

                {/* Header */}
                <div className="lc-header">
                    <div className="lc-tag">
                        <span className="lc-tag-line" />
                        <span className="lc-tag-text">Fresh Picks</span>
                        <span className="lc-tag-line" />
                    </div>
                    <h2 className="lc-title">
                        Latest <span>Collection</span>
                    </h2>
                    <p className="lc-desc">
                        Upgrade your style with our latest arrivals. Premium quality meets modern design.
                    </p>
                </div>

                {/* Grid */}
                <div className="lc-grid">
                    {latestProducts.map((item, index) => (
                        <div key={index} className="lc-card">
                            <ProductItem
                                id={item._id || item.id}
                                image={item.image}
                                name={item.name}
                                price={item.price}
                            />
                        </div>
                    ))}
                </div>

            </section>
        </>
    );
};

export default LatestCollection;