import { Link } from 'react-router-dom';
import { DEPOSIT, SITE, money } from '../config/site';

export default function Terms() {
  return (
    <div className="container page prose">
      <h1>Terms</h1>
      <p className="muted">Last updated December 23, 2026</p>
      <p>These terms apply when you use the {SITE.name} website.</p>
      <h2>Cars, pictures and prices</h2>
      <p>Photos, 3D models and engine sounds are for illustration. Some 3D cars are similar models, which the page tells you. Specifications, stock and prices can change, and custom build and accessory prices are estimates. The written offer you receive from us is what counts.</p>
      <h2>Appointments</h2>
      <p>Booking a test drive sends us a request. It’s agreed once we confirm it by email. You can cancel from your account. To drive, you need a valid driving license, and we may ask for proof of insurance or identity.</p>
      <h2>Reservations</h2>
      <p>The reservation deposit is {money(DEPOSIT)}, paid at the showroom. No payment is taken on this website. Before you pay, we’ll give you the conditions in writing, including when the deposit is returned.</p>
      <h2>Your account</h2>
      <p>Give correct details, keep your password private and tell us if someone else uses your account. We may close accounts used for fraud or to disrupt the site.</p>
      <h2>Brands and credits</h2>
      <p>Car names and logos belong to their owners. Showing them doesn’t mean those companies endorse us. The makers of the 3D models and engine recordings are credited where they’re shown.</p>
      <h2>Questions</h2>
      <p>Write to <a className="link" href={`mailto:${SITE.email}`}>{SITE.email}</a> or use the <Link to="/contact" className="link">contact page</Link>. Nothing here limits rights the law gives you.</p>
    </div>
  );
}
