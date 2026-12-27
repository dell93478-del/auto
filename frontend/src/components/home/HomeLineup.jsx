import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { conditionLabel, money } from '../../config/site';
import PictureImage from '../PictureImage';

const short = (car) => car.name.replace(car.brand?.name || '', '').trim();

// Every car as one big list. Pointing at (or tabbing to) a name fills the screen with that car.
export default function HomeLineup({ cars }) {
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState([0]);
  const list = cars.slice(0, 6);
  const car = list[active] || list[0];

  const show = (i) => {
    setActive(i);
    setSeen((prev) => (prev.includes(i) ? prev : [...prev, i]));
  };

  return (
    <section className="lineup-wall" aria-labelledby="lineup-wall-title">
      <div className="lineup-photos" aria-hidden="true">
        {list.map((c, i) =>
          seen.includes(i) ? (
            <div key={c.id} className={i === active ? 'is-active' : ''} data-car-photo={i === active ? c.slug : undefined}>
              <PictureImage src={c.images?.[0]?.url} alt="" sizes="100vw" />
            </div>
          ) : null
        )}
      </div>

      <div className="container lineup-inner">
        <h2 id="lineup-wall-title">In the showroom now</h2>
        <ul className="lineup-names">
          {list.map((c, i) => (
            <li key={c.id}>
              <Link
                to={`/cars/${c.slug}`}
                className={i === active ? 'is-active' : ''}
                onMouseEnter={() => show(i)}
                onFocus={() => show(i)}
              >
                <span className="lineup-photo" data-car-photo={c.slug}><PictureImage src={c.images?.[0]?.url} alt="" sizes="100vw" /></span>
                <span className="lineup-make">{c.brand?.name}</span>
                <span className="lineup-model">{short(c)}</span>
                <span className="lineup-price num">{money(c.price)}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="lineup-foot">
          <p className="num">
            {car.year}, {conditionLabel(car.condition).toLowerCase()}. {car.specifications?.horsepower} hp, 0–60 mph in{' '}
            {car.specifications?.zeroToSixty}, {car.specifications?.topSpeed} top speed.
          </p>
          <Link to="/cars" className="btn btn-ghost-light">View all cars <ArrowRight size={17} /></Link>
        </div>
      </div>
    </section>
  );
}
