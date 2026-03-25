// src/Pages/Customers/About.jsx
import React, { useRef, useEffect, useState } from "react";
import OurPolicy from "../../Components/OurPolicy";
import NewsletterBox from "../../Components/NewsletterBox";

const reasons = [
  { icon: (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>), title: "Quality Assurance", desc: "Every product is carefully vetted to meet our strict quality standards." },
  { icon: (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>), title: "Convenience", desc: "Hassle-free ordering with a user-friendly interface you'll love." },
  { icon: (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>), title: "Exceptional Support", desc: "Our team is available around the clock to assist with anything you need." },
];

const useInView = (threshold = 0.08) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } }, { threshold });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return [ref, visible];
};

const About = () => {
  const pageRef = useRef(null);
  const [storyRef, storyVisible] = useInView();
  const [whyRef, whyVisible]     = useInView();

  useEffect(() => { if (pageRef.current) pageRef.current.classList.add("abt-enter"); }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');

        @keyframes abt-pageIn  { 0%{opacity:0;transform:translateY(14px)} 100%{opacity:1;transform:translateY(0)} }
        @keyframes abt-fadeUp  { 0%{opacity:0;transform:translateY(20px)} 100%{opacity:1;transform:translateY(0)} }
        @keyframes abt-lineGrow{ 0%{width:0;opacity:0} 100%{width:26px;opacity:1} }

        .abt-enter { animation: abt-pageIn 0.38s cubic-bezier(0.22,1,0.36,1) both; }
        .abt-enter .ab-header   { animation: abt-fadeUp 0.44s cubic-bezier(0.22,1,0.36,1) 0.06s both; }
        .abt-enter .ab-tag-line { animation: abt-lineGrow 0.44s cubic-bezier(0.22,1,0.36,1) 0.12s both; }

        /* Story section triggers on scroll */
        .abt-story-visible .ab-story-label   { animation: abt-fadeUp 0.44s cubic-bezier(0.22,1,0.36,1) 0.02s both; }
        .abt-story-visible .ab-story-heading { animation: abt-fadeUp 0.48s cubic-bezier(0.22,1,0.36,1) 0.10s both; }
        .abt-story-visible .ab-para-grid     { animation: abt-fadeUp 0.44s cubic-bezier(0.22,1,0.36,1) 0.18s both; }
        .abt-story-visible .ab-mission       { animation: abt-fadeUp 0.44s cubic-bezier(0.22,1,0.36,1) 0.26s both; }

        /* Why section triggers on scroll */
        .abt-why-visible .ab-why-header           { animation: abt-fadeUp 0.44s cubic-bezier(0.22,1,0.36,1) 0.04s both; }
        .abt-why-visible .ab-card:nth-child(1)    { animation: abt-fadeUp 0.44s cubic-bezier(0.22,1,0.36,1) 0.12s both; }
        .abt-why-visible .ab-card:nth-child(2)    { animation: abt-fadeUp 0.44s cubic-bezier(0.22,1,0.36,1) 0.22s both; }
        .abt-why-visible .ab-card:nth-child(3)    { animation: abt-fadeUp 0.44s cubic-bezier(0.22,1,0.36,1) 0.32s both; }

        /* ── COMPONENT STYLES ── */
        .ab { font-family: 'DM Sans', sans-serif; background: #fff; }

        .ab-header { text-align: center; padding: 56px 24px 40px; border-bottom: 1px solid #efefef; }
        .ab-tag { display: inline-flex; align-items: center; gap: 10px; margin-bottom: 10px; }
        .ab-tag-line { width: 26px; height: 1.5px; background: #bbb; }
        .ab-tag-text { font-size: 11px; font-weight: 500; letter-spacing: 0.2em; text-transform: uppercase; color: #999; font-family: 'DM Sans', sans-serif; }
        .ab-title { font-family: 'Cinzel', serif; font-size: clamp(24px, 3.5vw, 40px); font-weight: 700; color: #1a1a1a; letter-spacing: 0.04em; }
        .ab-title span { color: #888; font-weight: 600; }

        .ab-story { max-width: 860px; margin: 0 auto; padding: 72px 40px 64px; }
        .ab-story-label { font-size: 11px; font-weight: 500; letter-spacing: 0.2em; text-transform: uppercase; color: #999; display: flex; align-items: center; gap: 10px; margin-bottom: 16px; }
        .ab-story-label::after { content: ''; width: 28px; height: 1.5px; background: #bbb; }
        .ab-story-heading { font-family: 'Cinzel', serif; font-size: clamp(22px, 3vw, 36px); font-weight: 700; color: #1a1a1a; letter-spacing: 0.04em; line-height: 1.3; margin-bottom: 32px; }
        .ab-story-heading span { color: #888; font-weight: 600; }
        .ab-para-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; margin-bottom: 36px; }
        .ab-story-para { font-size: 13px; font-weight: 300; color: #888; line-height: 1.9; letter-spacing: 0.02em; margin: 0; padding-top: 10px; border-top: 1px solid #efefef; }
        .ab-mission { padding: 24px 28px; border-left: 2px solid #111; background: #f9f9f9; display: flex; align-items: flex-start; gap: 28px; }
        .ab-mission-title { font-family: 'Cinzel', serif; font-size: 10px; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase; color: #555; margin-bottom: 0; writing-mode: vertical-rl; transform: rotate(180deg); height: 56px; display: flex; align-items: center; flex-shrink: 0; }
        .ab-mission-divider { width: 1px; background: #ddd; align-self: stretch; flex-shrink: 0; }
        .ab-mission-text { font-size: 14px; font-weight: 300; font-style: italic; color: #666; line-height: 1.85; letter-spacing: 0.02em; margin: 0; }

        .ab-why { max-width: 860px; margin: 0 auto; padding: 0 40px 72px; }
        .ab-why-header { display: flex; align-items: center; gap: 10px; margin-bottom: 28px; padding-bottom: 20px; border-bottom: 1px solid #efefef; }
        .ab-why-title { font-family: 'Cinzel', serif; font-size: clamp(18px, 2.2vw, 26px); font-weight: 700; color: #1a1a1a; letter-spacing: 0.04em; }
        .ab-why-title span { color: #888; font-weight: 600; }
        .ab-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1px; background: #efefef; border: 1px solid #efefef; }
        .ab-card { background: #fff; padding: 36px 28px; transition: background 0.2s; }
        .ab-card:hover { background: #fafafa; }
        .ab-card-icon { width: 40px; height: 40px; border: 1px solid #e8e8e8; display: flex; align-items: center; justify-content: center; color: #333; margin-bottom: 18px; transition: background 0.2s, border-color 0.2s; }
        .ab-card:hover .ab-card-icon { background: #111; color: #fff; border-color: #111; }
        .ab-card-title { font-family: 'Cinzel', serif; font-size: 12px; font-weight: 700; letter-spacing: 0.1em; color: #1a1a1a; margin-bottom: 10px; text-transform: uppercase; }
        .ab-card-text { font-size: 13px; font-weight: 300; color: #999; line-height: 1.8; letter-spacing: 0.02em; }

        @media (max-width: 700px) {
          .ab-story { padding: 48px 24px 40px; }
          .ab-why { padding: 0 24px 56px; }
          .ab-para-grid { grid-template-columns: 1fr; gap: 20px; }
          .ab-cards { grid-template-columns: 1fr; }
          .ab-mission { flex-direction: column; gap: 14px; }
          .ab-mission-title { writing-mode: horizontal-tb; transform: none; height: auto; }
          .ab-mission-divider { width: 28px; height: 1px; }
        }
        @media (max-width: 480px) { .ab-header { padding: 40px 16px 28px; } .ab-story { padding: 36px 16px; } .ab-why { padding: 0 16px 48px; } }
      `}</style>
        <div className="ab-header">
          <div className="ab-tag">
            <span className="ab-tag-line" />
            <span className="ab-tag-text">Our Story</span>
            <span className="ab-tag-line" />
          </div>
          <h1 className="ab-title">About <span>Us</span></h1>
        </div>

        <div className={`ab-story${storyVisible ? " abt-story-visible" : ""}`} ref={storyRef}>
          <div className="ab-story-label">Who We Are</div>
          <h2 className="ab-story-heading">Born from a passion for <span>Innovation</span></h2>
          <div className="ab-para-grid">
            <p className="ab-story-para">Domain Availability was born out of a passion for innovation and a desire to revolutionize the way people shop online. Our journey began with a simple idea — to provide a platform where customers can easily discover, explore, and purchase a wide range of products.</p>
            <p className="ab-story-para">Since our inception, we've worked tirelessly to curate a diverse selection of high-quality products that cater to every taste and preference — from gadgets and electronics to accessories and clothing.</p>
          </div>
          <div className="ab-mission">
            <div className="ab-mission-title">Our Mission</div>
            <div className="ab-mission-divider" />
            <p className="ab-mission-text">To empower customers with choice, convenience, and confidence — delivering a seamless shopping experience that truly exceeds expectations.</p>
          </div>
        </div>

        <div className={`ab-why${whyVisible ? " abt-why-visible" : ""}`} ref={whyRef}>
          <div className="ab-why-header">
            <h2 className="ab-why-title">Why Choose <span>Us</span></h2>
          </div>
          <div className="ab-cards">
            {reasons.map((r, i) => (
              <div key={i} className="ab-card">
                <div className="ab-card-icon">{r.icon}</div>
                <div className="ab-card-title">{r.title}</div>
                <p className="ab-card-text">{r.desc}</p>
              </div>
            ))}
          </div>
        </div>
    </>
  );
};

export default About;