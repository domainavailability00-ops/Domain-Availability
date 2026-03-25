// src/Components/Footer.jsx
import React, { useRef, useEffect, useState } from 'react'
import { assets } from '../assets/assets'
import { Link } from 'react-router-dom'

const Footer = () => {
    const footerRef = useRef(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const el = footerRef.current;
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

                @keyframes ft-fadeUp {
                    0%   { opacity: 0; transform: translateY(18px); }
                    100% { opacity: 1; transform: translateY(0); }
                }
                @keyframes ft-fadeIn {
                    0%   { opacity: 0; }
                    100% { opacity: 1; }
                }

                .ft-visible { animation: ft-fadeIn 0.4s cubic-bezier(0.22,1,0.36,1) both; }
                .ft-visible .ft-brand         { animation: ft-fadeUp 0.48s cubic-bezier(0.22,1,0.36,1) 0.10s both; }
                .ft-visible .ft-col:nth-child(2) { animation: ft-fadeUp 0.48s cubic-bezier(0.22,1,0.36,1) 0.20s both; }
                .ft-visible .ft-col:nth-child(3) { animation: ft-fadeUp 0.48s cubic-bezier(0.22,1,0.36,1) 0.30s both; }
                .ft-visible .ft-bottom        { animation: ft-fadeUp 0.44s cubic-bezier(0.22,1,0.36,1) 0.38s both; }

                .ft {
                    font-family: 'DM Sans', sans-serif;
                    border-top: 1px solid #efefef;
                    background: #fff;
                }

                .ft-main {
                    max-width: 1280px;
                    margin: 0 auto;
                    padding: 56px 40px 40px;
                    display: grid;
                    grid-template-columns: 2.5fr 1fr 1fr;
                    gap: 48px;
                }

                .ft-logo {
                    width: 110px;
                    object-fit: contain;
                    display: block;
                    margin-bottom: 16px;
                }
                .ft-about {
                    font-size: 13px;
                    font-weight: 300;
                    color: #aaa;
                    line-height: 1.8;
                    max-width: 280px;
                    letter-spacing: 0.02em;
                }

                .ft-col-title {
                    font-family: 'Cinzel', serif;
                    font-size: 12px;
                    font-weight: 700;
                    letter-spacing: 0.14em;
                    color: #1a1a1a;
                    margin-bottom: 18px;
                    text-transform: uppercase;
                }

                .ft-links {
                    list-style: none;
                    padding: 0;
                    margin: 0;
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                }
                .ft-links li a,
                .ft-links li {
                    font-size: 13px;
                    font-weight: 300;
                    color: #aaa;
                    text-decoration: none;
                    letter-spacing: 0.02em;
                    transition: color 0.18s;
                }
                .ft-links li a:hover { color: #333; }

                .ft-bottom {
                    border-top: 1px solid #efefef;
                    max-width: 1280px;
                    margin: 0 auto;
                    padding: 18px 40px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 12px;
                }
                .ft-copy {
                    font-size: 11px;
                    font-weight: 300;
                    color: #ccc;
                    letter-spacing: 0.04em;
                    text-align: center;
                }

                @media (max-width: 768px) {
                    .ft-main { grid-template-columns:1fr 1fr; gap:28px 24px; padding:28px 20px 20px; }
                    .ft-brand { grid-column: 1 / -1; }
                    .ft-logo { width:80px; margin-bottom:8px; }
                    .ft-about { font-size:12px; max-width:100%; line-height:1.6; }
                    .ft-col-title { font-size:10px; margin-bottom:10px; }
                    .ft-links { gap:7px; }
                    .ft-links li a, .ft-links li { font-size:12px; }
                    .ft-bottom { padding:12px 20px; }
                    .ft-copy { font-size:10px; }
                }

                @media (max-width: 480px) {
                    .ft-main { grid-template-columns:1fr 1fr; gap:22px 16px; padding:22px 16px 16px; }
                    .ft-bottom { padding:10px 16px; }
                }
            `}</style>

            <footer className={`ft${visible ? ' ft-visible' : ''}`} ref={footerRef}>
                <div className="ft-main">

                    <div className="ft-brand">
                        <img src={assets.logo} alt="Logo" className="ft-logo"/>
                        <p className="ft-about">
                            Your one-stop destination for the latest fashion and lifestyle accessories. Committed to top-quality products with exceptional customer service.
                        </p>
                    </div>

                    <div className="ft-col">
                        <p className="ft-col-title">Company</p>
                        <ul className="ft-links">
                            <li><Link to="/">Home</Link></li>
                            <li><Link to="/about">About Us</Link></li>
                            <li><Link to="/collection">Collection</Link></li>
                            <li><Link to="/contact">Privacy Policy</Link></li>
                        </ul>
                    </div>

                    <div className="ft-col">
                        <p className="ft-col-title">Get In Touch</p>
                        <ul className="ft-links">
                            <li>+880 1310-487647</li>
                            <li>support@domainavailability.com</li>
                            <li><a href="https://www.facebook.com/profile.php?id=61576938967680&mibextid=ZbWKwL" target="_blank" rel="noopener noreferrer">Facebook</a></li>
                        </ul>
                    </div>

                </div>   

                <div className="ft-bottom">
                    <span className="ft-copy">© 2026 Domain Availability. All rights reserved.</span>
                </div>
            </footer>
        </>
    )
}

export default Footer