import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, Truck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Footer() {
  const { isAuthenticated } = useAuth();

  return (
    <footer className="footer">
      <div className="footer-grid">
        <div>
          <h4>Explore</h4>
          <ul>
            {isAuthenticated ? (
              <>
                <li><Link to="/products">All Products</Link></li>
                <li><Link to="/products?deals=true">Deals of the Day</Link></li>
                <li><Link to="/products?category=mobiles">Smartphones</Link></li>
                <li><Link to="/products?category=electronics">Electronics</Link></li>
              </>
            ) : (
              <>
                <li><Link to="/">Home & Offers</Link></li>
                <li><a href="/#offers">Top Categories</a></li>
                <li><a href="/#why-us">Why ShopKart</a></li>
                <li><a href="/#contact">Contact Support</a></li>
              </>
            )}
          </ul>
        </div>
        <div>
          <h4>Account</h4>
          <ul>
            {isAuthenticated ? (
              <>
                <li><Link to="/orders">Track Orders</Link></li>
                <li><Link to="/profile">Manage Addresses</Link></li>
                <li><Link to="/wishlist">Saved Wishlist</Link></li>
                <li><Link to="/cart">Shopping Cart</Link></li>
              </>
            ) : (
              <>
                <li><Link to="/login">Login</Link></li>
                <li><Link to="/register">Create Account</Link></li>
                <li><a href="/#contact">Help & Inquiries</a></li>
              </>
            )}
          </ul>
        </div>
        <div>
          <h4>Policy & Security</h4>
          <ul>
            <li>7 Days Easy Replacement</li>
            <li>BCrypt-12 Password Hashing</li>
            <li>JWT Stateless Auth (HS256)</li>
            <li>Role-Based Access Control</li>
          </ul>
        </div>
        <div>
          <h4>ShopKart Retail Pvt. Ltd.</h4>
          <p style={{ color: '#9ba5b4', lineHeight: 1.6 }}>
            Outer Ring Road, Bengaluru, Karnataka 560103, India.
            <br />
            Support: support@shopkart.in • +91 1800-102-7467
            <br />
            Coupons: <strong style={{ color: '#ffe500' }}>SAVE10</strong>,{' '}
            <strong style={{ color: '#ffe500' }}>SHOP500</strong>,{' '}
            <strong style={{ color: '#ffe500' }}>WELCOME100</strong>
          </p>
        </div>
      </div>
      <div className="footer-bottom">
        <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <ShieldCheck size={14} color="#ffe500" /> 100% Authentic Products
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Lock size={14} color="#ffe500" /> Secure JWT Checkout
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Truck size={14} color="#ffe500" /> Fast Pan-India Delivery
          </span>
        </div>
        <span>© {new Date().getFullYear()} ShopKart — Built with React, Spring Boot & MySQL</span>
      </div>
    </footer>
  );
}
