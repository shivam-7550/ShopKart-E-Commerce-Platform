import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api/client';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Truck,
  ShieldCheck,
  RotateCcw,
  Lock,
  Sparkles,
  Tag,
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  Star,
  Headphones,
  Award,
  Zap,
} from 'lucide-react';

const AD_BANNERS = [
  {
    badge: 'MEGA FESTIVAL SALE • LIVE NOW',
    title: 'India’s Biggest Online Shopping Festival',
    subtitle:
      'Flat 20%–70% OFF across Smartphones, Laptops, Fashion, Home Appliances & Beauty. Login to unlock exclusive member prices and extra coupons.',
    ctaPrimary: 'Login to Start Shopping',
    ctaSecondary: 'Create Free Account',
    bg: 'linear-gradient(125deg, #0d2b6b 0%, #2874f0 58%, #3c8cff 100%)',
    img: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1000&q=80',
    tag: 'Extra ₹500 OFF • Code: SHOP500',
  },
  {
    badge: 'TECH UPGRADE CARNIVAL',
    title: 'Upgrade to Flagship Phones & Laptops',
    subtitle:
      'Top brands like Apple, Samsung, OnePlus, HP & Sony with 100% genuine warranty, no-cost EMI feel, and lightning-fast doorstep delivery.',
    ctaPrimary: 'Login for Member Deals',
    ctaSecondary: 'Register Free',
    bg: 'linear-gradient(125deg, #0f172a 0%, #1e3a5f 60%, #2c5282 100%)',
    img: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1000&q=80',
    tag: '10% Instant Discount • Code: SAVE10',
  },
  {
    badge: 'FASHION & LIFESTYLE EDIT',
    title: 'Fresh Looks From Nike, Levi’s & More',
    subtitle:
      'Trendy sneakers, everyday denim, sunglasses, skincare essentials & home makeovers curated for every season with easy 7-day replacement.',
    ctaPrimary: 'Sign In to Explore',
    ctaSecondary: 'Join ShopKart',
    bg: 'linear-gradient(125deg, #5a1238 0%, #a51c48 58%, #d6336c 100%)',
    img: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1000&q=80',
    tag: 'Welcome Bonus ₹100 • Code: WELCOME100',
  },
];

const SHOWCASE_ADS = [
  {
    label: 'Smartphones',
    offer: 'Up to 30% Off',
    desc: '5G flagships & camera powerhouses',
    img: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=700&q=80',
  },
  {
    label: 'Laptops & Work',
    offer: 'Starting ₹12,499',
    desc: 'Sleek ultrabooks, monitors & gear',
    img: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=700&q=80',
  },
  {
    label: 'Fashion & Shoes',
    offer: 'Min. 40% Off',
    desc: 'Sneakers, denim & classic polos',
    img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=80',
  },
  {
    label: 'Audio & Watches',
    offer: 'Up to 75% Off',
    desc: 'ANC headphones, buds & smartwatches',
    img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=80',
  },
  {
    label: 'Home & Living',
    offer: 'Flat 35% Off',
    desc: 'Sofas, mattresses & ergonomic chairs',
    img: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=700&q=80',
  },
  {
    label: 'Appliances',
    offer: 'Save Big Today',
    desc: 'Front-load washers, fridges & air fryers',
    img: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=700&q=80',
  },
];

const BRANDS = ['Apple', 'Samsung', 'OnePlus', 'Sony', 'Nike', "Levi's", 'LG', 'Philips', 'Dell', 'HP', 'Canon', 'JBL'];

const TESTIMONIALS = [
  {
    name: 'Ananya Verma',
    city: 'Lucknow',
    quote: 'Super clean experience and genuine sealed products. Got my headphones delivered in just 2 days with awesome packaging.',
  },
  {
    name: 'Rohan Mehta',
    city: 'Pune',
    quote: 'Love the transparent price breakdown and working coupon codes. Order tracking from placed to delivered feels just like Flipkart.',
  },
  {
    name: 'Sneha Iyer',
    city: 'Bengaluru',
    quote: 'Account security and checkout feel trustworthy and fast. Wishlist + Save for Later makes monthly shopping effortless.',
  },
];

export default function LandingPage() {
  const [slideIdx, setSlideIdx] = useState(0);
  const [contactForm, setContactForm] = useState({ name: '', email: '', phone: '', subject: 'General Inquiry', message: '' });
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [contactSending, setContactSending] = useState(false);
  const [contactError, setContactError] = useState('');

  useEffect(() => {
    const id = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % AD_BANNERS.length);
    }, 5500);
    return () => clearInterval(id);
  }, []);

  const banner = AD_BANNERS[slideIdx];
  const prevSlide = () => setSlideIdx((i) => (i - 1 + AD_BANNERS.length) % AD_BANNERS.length);
  const nextSlide = () => setSlideIdx((i) => (i + 1) % AD_BANNERS.length);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setContactError('');
    setContactSending(true);
    try {
      await api.post('/contact', contactForm);
      setContactSubmitted(true);
      setContactForm({ name: '', email: '', phone: '', subject: 'General Inquiry', message: '' });
    } catch (err) {
      setContactError(getErrorMessage(err, 'Could not send message. Please check your details.'));
    } finally {
      setContactSending(false);
    }
  };

  return (
    <div className="landing-wrap">
      {/* Announcement Strip */}
      <div className="lp-announcement">
        <Sparkles size={14} color="#ffe500" />
        <span>
          <strong>New Member Offer:</strong> Register free today & get flat ₹100 OFF with code{' '}
          <strong className="lp-code">WELCOME100</strong> • Free Delivery above ₹499
        </span>
      </div>

      {/* Hero Advertisement Slider */}
      <section className="lp-hero" style={{ background: banner.bg }}>
        <div className="lp-hero-grid">
          <div className="lp-hero-copy">
            <span className="lp-hero-badge">{banner.badge}</span>
            <h1 className="lp-hero-title">{banner.title}</h1>
            <p className="lp-hero-subtitle">{banner.subtitle}</p>
            <div className="lp-hero-tag">
              <Tag size={14} /> {banner.tag}
            </div>
            <div className="lp-hero-ctas">
              <Link to="/login" className="btn btn-orange btn-lg">
                {banner.ctaPrimary} <ArrowRight size={17} />
              </Link>
              <Link to="/register" className="lp-cta-ghost">
                {banner.ctaSecondary}
              </Link>
            </div>
          </div>
          <div className="lp-hero-media">
            <img src={banner.img} alt={banner.title} />
          </div>
        </div>

        <button type="button" className="hero-nav-btn prev" onClick={prevSlide} aria-label="Previous offer banner">
          <ChevronLeft size={22} />
        </button>
        <button type="button" className="hero-nav-btn next" onClick={nextSlide} aria-label="Next offer banner">
          <ChevronRight size={22} />
        </button>

        <div className="hero-dots">
          {AD_BANNERS.map((b, idx) => (
            <button
              key={b.title}
              type="button"
              className={`hero-dot ${idx === slideIdx ? 'active' : ''}`}
              onClick={() => setSlideIdx(idx)}
              aria-label={`Banner ${idx + 1}`}
            />
          ))}
        </div>
      </section>

      {/* Brand Highlights / Stats Bar */}
      <section className="lp-stats-bar">
        <div className="lp-stat">
          <strong>100%</strong>
          <span>Genuine Branded Products</span>
        </div>
        <div className="lp-stat">
          <strong>500+</strong>
          <span>Pincodes Served Fast</span>
        </div>
        <div className="lp-stat">
          <strong>7 Days</strong>
          <span>Easy Replacement Guarantee</span>
        </div>
        <div className="lp-stat">
          <strong>24×7</strong>
          <span>Dedicated Customer Support</span>
        </div>
      </section>

      {/* Promotional Showcase Ads (No direct product catalog / Add-to-cart before login) */}
      <section id="offers" className="lp-section">
        <div className="lp-section-head">
          <div>
            <span className="lp-eyebrow">EXCLUSIVE ADVERTISEMENTS</span>
            <h2>Discover Top Categories & Festival Offers</h2>
            <p>Sign in or create your free ShopKart account to unlock full catalog pricing, wishlist, and instant checkout.</p>
          </div>
          <Link to="/login" className="btn btn-primary">
            Sign In to Browse <ArrowRight size={15} />
          </Link>
        </div>

        <div className="lp-ad-grid">
          {SHOWCASE_ADS.map((ad) => (
            <Link to="/login" key={ad.label} className="lp-ad-card">
              <div className="lp-ad-img">
                <img src={ad.img} alt={ad.label} loading="lazy" />
                <span className="lp-ad-offer">{ad.offer}</span>
              </div>
              <div className="lp-ad-body">
                <h3>{ad.label}</h3>
                <p>{ad.desc}</p>
                <span className="lp-ad-link">
                  Login to unlock <ArrowRight size={13} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Dual Promotional Poster Ads */}
      <section className="lp-dual-posters">
        <div className="lp-poster" style={{ background: 'linear-gradient(125deg, #1d3557 0%, #2a6f97 100%)' }}>
          <div>
            <span className="lp-poster-chip">LIMITED COUPON</span>
            <h3>Save up to ₹2,000 Extra!</h3>
            <p>Apply <strong>SAVE10</strong> at checkout after signing in and enjoy instant 10% savings across top electronics & lifestyle picks.</p>
            <Link to="/register" className="lp-poster-btn">
              Claim Offer Now <ArrowRight size={14} />
            </Link>
          </div>
          <Zap size={54} className="lp-poster-icon" />
        </div>

        <div className="lp-poster" style={{ background: 'linear-gradient(125deg, #6a0572 0%, #ab1f65 100%)' }}>
          <div>
            <span className="lp-poster-chip">SHOPKART ASSURED</span>
            <h3>Quality Checked. Fast Shipped.</h3>
            <p>Every order is verified for authenticity, packed safely, and tracked live from our warehouse straight to your doorstep.</p>
            <Link to="/login" className="lp-poster-btn">
              Login to Shop <ArrowRight size={14} />
            </Link>
          </div>
          <Award size={54} className="lp-poster-icon" />
        </div>
      </section>

      {/* Trusted Brands Marquee Strip */}
      <section className="lp-brands-card">
        <div className="lp-brands-title">Top Authorized Brands Available Inside</div>
        <div className="lp-brands-row">
          {BRANDS.map((brand) => (
            <span key={brand} className="lp-brand-pill">{brand}</span>
          ))}
        </div>
      </section>

      {/* Why ShopKart */}
      <section id="why-us" className="lp-section">
        <div className="lp-section-head centered">
          <span className="lp-eyebrow">WHY CHOOSE SHOPKART</span>
          <h2>Smart, Safe & Seamless Online Shopping</h2>
        </div>

        <div className="lp-features-grid">
          <div className="lp-feature-card">
            <div className="lp-feature-icon"><Truck size={22} /></div>
            <h3>Free & Fast Delivery</h3>
            <p>Zero delivery fee on orders above ₹499 with real-time order tracking from confirmation to doorstep.</p>
          </div>
          <div className="lp-feature-card">
            <div className="lp-feature-icon"><ShieldCheck size={22} /></div>
            <h3>100% Genuine Quality</h3>
            <p>Carefully curated catalog from trusted sellers with official manufacturer warranty details upfront.</p>
          </div>
          <div className="lp-feature-card">
            <div className="lp-feature-icon"><Lock size={22} /></div>
            <h3>Bank-Grade JWT Security</h3>
            <p>Protected with BCrypt-12 password hashing, stateless JWT authentication, and server-verified pricing.</p>
          </div>
          <div className="lp-feature-card">
            <div className="lp-feature-icon"><RotateCcw size={22} /></div>
            <h3>Easy 7-Day Replacement</h3>
            <p>Simple cancellations and hassle-free replacements so every purchase stays completely worry-free.</p>
          </div>
        </div>
      </section>

      {/* Customer Voices */}
      <section className="lp-section">
        <div className="lp-section-head centered">
          <span className="lp-eyebrow">CUSTOMER LOVE</span>
          <h2>Trusted by Happy Shoppers Across India</h2>
        </div>
        <div className="lp-testimonials">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="lp-testi-card">
              <div className="lp-testi-stars">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} size={14} fill="#f59e0b" color="#f59e0b" />
                ))}
              </div>
              <p>“{t.quote}”</p>
              <div className="lp-testi-author">
                <strong>{t.name}</strong>
                <span>{t.city}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Contact Us Section */}
      <section id="contact" className="lp-contact-section">
        <div className="lp-contact-info">
          <span className="lp-eyebrow" style={{ color: '#ffe500' }}>CONTACT & SUPPORT</span>
          <h2>Need Help? We’re Here for You!</h2>
          <p>
            Have questions about offers, bulk orders, seller partnerships, or account assistance?
            Reach out to our support team anytime — we usually reply within a few hours.
          </p>

          <div className="lp-contact-items">
            <div className="lp-contact-item">
              <span className="lp-contact-icon"><Phone size={18} /></span>
              <div>
                <strong>Customer Helpline</strong>
                <span>+91 1800-102-SHOP (7467)</span>
              </div>
            </div>
            <div className="lp-contact-item">
              <span className="lp-contact-icon"><Mail size={18} /></span>
              <div>
                <strong>Email Support</strong>
                <span>support@shopkart.in</span>
              </div>
            </div>
            <div className="lp-contact-item">
              <span className="lp-contact-icon"><MapPin size={18} /></span>
              <div>
                <strong>Head Office</strong>
                <span>Outer Ring Road, Bengaluru, Karnataka 560103</span>
              </div>
            </div>
            <div className="lp-contact-item">
              <span className="lp-contact-icon"><Clock size={18} /></span>
              <div>
                <strong>Support Hours</strong>
                <span>Mon – Sun, 8:00 AM – 10:00 PM IST</span>
              </div>
            </div>
          </div>

          <div className="lp-contact-note">
            <Headphones size={16} />
            <span>For order-specific support, please sign in to your ShopKart account.</span>
          </div>
        </div>

        <div className="lp-contact-form-card">
          {contactSubmitted ? (
            <div className="lp-contact-success">
              <CheckCircle2 size={46} color="#16a34a" />
              <h3>Message Sent Successfully!</h3>
              <p>Thank you for contacting ShopKart. Our support team will get back to you shortly.</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setContactSubmitted(false)}
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit}>
              <h3 style={{ fontSize: 19, fontWeight: 800, marginBottom: 4 }}>Send us a Message</h3>
              <p style={{ fontSize: 13.5, color: '#64748b', marginBottom: 16 }}>
                Fill out the form below and we’ll respond as soon as possible.
              </p>

              {contactError && <div className="alert alert-error">{contactError}</div>}

              <div className="grid-2">
                <div className="form-field">
                  <label className="form-label" htmlFor="c-name">Full Name</label>
                  <input
                    id="c-name"
                    type="text"
                    className="form-input"
                    placeholder="Your name"
                    required
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="c-phone">Phone Number</label>
                  <input
                    id="c-phone"
                    type="tel"
                    className="form-input"
                    placeholder="10-digit mobile"
                    maxLength={10}
                    value={contactForm.phone}
                    onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value.replace(/\D/g, '') })}
                  />
                </div>
              </div>

              <div className="grid-2">
                <div className="form-field">
                  <label className="form-label" htmlFor="c-email">Email Address</label>
                  <input
                    id="c-email"
                    type="email"
                    className="form-input"
                    placeholder="you@example.com"
                    required
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="c-subject">Topic</label>
                  <select
                    id="c-subject"
                    className="form-select"
                    value={contactForm.subject}
                    onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                  >
                    <option>General Inquiry</option>
                    <option>Offers & Coupons</option>
                    <option>Sell With ShopKart</option>
                    <option>Bulk / Corporate Order</option>
                    <option>Feedback</option>
                  </select>
                </div>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="c-msg">Message</label>
                <textarea
                  id="c-msg"
                  rows={4}
                  className="form-textarea"
                  placeholder="How can we help you today?"
                  required
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                />
              </div>

              <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={contactSending}>
                <Send size={16} /> {contactSending ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Bottom CTA Strip */}
      <section className="lp-final-cta">
        <div>
          <h2>Ready to Explore Thousands of Deals?</h2>
          <p>Login or sign up in seconds to unlock the complete ShopKart shopping store.</p>
        </div>
        <div className="lp-final-cta-btns">
          <Link to="/login" className="btn btn-orange btn-lg">
            Login Now
          </Link>
          <Link to="/register" className="btn btn-outline btn-lg" style={{ background: '#fff' }}>
            Create Free Account
          </Link>
        </div>
      </section>
    </div>
  );
}
