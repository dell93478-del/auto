import { useState } from 'react';
import { defaultBuild } from '../config/build';
import CabinView from './CabinView';
import TurnView from './TurnView';

// A car shown in rendered pictures: turn it outside, look around inside. "set" comes from useRendered.
export default function RenderedCar({ car, set, color, build, height = '100%', start = 'outside', angle, nudge, shaking, onLive }) {
  const [inside, setInside] = useState(start === 'inside' && set.seats.length > 0);
  const [leather, setLeather] = useState(set.leathers[0]);
  const [seat, setSeat] = useState(set.seats[0]);
  const look = build || { ...defaultBuild(car), ...(color ? { color } : {}) };
  const finish = look.finish || car.colors?.find((c) => c.hex === look.color)?.finish || 'Metallic';

  return (
    <div className="rendered" style={{ height }}>
      {set.seats.length > 0 && (
        <div className="rendered-top">
          <div className="av-seg" role="group" aria-label="View">
            <button type="button" className={inside ? '' : 'is-active'} aria-pressed={!inside} onClick={() => setInside(false)}>Outside</button>
            <button type="button" className={inside ? 'is-active' : ''} aria-pressed={inside} onClick={() => setInside(true)}>Inside</button>
          </div>
        </div>
      )}
      {inside && !set.cabin && (
        <div className="turn-view"><p className="turn-wait">The inside pictures aren’t ready yet. Please check back soon.</p></div>
      )}
      {inside && set.cabin && <CabinView base={set.base} seat={seat} leather={leather?.id || 'cognac'} label={car.name} />}
      {!inside && <TurnView set={set} build={{ ...look, finish }} angle={angle} nudge={nudge} shaking={shaking} label={car.name} />}
      <div className="rendered-dock">
        {inside ? (
          <>
            {set.leathers.length > 0 && (
              <div className="av-group" role="group" aria-label="Leather">
                <span>Leather: {leather.label}</span>
                <div>
                  {set.leathers.map((l) => (
                    <button key={l.id} type="button" className={`av-swatch ${l.id === leather.id ? 'is-active' : ''}`} style={{ background: l.hex }} aria-label={l.label} title={l.label} aria-pressed={l.id === leather.id} onClick={() => setLeather(l)} />
                  ))}
                </div>
              </div>
            )}
            {set.seats.length > 1 && (
              <div className="av-group" role="group" aria-label="Look from">
                <span>Look from</span>
                <div>
                  {set.seats.map((s) => (
                    <button key={s.id} type="button" className={`av-tab ${s.id === seat.id ? 'is-active' : ''}`} aria-pressed={s.id === seat.id} onClick={() => setSeat(s)}>{s.label}</button>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <p>Drag to turn. Scroll to zoom.</p>
        )}
        <p className="rendered-note">
          {set.note && <>{set.note} </>}
          3D model: <a href={set.credit.source} target="_blank" rel="noreferrer">{set.credit.by}</a>, {set.credit.license}.
          {onLive && <> <button type="button" onClick={onLive}>Open the live 3D version</button></>}
        </p>
      </div>
    </div>
  );
}
