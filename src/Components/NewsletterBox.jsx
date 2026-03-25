// src/Components/NewsletterBox.jsx
import React, { useEffect, useState, useRef } from 'react'
import { db } from '../firebase'
import { doc, onSnapshot } from 'firebase/firestore'

const DEFAULT_SOCIALS = [
  {
    id: "facebook",
    name: "Facebook",
    url: "https://facebook.com/dynamicx",
    icon: (
      <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
      </svg>
    ),
  },
  {
    id: "instagram",
    name: "Instagram",
    url: "https://instagram.com/dynamicx",
    icon: (
      <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
        <circle cx="12" cy="12" r="4"/>
        <circle cx="17.5" cy="6.5" r="0" fill="currentColor" strokeWidth="2.5"/>
      </svg>
    ),
  },
  {
    id: "tiktok",
    name: "TikTok",
    url: "https://tiktok.com/@dynamicx",
    icon: (
      <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.16 8.16 0 0 0 4.77 1.52V6.75a4.85 4.85 0 0 1-1-.06z"/>
      </svg>
    ),
  },
  {
    id: "youtube",
    name: "YouTube",
    url: "https://youtube.com/dynamicx",
    // Proper YouTube icon — red play button
    icon: (
      <svg width="22" height="16" viewBox="0 0 22 16" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M21.543 2.497A2.77 2.77 0 0 0 19.6.54C17.88 0 11 0 11 0S4.12 0 2.4.54A2.77 2.77 0 0 0 .457 2.497 29.5 29.5 0 0 0 0 8a29.5 29.5 0 0 0 .457 5.503A2.77 2.77 0 0 0 2.4 15.46C4.12 16 11 16 11 16s6.88 0 8.6-.54a2.77 2.77 0 0 0 1.943-1.957A29.5 29.5 0 0 0 22 8a29.5 29.5 0 0 0-.457-5.503z"
          fill="#FF0000"
        />
        <path d="M8.8 11.4V4.6L14.6 8l-5.8 3.4z" fill="#fff"/>
      </svg>
    ),
  },
]

const NewsletterBox = () => {
  const [socials, setSocials] = useState(DEFAULT_SOCIALS)
  const boxRef = useRef(null)

  useEffect(() => {
    if (boxRef.current) {
      boxRef.current.classList.add("sm-page-enter")
    }
  }, [])

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'settings', 'socialLinks'), (snap) => {
      if (snap.exists()) {
        const data = snap.data()
        setSocials(prev => prev.map(s => ({
          ...s,
          url: data[s.id] || s.url,
        })))
      }
    })
    return () => unsub()
  }, [])

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');

        @keyframes sm-pageIn {
          0%   { opacity:0; transform: translateY(14px); }
          100% { opacity:1; transform: translateY(0); }
        }
        @keyframes sm-fadeUp {
          0%   { opacity:0; transform: translateY(20px); }
          100% { opacity:1; transform: translateY(0); }
        }
        .sm-page-enter {
          animation: sm-pageIn 0.38s cubic-bezier(0.22,1,0.36,1) both;
        }
        .sm-page-enter .sm-inner > *:nth-child(1) {
          animation: sm-fadeUp 0.44s cubic-bezier(0.22,1,0.36,1) 0.08s both;
        }
        .sm-page-enter .sm-inner > *:nth-child(2) {
          animation: sm-fadeUp 0.44s cubic-bezier(0.22,1,0.36,1) 0.18s both;
        }
        .sm-page-enter .sm-card:nth-child(1) { animation: sm-fadeUp 0.4s cubic-bezier(0.22,1,0.36,1) 0.22s both; }
        .sm-page-enter .sm-card:nth-child(2) { animation: sm-fadeUp 0.4s cubic-bezier(0.22,1,0.36,1) 0.29s both; }
        .sm-page-enter .sm-card:nth-child(3) { animation: sm-fadeUp 0.4s cubic-bezier(0.22,1,0.36,1) 0.36s both; }
        .sm-page-enter .sm-card:nth-child(4) { animation: sm-fadeUp 0.4s cubic-bezier(0.22,1,0.36,1) 0.43s both; }

        .sm {
          font-family: 'DM Sans', sans-serif;
          background: #fff;
          border-top: 1px solid #efefef;
          border-bottom: 1px solid #efefef;
          padding: 52px 40px;
        }
        .sm-inner {
          max-width: 1100px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 64px;
          align-items: center;
        }

        /* Left */
        .sm-tag {
          display: inline-flex; align-items: center;
          gap: 10px; margin-bottom: 14px;
        }
        .sm-tag-line { width: 26px; height: 1.5px; background: #bbb; }
        .sm-tag-text {
          font-size: 10px; font-weight: 500;
          letter-spacing: .22em; text-transform: uppercase; color: #bbb;
        }
        .sm-heading {
          font-family: 'Cinzel', serif;
          font-size: clamp(18px, 2.2vw, 26px);
          font-weight: 700; color: #1a1a1a;
          letter-spacing: .04em; line-height: 1.35;
          margin-bottom: 12px;
        }
        .sm-heading span { color: #888; font-weight: 600; }
        .sm-sub {
          font-size: 13px; font-weight: 300;
          color: #aaa; line-height: 1.85; letter-spacing: .02em;
        }

        /* Right — social grid */
        .sm-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1px;
          background: #efefef;
          border: 1px solid #efefef;
        }
        .sm-card {
          background: #fff;
          padding: 24px 28px;
          display: flex;
          align-items: center;
          gap: 16px;
          text-decoration: none;
          transition: background .18s;
          cursor: pointer;
        }
        .sm-card:hover { background: #fafafa; }

        .sm-card-icon {
          width: 40px; height: 40px; flex-shrink: 0;
          border: 1px solid #e8e8e8;
          display: flex; align-items: center; justify-content: center;
          color: #333;
          transition: background .18s, border-color .18s, color .18s;
        }
        /* YouTube icon — don't invert on hover, keep brand color */
        .sm-card:hover .sm-card-icon {
          background: #111; color: #fff; border-color: #111;
        }
        /* But for YouTube, keep SVG as-is on hover (it's self-colored) */
        .sm-card[data-id="youtube"]:hover .sm-card-icon {
          background: #111; border-color: #111;
        }

        .sm-card-name {
          font-family: 'Cinzel', serif;
          font-size: 11px; font-weight: 700;
          letter-spacing: .1em; text-transform: uppercase;
          color: #1a1a1a;
        }

        .sm-card-arrow {
          margin-left: auto; color: #ddd; flex-shrink: 0;
          transition: color .18s, transform .18s;
        }
        .sm-card:hover .sm-card-arrow {
          color: #999; transform: translateX(3px);
        }

        @media (max-width: 768px) {
          .sm { padding: 44px 24px; }
          .sm-inner { grid-template-columns: 1fr; gap: 32px; }
        }
        @media (max-width: 480px) {
          .sm { padding: 36px 16px; }
          .sm-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="sm" ref={boxRef}>
        <div className="sm-inner">

          {/* Left */}
          <div>
            <div className="sm-tag">
              <span className="sm-tag-line"/>
              <span className="sm-tag-text">Follow Us</span>
              <span className="sm-tag-line"/>
            </div>
            <h2 className="sm-heading">
              Join our community<br />
              on <span>social media.</span>
            </h2>
            <p className="sm-sub">
              Stay updated with our latest arrivals, exclusive deals,
              and behind-the-scenes content. Follow us and be part of the DynamicX family.
            </p>
          </div>

          {/* Right */}
          <div className="sm-grid">
            {socials.map((s) => (
              <a key={s.id} data-id={s.id} href={s.url} target="_blank" rel="noreferrer" className="sm-card">
                <div className="sm-card-icon">{s.icon}</div>
                <div>
                  <div className="sm-card-name">{s.name}</div>
                  {/* Handle/username removed as requested */}
                </div>
                <svg className="sm-card-arrow" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <line x1="5" y1="12" x2="19" y2="12"/>
                  <polyline points="12 5 19 12 12 19"/>
                </svg>
              </a>
            ))}
          </div>

        </div>
      </div>
    </>
  )
}

export default NewsletterBox