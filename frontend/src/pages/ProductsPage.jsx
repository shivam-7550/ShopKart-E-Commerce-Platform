import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, SearchX, X, Sparkles } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { getTopInterestCategories } from '../utils/interests';
import ProductCard from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/ProductSkeleton';

const PRICE_PRESETS = [
  { label: 'Under ₹1,000', min: '', max: '1000' },
  { label: '₹1,000 – ₹5,000', min: '1000', max: '5000' },
  { label: '₹5,000 – ₹25,000', min: '5000', max: '25000' },
  { label: '₹25,000 – ₹60,000', min: '25000', max: '60000' },
  { label: 'Above ₹60,000', min: '60000', max: '' },
];

export default function ProductsPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [data, setData] = useState({ content: [], page: 0, totalElements: 0, totalPages: 0 });
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const category = searchParams.get('category') || '';
  const q = searchParams.get('q') || '';
  const brand = searchParams.get('brand') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const minRating = searchParams.get('minRating') || '';
  const minDiscount = searchParams.get('minDiscount') || '';
  const inStock = searchParams.get('inStock') === 'true';
  const assured = searchParams.get('assured') === 'true';
  const deals = searchParams.get('deals') === 'true';
  const sort = searchParams.get('sort') || 'relevance';
  const page = Number(searchParams.get('page') || 0);

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    api
      .get('/products/brands', { params: category ? { category } : {} })
      .then((res) => setBrands(res.data))
      .catch(() => {});
  }, [category]);

  useEffect(() => {
    const topCats = getTopInterestCategories(user?.id, 3);
    api
      .get('/products/recommendations', {
        params: { categories: topCats.length ? topCats.join(',') : undefined },
      })
      .then((res) => setRecommended((res.data || []).slice(0, 4)))
      .catch(() => {});
  }, [user?.id]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .get('/products', {
        params: {
          category: category || undefined,
          q: q || undefined,
          brand: brand || undefined,
          minPrice: minPrice || undefined,
          maxPrice: maxPrice || undefined,
          minRating: minRating || undefined,
          minDiscount: minDiscount || undefined,
          inStock: inStock || undefined,
          assured: assured || undefined,
          deals: deals || undefined,
          sort,
          page,
          size: 12,
        },
      })
      .then((res) => {
        if (active) setData(res.data);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [category, q, brand, minPrice, maxPrice, minRating, minDiscount, inStock, assured, deals, sort, page]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value === '' || value === false || value === null) next.delete(key);
    else next.set(key, String(value));
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const applyPricePreset = (min, max) => {
    const next = new URLSearchParams(searchParams);
    if (min) next.set('minPrice', min);
    else next.delete('minPrice');
    if (max) next.set('maxPrice', max);
    else next.delete('maxPrice');
    next.delete('page');
    setSearchParams(next);
  };

  const clearFilters = () => setSearchParams(q ? { q } : {});

  const activeChips = [];
  if (category) activeChips.push({ key: 'category', label: `Category: ${category}` });
  if (brand) activeChips.push({ key: 'brand', label: `Brand: ${brand}` });
  if (minPrice || maxPrice) {
    activeChips.push({
      key: 'price',
      label: `Price: ${minPrice ? `₹${minPrice}` : '₹0'} – ${maxPrice ? `₹${maxPrice}` : 'Any'}`,
      onClear: () => applyPricePreset('', ''),
    });
  }
  if (minRating) activeChips.push({ key: 'minRating', label: `${minRating}★ & above` });
  if (minDiscount) activeChips.push({ key: 'minDiscount', label: `${minDiscount}%+ Off` });
  if (inStock) activeChips.push({ key: 'inStock', label: 'In Stock Only' });
  if (assured) activeChips.push({ key: 'assured', label: 'ShopKart Assured' });
  if (deals) activeChips.push({ key: 'deals', label: 'Deals of the Day' });

  return (
    <div>
      <div className="catalog-layout">
        <aside className="filter-sidebar">
          <div className="filter-title-row">
            <span style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 800, fontSize: 16 }}>
              <SlidersHorizontal size={17} /> Filters
            </span>
            <button
              type="button"
              onClick={clearFilters}
              style={{ background: 'none', border: 'none', color: '#2874f0', fontWeight: 700, fontSize: 12 }}
            >
              CLEAR ALL
            </button>
          </div>

          <div className="filter-group">
            <label className="filter-label">Category</label>
            <select
              className="filter-select"
              value={category}
              onChange={(e) => updateParam('category', e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label className="filter-label">Brand</label>
            <select
              className="filter-select"
              value={brand}
              onChange={(e) => updateParam('brand', e.target.value)}
            >
              <option value="">All Brands</option>
              {brands.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label className="filter-label">Price Range (₹)</label>
            <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <input
                type="number"
                className="filter-input"
                placeholder="Min"
                min="0"
                value={minPrice}
                onChange={(e) => updateParam('minPrice', e.target.value)}
              />
              <input
                type="number"
                className="filter-input"
                placeholder="Max"
                min="0"
                value={maxPrice}
                onChange={(e) => updateParam('maxPrice', e.target.value)}
              />
            </div>
            <div className="price-presets">
              {PRICE_PRESETS.map((pr) => {
                const isActive = minPrice === pr.min && maxPrice === pr.max;
                return (
                  <button
                    key={pr.label}
                    type="button"
                    className={`price-preset-btn ${isActive ? 'active' : ''}`}
                    onClick={() => applyPricePreset(isActive ? '' : pr.min, isActive ? '' : pr.max)}
                  >
                    {pr.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="filter-group">
            <label className="filter-label">Discount</label>
            <select
              className="filter-select"
              value={minDiscount}
              onChange={(e) => updateParam('minDiscount', e.target.value)}
            >
              <option value="">Any Discount</option>
              <option value="50">50% or more</option>
              <option value="30">30% or more</option>
              <option value="20">20% or more</option>
              <option value="10">10% or more</option>
            </select>
          </div>

          <div className="filter-group">
            <label className="filter-label">Customer Ratings</label>
            <select
              className="filter-select"
              value={minRating}
              onChange={(e) => updateParam('minRating', e.target.value)}
            >
              <option value="">Any Rating</option>
              <option value="4.5">4.5★ & above</option>
              <option value="4">4.0★ & above</option>
              <option value="3">3.0★ & above</option>
            </select>
          </div>

          <div className="filter-group" style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, cursor: 'pointer' }}>
              <input type="checkbox" checked={assured} onChange={(e) => updateParam('assured', e.target.checked)} />
              <strong>ShopKart Assured Only</strong>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, cursor: 'pointer' }}>
              <input type="checkbox" checked={inStock} onChange={(e) => updateParam('inStock', e.target.checked)} />
              <strong>Exclude Out of Stock</strong>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, cursor: 'pointer' }}>
              <input type="checkbox" checked={deals} onChange={(e) => updateParam('deals', e.target.checked)} />
              <strong>Deals of the Day only</strong>
            </label>
          </div>
        </aside>

        <section className="section-card">
          <div className="sort-bar">
            <div style={{ fontWeight: 700, marginRight: 10 }}>
              {q ? `Results for "${q}"` : category ? category.replace('-', ' ').toUpperCase() : 'All Products'}{' '}
              <span style={{ color: '#878787', fontWeight: 500, fontSize: 12.5 }}>
                ({data.totalElements} items)
              </span>
            </div>
            <span style={{ fontWeight: 700, fontSize: 13, marginLeft: 'auto' }}>Sort By:</span>
            {[
              ['relevance', 'Popularity'],
              ['price_asc', 'Price -- Low to High'],
              ['price_desc', 'Price -- High to Low'],
              ['discount_desc', 'Discount -- High to Low'],
              ['rating', 'Top Rated'],
              ['newest', 'Newest First'],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`sort-tab ${sort === key ? 'active' : ''}`}
                onClick={() => updateParam('sort', key)}
              >
                {label}
              </button>
            ))}
          </div>

          {activeChips.length > 0 && (
            <div className="active-chips-bar">
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  className="active-filter-chip"
                  onClick={() => (chip.onClear ? chip.onClear() : updateParam(chip.key, ''))}
                >
                  {chip.label} <X size={12} />
                </button>
              ))}
            </div>
          )}

          {error && <div className="alert alert-error" style={{ margin: 16 }}>{error}</div>}

          {loading ? (
            <ProductGridSkeleton count={8} />
          ) : data.content.length === 0 ? (
            <div className="empty-state" style={{ boxShadow: 'none' }}>
              <SearchX size={48} color="#9ba5b4" style={{ margin: '0 auto' }} />
              <h3>Sorry, no products found!</h3>
              <p>Try clearing some filters or searching with a different keyword.</p>
              <button type="button" className="btn btn-primary" onClick={clearFilters}>
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="product-grid">
                {data.content.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>

              {data.totalPages > 1 && (
                <div className="pagination">
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    disabled={page <= 0}
                    onClick={() => updateParam('page', page - 1)}
                  >
                    Previous
                  </button>
                  <span style={{ fontSize: 13.5, fontWeight: 600 }}>
                    Page {page + 1} of {data.totalPages}
                  </span>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    disabled={page + 1 >= data.totalPages}
                    onClick={() => updateParam('page', page + 1)}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* Personalized Suggestions Strip */}
      {recommended.length > 0 && (
        <section className="section-card" style={{ marginTop: 16 }}>
          <div className="section-header">
            <h2 className="section-title">
              <Sparkles size={19} color="#2874f0" /> Suggested Based on Your Interests
            </h2>
          </div>
          <div className="product-grid">
            {recommended.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
