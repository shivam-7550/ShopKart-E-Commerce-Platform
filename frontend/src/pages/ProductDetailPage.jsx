import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ShoppingCart,
  Zap,
  Heart,
  Star,
  ShieldCheck,
  Tag,
  Truck,
  RotateCcw,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { formatINR, formatDate, getDeliveryDate } from '../utils/format';
import { recordRecentlyViewed } from '../utils/interests';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ProductCard from '../components/ProductCard';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { isAuthenticated, user } = useAuth();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [activeImg, setActiveImg] = useState('');
  const [qty, setQty] = useState(1);
  const [pincode, setPincode] = useState('');
  const [pinMsg, setPinMsg] = useState('');
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Review form
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [prodRes, revRes, relRes] = await Promise.all([
        api.get(`/products/${id}`),
        api.get(`/products/${id}/reviews`),
        api.get(`/products/${id}/related`),
      ]);
      setProduct(prodRes.data);
      setActiveImg(prodRes.data.imageUrls?.[0] || prodRes.data.thumbnailUrl);
      setReviews(revRes.data);
      setRelated(relRes.data);
      recordRecentlyViewed(user?.id, prodRes.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Product not found.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    setQty(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/products/${id}` } });
      return;
    }
    await addToCart(product.id, qty);
  };

  const handleBuyNow = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/products/${id}` } });
      return;
    }
    navigate(`/checkout?buyNow=${product.id}&qty=${qty}`);
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/products/${id}` } });
      return;
    }
    await toggleWishlist(product.id);
  };

  const checkPincode = (e) => {
    e.preventDefault();
    if (!/^[1-9][0-9]{5}$/.test(pincode.trim())) {
      setPinMsg('Enter a valid 6-digit Indian pincode.');
      return;
    }
    setPinMsg(`Delivery available by ${getDeliveryDate(3)} | Free above ₹499`);
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/products/${id}` } });
      return;
    }
    setSubmittingReview(true);
    try {
      await api.post(`/products/${id}/reviews`, {
        rating: Number(rating),
        title: reviewTitle,
        comment: reviewComment,
      });
      setReviewTitle('');
      setReviewComment('');
      showToast('Thank you! Your review has been published.', 'success');
      const [prodRes, revRes] = await Promise.all([
        api.get(`/products/${id}`),
        api.get(`/products/${id}/reviews`),
      ]);
      setProduct(prodRes.data);
      setReviews(revRes.data);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const deleteReview = async (reviewId) => {
    try {
      await api.delete(`/reviews/${reviewId}`);
      showToast('Review deleted', 'info');
      loadAll();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  if (loading) {
    return (
      <div className="detail-grid">
        <div className="skeleton" style={{ height: 410 }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="skeleton" style={{ height: 28, width: '75%' }} />
          <div className="skeleton" style={{ height: 20, width: '35%' }} />
          <div className="skeleton" style={{ height: 40, width: '45%' }} />
          <div className="skeleton" style={{ height: 140 }} />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="empty-state">
        <h3>{error || 'Product not found'}</h3>
        <Link to="/products" className="btn btn-primary">Back to Products</Link>
      </div>
    );
  }

  const wishlisted = isWishlisted(product.id);
  const gallery = product.imageUrls?.length ? product.imageUrls : [product.thumbnailUrl];

  return (
    <div>
      {/* Breadcrumb */}
      <div style={{ fontSize: 12.5, color: '#6b7280', marginBottom: 10 }}>
        <Link to="/">Home</Link> ›{' '}
        <Link to={`/products?category=${product.categorySlug}`}>{product.categoryName}</Link> ›{' '}
        <span>{product.brand}</span>
      </div>

      <div className="detail-grid">
        {/* Left Gallery + CTA */}
        <div>
          <div className="detail-gallery-main">
            <img src={activeImg} alt={product.title} />
            <button
              type="button"
              className={`wishlist-fab ${wishlisted ? 'active' : ''}`}
              onClick={handleWishlist}
              style={{ top: 14, right: 14, width: 38, height: 38 }}
              title={wishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
            >
              <Heart size={19} fill={wishlisted ? '#e53935' : 'none'} />
            </button>
          </div>

          {gallery.length > 1 && (
            <div className="detail-thumbs">
              {gallery.map((url) => (
                <button
                  key={url}
                  type="button"
                  className={`detail-thumb ${url === activeImg ? 'active' : ''}`}
                  onClick={() => setActiveImg(url)}
                >
                  <img src={url} alt="" />
                </button>
              ))}
            </div>
          )}

          <div className="detail-actions">
            <button
              type="button"
              className="btn btn-amber btn-lg"
              disabled={product.stock <= 0}
              onClick={handleAddToCart}
            >
              <ShoppingCart size={18} />
              {product.stock > 0 ? 'ADD TO CART' : 'OUT OF STOCK'}
            </button>
            <button
              type="button"
              className="btn btn-orange btn-lg"
              disabled={product.stock <= 0}
              onClick={handleBuyNow}
            >
              <Zap size={18} />
              BUY NOW
            </button>
          </div>
        </div>

        {/* Right Info */}
        <div>
          <div className="product-brand" style={{ fontSize: 13 }}>{product.brand}</div>
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: '4px 0 10px' }}>{product.title}</h1>

          <div className="product-rating-row" style={{ marginBottom: 12 }}>
            <span className="rating-pill" style={{ fontSize: 13, padding: '3px 8px' }}>
              {Number(product.rating).toFixed(1)} <Star size={12} fill="#fff" />
            </span>
            <span style={{ fontSize: 13.5, color: '#5e636e', fontWeight: 600 }}>
              {product.reviewCount.toLocaleString('en-IN')} Ratings & Reviews
            </span>
            {product.assured && (
              <span className="assured-badge" style={{ marginLeft: 4 }}>
                <ShieldCheck size={13} /> ShopKart Assured
              </span>
            )}
          </div>

          <div style={{ fontSize: 12.5, fontWeight: 700, color: '#388e3c', marginBottom: 4 }}>
            Special price
          </div>
          <div className="price-row" style={{ marginBottom: 10 }}>
            <span style={{ fontSize: 30, fontWeight: 800 }}>{formatINR(product.price)}</span>
            {product.discountPercent > 0 && (
              <>
                <span className="price-mrp" style={{ fontSize: 16 }}>{formatINR(product.mrp)}</span>
                <span className="price-off" style={{ fontSize: 16 }}>{product.discountPercent}% off</span>
              </>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: product.stock > 5 ? '#388e3c' : product.stock > 0 ? '#e65100' : '#c62828' }}>
              {product.stock > 5 ? `In Stock (${product.stock} available)` : product.stock > 0 ? `Hurry! Only ${product.stock} left` : 'Currently Out of Stock'}
            </span>
            {product.stock > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 13, fontWeight: 600 }}>Qty:</span>
                <select
                  className="filter-select"
                  style={{ width: 70, padding: '4px 8px' }}
                  value={qty}
                  onChange={(e) => setQty(Number(e.target.value))}
                >
                  {Array.from({ length: Math.min(product.stock, 10) }).map((_, i) => (
                    <option key={i + 1} value={i + 1}>{i + 1}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Offers */}
          <div className="offers-box">
            <strong style={{ display: 'block', marginBottom: 6 }}>Available Offers</strong>
            <ul>
              <li><Tag size={14} color="#388e3c" /> <span>Use <strong>SAVE10</strong> for 10% instant discount (up to ₹2,000)</span></li>
              <li><Tag size={14} color="#388e3c" /> <span>Use <strong>SHOP500</strong> for ₹500 off on orders above ₹2,999</span></li>
              <li><Tag size={14} color="#388e3c" /> <span>Use <strong>WELCOME100</strong> for ₹100 off on orders above ₹499</span></li>
            </ul>
          </div>

          {/* Delivery check */}
          <form onSubmit={checkPincode} style={{ display: 'flex', gap: 8, maxWidth: 360, margin: '14px 0 6px' }}>
            <input
              type="text"
              className="form-input"
              placeholder="Enter 6-digit delivery pincode"
              maxLength={6}
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
            />
            <button type="submit" className="btn btn-outline btn-sm">Check</button>
          </form>
          {pinMsg && (
            <div style={{ fontSize: 12.5, color: pinMsg.startsWith('Delivery') ? '#137333' : '#c62828', marginBottom: 10, fontWeight: 600 }}>
              {pinMsg}
            </div>
          )}

          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', fontSize: 13, color: '#5e636e', margin: '12px 0' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Truck size={15} color="#2874f0" /> Free delivery above ₹499</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><RotateCcw size={15} color="#2874f0" /> {product.returnPolicy}</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><ShieldCheck size={15} color="#2874f0" /> {product.warranty}</span>
          </div>

          <p style={{ fontSize: 14, color: '#374151', margin: '14px 0', lineHeight: 1.65 }}>{product.description}</p>

          <div style={{ fontSize: 13, color: '#5e636e', marginBottom: 12 }}>
            Seller: <strong style={{ color: '#2874f0' }}>{product.seller}</strong>
          </div>

          {product.highlights?.length > 0 && (
            <div style={{ marginTop: 14 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>Highlights</h3>
              <ul style={{ paddingLeft: 18, fontSize: 13.5, color: '#374151' }}>
                {product.highlights.map((h) => (
                  <li key={h} style={{ marginBottom: 5 }}>{h}</li>
                ))}
              </ul>
            </div>
          )}

          {product.specifications && Object.keys(product.specifications).length > 0 && (
            <div style={{ marginTop: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, paddingBottom: 8, borderBottom: '1px solid #eef0f3' }}>
                Specifications
              </h3>
              <table className="specs-table">
                <tbody>
                  {Object.entries(product.specifications).map(([k, v]) => (
                    <tr key={k}>
                      <td>{k}</td>
                      <td>{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Ratings & Reviews */}
      <section className="section-card" style={{ padding: 20 }}>
        <h2 className="section-title" style={{ marginBottom: 16 }}>Ratings & Reviews ({reviews.length})</h2>

        <div className="grid-2" style={{ gap: 24, alignItems: 'start' }}>
          <div>
            {reviews.length === 0 ? (
              <p style={{ color: '#878787' }}>No reviews yet. Be the first to review this product!</p>
            ) : (
              reviews.map((rev) => (
                <div key={rev.id} style={{ padding: '14px 0', borderBottom: '1px solid #f0f0f0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <span className="rating-pill">{rev.rating} <Star size={10} fill="#fff" /></span>
                    <strong style={{ fontSize: 14 }}>{rev.title}</strong>
                    {user?.id === rev.userId && (
                      <button
                        type="button"
                        onClick={() => deleteReview(rev.id)}
                        style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#c62828' }}
                        title="Delete review"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                  <p style={{ fontSize: 13.5, color: '#374151', marginBottom: 6 }}>{rev.comment}</p>
                  <div style={{ fontSize: 12, color: '#878787', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span>{rev.userName}</span>
                    {rev.verifiedPurchase && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: '#137333', fontWeight: 600 }}>
                        <CheckCircle2 size={12} /> Verified Buyer
                      </span>
                    )}
                    <span>• {formatDate(rev.createdAt)}</span>
                  </div>
                </div>
              ))
            )}
          </div>

          <form onSubmit={submitReview} style={{ background: '#f8fafc', padding: 16, borderRadius: 6, border: '1px solid #e5e7eb' }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Write a Review</h3>
            <div className="form-field">
              <label className="form-label">Your Rating</label>
              <select className="form-select" value={rating} onChange={(e) => setRating(e.target.value)}>
                <option value={5}>5 ★ — Excellent</option>
                <option value={4}>4 ★ — Very Good</option>
                <option value={3}>3 ★ — Good</option>
                <option value={2}>2 ★ — Fair</option>
                <option value={1}>1 ★ — Poor</option>
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Review Title</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Great camera & battery!"
                required
                maxLength={120}
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Detailed Review</label>
              <textarea
                rows={3}
                className="form-textarea"
                placeholder="Share what you liked or disliked..."
                required
                maxLength={1000}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={submittingReview}>
              {submittingReview ? 'Submitting...' : isAuthenticated ? 'Submit Review' : 'Login to Review'}
            </button>
          </form>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="section-card">
          <div className="section-header">
            <h2 className="section-title">Similar Products You May Like</h2>
          </div>
          <div className="product-grid">
            {related.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
