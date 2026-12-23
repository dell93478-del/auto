import { NavLink } from 'react-router-dom';

export default function Sidebar() {
  return (
    <nav className="side" aria-label="Account">
      <NavLink to="/dashboard">Appointments</NavLink>
      <NavLink to="/favourites">Saved cars</NavLink>
      <NavLink to="/profile">Your details</NavLink>
    </nav>
  );
}
