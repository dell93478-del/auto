import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SITE } from '../config/site';
import api from '../services/api';

const EMPTY = { name: '', email: '', phone: '', message: '', website: '' };

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [state, setState] = useState({});
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const send = async (e) => {
    e.preventDefault();
    setState({ busy: true });
    try {
      await api.post('/contact', form);
      setForm(EMPTY);
      setState({ sent: true });
    } catch (err) {
      setState({ error: err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || `We couldn’t send your message. Email us at ${SITE.email} instead.` });
    }
  };

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <h1>Contact</h1>
          <p className="lede">Ask about a car, an appointment or a part.</p>
        </div>
      </div>
      <div className="contact">
        <form className="form" onSubmit={send}>
          {state.sent && <div className="alert alert-success" role="status">Thank you. We’ve received your message and will reply by email.</div>}
          {state.error && <div className="alert alert-error" role="alert">{state.error}</div>}
          <div className="form-2">
            <div className="field">
              <label htmlFor="c-name">Name</label>
              <input id="c-name" className="input" required minLength={2} maxLength={80} autoComplete="name" value={form.name} onChange={set('name')} />
            </div>
            <div className="field">
              <label htmlFor="c-email">Email</label>
              <input id="c-email" type="email" className="input" required autoComplete="email" value={form.email} onChange={set('email')} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="c-phone">Phone (optional)</label>
            <input id="c-phone" type="tel" className="input" autoComplete="tel" value={form.phone} onChange={set('phone')} />
          </div>
          <div className="field">
            <label htmlFor="c-message">Message</label>
            <textarea id="c-message" rows={6} className="input" required minLength={5} maxLength={3000} value={form.message} onChange={set('message')} />
          </div>
          <div className="trap" aria-hidden="true">
            <label htmlFor="c-website">Leave this empty</label>
            <input id="c-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
          </div>
          <p className="small muted">We use your details only to answer you. See <Link to="/privacy" className="link">Privacy</Link>.</p>
          <div><button type="submit" className="btn btn-primary" disabled={state.busy}>{state.busy ? 'Sending' : 'Send message'}</button></div>
        </form>
        <aside className="panel prose">
          <h2>Call or email</h2>
          <p>
            <a className="link" href={`tel:${SITE.phone.replace(/[^+\d]/g, '')}`}>{SITE.phone}</a><br />
            <a className="link" href={`mailto:${SITE.email}`}>{SITE.email}</a>
          </p>
          <h2>Showrooms</h2>
          <ul>
            {SITE.showrooms.map((s) => <li key={s.name}>{s.name}{s.address && <><br /><span className="muted">{s.address}</span></>}</li>)}
          </ul>
        </aside>
      </div>
    </div>
  );
}
