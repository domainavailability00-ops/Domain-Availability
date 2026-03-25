// src/Pages/Customers/Cart.jsx
import React, { useContext, useEffect, useState, useRef } from "react";
import { ShopContext } from "../../Context/ShopContext";
import { assets } from "../../assets/assets";

const Cart = () => {
  const { products, currency, cartItems, updateQuantity, getCartAmount, navigate } = useContext(ShopContext);
  const [cartData, setCartData] = useState([]);
  const pageRef = useRef(null);

  useEffect(() => { if (pageRef.current) pageRef.current.classList.add("cart-enter"); }, []);

  useEffect(() => {
    const tempData = [];
    for (const itemId in cartItems) {
      for (const slot in cartItems[itemId]) {
        if (cartItems[itemId][slot] > 0) {
          tempData.push({ _id: itemId, slot, quantity: cartItems[itemId][slot] });
        }
      }
    }
    setCartData(tempData);
  }, [cartItems]);

  if (cartData.length === 0) {
    return (
      <>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');
          @keyframes cart-emptyIn { 0%{opacity:0;transform:translateY(16px)} 100%{opacity:1;transform:translateY(0)} }
          .cart-empty { font-family:'DM Sans',sans-serif; min-height:60vh; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:16px; animation:cart-emptyIn 0.4s cubic-bezier(0.22,1,0.36,1) both; }
          .cart-empty-icon { width:48px; opacity:0.2; }
          .cart-empty-text { font-size:13px; font-weight:300; color:#bbb; letter-spacing:0.08em; }
          .cart-empty-btn { background:#111; color:#fff; border:none; padding:13px 32px; font-family:'DM Sans',sans-serif; font-size:11px; font-weight:600; letter-spacing:0.18em; text-transform:uppercase; cursor:pointer; border-radius:2px; transition:background 0.2s; margin-top:4px; }
          .cart-empty-btn:hover { background:#333; }
        `}</style>
        <div className="cart-empty">
          <img src={assets.cart_icon} className="cart-empty-icon" alt="" />
          <p className="cart-empty-text">Your cart is empty</p>
          <button className="cart-empty-btn" onClick={() => navigate("/collection")}>Shop Now</button>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');

        @keyframes cart-pageIn  { 0%{opacity:0;transform:translateY(14px)} 100%{opacity:1;transform:translateY(0)} }
        @keyframes cart-fadeUp  { 0%{opacity:0;transform:translateY(18px)} 100%{opacity:1;transform:translateY(0)} }
        @keyframes cart-slideLeft  { 0%{opacity:0;transform:translateX(-18px)} 100%{opacity:1;transform:translateX(0)} }
        @keyframes cart-slideRight { 0%{opacity:0;transform:translateX(18px)}  100%{opacity:1;transform:translateX(0)} }

        .cart-enter { animation: cart-pageIn 0.38s cubic-bezier(0.22,1,0.36,1) both; }
        .cart-enter .ct-header   { animation: cart-fadeUp   0.44s cubic-bezier(0.22,1,0.36,1) 0.06s both; }
        .cart-enter .ct-items-col{ animation: cart-slideLeft 0.48s cubic-bezier(0.22,1,0.36,1) 0.14s both; }
        .cart-enter .ct-summary  { animation: cart-slideRight 0.48s cubic-bezier(0.22,1,0.36,1) 0.20s both; }
        .cart-enter .ct-item:nth-child(1){ animation: cart-fadeUp 0.38s cubic-bezier(0.22,1,0.36,1) 0.22s both; }
        .cart-enter .ct-item:nth-child(2){ animation: cart-fadeUp 0.38s cubic-bezier(0.22,1,0.36,1) 0.28s both; }
        .cart-enter .ct-item:nth-child(3){ animation: cart-fadeUp 0.38s cubic-bezier(0.22,1,0.36,1) 0.34s both; }
        .cart-enter .ct-item:nth-child(n+4){ animation: cart-fadeUp 0.38s cubic-bezier(0.22,1,0.36,1) 0.38s both; }

        .ct { font-family:'DM Sans',sans-serif; background:#fff; min-height:100vh; }

        .ct-header { text-align:center; padding:40px 24px 32px; border-bottom:1px solid #efefef; margin-bottom:48px; }
        .ct-tag { display:inline-flex; align-items:center; gap:10px; margin-bottom:10px; }
        .ct-tag-line { width:26px; height:1.5px; background:#bbb; }
        .ct-tag-text { font-size:11px; font-weight:500; letter-spacing:0.2em; text-transform:uppercase; color:#999; }
        .ct-title { font-family:'Cinzel',serif; font-size:clamp(22px,3vw,34px); font-weight:700; color:#1a1a1a; letter-spacing:0.04em; }
        .ct-title span { color:#888; font-weight:600; }

        .ct-body { max-width:1100px; margin:0 auto; padding:0 40px 80px; display:grid; grid-template-columns:1fr 380px; gap:64px; align-items:start; }

        .ct-section-label { font-family:'Cinzel',serif; font-size:11px; font-weight:700; letter-spacing:0.16em; text-transform:uppercase; color:#1a1a1a; margin-bottom:20px; display:flex; align-items:center; gap:10px; }
        .ct-section-label::after { content:''; flex:1; height:1px; background:#efefef; }

        .ct-items { display:flex; flex-direction:column; }
        .ct-item { display:grid; grid-template-columns:72px 1fr auto auto; gap:20px; align-items:center; padding:20px 0; border-bottom:1px solid #f5f5f5; }
        .ct-item:first-of-type { border-top:1px solid #f5f5f5; }

        .ct-img-wrap { width:72px; height:72px; background:#f9f9f9; display:flex; align-items:center; justify-content:center; flex-shrink:0; overflow:hidden; }
        .ct-img { width:100%; height:100%; object-fit:contain; mix-blend-mode:multiply; padding:6px; }

        .ct-item-name { font-size:13px; font-weight:400; color:#1a1a1a; letter-spacing:0.02em; line-height:1.4; margin-bottom:6px; }
        .ct-item-meta { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
        .ct-item-price { font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; color:#1a1a1a; letter-spacing:0.01em; }

        .ct-item-color {
          font-size:10px; font-weight:500; letter-spacing:0.08em;
          color:#555; background:#f0f0f0; border:1px solid #e0e0e0;
          padding:3px 9px; border-radius:20px;
          display:inline-flex; align-items:center; gap:5px;
        }
        .ct-item-color-dot {
          width:6px; height:6px; border-radius:50%; background:#555; flex-shrink:0;
        }

        .ct-qty { display:flex; align-items:center; border:1px solid #e0e0e0; }
        .ct-qty-btn { width:32px; height:32px; display:flex; align-items:center; justify-content:center; font-size:16px; font-weight:300; color:#555; cursor:pointer; background:none; border:none; transition:background 0.15s; line-height:1; }
        .ct-qty-btn:hover { background:#f7f7f7; }
        .ct-qty-num { width:32px; text-align:center; font-size:12px; font-weight:400; color:#1a1a1a; border-left:1px solid #e0e0e0; border-right:1px solid #e0e0e0; line-height:32px; }

        .ct-del { background:none; border:none; cursor:pointer; padding:4px; opacity:0.3; transition:opacity 0.2s; }
        .ct-del:hover { opacity:0.8; }
        .ct-del img { width:14px; display:block; }

        .ct-summary { border:1px solid #efefef; padding:28px 24px; background:#fafafa; position:sticky; top:24px; }
        .ct-summary-row { display:flex; justify-content:space-between; align-items:center; padding:12px 0; border-bottom:1px solid #f0f0f0; }
        .ct-summary-row:last-of-type { border-bottom:none; }
        .ct-summary-label { font-size:12px; font-weight:300; color:#888; letter-spacing:0.04em; }
        .ct-summary-value { font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; color:#1a1a1a; letter-spacing:0.01em; }
        .ct-summary-total-label { font-size:13px; font-weight:500; color:#1a1a1a; letter-spacing:0.06em; text-transform:uppercase; }
        .ct-summary-total-value { font-family:'DM Sans',sans-serif; font-size:18px; font-weight:700; color:#1a1a1a; }

        .ct-shipping-note { font-size:11px; font-weight:300; color:#bbb; letter-spacing:0.04em; line-height:1.6; padding:14px 0 18px; border-bottom:1px solid #f0f0f0; margin-bottom:4px; }
        .ct-shipping-note strong { color:#aaa; font-weight:500; }

        .ct-checkout-btn { width:100%; background:#111; color:#fff; border:none; padding:15px; font-family:'DM Sans',sans-serif; font-size:11px; font-weight:600; letter-spacing:0.18em; text-transform:uppercase; cursor:pointer; border-radius:2px; transition:background 0.2s; margin-top:20px; }
        .ct-checkout-btn:hover { background:#333; }

        @media (max-width: 900px) { .ct-body { grid-template-columns:1fr; gap:40px; padding:0 24px 60px; } .ct-summary { position:static; } }
        @media (max-width: 480px) { .ct-header { padding:28px 16px 24px; } .ct-body { padding:0 16px 48px; } .ct-item { grid-template-columns:60px 1fr auto auto; gap:12px; } .ct-img-wrap { width:60px; height:60px; } .ct-item-name { font-size:12px; } }
      `}</style>

      <div className="ct" ref={pageRef}>
        <div className="ct-header">
          <div className="ct-tag">
            <span className="ct-tag-line" />
            <span className="ct-tag-text">Shopping</span>
            <span className="ct-tag-line" />
          </div>
          <h1 className="ct-title">Your <span>Cart</span></h1>
        </div>

        <div className="ct-body">
          <div className="ct-items-col">
            <p className="ct-section-label">Items ({cartData.length})</p>
            <div className="ct-items">
              {cartData.map((item) => {
                const productData = products.find((p) => p.id === item._id);
                if (!productData) return null;

                const slot = item.slot;
                const isDefault = !slot || slot === "default";
                const colorToShow = !isDefault ? slot : null;

                return (
                  <div key={`${item._id}-${item.slot}`} className="ct-item">
                    <div className="ct-img-wrap">
                      <img className="ct-img" src={productData.image?.[0]} alt={productData.name} />
                    </div>
                    <div>
                      <p className="ct-item-name">{productData.name}</p>
                      <div className="ct-item-meta">
                        <span className="ct-item-price">{currency}{productData.price}</span>
                        {colorToShow && (
                          <span className="ct-item-color">
                            <span className="ct-item-color-dot" />
                            {colorToShow}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="ct-qty">
                      <button className="ct-qty-btn" onClick={() => item.quantity > 1 && updateQuantity(item._id, item.slot, item.quantity - 1)}>−</button>
                      <span className="ct-qty-num">{item.quantity}</span>
                      <button className="ct-qty-btn" onClick={() => updateQuantity(item._id, item.slot, item.quantity + 1)}>+</button>
                    </div>
                    <button className="ct-del" onClick={() => updateQuantity(item._id, item.slot, 0)}>
                      <img src={assets.bin_icon} alt="Remove" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="ct-summary">
            <p className="ct-section-label">Order Summary</p>
            <div className="ct-summary-row">
              <span className="ct-summary-label">Subtotal</span>
              <span className="ct-summary-value">{currency}{getCartAmount()}</span>
            </div>
            <div className="ct-shipping-note">
              <strong>Shipping fee</strong> will be calculated after order placement based on your delivery address.
            </div>
            <div className="ct-summary-row" style={{paddingTop:"16px"}}>
              <span className="ct-summary-total-label">Total</span>
              <span className="ct-summary-total-value">{currency}{getCartAmount()}</span>
            </div>
            <button className="ct-checkout-btn" onClick={() => navigate("/place-order")}>Proceed to Checkout</button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Cart;