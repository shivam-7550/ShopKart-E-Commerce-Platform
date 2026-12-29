import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  Truck,
  ShieldCheck,
  RotateCcw,
  Lock,
  Flame,
  Sparkles,
  History,
  HeartHandshake,
} from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  getExplicitInterests,
  getRecentlyViewed,
  getTopInterestCategories,
  toggleExplicitInterest,
} from '../utils/interests';
import HeroCarousel from '../components/HeroCarousel';
import ProductCard from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/ProductSkeleton';

export default function HomePage() {
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [selectedInterests, setSelectedInterests] = useState(() => getExplicitInterests(user?.id));
  const [recommended, setRecommended] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState(() => getRecentlyViewed(user?.id));
  const [deals, setDeals] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [mobiles, setMobiles] = useState([]);
  const [fashion, setFashion] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchRecommendations = async (recentList) => {
    try {
      const topCats = getTopInterestCategories(user?.id, 3);
      const excludeIds = recentList.slice(0, 4).map((p) => p.id);
      const { data } = await api.get('/products/recommendations', {
        params: {
          categories: topCats.length ? topCats.join(',') : undefined,
          excludeIds: excludeIds.length ? excludeIds.join(',') : undefined,
        },
      });
      setRecommended(data.slice(0, 8));
    } catch {
      // keep silent
    }
  };

  useEffect(() => {
    let active = true;
    const recent = getRecentlyViewed(user?.id);
    setRecentlyViewed(recent);
    setSelectedInterests(getExplicitInterests(user?.id));

    Promise.all([
      api.get('/categories'),
      api.get('/products/deals'),
      api.get('/products/featured'),
      api.get('/products', { params: { category: 'mobiles', size: 4 } }),
      api.get('/products', { params: { category: 'fashion', size: 4 } }),
    ])
      .then(([catRes, dealRes, featRes, mobRes, fashRes]) => {
        if (!active) return;
        setCategories(catRes.data);
        setDeals(dealRes.data.slice(0, 8));
        setFeatured(featRes.data.slice(0, 8));
        setMobiles(mobRes.data.content);
        setFashion(fashRes.data.content);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    fetchRecommendations(recent);
    return () => {
      active = false;
    };
  }, [user?.id]);

  const handleToggleInterest = (slug) => {
    const updated = toggleExplicitInterest(user?.id, slug);
    setSelectedInterests(updated);
    fetchRecommendations(recentlyViewed);
  };

  const activeInterestSlugs = getTopInterestCategories(user?.id, 3);

  return (
    <div>
      {/* Flipkart-style Category Strip */}
      {categories.length > 0 && (
        <section className="category-bar" aria-label="Product categories">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/products?category=${encodeURIComponent(cat.slug)}`}
              className="category-item"
            >
              <div className="category-img-wrap">
                <img src={cat.imageUrl} alt={cat.name} />
              </div>
              <span>{cat.name}</span>
            </Link>
          ))}
        </section>
      )}

      <HeroCarousel />

      {/* Personalize Your Shopping Interests */}
      {categories.length > 0 && (
        <section className="interest-picker-bar">
          <div className="interest-picker-head">
            <HeartHandshake size={18} color="#2874f0" />
            <div>
              <strong>Customize Your Interests</strong>
              <span>Pick categories you love for tailored product suggestions:</span>
            </div>
          </div>
          <div className="interest-pills">
            {categories.map((cat) => {
              const active = selectedInterests.includes(cat.slug);
              return (
                <button
                  key={cat.id}
                  type="button"
                  className={`interest-pill ${active ? 'active' : ''}`}
                  onClick={() => handleToggleInterest(cat.slug)}
                >
                  {active ? '✓ ' : '+ '}{cat.name}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Trust Badges */}
      <section className="trust-strip">
        <div className="trust-item">
          <div className="trust-icon"><Truck size={18} /></div>
          <div><strong>Free Delivery</strong><span>On orders above ₹499</span></div>
        </div>
        <div className="trust-item">
          <div className="trust-icon"><ShieldCheck size={18} /></div>
          <div><strong>100% Authentic</strong><span>Verified sellers & warranty</span></div>
        </div>
        <div className="trust-item">
          <div className="trust-icon"><RotateCcw size={18} /></div>
          <div><strong>7 Days Replacement</strong><span>Hassle-free returns</span></div>
        </div>
        <div className="trust-item">
          <div className="trust-icon"><Lock size={18} /></div>
          <div><strong>JWT Secure Payments</strong><span>BCrypt-12 & HTTPS ready</span></div>
        </div>
      </section>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Personalized Recommendations Based on User Interests */}
      {recommended.length > 0 && (
        <section className="section-card">
          <div className="section-header">
            <h2 className="section-title">
              <Sparkles size={20} color="#2874f0" />
              {activeInterestSlugs.length > 0 ? 'Recommended For Your Interests' : 'Picked For You'}
            </h2>
            <Link
              to={activeInterestSlugs[0] ? `/products?category=${activeInterestSlugs[0]}` : '/products'}
              className="view-all-btn"
            >
              Explore More <ChevronRight size={15} />
            </Link>
          </div>
          <div className="product-grid">
            {recommended.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <section className="section-card">
          <div className="section-header">
            <h2 className="section-title">
              <History size={20} color="#64748b" />
              Recently Viewed
            </h2>
          </div>
          <div className="product-grid">
            {recentlyViewed.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Deals of the Day */}
      <section className="section-card">
        <div className="section-header">
          <h2 className="section-title">
            <Flame size={20} color="#e53935" />
            Deals of the Day
            <span className="deal-timer">Limited Time Offer</span>
          </h2>
          <Link to="/products?deals=true" className="view-all-btn">
            View All <ChevronRight size={15} />
          </Link>
        </div>
        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : (
          <div className="product-grid">
            {deals.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* Best Smartphones */}
      <section className="section-card">
        <div className="section-header">
          <h2 className="section-title">Best Deals on Smartphones</h2>
          <Link to="/products?category=mobiles" className="view-all-btn">
            View All <ChevronRight size={15} />
          </Link>
        </div>
        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : (
          <div className="product-grid">
            {mobiles.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* Top Rated & Featured */}
      <section className="section-card">
        <div className="section-header">
          <h2 className="section-title">
            <Sparkles size={20} color="#2874f0" />
            Best Sellers & Top Rated
          </h2>
          <Link to="/products?sort=rating" className="view-all-btn">
            View All <ChevronRight size={15} />
          </Link>
        </div>
        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : (
          <div className="product-grid">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* Fashion Picks */}
      {fashion.length > 0 && (
        <section className="section-card">
          <div className="section-header">
            <h2 className="section-title">Trending in Fashion</h2>
            <Link to="/products?category=fashion" className="view-all-btn">
              View All <ChevronRight size={15} />
            </Link>
          </div>
          <div className="product-grid">
            {fashion.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
