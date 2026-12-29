import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { formatINR } from '../utils/format';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';

export default function WishlistPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const { fetchIds } = useWishlist();
  const { showToast } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/wishlist');
      setItems(data);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleRemove = async (productId) => {
    try {
      await api.delete(`/wishlist/${productId}`);
      setItems((prev) => prev.filter((p) => p.id !== productId));
      fetchIds();
      showToast('Removed from Wishlist', 'info');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const moveToCart = async (productId) => {
    const ok = await addToCart(productId, 1);
    if (ok) {
      await handleRemove(productId);
    }
  };

  if (loading) {
    return <div className="section-card" style={{ padding: 40, textAlign: 'center' }}>Loading your wishlist...</div>;
  }

  if (items.length === 0) {
    return (
      <div className="empty-state">
        <Heart size={48} color="#9ba5b4" style={{ margin: '0 auto' }} />
        <h3>Your Wishlist is empty</h3>
        <p>Tap the heart icon on any product to save your favorites here.</p>
        <Link to="/products" className="btn btn-primary">Explore Products</Link>
      </div>
    );
  }

  return (
    <section className="section-card">
      <div className="section-header">
        <h1 className="section-title">My Wishlist ({items.length})</h1>
      </div>
      <div>
        {items.map((p) => (
          <div key={p.id} className="cart-item-row" style={{ alignItems: 'center' }}>
            <Link to={`/products/${p.id}`}>
              <img src={p.thumbnailUrl} alt={p.title} className="cart-item-img" />
            </Link>
            <div style={{ flex: 1 }}>
              <div className="product-brand">{p.brand}</div>
              <Link to={`/products/${p.id}`} style={{ fontWeight: 700, fontSize: 15 }}>
                {p.title}
              </Link>
              <div className="price-row" style={{ marginTop: 8, marginBottom: 0 }}>
                <span className="price-current">{formatINR(p.price)}</span>
                {p.discountPercent > 0 && (
                  <>
                    <span className="price-mrp">{formatINR(p.mrp)}</span>
                    <span className="price-off">{p.discountPercent}% off</span>
                  </>
                )}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-amber btn-sm"
                disabled={p.stock <= 0}
                onClick={() => moveToCart(p.id)}
              >
                <ShoppingCart size={14} /> Move to Cart
              </button>
              <button type="button" className="btn btn-danger btn-sm" onClick={() => handleRemove(p.id)}>
                <Trash2 size={14} /> Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
