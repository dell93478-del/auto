import { Link } from 'react-router-dom';
import { useCars } from '../hooks/useCars';
import { useAuth } from '../hooks/useAuth';
import { FALLBACK_CARS } from '../services/fallbackData';
import CarCard from '../components/CarCard';

export default function Favourites() {
  const { cars } = useCars();
  const { favouriteIds } = useAuth();
  const saved = (cars.length ? cars : FALLBACK_CARS).filter((c) => favouriteIds.includes(c.id));

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <h1>Saved cars</h1>
          {saved.length > 0 && <p className="muted">{saved.length} saved</p>}
        </div>
      </div>
      {saved.length === 0 ? (
        <div className="empty">
          <h2>No saved cars yet</h2>
          <p className="muted">Select the heart on any car to keep it here.</p>
          <Link to="/cars" className="btn btn-primary">View all cars</Link>
        </div>
      ) : (
        <div className="grid-cars">
          {saved.map((car) => <CarCard key={car.id} car={car} />)}
        </div>
      )}
    </div>
  );
}
