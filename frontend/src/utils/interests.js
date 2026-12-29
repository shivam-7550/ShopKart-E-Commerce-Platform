const MAX_RECENT = 8;

function keyFor(prefix, userId) {
  return `${prefix}_${userId || 'guest'}`;
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function getExplicitInterests(userId) {
  return readJson(keyFor('shopkart_interests', userId), []);
}

export function toggleExplicitInterest(userId, categorySlug) {
  const current = getExplicitInterests(userId);
  const exists = current.includes(categorySlug);
  const next = exists ? current.filter((c) => c !== categorySlug) : [...current, categorySlug];
  localStorage.setItem(keyFor('shopkart_interests', userId), JSON.stringify(next));
  return next;
}

export function getCategoryScores(userId) {
  return readJson(keyFor('shopkart_cat_scores', userId), {});
}

export function recordInterestSignal(userId, categorySlug, weight = 1) {
  if (!categorySlug) return;
  const scores = getCategoryScores(userId);
  scores[categorySlug] = (scores[categorySlug] || 0) + weight;
  localStorage.setItem(keyFor('shopkart_cat_scores', userId), JSON.stringify(scores));
}

export function getTopInterestCategories(userId, limit = 3) {
  const explicit = getExplicitInterests(userId);
  const scores = getCategoryScores(userId);
  const autoSorted = Object.entries(scores)
    .sort((a, b) => b[1] - a[1])
    .map(([slug]) => slug);

  const combined = [...explicit];
  for (const slug of autoSorted) {
    if (!combined.includes(slug)) combined.push(slug);
  }
  return combined.slice(0, limit);
}

export function getRecentlyViewed(userId) {
  return readJson(keyFor('shopkart_recent', userId), []);
}

export function recordRecentlyViewed(userId, product) {
  if (!product?.id) return;
  const summary = {
    id: product.id,
    title: product.title,
    brand: product.brand,
    price: product.price,
    mrp: product.mrp,
    discountPercent: product.discountPercent,
    stock: product.stock,
    thumbnailUrl: product.thumbnailUrl,
    categoryName: product.categoryName,
    categorySlug: product.categorySlug,
    rating: product.rating,
    reviewCount: product.reviewCount,
    assured: product.assured,
    dealOfTheDay: product.dealOfTheDay,
  };
  const prev = getRecentlyViewed(userId).filter((p) => p.id !== product.id);
  const next = [summary, ...prev].slice(0, MAX_RECENT);
  localStorage.setItem(keyFor('shopkart_recent', userId), JSON.stringify(next));
  if (product.categorySlug) {
    recordInterestSignal(userId, product.categorySlug, 2);
  }
}
