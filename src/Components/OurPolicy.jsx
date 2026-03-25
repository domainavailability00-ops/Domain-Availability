// src/Components/OurPolicy.jsx
import React from 'react'

const OurPolicy = () => {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');

        .op {
          font-family: 'DM Sans', sans-serif;
          background: #fff;
          border-top: 1px solid #efefef;
          border-bottom: 1px solid #efefef;
          padding: 56px 40px;
        }
        .op-inner {
          max-width: 960px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 64px;
          align-items: center;
        }

        /* Left */
        .op-eyebrow {
          font-size: 9px; font-weight: 600; letter-spacing: .26em;
          text-transform: uppercase; color: #bbb;
          display: flex; align-items: center; gap: 10px;
          margin-bottom: 14px;
        }
        .op-eyebrow::after { content:''; width:24px; height:1px; background:#e8e8e8; }

        .op-heading {
          font-family: 'Cinzel', serif;
          font-size: clamp(18px, 2.2vw, 26px);
          font-weight: 700; color: #1a1a1a;
          letter-spacing: .04em; line-height: 1.35;
          margin-bottom: 14px;
        }
        .op-heading span { color: #888; font-weight: 600; }

        .op-sub {
          font-size: 13px; font-weight: 300;
          color: #aaa; line-height: 1.9;
          letter-spacing: .02em;
        }

        /* Right */
        .op-right {
          display: flex;
          flex-direction: column;
          gap: 0;
          border: 1px solid #efefef;
        }
        .op-row {
          display: flex;
          align-items: flex-start;
          gap: 16px;
          padding: 20px 24px;
          border-bottom: 1px solid #efefef;
          transition: background .18s;
        }
        .op-row:last-child { border-bottom: none; }
        .op-row:hover { background: #fafafa; }

        .op-row-icon {
          width: 32px; height: 32px; flex-shrink: 0;
          border: 1px solid #e8e8e8;
          display: flex; align-items: center; justify-content: center;
          color: #444; margin-top: 1px;
          transition: background .18s, color .18s, border-color .18s;
        }
        .op-row:hover .op-row-icon { background: #111; color: #fff; border-color: #111; }

        .op-row-title {
          font-family: 'Cinzel', serif;
          font-size: 10px; font-weight: 700;
          letter-spacing: .14em; text-transform: uppercase;
          color: #1a1a1a; margin-bottom: 4px;
        }
        .op-row-desc {
          font-size: 12px; font-weight: 300;
          color: #aaa; line-height: 1.7; letter-spacing: .02em;
        }

        @media (max-width: 768px) {
          .op { padding: 44px 24px; }
          .op-inner { grid-template-columns: 1fr; gap: 36px; }
        }
        @media (max-width: 480px) {
          .op { padding: 36px 16px; }
        }
      `}</style>

      <div className="op">
        <div className="op-inner">

          {/* Left — brand copy */}
          <div>
            <div className="op-eyebrow">DynamicX</div>
            <h2 className="op-heading">
              Quality you can trust,<br />
              service you'll <span>remember.</span>
            </h2>
            <p className="op-sub">
              Every product we carry is handpicked for quality.
              Every order is packed with care. We're not just a store —
              we're committed to making your experience exceptional, every single time.
            </p>
          </div>

          {/* Right — compact policy rows */}
          <div className="op-right">
            <div className="op-row">
              <div className="op-row-icon">
                <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <polyline points="23 4 23 10 17 10"/>
                  <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
                </svg>
              </div>
              <div>
                <div className="op-row-title">Easy Exchange</div>
                <p className="op-row-desc">Hassle-free exchange on all orders, always.</p>
              </div>
            </div>

            <div className="op-row">
              <div className="op-row-icon">
                <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
              </div>
              <div>
                <div className="op-row-title">7 Days Return</div>
                <p className="op-row-desc">Free returns within 7 days — no questions asked.</p>
              </div>
            </div>

            <div className="op-row">
              <div className="op-row-icon">
                <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.38 2 2 0 0 1 3.6 1.2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.78a16 16 0 0 0 6.29 6.29l.96-.96a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>
                </svg>
              </div>
              <div>
                <div className="op-row-title">24/7 Support</div>
                <p className="op-row-desc">Round the clock customer support, always here for you.</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </>
  )
}

export default OurPolicy