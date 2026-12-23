import { useEffect, useRef } from 'react';

const FROM = -210;
const SWEEP = 240;
const at = (deg, r) => [100 + r * Math.cos((deg * Math.PI) / 180), 100 + r * Math.sin((deg * Math.PI) / 180)];
const arc = (a, b, r) => {
  const [x1, y1] = at(a, r);
  const [x2, y2] = at(b, r);
  return `M${x1} ${y1}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${x2} ${y2}`;
};

export default function RevCounter({ live, redline }) {
  const needle = useRef(null);
  const number = useRef(null);
  const top = Math.ceil((redline + 400) / 1000);
  const angle = (thousands) => FROM + (SWEEP * thousands) / top;

  useEffect(() => {
    let frame;
    let shown = 0;
    let last = 0;
    let before = 0;
    const draw = (now = 0) => {
      // Based on time, so the needle keeps up with the sound however fast the screen updates.
      shown += (live.current.rpm - shown) * (1 - Math.exp(-(now - before) / 45));
      before = now;
      needle.current?.setAttribute('transform', `rotate(${angle(shown / 1000)} 100 100)`);
      if (number.current && now - last > 90) {
        last = now;
        number.current.textContent = (Math.round(shown / 50) * 50).toLocaleString('en-US');
      }
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live, top]);

  return (
    <svg className="revs" viewBox="0 0 200 172" role="img" aria-label="Rev counter">
      <path d={arc(FROM, FROM + SWEEP, 88)} className="revs-track" />
      <path d={arc(angle(redline / 1000), FROM + SWEEP, 88)} className="revs-red" />
      {Array.from({ length: top + 1 }, (_, i) => {
        const [x1, y1] = at(angle(i), 82);
        const [x2, y2] = at(angle(i), 74);
        const [tx, ty] = at(angle(i), 62);
        return (
          <g key={i}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} className="revs-tick" />
            {(top < 10 || i % 2 === 0) && <text x={tx} y={ty + 4} textAnchor="middle">{i}</text>}
          </g>
        );
      })}
      <g ref={needle}><line x1="88" y1="100" x2="178" y2="100" className="revs-needle" /></g>
      <circle cx="100" cy="100" r="6" className="revs-hub" />
      <text ref={number} x="100" y="140" textAnchor="middle" className="revs-number">0</text>
      <text x="100" y="156" textAnchor="middle">rpm</text>
    </svg>
  );
}
