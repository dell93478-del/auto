import { Link } from 'react-router-dom';
import { SITE } from '../config/site';

export default function Privacy() {
  const mail = <a className="link" href={`mailto:${SITE.email}`}>{SITE.email}</a>;
  return (
    <div className="container page prose">
      <h1>Privacy</h1>
      <p className="muted">Last updated December 23, 2026</p>
      <p>This page explains what {SITE.name} collects when you use this website, why, and what you can do about it.</p>
      <h2>What we collect</h2>
      <ul>
        <li><strong>Your account:</strong> name, email, phone number, your city if you add it, and your password in a scrambled form that we can’t read.</li>
        <li><strong>Your appointments:</strong> the car, date, showroom, your notes, and any custom build or parts list you include.</li>
        <li><strong>Saved cars</strong>, when you’re signed in.</li>
        <li><strong>Messages</strong> you send from the contact page.</li>
        <li><strong>Technical records:</strong> our server and hosting provider may keep your internet address and the pages requested, to keep the site safe and working.</li>
      </ul>
      <p>We don’t take payments on this website, so we never ask for card or bank details here.</p>
      <h2>Why we use it</h2>
      <p>To run your account, arrange and confirm appointments, answer you, and protect the site from misuse. We don’t sell your details, and this website has no advertising or visitor-tracking tools.</p>
      <h2>What stays on your device</h2>
      <p>Your browser remembers that you’re signed in, your saved cars, your parts list, the cars you compare and your custom build. Signing out removes the sign-in and saved cars. Clearing this site’s data in your browser removes everything.</p>
      <h2>Who else handles it</h2>
      <p>The companies that host our website and database and deliver our emails process this information for us. We share it with others only when the law requires it.</p>
      <h2>How long we keep it</h2>
      <p>Account details and appointments are kept until you delete your account. Contact messages are kept until your question is dealt with, or longer if the law requires it.</p>
      <h2>Your choices</h2>
      <p>You can change your name and city, or delete your account and its appointments, on <Link to="/profile" className="link">Your details</Link>. To see, correct or delete anything else, email {mail}.</p>
    </div>
  );
}
