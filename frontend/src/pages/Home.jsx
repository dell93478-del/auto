import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useCars } from '../hooks/useCars';
import { FALLBACK_CARS } from '../services/fallbackData';
import { DEPOSIT, money } from '../config/site';
import PhotoHero from '../components/home/PhotoHero';
import HomeLineup from '../components/home/HomeLineup';
import HomeStudio from '../components/home/HomeStudio';
import PictureImage from '../components/PictureImage';

const FAQS = [
  {
    q: 'Is a test drive free?',
    a: 'Yes. Choose a car, a showroom and a time, and we’ll email you to confirm. You can cancel from your account.'
  },
  {
    q: 'How do I reserve a car?',
    a: `Choose “Reserve this car” when you book. The reservation deposit is ${money(DEPOSIT)}. No payment is taken on this website; you pay it at the showroom.`
  },
  {
    q: 'Which cars can I see in 3D?',
    a: 'All of them. You can also look inside six: the BMW M5, Porsche 911, Mercedes-Benz, Audi, Aston Martin and Cadillac. The Aston Martin is shown as a DB11 coupe, and the Mercedes-Benz as an earlier E-Class sedan.'
  },
  {
    q: 'Can I hear the engine?',
    a: 'Yes. Customize any car, choose an engine, then press Start. Hold the button to rev it. Most engines are recorded from real cars; the page tells you which.'
  },
  {
    q: 'Can I add accessories to my car?',
    a: 'Yes. Add parts to your list on the accessories page and include the list with your appointment. We’ll confirm fit and price with you.'
  },
  {
    q: 'Why do you verify my email?',
    a: 'So your confirmation reaches you, and so you can choose a new password if you forget it.'
  }
];

export default function Home() {
  const { cars } = useCars();
  const fleet = useMemo(() => (cars.length ? cars : FALLBACK_CARS), [cars]);
  const lineup = useMemo(
    () => [...fleet].sort((a, b) => (b.specifications?.horsepower || 0) - (a.specifications?.horsepower || 0)),
    [fleet]
  );

  return (
    <>
      <PhotoHero cars={fleet} />

      <HomeLineup cars={fleet} />

      <HomeStudio cars={fleet} />

      <section className="section container" aria-labelledby="lineup-title">
        <div className="section-head">
          <div>
            <h2 id="lineup-title">Performance at a glance</h2>
          </div>
          <Link to="/compare" className="link">Compare in detail</Link>
        </div>
        <div className="table-wrap">
          <table className="table lineup">
            <thead>
              <tr>
                <th scope="col">Car</th>
                <th scope="col" className="opt">Engine</th>
                <th scope="col" className="right">Power</th>
                <th scope="col" className="right">0–60 mph</th>
                <th scope="col" className="right opt">Top speed</th>
                <th scope="col" className="right opt">Price</th>
              </tr>
            </thead>
            <tbody>
              {lineup.map((car) => (
                <tr key={car.id}>
                  <th scope="row"><Link to={`/cars/${car.slug}`} className="link">{car.name}</Link></th>
                  <td className="opt">{car.specifications?.engine}</td>
                  <td className="right">{car.specifications?.horsepower} hp</td>
                  <td className="right">{car.specifications?.zeroToSixty}</td>
                  <td className="right opt">{car.specifications?.topSpeed}</td>
                  <td className="right opt">{money(car.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section is-surface" aria-labelledby="steps-title">
        <div className="container">
          <div className="section-head">
            <div><h2 id="steps-title">From first look to first drive</h2></div>
          </div>
          <ol className="steps">
            <li>
              <h3>Choose your car</h3>
              <p>Compare performance and price, then customize the paint, lights, wheels, roof and engine.</p>
            </li>
            <li>
              <h3>Book a test drive</h3>
              <p>Select a showroom, date and time. Test drives are free.</p>
            </li>
            <li>
              <h3>Reserve it</h3>
              <p>Happy with the drive? Hold the car with a {money(DEPOSIT)} deposit, paid at the showroom.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="section container faq" aria-labelledby="faq-title">
        <h2 id="faq-title">Questions</h2>
        <div>
          {FAQS.map((item, i) => (
            <details key={item.q} open={i === 0}>
              <summary>{item.q}<Plus size={20} strokeWidth={1.6} /></summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="banner" aria-labelledby="cta-title">
        <PictureImage src="/images/cars/porsche-911.jpg" alt="Red Porsche 911 in a dark studio" sizes="100vw" />
        <div className="container">
          <div>
            <h2 id="cta-title">The best way to choose is to drive it</h2>
            <p className="lede">Book a free test drive at the showroom nearest you.</p>
          </div>
          <div className="row">
            <Link to="/booking" className="btn btn-light">Book a test drive</Link>
          </div>
        </div>
      </section>
    </>
  );
}
