import { Suspense, lazy } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useCars } from '../hooks/useCars';
import { FALLBACK_CARS } from '../services/fallbackData';
import { hasInterior, standIn } from '../three/modelUrl';
import { useReadyCabins, useRendered } from '../config/renders';
import RenderedCar from '../components/RenderedCar';
import Loading from '../components/Loading';

const CarViewer = lazy(() => import('../three/CarViewer'));
const HEIGHT = 'clamp(500px, 66vh, 720px)';

export default function InteriorStudio() {
  const { id } = useParams();
  const navigate = useNavigate();
  const cabins = useReadyCabins();
  const { cars, loading } = useCars();
  const options = (cars.length ? cars : FALLBACK_CARS).filter((c) => hasInterior(c) || cabins.includes(c.slug));
  const car = options.find((c) => c.id === id || c.slug === id) || options[0];

  const set = useRendered(car);

  if (loading && !cars.length) return <Loading label="Loading interiors" />;
  if (!car) return null;

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <h1>Look inside</h1>
          <p className="lede">Sit in the driver’s seat, look around, and try different materials.</p>
        </div>
        <div className="chips" role="group" aria-label="Car">
          {options.map((c) => (
            <button type="button" key={c.id} className="chip" aria-pressed={c.id === car.id} onClick={() => navigate(`/interior/${c.slug}`)}>
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {set === undefined ? (
        <div className="placeholder" style={{ height: HEIGHT }}>Loading the interior</div>
      ) : set?.cabin ? (
        <RenderedCar key={car.id} car={car} set={set} color={car.defaultColor} start="inside" height={HEIGHT} />
      ) : (
      <Suspense fallback={<div className="placeholder" style={{ height: HEIGHT }}>Loading 3D view</div>}>
        <CarViewer car={car} selectedColor={car.defaultColor} initialMode="interior" defaultLighting="mountain-road" height={HEIGHT} />
      </Suspense>
      )}

      <div className="section-head" style={{ margin: '36px 0 0', alignItems: 'center' }}>
        <div>
          <h2>{car.name}</h2>
          {standIn(car) && <p className="muted">{standIn(car)}</p>}
          <p className="muted">{car.specifications?.seating} seats, {car.transmission}</p>
        </div>
        <div className="row">
          <Link to={`/configurator/${car.slug}`} className="btn btn-outline">Customize this car</Link>
          <Link to={`/booking?car=${car.id}`} className="btn btn-primary">Book a test drive</Link>
        </div>
      </div>
    </div>
  );
}
