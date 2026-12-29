import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';

const SLIDES = [
  {
    kicker: 'Big Savings Days Live',
    title: 'iPhone 15 & Flagship 5G Smartphones',
    subtitle: 'Grab up to 25% off, instant exchange bonus & extra ₹500 off with coupon SHOP500.',
    cta: 'Shop Mobiles',
    to: '/products?category=mobiles',
    bg: 'linear-gradient(120deg, #1a3b8e 0%, #2874f0 60%, #4b91ff 100%)',
    img: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=900&q=80',
  },
  {
    kicker: 'Top Electronics Carnival',
    title: 'MacBook Air M3 & Pro Laptops',
    subtitle: 'Power up work and gaming with verified warranty and fast Pan-India delivery.',
    cta: 'Explore Electronics',
    to: '/products?category=electronics',
    bg: 'linear-gradient(120deg, #141e30 0%, #243b55 100%)',
    img: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80',
  },
  {
    kicker: 'Audio & Fashion Fest',
    title: 'Sony ANC, Nike & Levi’s Best Sellers',
    subtitle: 'Use code SAVE10 for 10% instant discount (up to ₹2,000) at checkout.',
    cta: 'View Deals',
    to: '/products?deals=true',
    bg: 'linear-gradient(120deg, #5d1b49 0%, #b7214c 100%)',
    img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
  },
];

export default function HeroCarousel() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const slide = SLIDES[index];
  const prev = () => setIndex((i) => (i - 1 + SLIDES.length) % SLIDES.length);
  const next = () => setIndex((i) => (i + 1) % SLIDES.length);

  return (
    <div className="hero-carousel" style={{ background: slide.bg }}>
      <div className="hero-slide">
        <div>
          <span className="hero-kicker">{slide.kicker}</span>
          <h1 className="hero-title">{slide.title}</h1>
          <p className="hero-subtitle">{slide.subtitle}</p>
          <Link to={slide.to} className="hero-cta">
            {slide.cta} <ArrowRight size={16} />
          </Link>
        </div>
        <div className="hero-img-box">
          <img src={slide.img} alt={slide.title} />
        </div>
      </div>

      <button type="button" className="hero-nav-btn prev" onClick={prev} aria-label="Previous banner">
        <ChevronLeft size={22} />
      </button>
      <button type="button" className="hero-nav-btn next" onClick={next} aria-label="Next banner">
        <ChevronRight size={22} />
      </button>

      <div className="hero-dots">
        {SLIDES.map((s, idx) => (
          <button
            key={s.title}
            type="button"
            className={`hero-dot ${idx === index ? 'active' : ''}`}
            onClick={() => setIndex(idx)}
            aria-label={`Slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
