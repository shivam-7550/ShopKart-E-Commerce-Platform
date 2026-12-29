import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Package, Check, XCircle, Search, RotateCcw } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { formatINR, formatDateTime, ORDER_STEPS, STATUS_COLORS } from '../utils/format';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const newOrderNo = location.state?.newOrder;

  const loadOrders = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/orders');
      setOrders(data);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter === 'ACTIVE' && ['DELIVERED', 'CANCELLED'].includes(o.status)) return false;
      if (statusFilter === 'DELIVERED' && o.status !== 'DELIVERED') return false;
      if (statusFilter === 'CANCELLED' && o.status !== 'CANCELLED') return false;
      if (
        q &&
        !o.orderNumber.toLowerCase().includes(q) &&
        !o.items.some((i) => i.productTitle.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });
  }, [orders, search, statusFilter]);

  const cancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      const { data } = await api.post(`/orders/${orderId}/cancel`);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data : o)));
      showToast('Order cancelled & stock restored.', 'info');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleBuyAgain = async (productId) => {
    const ok = await addToCart(productId, 1);
    if (ok) navigate('/cart');
  };

  if (loading) {
    return <div className="section-card" style={{ padding: 40, textAlign: 'center' }}>Loading your orders...</div>;
  }

  return (
    <div>
      {newOrderNo && (
        <div className="alert alert-success">
          <strong>Order Confirmed!</strong> Your order <strong>{newOrderNo}</strong> has been placed successfully.
        </div>
      )}

      <div className="section-card" style={{ marginBottom: 14 }}>
        <div className="admin-toolbar" style={{ borderBottom: 'none' }}>
          <h1 className="section-title">My Orders ({orders.length})</h1>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <div className="admin-search-box" style={{ minWidth: 220 }}>
              <Search size={15} />
              <input
                placeholder="Search order # or product..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="admin-chip-tabs">
              {['ALL', 'ACTIVE', 'DELIVERED', 'CANCELLED'].map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`admin-chip ${statusFilter === st ? 'active' : ''}`}
                  onClick={() => setStatusFilter(st)}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="empty-state">
          <Package size={48} color="#9ba5b4" style={{ margin: '0 auto' }} />
          <h3>{orders.length === 0 ? 'No orders yet' : 'No matching orders found'}</h3>
          <p>{orders.length === 0 ? 'Looks like you haven’t placed any orders yet.' : 'Try clearing your order search or filter.'}</p>
          <Link to="/products" className="btn btn-primary">Start Shopping</Link>
        </div>
      ) : (
        filteredOrders.map((order) => {
          const colors = STATUS_COLORS[order.status] || { bg: '#eee', text: '#333' };
          const stepIndex = ORDER_STEPS.indexOf(order.status);
          const canCancel = ['PLACED', 'CONFIRMED', 'PACKED'].includes(order.status);

          return (
            <div key={order.id} className="order-card">
              <div className="order-card-head">
                <div>
                  <strong>Order #{order.orderNumber}</strong>
                  <div style={{ fontSize: 12, color: '#6b7280' }}>{formatDateTime(order.createdAt)}</div>
                </div>
                <div>
                  <span style={{ fontSize: 12, color: '#6b7280' }}>Payment: </span>
                  <strong>{order.paymentMethod} ({order.paymentStatus})</strong>
                </div>
                <div>
                  <span style={{ fontSize: 12, color: '#6b7280' }}>Total: </span>
                  <strong style={{ fontSize: 15 }}>{formatINR(order.totalAmount)}</strong>
                </div>
                <span className="status-badge" style={{ background: colors.bg, color: colors.text }}>
                  {order.status}
                </span>
              </div>

              {order.status !== 'CANCELLED' ? (
                <div className="tracker">
                  {ORDER_STEPS.map((st, idx) => (
                    <div key={st} className={`tracker-step ${idx <= stepIndex ? 'done' : ''}`}>
                      <span className="tracker-dot">{idx <= stepIndex ? <Check size={13} /> : idx + 1}</span>
                      <span>{st}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ margin: '12px 18px', color: '#c62828', fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <XCircle size={15} /> This order was cancelled.
                </div>
              )}

              <div style={{ padding: '0 18px 14px' }}>
                {order.items.map((item) => (
                  <div key={item.id} style={{ display: 'flex', gap: 14, padding: '10px 0', borderTop: '1px solid #f0f0f0', alignItems: 'center', flexWrap: 'wrap' }}>
                    <img src={item.productThumbnail} alt={item.productTitle} style={{ width: 62, height: 62, objectFit: 'cover', borderRadius: 5 }} />
                    <div style={{ flex: 1, minWidth: 180 }}>
                      <Link to={`/products/${item.productId}`} style={{ fontWeight: 600, fontSize: 14 }}>
                        {item.productTitle}
                      </Link>
                      <div style={{ fontSize: 12.5, color: '#6b7280' }}>Qty: {item.quantity} × {formatINR(item.unitPrice)}</div>
                    </div>
                    <strong style={{ marginRight: 8 }}>{formatINR(item.lineTotal)}</strong>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => handleBuyAgain(item.productId)}
                    >
                      <RotateCcw size={13} /> Buy Again
                    </button>
                  </div>
                ))}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, paddingTop: 10, borderTop: '1px dashed #e5e7eb', fontSize: 12.5, color: '#5e636e' }}>
                  <div>
                    Deliver to: <strong>{order.shippingName}</strong> ({order.shippingPhone}) — {order.shippingAddressLine}, {order.shippingCity}, {order.shippingState} {order.shippingPincode}
                  </div>
                  {canCancel && (
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => cancelOrder(order.id)}>
                      Cancel Order
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
