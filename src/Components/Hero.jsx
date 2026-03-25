import React from 'react';
import { ArrowRightIcon } from 'lucide-react';
import { assets } from '../assets/assets';
import CategoriesMarquee from './CategoriesMarquee';
import { Link } from 'react-router-dom';

// Premium male model - full body, modern studio shot
const MALE_IMG = 'https://images.pexels.com/photos/2379005/pexels-photo-2379005.jpeg?auto=compress&cs=tinysrgb&w=800';

const Hero = () => {
    const currency = import.meta.env.VITE_CURRENCY_SYMBOL || '$';

    return (
        <>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');

                /* ── ANIMATIONS ── */
                @keyframes hero-pageIn {
                    0%   { opacity: 0; transform: translateY(16px); }
                    100% { opacity: 1; transform: translateY(0); }
                }
                @keyframes hero-slideLeft {
                    0%   { opacity: 0; transform: translateX(-24px); }
                    100% { opacity: 1; transform: translateX(0); }
                }
                @keyframes hero-slideRight {
                    0%   { opacity: 0; transform: translateX(24px); }
                    100% { opacity: 1; transform: translateX(0); }
                }
                @keyframes hero-fadeUp {
                    0%   { opacity: 0; transform: translateY(18px); }
                    100% { opacity: 1; transform: translateY(0); }
                }
                @keyframes hero-lineGrow {
                    0%   { width: 0; opacity: 0; }
                    100% { width: 42px; opacity: 1; }
                }
                @keyframes hero-float {
                    0%, 100% { transform: translateY(0); }
                    50%      { transform: translateY(-8px); }
                }
                @keyframes hero-accentUnderline {
                    0%   { width: 0; opacity: 0; }
                    100% { width: 100%; opacity: 1; }
                }

                /* ── ROOT & LAYOUT ── */
                .hero-root {
                    font-family: 'DM Sans', sans-serif;
                    padding: 0 24px;
                    overflow: hidden;
                }

                .hero-page-enter {
                    animation: hero-pageIn 0.4s cubic-bezier(0.22, 1, 0.36, 1) both;
                }

                .hero-grid {
                    display: grid;
                    grid-template-columns: 1fr 320px;
                    grid-template-rows: 1fr 1fr;
                    gap: 16px;
                    max-width: 1320px;
                    margin: 32px auto 0;
                }

                /* ── MAIN CARD ── */
                .hero-main {
                    grid-column: 1;
                    grid-row: 1 / 3;
                    position: relative;
                    border: 1px solid #e8e8e8;
                    border-radius: 24px;
                    background: linear-gradient(135deg, #fafafa 0%, #ffffff 100%);
                    overflow: hidden;
                    display: flex;
                    flex-direction: column;
                    justify-content: flex-end;
                    min-height: 520px;
                }

                /* Background subtle decoration */
                .hero-bg-accent {
                    position: absolute;
                    top: -120px;
                    right: -80px;
                    width: 420px;
                    height: 420px;
                    border-radius: 50%;
                    background: radial-gradient(circle, rgba(65, 65, 65, 0.03) 0%, transparent 70%);
                    pointer-events: none;
                    z-index: 0;
                }

                .hero-bg-pattern {
                    position: absolute;
                    inset: 0;
                    background-image: 
                        repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(65, 65, 65, 0.01) 2px, rgba(65, 65, 65, 0.01) 4px);
                    pointer-events: none;
                    z-index: 0;
                }

                /* Content area */
                .hero-main-content {
                    position: relative;
                    z-index: 2;
                    padding: 48px 52px 56px;
                    width: 54%;
                    animation: hero-slideLeft 0.56s cubic-bezier(0.22, 1, 0.36, 1) 0.08s both;
                }

                /* Tag */
                .hero-tag {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    margin-bottom: 18px;
                    animation: hero-fadeUp 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.32s both;
                }

                .hero-tag-line {
                    width: 42px;
                    height: 2px;
                    background: #414141;
                    flex-shrink: 0;
                    animation: hero-lineGrow 0.52s cubic-bezier(0.22, 1, 0.36, 1) 0.24s both;
                }

                .hero-tag-label {
                    font-family: 'DM Sans', sans-serif;
                    font-size: 11px;
                    font-weight: 600;
                    letter-spacing: 0.18em;
                    text-transform: uppercase;
                    color: #414141;
                }

                /* Headline */
                .hero-headline {
                    font-family: 'Cinzel', serif;
                    font-size: clamp(2.4rem, 3.8vw, 3.2rem);
                    font-weight: 800;
                    line-height: 1.12;
                    letter-spacing: -0.015em;
                    color: #222;
                    max-width: 480px;
                    margin: 0 0 32px;
                    animation: hero-fadeUp 0.56s cubic-bezier(0.22, 1, 0.36, 1) 0.4s both;
                }

                .hero-accent {
                    position: relative;
                    color: #414141;
                    display: inline-block;
                }

                .hero-accent::after {
                    content: '';
                    position: absolute;
                    bottom: -8px;
                    left: 0;
                    height: 3px;
                    background: linear-gradient(90deg, #414141, #222);
                    border-radius: 2px;
                    animation: hero-accentUnderline 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.52s forwards;
                }

                /* Price & CTA */
                .hero-bottom {
                    display: flex;
                    align-items: flex-end;
                    justify-content: space-between;
                    gap: 24px;
                    flex-wrap: wrap;
                    animation: hero-fadeUp 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.52s both;
                }

                .hero-price-section {
                    display: flex;
                    flex-direction: column;
                }

                .hero-price-label {
                    font-family: 'DM Sans', sans-serif;
                    font-size: 10px;
                    font-weight: 600;
                    letter-spacing: 0.16em;
                    text-transform: uppercase;
                    color: #999;
                    margin-bottom: 4px;
                }

                .hero-price-value {
                    font-family: 'Cinzel', serif;
                    font-size: 2.8rem;
                    font-weight: 800;
                    letter-spacing: -0.02em;
                    color: #222;
                    line-height: 1;
                }

                .hero-cta {
                    display: inline-flex;
                    align-items: center;
                    gap: 10px;
                    background: #222;
                    color: #fff;
                    font-family: 'DM Sans', sans-serif;
                    font-size: 13px;
                    font-weight: 600;
                    letter-spacing: 0.12em;
                    text-transform: uppercase;
                    padding: 14px 28px;
                    border-radius: 8px;
                    border: none;
                    cursor: pointer;
                    white-space: nowrap;
                    transition: all 0.25s cubic-bezier(0.22, 1, 0.36, 1);
                    text-decoration: none;
                }

                .hero-cta:hover {
                    background: #414141;
                    transform: translateY(-3px);
                    box-shadow: 0 12px 32px rgba(34, 34, 34, 0.2);
                }

                .hero-cta:active {
                    transform: translateY(-1px);
                    box-shadow: 0 6px 16px rgba(34, 34, 34, 0.15);
                }

                .hero-cta-arrow {
                    transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
                }

                .hero-cta:hover .hero-cta-arrow {
                    transform: translateX(3px);
                }

                /* Model Image */
                .hero-model {
                    position: absolute;
                    bottom: 0;
                    right: 0;
                    height: 100%;
                    width: 50%;
                    object-fit: cover;
                    object-position: center top;
                    z-index: 1;
                    animation: hero-slideRight 0.56s cubic-bezier(0.22, 1, 0.36, 1) 0.1s both;
                    -webkit-mask-image:
                        linear-gradient(to right, transparent 0%, black 32%),
                        linear-gradient(to top, transparent 0%, black 6%);
                    -webkit-mask-composite: destination-in;
                    mask-image:
                        linear-gradient(to right, transparent 0%, black 32%),
                        linear-gradient(to top, transparent 0%, black 6%);
                    mask-composite: intersect;
                }

                /* ── SIDE CARDS ── */
                .hero-card {
                    border-radius: 18px;
                    border: 1px solid #e8e8e8;
                    overflow: hidden;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 24px 20px;
                    gap: 12px;
                    position: relative;
                    cursor: pointer;
                    transition: all 0.28s cubic-bezier(0.22, 1, 0.36, 1);
                    text-decoration: none;
                    background: #fff;
                }

                .hero-card:hover {
                    transform: translateY(-4px);
                    border-color: #d0d0d0;
                    box-shadow: 0 14px 40px rgba(34, 34, 34, 0.1);
                }

                .hero-card-1 {
                    animation: hero-fadeUp 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.12s both;
                }

                .hero-card-2 {
                    animation: hero-fadeUp 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.2s both;
                }

                .hero-card-body {
                    position: relative;
                    z-index: 1;
                    flex: 1;
                }

                .hero-card-label {
                    font-family: 'DM Sans', sans-serif;
                    font-size: 10px;
                    font-weight: 700;
                    letter-spacing: 0.14em;
                    text-transform: uppercase;
                    color: #999;
                    margin-bottom: 6px;
                }

                .hero-card-title {
                    font-family: 'Cinzel', serif;
                    font-size: 1.5rem;
                    font-weight: 700;
                    line-height: 1.2;
                    letter-spacing: -0.01em;
                    color: #222;
                }

                .hero-card-title em {
                    font-style: normal;
                    font-weight: 800;
                    color: #414141;
                }

                .hero-card-link {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    font-family: 'DM Sans', sans-serif;
                    font-size: 11px;
                    font-weight: 600;
                    letter-spacing: 0.1em;
                    text-transform: uppercase;
                    color: #414141;
                    margin-top: 10px;
                    transition: gap 0.25s cubic-bezier(0.22, 1, 0.36, 1);
                }

                .hero-card:hover .hero-card-link {
                    gap: 10px;
                }

                .hero-card-img {
                    width: 100px;
                    height: 100px;
                    object-fit: contain;
                    position: relative;
                    z-index: 1;
                    flex-shrink: 0;
                    filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.08));
                    transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
                }

                .hero-card:hover .hero-card-img {
                    transform: scale(1.08);
                }

                .hero-card-badge {
                    position: absolute;
                    top: 12px;
                    right: 12px;
                    font-family: 'DM Sans', sans-serif;
                    font-size: 9px;
                    font-weight: 700;
                    padding: 4px 10px;
                    border-radius: 100px;
                    background: #f5f5f5;
                    color: #414141;
                    z-index: 2;
                    letter-spacing: 0.08em;
                }

                /* ── SIDE CARDS ROW (Mobile/Tablet) ── */
                .hero-side-row {
                    display: none;
                    grid-column: 1;
                    grid-row: 2;
                    grid-template-columns: 1fr 1fr;
                    gap: 16px;
                }

                .hero-side-desktop {
                    display: flex;
                }

                /* ── RESPONSIVE ── */

                @media (max-width: 1120px) {
                    .hero-grid {
                        grid-template-columns: 1fr;
                        grid-template-rows: auto;
                        gap: 14px;
                        margin: 28px auto 0;
                    }

                    .hero-main {
                        grid-column: 1;
                        grid-row: 1;
                        min-height: 460px;
                    }

                    .hero-side-desktop {
                        display: none !important;
                    }

                    .hero-side-row {
                        display: grid !important;
                    }
                }

                @media (max-width: 768px) {
                    .hero-root { padding: 0 18px; }

                    .hero-grid { margin: 24px auto 0; gap: 13px; }

                    .hero-main { min-height: 400px; border-radius: 20px; }

                    .hero-main-content {
                        padding: 36px 32px 40px;
                        width: 56%;
                    }

                    .hero-headline {
                        font-size: clamp(1.8rem, 4vw, 2.4rem);
                        margin-bottom: 24px;
                    }

                    .hero-price-value { font-size: 2.2rem; }

                    .hero-cta {
                        padding: 12px 24px;
                        font-size: 12px;
                        border-radius: 7px;
                    }

                    .hero-model { width: 52%; }

                    .hero-side-row { gap: 13px; }

                    .hero-card {
                        padding: 20px 16px;
                        border-radius: 16px;
                    }

                    .hero-card-title { font-size: 1.35rem; }

                    .hero-card-img { width: 88px; height: 88px; }
                }

                @media (max-width: 640px) {
                    .hero-root { padding: 0 14px; }

                    .hero-grid { margin: 18px auto 0; gap: 11px; }

                    .hero-main { min-height: 340px; border-radius: 18px; }

                    .hero-main-content {
                        padding: 28px 22px 32px;
                        width: 58%;
                    }

                    .hero-headline {
                        font-size: 1.55rem;
                        margin-bottom: 18px;
                    }

                    .hero-bottom { gap: 16px; }

                    .hero-price-value { font-size: 1.9rem; }

                    .hero-cta {
                        padding: 11px 20px;
                        font-size: 11px;
                    }

                    .hero-model { width: 48%; }

                    .hero-card {
                        padding: 16px 13px;
                        border-radius: 14px;
                    }

                    .hero-card-title { font-size: 1.15rem; }

                    .hero-card-img { width: 76px; height: 76px; }

                    .hero-card-badge { font-size: 8px; padding: 3px 8px; }
                }

                @media (max-width: 480px) {
                    .hero-main { min-height: 300px; }

                    .hero-main-content {
                        padding: 22px 16px 26px;
                        width: 60%;
                    }

                    .hero-headline {
                        font-size: 1.35rem;
                        margin-bottom: 16px;
                    }

                    .hero-price-value { font-size: 1.7rem; }

                    .hero-cta {
                        padding: 10px 18px;
                        font-size: 10px;
                        border-radius: 6px;
                    }

                    .hero-model { width: 48%; }

                    .hero-card {
                        padding: 14px 11px;
                        border-radius: 13px;
                    }

                    .hero-card-title { font-size: 1.05rem; }

                    .hero-card-img { width: 68px; height: 68px; }

                    .hero-card-link { font-size: 10px; margin-top: 8px; }
                }

                @media (max-width: 400px) {
                    .hero-root { padding: 0 12px; }

                    .hero-grid { margin: 14px auto 0; gap: 10px; }

                    .hero-main { min-height: 280px; border-radius: 16px; }

                    .hero-main-content {
                        width: 100%;
                        padding: 20px 14px 24px;
                    }

                    .hero-model { display: none; }

                    .hero-headline {
                        font-size: 1.3rem;
                        margin-bottom: 16px;
                        max-width: 100%;
                    }

                    .hero-price-value { font-size: 1.6rem; }

                    .hero-cta {
                        padding: 10px 16px;
                        font-size: 9.5px;
                    }

                    .hero-side-row { grid-template-columns: 1fr !important; gap: 10px; }

                    .hero-card { padding: 12px 10px; border-radius: 12px; }

                    .hero-card-title { font-size: 1.1rem; }

                    .hero-card-img { width: 70px; height: 70px; }
                }
            `}</style>

            <div className="hero-root">
                <div className="hero-grid hero-page-enter">

                    {/* ════ MAIN CARD ════ */}
                    <div className="hero-main">
                        <div className="hero-bg-accent" />
                        <div className="hero-bg-pattern" />

                        {/* Male Model */}
                        <img
                            className="hero-model"
                            src={MALE_IMG}
                            alt="Premium fashion model"
                        />

                        {/* Content */}
                        <div className="hero-main-content">
                            <div className="hero-tag">
                                <span className="hero-tag-line" />
                                <span className="hero-tag-label">Our Collection</span>
                            </div>

                            <h1 className="hero-headline">
                                Discover <span className="hero-accent">Premium</span> Gadgets
                            </h1>

                            <div className="hero-bottom">
                                <div className="hero-price-section">
                                    <p className="hero-price-label">Starting from</p>
                                    <p className="hero-price-value">{currency}499</p>
                                </div>
                                <Link to="/collection">
                                    <button className="hero-cta">
                                        Shop Now
                                        <ArrowRightIcon className="hero-cta-arrow" size={14} />
                                    </button>
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* ════ SIDE CARDS — Desktop ════ */}
                    <Link
                        to="/collection"
                        className="hero-card hero-card-1 hero-side-desktop"
                        style={{ gridColumn: 2, gridRow: 1 }}
                    >
                        <span className="hero-card-badge">Featured ✨</span>
                        <div className="hero-card-body">
                            <p className="hero-card-label">Bestsellers</p>
                            <p className="hero-card-title">Best <em>Picks</em></p>
                            <p className="hero-card-link">Explore <ArrowRightIcon size={12} /></p>
                        </div>
                        <img
                            className="hero-card-img"
                            src={assets.hero_product_img1}
                            alt="Bestseller product"
                        />
                    </Link>

                    <Link
                        to="/collection"
                        className="hero-card hero-card-2 hero-side-desktop"
                        style={{ gridColumn: 2, gridRow: 2 }}
                    >
                        <span className="hero-card-badge">Trending 🔥</span>
                        <div className="hero-card-body">
                            <p className="hero-card-label">New Arrival</p>
                            <p className="hero-card-title">Latest <em>Gadgets</em></p>
                            <p className="hero-card-link">Browse <ArrowRightIcon size={12} /></p>
                        </div>
                        <img
                            className="hero-card-img"
                            src={assets.hero_product_img2}
                            alt="Latest style product"
                        />
                    </Link>

                    {/* ════ SIDE CARDS — Mobile/Tablet ════ */}
                    <div className="hero-side-row">
                        <Link to="/collection" className="hero-card hero-card-1">
                            <span className="hero-card-badge">Featured ✨</span>
                            <div className="hero-card-body">
                                <p className="hero-card-label">Bestsellers</p>
                                <p className="hero-card-title">Best <em>Picks</em></p>
                                <p className="hero-card-link">Explore <ArrowRightIcon size={12} /></p>
                            </div>
                            <img
                                className="hero-card-img"
                                src={assets.hero_product_img1}
                                alt="Bestseller product"
                            />
                        </Link>

                        <Link to="/collection" className="hero-card hero-card-2">
                            <span className="hero-card-badge">Trending 🔥</span>
                            <div className="hero-card-body">
                                <p className="hero-card-label">New Arrival</p>
                                <p className="hero-card-title">Latest <em>Styles</em></p>
                                <p className="hero-card-link">Browse <ArrowRightIcon size={12} /></p>
                            </div>
                            <img
                                className="hero-card-img"
                                src={assets.hero_product_img2}
                                alt="Latest style product"
                            />
                        </Link>
                    </div>

                </div>

                <div style={{ overflow: 'hidden' }}>
                    <CategoriesMarquee />
                </div>
            </div>
        </>
    );
};

export default Hero;