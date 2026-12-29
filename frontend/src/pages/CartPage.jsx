import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Plus, Minus, Trash2, Heart, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { formatINR } from '../utils/format';

export default function CartPage() {
  const { cart, loading, updateQuantity, removeItem } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const navigate = useNavigate();

  const saveForLater = async (item) => {
    if (!isWishlisted(item.productId)) {
      await toggleWishlist(item.productId);
    }
    await removeItem(item.id);
  };

  if (loading && cart.items.length === 0) {
    return <div className="section-card" style={{ padding: 40, textAlign: 'center' }}>Loading your cart...</div>;
  }

  if (cart.items.length === 0) {
    return (
      <div className="empty-state">
        <ShoppingCart size={52} color="#9ba5b4" style={{ margin: '0 auto' }} />
        <h3>Your cart is empty!</h3>
        <p>Add items to it now and grab great discounts.</p>
        <Link to="/products" className="btn btn-primary btn-lg">Shop Now</Link>
      </div>
    );
  }

  return (
    <div className="cart-layout">
      <section className="section-card">
        <div className="section-header">
          <h1 className="section-title">My Cart ({cart.totalItems} {cart.totalItems === 1 ? 'item' : 'items'})</h1>
          <span style={{ fontSize: 12.5, color: '#388e3c', fontWeight: 700 }}>
            {Number(cart.deliveryCharge) === 0 ? '✓ FREE Delivery Unlocked!' : 'Add items worth ₹499+ for Free Delivery'}
          </span>
        </div>

        <div>
          {cart.items.map((item) => (
            <div key={item.id} className="cart-item-row">
              <Link to={`/products/${item.productId}`}>
                <img src={item.thumbnailUrl} alt={item.title} className="cart-item-img" />
              </Link>

              <div style={{ flex: 1 }}>
                <Link to={`/products/${item.productId}`} style={{ fontWeight: 700, fontSize: 15 }}>
                  {item.title}
                </Link>
                <div style={{ fontSize: 12.5, color: '#878787', margin: '3px 0 6px' }}>
                  Seller: {item.seller}
                  {item.assured && (
                    <span className="assured-badge" style={{ marginLeft: 8 }}>
                      <ShieldCheck size={11} /> Assured
                    </span>
                  )}
                </div>

                <div className="price-row" style={{ marginBottom: 12 }}>
                  <span className="price-current">{formatINR(item.lineTotal)}</span>
                  {item.discountPercent > 0 && (
                    <>
                      <span className="price-mrp">{formatINR(item.lineMrp)}</span>
                      <span className="price-off">{item.discountPercent}% Off</span>
                    </>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                  <div className="qty-controls">
                    <button
                      type="button"
                      className="qty-btn"
                      disabled={item.quantity <= 1}
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={13} />
                    </button>
                    <span className="qty-val">{item.quantity}</span>
                    <button
                      type="button"
                      className="qty-btn"
                      disabled={item.quantity >= Math.min(item.stock, 10)}
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      aria-label="Increase quantity"
                    >
                      <Plus size={13} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => saveForLater(item)}
                    style={{ background: 'none', border: 'none', fontWeight: 700, fontSize: 13, color: '#212121', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                  >
                    <Heart size={14} /> SAVE FOR LATER
                  </button>

                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    style={{ background: 'none', border: 'none', fontWeight: 700, fontSize: 13, color: '#e53935', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                  >
                    <Trash2 size={14} /> REMOVE
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ padding: '14px 20px', display: 'flex', justifyContent: 'flex-end', background: '#fff', borderTop: '1px solid #f0f0f0' }}>
          <button type="button" className="btn btn-orange btn-lg" style={{ minWidth: 220 }} onClick={() => navigate('/checkout')}>
            PLACE ORDER
          </button>
        </div>
      </section>

      <aside className="price-details-card">
        <div className="price-details-title">Price Details</div>
        <div className="price-line">
          <span>Price ({cart.totalItems} {cart.totalItems === 1 ? 'item' : 'items'})</span>
          <span>{formatINR(cart.mrpTotal)}</span>
        </div>
        <div className="price-line">
          <span>Discount</span>
          <span style={{ color: '#388e3c', fontWeight: 600 }}>− {formatINR(cart.discountTotal)}</span>
        </div>
        <div className="price-line">
          <span>Delivery Charges</span>
          <span style={{ color: Number(cart.deliveryCharge) === 0 ? '#388e3c' : '#212121', fontWeight: 600 }}>
            {Number(cart.deliveryCharge) === 0 ? 'FREE' : formatINR(cart.deliveryCharge)}
          </span>
        </div>
        <div className="price-line total">
          <span>Total Amount</span>
          <span>{formatINR(cart.totalAmount)}</span>
        </div>
        {Number(cart.totalSavings) > 0 && (
          <p className="savings-note">You will save {formatINR(cart.totalSavings)} on this order</p>
        )}
        <p style={{ fontSize: 12, color: '#878787', marginTop: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
          <ShieldCheck size={16} color="#878787" />
          Safe and Secure Payments. 100% Authentic products.
        </p>
      </aside>
    </div>
  );
}
