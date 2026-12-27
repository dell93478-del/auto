import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../context/CartContext';
import { conditionLabel, money } from '../config/site';
import PictureImage from './PictureImage';

export default function CarCard({ car }) {
  const { favouriteIds, toggleFavourite } = useAuth();
  const { compareIds, toggleCompare } = useCart();
  const saved = favouriteIds.includes(car.id);
  const compared = compareIds.includes(car.id);
  const href = `/cars/${car.slug}`;
  const specs = car.specifications || {};

  return (
    <article className="car">
      <div className="car-photo" data-car-photo={car.slug}>
        <Link to={href} tabIndex={-1} aria-hidden="true">
          <PictureImage
            src={car.images?.[0]?.url}
            alt=""
            sizes="(max-width: 768px) 100vw, (max-width: 1120px) 50vw, 36vw"
          />
        </Link>
        <button
          type="button"
          className="car-save"
          aria-label={`${saved ? 'Remove' : 'Save'} ${car.name}`}
          aria-pressed={saved}
          onClick={() => toggleFavourite(car.id)}
        >
          <Heart size={19} strokeWidth={1.8} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="car-head">
        <h3><Link to={href}>{car.name}</Link></h3>
        <p className="car-meta">
          {[car.year, conditionLabel(car.condition), car.mileage].filter(Boolean).join(', ')}
        </p>
      </div>

      <dl className="car-specs">
        <div><dt>Power</dt><dd>{specs.horsepower ? `${specs.horsepower} hp` : 'n/a'}</dd></div>
        <div><dt>0–60 mph</dt><dd>{specs.zeroToSixty || 'n/a'}</dd></div>
        <div><dt>Top speed</dt><dd>{specs.topSpeed || 'n/a'}</dd></div>
      </dl>

      <div className="car-foot">
        <span className="car-price num">{money(car.price)}</span>
        <label className="check">
          <input type="checkbox" checked={compared} onChange={() => toggleCompare(car.id)} />
          Compare
        </label>
      </div>
      <div className="car-actions">
        <Link to={`/configurator/${car.slug}`} className="btn btn-primary btn-sm">Customize</Link>
        <Link to={href} className="btn btn-outline btn-sm">View details</Link>
      </div>
    </article>
  );
}
