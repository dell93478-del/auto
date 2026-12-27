import { Suspense, lazy } from 'react';
import { Rotate3d } from 'lucide-react';
import { useRendered } from '../config/renders';
import RenderedCar from './RenderedCar';
import PictureImage from './PictureImage';

const CarViewer = lazy(() => import('../three/CarViewer'));

// The photo first; the 3D view only loads once someone asks for it.
export default function CarStage({ car, color, onSelectColor, height, open, onOpen }) {
  const set = useRendered(car);
  if (open && set) return <RenderedCar key={car.id} car={car} set={set} color={color} height={height} />;
  if (open) {
    return (
      <Suspense fallback={<div className="placeholder" style={{ height }}>Loading 3D view</div>}>
        <CarViewer car={car} selectedColor={color} onSelectColor={onSelectColor} height={height} minimalMode />
      </Suspense>
    );
  }
  return (
    <div className="car-photo car-stage" data-car-photo={car.slug} style={{ height }}>
      <PictureImage key={car.id} src={car.images?.[0]?.url} alt={car.name} sizes="(max-width: 1120px) 100vw, 65vw" loading="eager" />
      <button type="button" className="btn btn-light" onClick={onOpen}><Rotate3d size={18} /> {set?.seats.length ? 'Turn it and look inside' : 'Turn it in 3D'}</button>
    </div>
  );
}
