import { RECORDINGS } from '../audio/recordings';

// Required by the recordings' license (CC BY 3.0): author, source, license, and that they were edited.
export default function SoundCredits() {
  return (
    <details className="sound-credits">
      <summary>Engine sound credits</summary>
      <p>
        Real recordings, cut and balanced for this site, used under{' '}
        <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">CC BY 3.0</a>. The recorded
        car may differ from the car for sale.
      </p>
      <ul>
        {Object.values(RECORDINGS).flatMap((r) => (r.revs ? [r, r.revs] : [r])).map((r) => (
          <li key={r.source}><a href={r.source} target="_blank" rel="noreferrer">{r.car}</a> by {r.author}</li>
        ))}
      </ul>
    </details>
  );
}
