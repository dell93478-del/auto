// Business details shown across the site.
// PLACEHOLDERS: replace these with your real business details before going live.
export const SITE = {
  name: 'Autoverse',
  email: 'concierge@autoverse.luxury',
  phone: '+1 (415) 555-0130',
  showrooms: [
    'San Francisco Flagship',
    'Beverly Hills Atelier',
    'New York SoHo Lounge',
    'Munich Engineering Hub',
    'London Mayfair Studio'
  ]
};

export const DEPOSIT = 2500;

export const money = (value) =>
  value == null ? 'Price on request' : `$${Number(value).toLocaleString('en-US')}`;

export const conditionLabel = (condition) => (condition === 'Used' ? 'Pre-owned' : condition);

export const formatDate = (iso) =>
  new Date(iso).toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
