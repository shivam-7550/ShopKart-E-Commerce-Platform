import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  ShoppingCart,
  Heart,
  User,
  Package,
  ShieldCheck,
  LogOut,
  ChevronDown,
  LayoutGrid,
  PhoneCall,
  ArrowUpRight,
} from 'lucide-react';
import api from '../api/client';
import { formatINR } from '../utils/format';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cart } = useCart();
  const { wishlistIds } = useWishlist();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const searchRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setQuery(params.get('q') || '');
    setShowSuggestions(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    function handleOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Debounced live search autocomplete for logged-in users
  useEffect(() => {
    if (!isAuthenticated) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get('/products', { params: { q: trimmed, size: 6 } });
        setSuggestions(data.content || []);
      } catch {
        setSuggestions([]);
      }
    }, 240);
    return () => clearTimeout(timer);
  }, [query, isAuthenticated]);

  const handleSearch = (e) => {
    e.preventDefault();
    setShowSuggestions(false);
    const trimmed = query.trim();
    if (trimmed) {
      navigate(`/products?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/products');
    }
  };

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate('/');
  };

  const scrollToSection = (id) => {
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand-logo" aria-label="ShopKart Home">
          <span className="brand-logo-main">ShopKart</span>
          <span className="brand-logo-sub">
            Explore <span>Plus ★</span>
          </span>
        </Link>

        {isAuthenticated ? (
          <>
            <div className="search-wrap" ref={searchRef}>
              <form className="search-form" onSubmit={handleSearch} role="search">
                <input
                  type="text"
                  className="search-input"
                  placeholder="Search for products, brands and more (e.g. iPhone, Nike, Laptop)"
                  value={query}
                  onFocus={() => setShowSuggestions(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setShowSuggestions(true);
                  }}
                  aria-label="Search products"
                />
                <button type="submit" className="search-btn" aria-label="Submit search">
                  <Search size={19} />
                </button>
              </form>

              {showSuggestions && query.trim().length >= 2 && suggestions.length > 0 && (
                <div className="search-dropdown">
                  {suggestions.map((item) => (
                    <Link
                      key={item.id}
                      to={`/products/${item.id}`}
                      className="search-suggestion-item"
                      onClick={() => setShowSuggestions(false)}
                    >
                      <img src={item.thumbnailUrl} alt="" />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <strong className="admin-ellipsis">{item.title}</strong>
                        <span>{item.brand} • {item.categoryName}</span>
                      </div>
                      <span className="search-suggestion-price">{formatINR(item.price)}</span>
                    </Link>
                  ))}
                  <button
                    type="button"
                    className="search-suggestion-all"
                    onClick={handleSearch}
                  >
                    See all results for “{query.trim()}” <ArrowUpRight size={14} />
                  </button>
                </div>
              )}
            </div>

            <nav className="nav-actions">
              <div className="nav-dropdown-wrap" ref={dropdownRef}>
                <button
                  type="button"
                  className="nav-link"
                  onClick={() => setMenuOpen((o) => !o)}
                >
                  <User size={18} />
                  <span className="hide-mobile">{user.fullName.split(' ')[0]}</span>
                  <ChevronDown size={15} />
                </button>

                {menuOpen && (
                  <div className="nav-dropdown">
                    <div className="nav-dropdown-header">
                      <strong>{user.fullName}</strong>
                      {user.email}
                    </div>
                    <Link
                      to="/profile"
                      className="nav-dropdown-item"
                      onClick={() => setMenuOpen(false)}
                    >
                      <User size={15} /> My Profile & Addresses
                    </Link>
                    <Link
                      to="/orders"
                      className="nav-dropdown-item"
                      onClick={() => setMenuOpen(false)}
                    >
                      <Package size={15} /> My Orders
                    </Link>
                    <Link
                      to="/wishlist"
                      className="nav-dropdown-item"
                      onClick={() => setMenuOpen(false)}
                    >
                      <Heart size={15} /> Wishlist ({wishlistIds.size})
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        className="nav-dropdown-item"
                        onClick={() => setMenuOpen(false)}
                      >
                        <ShieldCheck size={15} /> Admin Dashboard
                      </Link>
                    )}
                    <button type="button" className="nav-dropdown-item" onClick={handleLogout}>
                      <LogOut size={15} /> Logout
                    </button>
                  </div>
                )}
              </div>

              <Link to="/products" className="nav-link hide-mobile">
                <LayoutGrid size={17} />
                <span>Shop</span>
              </Link>

              <Link to="/wishlist" className="nav-link" aria-label="Wishlist">
                <Heart size={18} />
                {wishlistIds.size > 0 && <span className="badge-count">{wishlistIds.size}</span>}
                <span className="hide-mobile">Wishlist</span>
              </Link>

              <Link to="/cart" className="nav-link" aria-label="Cart">
                <ShoppingCart size={18} />
                {cart.totalItems > 0 && <span className="badge-count">{cart.totalItems}</span>}
                <span className="hide-mobile">Cart</span>
              </Link>
            </nav>
          </>
        ) : (
          <nav className="nav-actions lp-nav-actions">
            <button type="button" className="nav-link hide-mobile" onClick={() => scrollToSection('offers')}>
              Offers & Ads
            </button>
            <button type="button" className="nav-link hide-mobile" onClick={() => scrollToSection('why-us')}>
              Why ShopKart
            </button>
            <button type="button" className="nav-link" onClick={() => scrollToSection('contact')}>
              <PhoneCall size={15} />
              <span>Contact</span>
            </button>
            <Link to="/register" className="nav-link hide-mobile">
              Register
            </Link>
            <Link to="/login" className="nav-login-btn">
              Login
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
