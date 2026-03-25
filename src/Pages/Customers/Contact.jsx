// src/Pages/Customers/Contact.jsx
import React, { useRef, useEffect } from "react";

const Contact = () => {
  const pageRef = useRef(null);
  useEffect(() => { if (pageRef.current) pageRef.current.classList.add("ct-enter"); }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');

        @keyframes ct-pageIn  { 0%{opacity:0;transform:translateY(14px)} 100%{opacity:1;transform:translateY(0)} }
        @keyframes ct-fadeUp  { 0%{opacity:0;transform:translateY(18px)} 100%{opacity:1;transform:translateY(0)} }
        @keyframes ct-lineGrow{ 0%{width:0;opacity:0} 100%{width:26px;opacity:1} }

        .ct-enter { animation: ct-pageIn 0.38s cubic-bezier(0.22,1,0.36,1) both; }
        .ct-enter .ct-header   { animation: ct-fadeUp 0.44s cubic-bezier(0.22,1,0.36,1) 0.06s both; }
        .ct-enter .ct-tag-line { animation: ct-lineGrow 0.44s cubic-bezier(0.22,1,0.36,1) 0.14s both; }
        .ct-enter .ct-intro    { animation: ct-fadeUp 0.44s cubic-bezier(0.22,1,0.36,1) 0.18s both; }
        .ct-enter .ct-cols     { animation: ct-fadeUp 0.44s cubic-bezier(0.22,1,0.36,1) 0.26s both; }
        .ct-enter .ct-careers  { animation: ct-fadeUp 0.44s cubic-bezier(0.22,1,0.36,1) 0.34s both; }
        .ct-enter .ct-bottom   { animation: ct-fadeUp 0.44s cubic-bezier(0.22,1,0.36,1) 0.40s both; }

        .ct { font-family: 'DM Sans', sans-serif; background: #fff; min-height: 100vh; }

        .ct-header { text-align: center; padding: 52px 24px 36px; border-bottom: 1px solid #efefef; }
        .ct-tag { display: inline-flex; align-items: center; gap: 10px; margin-bottom: 10px; }
        .ct-tag-line { width: 26px; height: 1.5px; background: #bbb; }
        .ct-tag-text { font-size: 11px; font-weight: 500; letter-spacing: 0.2em; text-transform: uppercase; color: #999; }
        .ct-title { font-family: 'Cinzel', serif; font-size: clamp(22px, 3vw, 36px); font-weight: 700; color: #1a1a1a; letter-spacing: 0.04em; }
        .ct-title span { color: #888; font-weight: 600; }

        .ct-body { max-width: 960px; margin: 0 auto; padding: 64px 40px 80px; }

        .ct-intro { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; padding-bottom: 48px; border-bottom: 1px solid #efefef; margin-bottom: 48px; }
        .ct-intro-heading { font-family: 'Cinzel', serif; font-size: clamp(18px, 2.4vw, 28px); font-weight: 700; color: #1a1a1a; letter-spacing: 0.04em; line-height: 1.35; }
        .ct-intro-heading span { color: #888; font-weight: 600; }
        .ct-intro-sub { font-size: 13px; font-weight: 300; color: #888; line-height: 1.9; letter-spacing: 0.02em; padding-top: 10px; border-top: 1px solid #efefef; }

        .ct-cols { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1px; background: #efefef; border: 1px solid #efefef; margin-bottom: 48px; }
        .ct-col { background: #fff; padding: 32px 28px 36px; }
        .ct-col-icon { width: 36px; height: 36px; border: 1px solid #e8e8e8; display: flex; align-items: center; justify-content: center; color: #444; margin-bottom: 16px; }

        .ct-section-label { font-family: 'Cinzel', serif; font-size: 10px; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase; color: #1a1a1a; margin-bottom: 14px; display: flex; align-items: center; gap: 10px; }
        .ct-section-label::after { content: ''; width: 24px; height: 1.5px; background: #ddd; flex-shrink: 0; }

        .ct-text { font-size: 13px; font-weight: 300; color: #888; line-height: 1.9; letter-spacing: 0.02em; }
        .ct-link { display: inline-block; font-size: 13px; font-weight: 400; color: #555; text-decoration: none; letter-spacing: 0.02em; margin-bottom: 6px; transition: color 0.18s; border-bottom: 1px solid transparent; }
        .ct-link:hover { color: #000; border-bottom-color: #000; }

        .ct-careers { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 40px; padding: 36px 40px; background: #f9f9f9; border: 1px solid #efefef; border-left: 3px solid #111; margin-bottom: 48px; }
        .ct-careers-tag { font-size: 10px; font-weight: 600; letter-spacing: 0.2em; text-transform: uppercase; color: #999; margin-bottom: 8px; }
        .ct-careers-heading { font-family: 'Cinzel', serif; font-size: clamp(15px, 1.8vw, 20px); font-weight: 700; color: #1a1a1a; letter-spacing: 0.04em; margin-bottom: 10px; }
        .ct-careers-text { font-size: 13px; font-weight: 300; color: #888; line-height: 1.85; letter-spacing: 0.02em; max-width: 480px; }

        .ct-btn { display: inline-block; padding: 13px 36px; font-family: 'DM Sans', sans-serif; font-size: 11px; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: #111; border: 1px solid #111; background: transparent; cursor: pointer; transition: background 0.2s, color 0.2s; text-decoration: none; white-space: nowrap; }
        .ct-btn:hover { background: #111; color: #fff; }

        .ct-bottom { display: grid; grid-template-columns: 1fr 1fr; gap: 1px; background: #efefef; border: 1px solid #efefef; }
        .ct-bottom-cell { background: #fff; padding: 28px 32px; }

        @media (max-width: 768px) {
          .ct-body { padding: 48px 24px 64px; }
          .ct-intro { grid-template-columns: 1fr; gap: 20px; }
          .ct-cols { grid-template-columns: 1fr; }
          .ct-careers { grid-template-columns: 1fr; gap: 20px; padding: 28px 24px; }
          .ct-bottom { grid-template-columns: 1fr; }
        }
        @media (max-width: 480px) { .ct-header { padding: 36px 16px 24px; } .ct-body { padding: 36px 16px 48px; } }
      `}</style>

      <div className="ct" ref={pageRef}>
        <div className="ct-header">
          <div className="ct-tag">
            <span className="ct-tag-line" />
            <span className="ct-tag-text">Reach Out</span>
            <span className="ct-tag-line" />
          </div>
          <h1 className="ct-title">Contact <span>Us</span></h1>
        </div>

        <div className="ct-body">
          <div className="ct-intro">
            <div className="ct-intro-heading">We're here whenever<br />you need <span>us.</span></div>
            <p className="ct-intro-sub">Whether you have a question about an order, need product guidance, or just want to say hello — our team is ready to help. Reach us through any of the channels below and we'll get back to you promptly.</p>
          </div>

          <div className="ct-cols">
            <div className="ct-col">
              <div className="ct-col-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.38 2 2 0 0 1 3.6 1.2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.78a16 16 0 0 0 6.29 6.29l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
              </div>
              <div className="ct-section-label">Phone & Email</div>
              <p className="ct-text">
                <a href="tel:+8801700000000" className="ct-link">+880 1310-487647</a>
                <a href="mailto:support@dynamicx.com" className="ct-link">support@domainavailability.com</a>
                <br />Response within<br />24 business hours.
              </p>
            </div>
            <div className="ct-col">
              <div className="ct-col-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 5v3h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
              </div>
              <div className="ct-section-label">Fast Delivery</div>
              <p className="ct-text">Orders dispatched within<br />1–2 business days.<br /><br />Track your order in<br />real time from your account.</p>
            </div>
            <div className="ct-col">
              <div className="ct-col-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
              </div>
              <div className="ct-section-label">Easy Returns</div>
              <p className="ct-text">Not satisfied? No problem.<br />Return any item within<br /><br />7 days of delivery —<br />hassle-free, no questions asked.</p>
            </div>
          </div>

          <div className="ct-careers">
            <div>
              <div className="ct-careers-tag">100% Online</div>
              <div className="ct-careers-heading">Shop with Confidence</div>
              <p className="ct-careers-text">Domain Availability is entirely online — so you can shop from the comfort of your home, anytime. Secure payments, fast dispatch, and real-time order tracking make every purchase effortless. We're just a message away if you ever need help.</p>
            </div>
            <a href="https://domainavailability.com" target="_blank" rel="noreferrer" className="ct-btn">Visit Store</a>
          </div>

          <div className="ct-bottom">
            <div className="ct-bottom-cell">
              <div className="ct-section-label">Online Store</div>
              <p className="ct-text">
                <a href="https://domainavailability.com" target="_blank" rel="noreferrer" className="ct-link">https://domainavailability.com</a>
                Shop anytime, anywhere —<br />open 24 hours, 7 days a week.<br />Orders processed within 1–2 business days.
              </p>
            </div>
            <div className="ct-bottom-cell">
              <div className="ct-section-label">A Note From Us</div>
              <p className="ct-text">Your satisfaction is our priority. Every message we receive is read carefully and answered with care. We're a dedicated team — and we're always here for you.</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Contact;