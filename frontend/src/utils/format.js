export function formatINR(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDate(isoString) {
  if (!isoString) return '';
  return new Date(isoString).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(isoString) {
  if (!isoString) return '';
  return new Date(isoString).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getDeliveryDate(daysToAdd = 3) {
  const d = new Date();
  d.setDate(d.getDate() + daysToAdd);
  return d.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export const ORDER_STEPS = ['PLACED', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED'];

export const STATUS_COLORS = {
  PLACED: { bg: '#e8f0fe', text: '#1967d2' },
  CONFIRMED: { bg: '#e6f4ea', text: '#137333' },
  PACKED: { bg: '#fef7e0', text: '#b06000' },
  SHIPPED: { bg: '#e4f7fb', text: '#007b83' },
  DELIVERED: { bg: '#e6f4ea', text: '#137333' },
  CANCELLED: { bg: '#fce8e6', text: '#c5221f' },
};
