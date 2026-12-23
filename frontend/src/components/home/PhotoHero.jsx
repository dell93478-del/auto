import { Link } from 'react-router-dom';
import { money } from '../../config/site';
import PictureImage from '../PictureImage';

const FEATURED = 'bmw-m5-competition';

// A photo rather than live 3D, so the page opens at once on any computer.
export default function PhotoHero({ cars }) {
  const car = cars.find((c) => c.slug === FEATURED) || cars[0];
  if (!car) return null;
  const s = car.specifications || {};
  const model = car.name.replace(car.brand?.name || '', '').trim();

  return (
    <section className="hero" aria-labelledby="hero-title">
      <PictureImage src={car.images?.[0]?.url} alt={car.name} sizes="100vw" loading="eager" fetchpriority="high" />
      <div className="container hero-copy">
        <div>
          <p className="hero-brand">{car.brand?.name}</p>
          <h1 id="hero-title">{model}</h1>
        </div>
        <div className="hero-foot">
          <p className="num">{s.horsepower} hp. 0–60 mph in {s.zeroToSixty}. From {money(car.price)}.</p>
          <div className="row">
            <Link to="/booking" className="btn btn-light">Book a test drive</Link>
            <Link to={`/configurator/${car.slug}`} className="btn btn-ghost-light">Customize it</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
