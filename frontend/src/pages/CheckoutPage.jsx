import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  MapPin,
  CreditCard,
  Smartphone,
  Building2,
  Banknote,
  ShieldCheck,
  Tag,
  Plus,
} from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../utils/format';

const EMPTY_ADDR = {
  fullName: '',
  phone: '',
  pincode: '',
  locality: '',
  streetAddress: '',
  city: '',
  state: '',
  landmark: '',
  addressType: 'HOME',
  defaultAddress: true,
};

export default function CheckoutPage() {
  const [searchParams] = useSearchParams();
  const buyNowId = searchParams.get('buyNow');
  const buyNowQty = Number(searchParams.get('qty') || 1);

  const navigate = useNavigate();
  const { cart, resetCartState, fetchCart } = useCart();
  const { showToast } = useToast();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrForm, setAddrForm] = useState(EMPTY_ADDR);

  const [buyNowProduct, setBuyNowProduct] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [couponError, setCouponError] = useState('');
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    api.get('/addresses').then((res) => {
      setAddresses(res.data);
      const def = res.data.find((a) => a.defaultAddress) || res.data[0];
      if (def) setSelectedAddressId(def.id);
      else setShowAddrForm(true);
    });

    if (buyNowId) {
      api
        .get(`/products/${buyNowId}`)
        .then((res) => setBuyNowProduct(res.data))
        .catch(() => navigate('/cart'));
    } else {
      fetchCart();
    }
  }, [buyNowId]);

  const summaryItems = buyNowProduct
    ? [
        {
          id: `bn-${buyNowProduct.id}`,
          title: buyNowProduct.title,
          thumbnailUrl: buyNowProduct.thumbnailUrl,
          quantity: buyNowQty,
          lineTotal: Number(buyNowProduct.price) * buyNowQty,
          lineMrp: Number(buyNowProduct.mrp) * buyNowQty,
        },
      ]
    : cart.items;

  const mrpTotal = summaryItems.reduce((acc, i) => acc + Number(i.lineMrp), 0);
  const subtotal = summaryItems.reduce((acc, i) => acc + Number(i.lineTotal), 0);
  const discountTotal = mrpTotal - subtotal;

  let couponDiscount = 0;
  if (appliedCoupon === 'SAVE10') couponDiscount = Math.min(Math.floor(subtotal * 0.1), 2000);
  else if (appliedCoupon === 'SHOP500' && subtotal >= 2999) couponDiscount = 500;
  else if (appliedCoupon === 'WELCOME100' && subtotal >= 499) couponDiscount = 100;

  const afterCoupon = Math.max(0, subtotal - couponDiscount);
  const delivery = afterCoupon === 0 || afterCoupon >= 499 ? 0 : 49;
  const totalPayable = afterCoupon + delivery;

  const applyCoupon = (e) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    setCouponError('');
    if (!code) {
      setAppliedCoupon('');
      return;
    }
    if (code === 'SAVE10') setAppliedCoupon(code);
    else if (code === 'SHOP500' && subtotal >= 2999) setAppliedCoupon(code);
    else if (code === 'WELCOME100' && subtotal >= 499) setAppliedCoupon(code);
    else {
      setAppliedCoupon('');
      setCouponError('Invalid or ineligible coupon. Try SAVE10, SHOP500 (₹2999+), or WELCOME100 (₹499+).');
    }
  };

  const saveAddress = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/addresses', addrForm);
      setAddresses((prev) => [data, ...prev]);
      setSelectedAddressId(data.id);
      setShowAddrForm(false);
      setAddrForm(EMPTY_ADDR);
      showToast('Delivery address saved!', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const placeOrder = async () => {
    if (!selectedAddressId) {
      showToast('Please select or add a delivery address.', 'error');
      return;
    }
    setPlacing(true);
    try {
      let res;
      if (buyNowId) {
        res = await api.post('/orders/buy-now', {
          productId: Number(buyNowId),
          quantity: buyNowQty,
          addressId: selectedAddressId,
          paymentMethod,
          couponCode: appliedCoupon || null,
        });
      } else {
        res = await api.post('/orders', {
          addressId: selectedAddressId,
          paymentMethod,
          couponCode: appliedCoupon || null,
        });
        resetCartState();
      }
      showToast(`Order ${res.data.orderNumber} placed successfully!`, 'success');
      navigate('/orders', { state: { newOrder: res.data.orderNumber } });
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setPlacing(false);
    }
  };

  if (!buyNowId && cart.items.length === 0) {
    return (
      <div className="empty-state">
        <h3>Nothing to checkout</h3>
        <p>Your cart is empty. Add products before placing an order.</p>
        <button type="button" className="btn btn-primary" onClick={() => navigate('/products')}>
          Browse Products
        </button>
      </div>
    );
  }

  return (
    <div className="cart-layout">
      <div>
        {/* Step 1: Address */}
        <section className="checkout-step">
          <div className="checkout-step-head active">
            <span className="step-num">1</span>
            <MapPin size={16} /> DELIVERY ADDRESS
          </div>
          <div style={{ padding: 18 }}>
            {addresses.map((addr) => (
              <label
                key={addr.id}
                className={`address-option ${selectedAddressId === addr.id ? 'selected' : ''}`}
              >
                <input
                  type="radio"
                  name="address"
                  checked={selectedAddressId === addr.id}
                  onChange={() => setSelectedAddressId(addr.id)}
                />
                <div style={{ fontSize: 13.5 }}>
                  <strong>{addr.fullName}</strong>{' '}
                  <span style={{ background: '#eceff3', fontSize: 10.5, fontWeight: 700, padding: '1px 6px', borderRadius: 3, margin: '0 6px' }}>
                    {addr.addressType}
                  </span>
                  <strong>{addr.phone}</strong>
                  <div style={{ color: '#4b5563', marginTop: 4 }}>
                    {addr.streetAddress}, {addr.locality}, {addr.city}, {addr.state} - <strong>{addr.pincode}</strong>
                  </div>
                </div>
              </label>
            ))}

            {!showAddrForm ? (
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowAddrForm(true)}>
                <Plus size={14} /> Add a New Address
              </button>
            ) : (
              <form onSubmit={saveAddress} style={{ background: '#f8fafc', padding: 14, borderRadius: 6, marginTop: 10, border: '1px solid #e5e7eb' }}>
                <div className="grid-2">
                  <div className="form-field">
                    <label className="form-label">Full Name</label>
                    <input className="form-input" required value={addrForm.fullName} onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label className="form-label">10-digit Mobile</label>
                    <input className="form-input" required maxLength={10} value={addrForm.phone} onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value.replace(/\D/g, '') })} />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Pincode</label>
                    <input className="form-input" required maxLength={6} value={addrForm.pincode} onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value.replace(/\D/g, '') })} />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Locality / Area</label>
                    <input className="form-input" required value={addrForm.locality} onChange={(e) => setAddrForm({ ...addrForm, locality: e.target.value })} />
                  </div>
                </div>
                <div className="form-field">
                  <label className="form-label">Street Address / House No.</label>
                  <input className="form-input" required value={addrForm.streetAddress} onChange={(e) => setAddrForm({ ...addrForm, streetAddress: e.target.value })} />
                </div>
                <div className="grid-2">
                  <div className="form-field">
                    <label className="form-label">City</label>
                    <input className="form-input" required value={addrForm.city} onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label className="form-label">State</label>
                    <input className="form-input" required value={addrForm.state} onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })} />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button type="submit" className="btn btn-primary btn-sm">Save & Deliver Here</button>
                  {addresses.length > 0 && (
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowAddrForm(false)}>Cancel</button>
                  )}
                </div>
              </form>
            )}
          </div>
        </section>

        {/* Step 2: Order Summary */}
        <section className="checkout-step">
          <div className="checkout-step-head active">
            <span className="step-num">2</span> ORDER SUMMARY ({summaryItems.length})
          </div>
          <div style={{ padding: '10px 18px' }}>
            {summaryItems.map((item) => (
              <div key={item.id} style={{ display: 'flex', gap: 14, padding: '10px 0', borderBottom: '1px solid #f0f0f0', alignItems: 'center' }}>
                <img src={item.thumbnailUrl} alt={item.title} style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 5 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{item.title}</div>
                  <div style={{ fontSize: 12.5, color: '#6b7280' }}>Qty: {item.quantity}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700 }}>{formatINR(item.lineTotal)}</div>
                  <div style={{ fontSize: 12, color: '#878787', textDecoration: 'line-through' }}>{formatINR(item.lineMrp)}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Step 3: Payment Options */}
        <section className="checkout-step">
          <div className="checkout-step-head active">
            <span className="step-num">3</span> PAYMENT OPTIONS
          </div>
          <div style={{ padding: 18 }}>
            {[
              { id: 'UPI', label: 'UPI (PhonePe / Google Pay / Paytm)', icon: Smartphone },
              { id: 'CARD', label: 'Credit / Debit / ATM Card', icon: CreditCard },
              { id: 'NET_BANKING', label: 'Net Banking (SBI, HDFC, ICICI & more)', icon: Building2 },
              { id: 'COD', label: 'Cash on Delivery (Pay at doorstep)', icon: Banknote },
            ].map(({ id, label, icon: Icon }) => (
              <label key={id} className={`payment-option ${paymentMethod === id ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === id}
                  onChange={() => setPaymentMethod(id)}
                />
                <Icon size={18} color="#2874f0" />
                <strong style={{ fontSize: 14 }}>{label}</strong>
              </label>
            ))}

            <button
              type="button"
              className="btn btn-orange btn-lg"
              style={{ marginTop: 12, minWidth: 260 }}
              disabled={placing || !selectedAddressId}
              onClick={placeOrder}
            >
              {placing ? 'Processing Order...' : `CONFIRM & PAY ${formatINR(totalPayable)}`}
            </button>
          </div>
        </section>
      </div>

      {/* Price Summary + Coupon */}
      <aside className="price-details-card">
        <div className="price-details-title">Price Details</div>

        <form onSubmit={applyCoupon} style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
          <input
            type="text"
            className="form-input"
            placeholder="Coupon (SAVE10 / SHOP500)"
            value={couponInput}
            onChange={(e) => setCouponInput(e.target.value)}
          />
          <button type="submit" className="btn btn-outline btn-sm">Apply</button>
        </form>
        {couponError && <div style={{ color: '#c62828', fontSize: 12, marginBottom: 10 }}>{couponError}</div>}
        {appliedCoupon && (
          <div style={{ color: '#137333', fontSize: 12.5, fontWeight: 700, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 4 }}>
            <Tag size={13} /> Coupon {appliedCoupon} applied (−{formatINR(couponDiscount)})
          </div>
        )}

        <div className="price-line">
          <span>Total MRP</span>
          <span>{formatINR(mrpTotal)}</span>
        </div>
        <div className="price-line">
          <span>Product Discount</span>
          <span style={{ color: '#388e3c', fontWeight: 600 }}>− {formatINR(discountTotal)}</span>
        </div>
        {couponDiscount > 0 && (
          <div className="price-line">
            <span>Coupon ({appliedCoupon})</span>
            <span style={{ color: '#388e3c', fontWeight: 600 }}>− {formatINR(couponDiscount)}</span>
          </div>
        )}
        <div className="price-line">
          <span>Delivery Charges</span>
          <span style={{ color: delivery === 0 ? '#388e3c' : '#212121', fontWeight: 600 }}>
            {delivery === 0 ? 'FREE' : formatINR(delivery)}
          </span>
        </div>
        <div className="price-line total">
          <span>Amount Payable</span>
          <span>{formatINR(totalPayable)}</span>
        </div>
        <p className="savings-note">Total Savings: {formatINR(discountTotal + couponDiscount)}</p>
        <p style={{ fontSize: 12, color: '#6b7280', marginTop: 12, display: 'flex', alignItems: 'center', gap: 5 }}>
          <ShieldCheck size={15} color="#2874f0" /> Totals are verified securely on our server.
        </p>
      </aside>
    </div>
  );
}
