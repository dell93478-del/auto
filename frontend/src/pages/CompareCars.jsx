import { Link } from 'react-router-dom';
import { useCars } from '../hooks/useCars';
import { FALLBACK_CARS } from '../services/fallbackData';
import { useCart } from '../context/CartContext';
import { conditionLabel, money } from '../config/site';
import PictureImage from '../components/PictureImage';

const ROWS = [
  ['Price', (c) => money(c.price)],
  ['Year', (c) => c.year],
  ['Condition', (c) => conditionLabel(c.condition)],
  ['Body style', (c) => c.category?.name],
  ['Engine', (c) => c.specifications?.engine],
  ['Power', (c) => `${c.specifications?.horsepower} hp`],
  ['Torque', (c) => c.specifications?.torque],
  ['0–60 mph', (c) => c.specifications?.zeroToSixty],
  ['Top speed', (c) => c.specifications?.topSpeed],
  ['Drivetrain', (c) => c.specifications?.drivetrain],
  ['Transmission', (c) => c.transmission],
  ['Seats', (c) => c.specifications?.seating]
];

export default function CompareCars() {
  const { cars } = useCars();
  const fleet = cars.length ? cars : FALLBACK_CARS;
  const { compareIds, toggleCompare } = useCart();
  const selected = compareIds.map((id) => fleet.find((c) => c.id === id)).filter(Boolean);

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <h1>Compare cars</h1>
          <p className="lede">Choose up to three. Adding a fourth replaces the first.</p>
        </div>
      </div>

      <div className="chips" role="group" aria-label="Cars to compare" style={{ marginBottom: 40 }}>
        {fleet.map((car) => (
          <button type="button" key={car.id} className="chip" aria-pressed={compareIds.includes(car.id)} onClick={() => toggleCompare(car.id)}>
            {car.name}
          </button>
        ))}
      </div>

      {selected.length === 0 ? (
        <div className="empty">
          <h2>Nothing to compare yet</h2>
          <p className="muted">Pick two or three cars above to see them side by side.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table compare" style={{ tableLayout: 'fixed', minWidth: 140 + selected.length * 220 }}>
            <colgroup>
              <col style={{ width: 140 }} />
              {selected.map((c) => <col key={c.id} />)}
            </colgroup>
            <thead>
              <tr>
                <th scope="col"><span className="small">Specification</span></th>
                {selected.map((car) => (
                  <th scope="col" key={car.id} style={{ color: 'var(--ink)', verticalAlign: 'top' }}>
                    <PictureImage
                      src={car.images?.[0]?.url}
                      alt=""
                      sizes="33vw"
                      style={{ width: '100%', aspectRatio: '16 / 10', objectFit: 'cover', borderRadius: 4, marginBottom: 14 }}
                    />
                    <h2 style={{ fontSize: '1.125rem', lineHeight: 1.3, marginBottom: 6 }}>
                      <Link to={`/cars/${car.slug}`}>{car.name}</Link>
                    </h2>
                    <button type="button" className="link small" aria-label={`Remove ${car.name}`} onClick={() => toggleCompare(car.id)}>
                      Remove
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([label, get]) => (
                <tr key={label}>
                  <th scope="row" className="muted" style={{ fontWeight: 400 }}>{label}</th>
                  {selected.map((car) => <td key={car.id}>{get(car) || 'n/a'}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
