import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus } from 'lucide-react';
import { accessoryService } from '../services/accessoryService';
import { useCart } from '../context/CartContext';
import { money } from '../config/site';
import Loading from '../components/Loading';

const CATEGORIES = ['All', 'Wheels & Tires', 'Performance', 'Interior', 'Exterior Aero'];

export default function Accessories() {
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const { cart, addToCart, updateQty, removeFromCart, totalItems, totalPrice } = useCart();

  useEffect(() => {
    let active = true;
    accessoryService
      .getAccessories({ category })
      .then((data) => active && setItems(data))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [category]);

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <h1>Accessories</h1>
          <p className="lede">Build a list, then bring it to your appointment. We’ll confirm fit and price. Photos show the part of the car each item fits.</p>
        </div>
      </div>

      <div className="chips" role="group" aria-label="Category" style={{ marginBottom: 32 }}>
        {CATEGORIES.map((c) => (
          <button type="button" key={c} className="chip" aria-pressed={c === category} onClick={() => setCategory(c)}>{c}</button>
        ))}
      </div>

      <div className="shop">
        {loading ? (
          <Loading label="Loading accessories" />
        ) : (
          <div className="grid-parts">
            {items.map((item) => (
              <article key={item.id} className="part">
                <img src={item.imageUrl} alt="" loading="lazy" />
                <h2>{item.name}</h2>
                <p>{item.description}</p>
                <p className="fit">Fits {item.compatible}</p>
                <div className="part-foot">
                  <strong className="num">{money(item.price)}</strong>
                  <button type="button" className="btn btn-outline btn-sm" aria-label={`Add ${item.name} to list`} onClick={() => addToCart(item)}>
                    Add to list
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        <aside className="panel bag" aria-label="Your list">
          <h2 style={{ fontSize: '1.25rem' }}>Your list{totalItems > 0 ? ` (${totalItems})` : ''}</h2>
          {cart.length === 0 ? (
            <p className="muted">Parts you add will appear here.</p>
          ) : (
            <>
              <ul>
                {cart.map((item) => (
                  <li key={item.id}>
                    <span style={{ fontWeight: 500, lineHeight: 1.35 }}>{item.name}</span>
                    <div className="bag-line">
                      <div className="row">
                        <span className="qty">
                          <button type="button" aria-label={`One fewer ${item.name}`} onClick={() => updateQty(item.id, -1)}><Minus size={14} /></button>
                          <span className="num">{item.qty}</span>
                          <button type="button" aria-label={`One more ${item.name}`} onClick={() => updateQty(item.id, 1)}><Plus size={14} /></button>
                        </span>
                        <button type="button" className="link small" aria-label={`Remove ${item.name}`} onClick={() => removeFromCart(item.id)}>Remove</button>
                      </div>
                      <span className="num">{money(item.price * item.qty)}</span>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="price-row">
                <span>Estimated total</span>
                <strong className="num">{money(totalPrice)}</strong>
              </div>
              <Link to="/booking" className="btn btn-primary btn-block">Add to an appointment</Link>
              <p className="small muted">You won’t be charged online.</p>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
