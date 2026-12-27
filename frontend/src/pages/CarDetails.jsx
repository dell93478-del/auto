import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Heart } from 'lucide-react';
import { carService } from '../services/carService';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../context/CartContext';
import { resolveModelUrl } from '../three/modelUrl';
import { conditionLabel, money } from '../config/site';
import Loading from '../components/Loading';
import { useRendered } from '../config/renders';
import CarStage from '../components/CarStage';
import PictureImage from '../components/PictureImage';

const HEIGHT = 'clamp(420px, 43vw, 640px)';

export default function CarDetails() {
  const { id } = useParams();
  const { favouriteIds, toggleFavourite } = useAuth();
  const { compareIds, toggleCompare } = useCart();
  const [car, setCar] = useState(() => carService.instantCar(id));
  const [color, setColor] = useState('');
  const [in3D, setIn3D] = useState(false);
  const pictures = useRendered(car);
  const [loading, setLoading] = useState(!car);

  useEffect(() => {
    let active = true;
    const now = carService.instantCar(id);
    setCar(now);
    setColor(now?.defaultColor || '');
    setLoading(!now);
    carService
      .getCarById(id)
      .then((data) => {
        if (!active) return;
        setCar(data);
        // Keep a color that was picked while waiting.
        setColor((picked) => picked || data?.defaultColor || data?.colors?.[0]?.hex || '');
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (car) document.title = `${car.name} | Autoverse`;
  }, [car]);

  if (loading) return <Loading label="Loading car" />;
  if (!car) {
    return (
      <div className="container page">
        <div className="empty">
          <h1>We couldn’t find that car</h1>
          <p className="lede">It may have been sold or removed.</p>
          <Link to="/cars" className="btn btn-primary">View all cars</Link>
        </div>
      </div>
    );
  }

  const specs = car.specifications || {};
  const saved = favouriteIds.includes(car.id);
  const compared = compareIds.includes(car.id);
  const paint = car.colors?.find((c) => c.hex === color) || car.colors?.[0];
  const has3D = Boolean(resolveModelUrl(car)) || Boolean(pictures);
  const photo = car.images?.[0]?.url;
  const rows = [
    ['Engine', specs.engine],
    ['Power', specs.horsepower && `${specs.horsepower} hp`],
    ['Torque', specs.torque],
    ['0–60 mph', specs.zeroToSixty],
    ['Top speed', specs.topSpeed],
    ['Transmission', car.transmission],
    ['Drivetrain', specs.drivetrain],
    [/electric/i.test(car.fuelType || '') ? 'Range' : 'Fuel consumption', specs.rangeOrMpg],
    ['Seats', specs.seating],
    ['Mileage', car.mileage],
    ['Length', specs.lengthMm && `${specs.lengthMm.toLocaleString('en-US')} mm`],
    ['Weight', specs.weightKg && `${specs.weightKg.toLocaleString('en-US')} kg`]
  ].filter(([, value]) => value);

  return (
    <>
      <div className="container" style={{ paddingBlock: '24px var(--section)' }}>
        <div className="crumb">
          <Link to="/cars" className="row small" style={{ gap: 8, minHeight: 44 }}>
            <ArrowLeft size={16} /> All cars
          </Link>
          <div className="row">
            <label className="check small" style={{ alignItems: 'center' }}>
              <input type="checkbox" checked={compared} onChange={() => toggleCompare(car.id)} />
              Compare
            </label>
            <button type="button" className="btn btn-outline btn-sm" aria-pressed={saved} onClick={() => toggleFavourite(car.id)}>
              <Heart size={16} fill={saved ? 'currentColor' : 'none'} />
              {saved ? 'Saved' : 'Save'}
            </button>
          </div>
        </div>

        <div className="detail">
          {has3D ? (
            <CarStage car={car} color={color} onSelectColor={setColor} height={HEIGHT} open={in3D} onOpen={() => setIn3D(true)} />
          ) : (
            <div className="car-photo" data-car-photo={car.slug} style={{ aspectRatio: 'auto', height: HEIGHT }}>
              <PictureImage src={photo} alt={car.name} sizes="(max-width: 1120px) 100vw, 65vw" loading="eager" />
            </div>
          )}

          <aside className="detail-aside">
            <div>
              <p className="muted" style={{ marginBottom: 8 }}>{car.year}, {conditionLabel(car.condition)}</p>
              <h1>{car.name}</h1>
              <p className="lede" style={{ marginTop: 14 }}>{car.tagline}</p>
            </div>

            <div className="price-row">
              <strong className="num">{money(car.price)}</strong>
              <span className={`status ${car.available ? '' : 'is-off'}`}>{car.available ? 'In stock' : 'To order'}</span>
            </div>

            {car.colors?.length > 0 && (
              <fieldset>
                <legend>Paint: {paint?.name}</legend>
                <div className="chips">
                  {car.colors.map((c) => (
                    <button type="button" key={c.hex} className="chip" aria-pressed={c.hex === color} onClick={() => { setColor(c.hex); setIn3D(has3D); }}>
                      <span className="swatch" style={{ background: c.hex }} />
                      {c.name}
                    </button>
                  ))}
                </div>
                {!has3D && <p className="small muted" style={{ marginTop: 10 }}>The photo shows {car.colors[0].name}.</p>}
              </fieldset>
            )}

            <div style={{ display: 'grid', gap: 10 }}>
              <Link to={`/booking?car=${car.id}&color=${encodeURIComponent(color)}`} className="btn btn-primary btn-block">
                Book a test drive
              </Link>
              <Link to={`/configurator/${car.slug}?color=${encodeURIComponent(color)}`} className="btn btn-outline btn-block">
                Customize this car
              </Link>
            </div>
          </aside>
        </div>
      </div>

      <section className="section is-surface" aria-labelledby="spec-title">
        <div className="container">
          <div className="section-head"><div><h2 id="spec-title">Specifications</h2></div></div>
          <dl className="spec-list">
            {rows.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd className="num">{value}</dd></div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section container split">
        <div>
          <h2>About this car</h2>
          <p className="lede">{car.description}</p>
        </div>
        <PictureImage src={photo} alt={car.name} sizes="(max-width: 768px) 100vw, 50vw" />
      </section>
    </>
  );
}
