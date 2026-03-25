import { categories } from '../assets/assets';

const CategoriesMarquee = () => {
    return (
        <>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');

                .cm-root {
                    overflow: hidden;
                    width: 100%;
                    position: relative;
                    max-width: 100%;
                    margin: 28px auto 0;
                    user-select: none;
                    padding: 0 24px;
                }

                .cm-container {
                    max-width: 1320px;
                    margin: 0 auto;
                    position: relative;
                }

                .cm-track {
                    display: flex;
                    gap: 12px;
                    min-width: 200%;
                    animation: cm-scroll 50s linear infinite;
                }

                @keyframes cm-scroll {
                    0%   { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }

                .cm-btn {
                    flex-shrink: 0;
                    padding: 10px 22px;
                    background: #fff;
                    border: 1.2px solid #e8e8e8;
                    border-radius: 24px;
                    color: #414141;
                    font-family: 'DM Sans', sans-serif;
                    font-size: 0.85rem;
                    font-weight: 500;
                    letter-spacing: 0.02em;
                    white-space: nowrap;
                    cursor: default;
                    pointer-events: none;
                    -webkit-tap-highlight-color: transparent;
                    outline: none;
                    transition: all 0.25s cubic-bezier(0.22, 1, 0.36, 1);
                    position: relative;
                }

                .cm-btn::before {
                    content: '';
                    position: absolute;
                    inset: 0;
                    border-radius: 24px;
                    background: linear-gradient(135deg, rgba(65, 65, 65, 0.03), rgba(65, 65, 65, 0));
                    pointer-events: none;
                }

                /* Responsive */
                @media (max-width: 768px) {
                    .cm-root {
                        padding: 0 18px;
                        margin: 24px auto 0;
                    }
                    .cm-track { animation-duration: 40s; gap: 10px; }
                    .cm-btn {
                        padding: 9px 18px;
                        font-size: 0.8rem;
                        border-radius: 20px;
                    }
                }

                @media (max-width: 640px) {
                    .cm-root {
                        padding: 0 14px;
                        margin: 20px auto 0;
                    }
                    .cm-track { animation-duration: 32s; gap: 9px; }
                    .cm-btn {
                        padding: 8px 16px;
                        font-size: 0.75rem;
                        border-radius: 18px;
                    }
                }

                @media (max-width: 480px) {
                    .cm-root {
                        padding: 0 12px;
                        margin: 16px auto 0;
                    }
                    .cm-track { animation-duration: 28s; gap: 8px; }
                    .cm-btn {
                        padding: 7px 14px;
                        font-size: 0.72rem;
                        border-radius: 16px;
                    }
                }

                @media (max-width: 400px) {
                    .cm-root {
                        padding: 0 10px;
                        margin: 14px auto 0;
                    }
                    .cm-track { animation-duration: 24s; gap: 7px; }
                    .cm-btn {
                        padding: 6px 12px;
                        font-size: 0.68rem;
                        border-radius: 14px;
                    }
                }
            `}</style>

            <div className="cm-root">
                <div className="cm-container">
                    <div className="cm-track">
                        {[...categories, ...categories, ...categories, ...categories].map((category, index) => (
                            <span key={index} className="cm-btn">
                                {category}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
};

export default CategoriesMarquee;