import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { money } from '../../config/site';
import { resolveModelUrl } from '../../three/modelUrl';
import CarStage from '../CarStage';

const HEIGHT = 'clamp(420px, 43vw, 640px)';

export default function HomeStudio({ cars }) {
  const options = useMemo(() => cars.filter((c) => resolveModelUrl(c)), [cars]);
  const [slug, setSlug] = useState('porsche-911-carrera');
  const car = options.find((c) => c.slug === slug) || options[0];
  const [color, setColor] = useState(car?.defaultColor);
  const [in3D, setIn3D] = useState(false);

  if (!car) return null;
  const paint = car.colors?.find((c) => c.hex === color) || car.colors?.[0];
  const query = `color=${encodeURIComponent(color)}`;

  return (
    <section className="section home-studio" aria-labelledby="studio-title">
      <div className="container">
        <div className="section-head">
          <div>
            <h2 id="studio-title">See it from every side</h2>
            <p className="lede">Open the 3D view to turn the car, or choose a paint to see it change.</p>
          </div>
        </div>

        <div className="studio">
          <CarStage car={car} color={color} onSelectColor={setColor} height={HEIGHT} open={in3D} onOpen={() => setIn3D(true)} />

          <div className="options">
            <div className="pick" role="group" aria-label="Car">
              {options.map((c) => (
                <button
                  type="button"
                  key={c.id}
                  aria-pressed={c.id === car.id}
                  onClick={() => {
                    setSlug(c.slug);
                    setColor(c.defaultColor);
                  }}
                >
                  <span>{c.name}</span>
                  <span className="num">{money(c.price)}</span>
                </button>
              ))}
            </div>

            <fieldset>
              <legend>Paint: {paint?.name}</legend>
              <div className="chips">
                {(car.colors || []).map((c) => (
                  <button type="button" key={c.hex} className="chip" aria-pressed={c.hex === color} onClick={() => { setColor(c.hex); setIn3D(true); }}>
                    <span className="swatch" style={{ background: c.hex }} />
                    {c.name}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="row">
              <Link to={`/configurator/${car.slug}?${query}`} className="btn btn-primary">Customize</Link>
              <Link to={`/cars/${car.slug}`} className="btn btn-outline">View details</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
