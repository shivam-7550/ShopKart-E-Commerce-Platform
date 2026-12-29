import { Link, useNavigate } from 'react-router-dom';
import { Heart, Star, ShoppingCart, ShieldCheck } from 'lucide-react';
import { formatINR } from '../utils/format';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const wishlisted = isWishlisted(product.id);

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    await toggleWishlist(product.id);
  };

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    await addToCart(product.id, 1);
  };

  return (
    <div className="product-card">
      {product.dealOfTheDay && <span className="deal-chip">Top Deal</span>}

      <button
        type="button"
        className={`wishlist-fab ${wishlisted ? 'active' : ''}`}
        onClick={handleWishlist}
        title={wishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
        aria-label={wishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
      >
        <Heart size={16} fill={wishlisted ? '#e53935' : 'none'} />
      </button>

      <Link to={`/products/${product.id}`} className="product-img-wrap">
        <img src={product.thumbnailUrl} alt={product.title} loading="lazy" />
      </Link>

      <Link to={`/products/${product.id}`}>
        <div className="product-brand">{product.brand}</div>
        <h3 className="product-title">{product.title}</h3>
      </Link>

      <div className="product-rating-row">
        <span className="rating-pill">
          {Number(product.rating).toFixed(1)} <Star size={10} fill="#fff" />
        </span>
        <span className="rating-count">({product.reviewCount.toLocaleString('en-IN')})</span>
        {product.assured && (
          <span className="assured-badge">
            <ShieldCheck size={11} /> Assured
          </span>
        )}
      </div>

      <div className="price-row">
        <span className="price-current">{formatINR(product.price)}</span>
        {product.discountPercent > 0 && (
          <>
            <span className="price-mrp">{formatINR(product.mrp)}</span>
            <span className="price-off">{product.discountPercent}% off</span>
          </>
        )}
      </div>

      <div className="card-btn-row">
        <button
          type="button"
          className="btn btn-amber btn-sm btn-block"
          disabled={product.stock <= 0}
          onClick={handleAddToCart}
        >
          <ShoppingCart size={14} />
          {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
        </button>
      </div>
    </div>
  );
}
