import React, { useContext } from 'react'
import { ShopContext } from '../Context/ShopContext'
import { Link } from 'react-router-dom'

const ProductItem = ({ id, image, name, price }) => {
  const { currency } = useContext(ShopContext);

  // Safe check for the image. If 'image' array exists and has a first element, use it.
  // Otherwise, you can use an empty string or a placeholder image URL.
  const displayImage = image?.[0] || 'https://via.placeholder.com/150'; // Replace with your actual placeholder if you have one.

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap');
        .pi-card { display: block; text-decoration: none; color: inherit; font-family: 'DM Sans', sans-serif; cursor: pointer; border: 1px solid #efefef; transition: border-color 0.2s, box-shadow 0.2s; background: #fff; }
        .pi-card:hover { border-color: #bbb; box-shadow: 0 4px 20px rgba(0,0,0,0.07); }
        .pi-img-wrap { width: 100%; aspect-ratio: 1/1; background: #f9f9f9; display: flex; align-items: center; justify-content: center; overflow: hidden; padding: 14px; box-sizing: border-box; }
        .pi-img { width: 100%; height: 100%; object-fit: contain; display: block; mix-blend-mode: multiply; transition: transform 0.4s cubic-bezier(0.25,0.46,0.45,0.94); }
        .pi-card:hover .pi-img { transform: scale(1.07); }
        .pi-body { padding: 12px 14px 16px; border-top: 1px solid #f0f0f0; background: #fff; }
        .pi-name { font-size: 12px; font-weight: 400; color: #1a1a1a; letter-spacing: 0.03em; line-height: 1.5; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; min-height: 36px; margin-bottom: 8px; }
        .pi-price { font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600; color: #1a1a1a; letter-spacing: 0.01em; }
      `}</style>

      <Link className="pi-card" to={`/product/${id}`}>
        <div className="pi-img-wrap">
          {/* Use the safely checked displayImage here */}
          <img className="pi-img" src={displayImage} alt={name || 'Product Image'} />
        </div>
        <div className="pi-body">
          <p className="pi-name">{name}</p>
          <p className="pi-price">{currency}{price}</p>
        </div>
      </Link>
    </>
  );
};

export default ProductItem;