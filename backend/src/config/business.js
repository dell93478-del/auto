// The business details live in one file, shared with the website: frontend/src/config/business.json
const business = require('../../../frontend/src/config/business.json');

const showroom = (name) => business.showrooms.find((s) => s.name === name) || null;

const formatWhen = (date, showroomName) =>
  new Intl.DateTimeFormat(business.locale, {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit',
    timeZone: showroom(showroomName)?.timezone || business.showrooms[0].timezone,
    timeZoneName: 'short'
  }).format(new Date(date));

const money = (value) =>
  new Intl.NumberFormat(business.locale, { style: 'currency', currency: business.currency, maximumFractionDigits: 0 }).format(value);

const siteUrl = () => (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, '');

module.exports = { business, showroom, formatWhen, money, siteUrl };
