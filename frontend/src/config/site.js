// Your business details are in business.json, which the server uses too. Change them there.
import business from './business.json';

export const SITE = business;
export const DEPOSIT = business.deposit;

export const money = (value) =>
  value == null
    ? 'Price on request'
    : new Intl.NumberFormat(business.locale, { style: 'currency', currency: business.currency, maximumFractionDigits: 0 }).format(value);

export const conditionLabel = (condition) => (condition === 'Used' ? 'Pre-owned' : condition);

const zoneOf = (showroom) => (business.showrooms.find((s) => s.name === showroom) || business.showrooms[0]).timezone;

// Appointments are always shown in the showroom's own time.
export const formatDate = (date, showroom) =>
  new Date(date).toLocaleString(business.locale, {
    timeZone: zoneOf(showroom),
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });

// The moment when a clock at the showroom shows this date and time.
export function showroomTime(date, time, showroom) {
  const wanted = Date.parse(`${date}T${time}:00Z`);
  const clock = (ms) => {
    const p = Object.fromEntries(
      new Intl.DateTimeFormat('en-US', {
        timeZone: zoneOf(showroom), hourCycle: 'h23',
        year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit'
      }).formatToParts(ms).map((x) => [x.type, x.value])
    );
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  };
  let ms = wanted;
  for (let i = 0; i < 2; i += 1) ms += wanted - clock(ms);
  return new Date(ms);
}
