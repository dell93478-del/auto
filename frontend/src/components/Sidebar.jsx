import { NavLink } from 'react-router-dom';

import { useAuth } from '../hooks/useAuth';

export default function Sidebar() {
  const { user } = useAuth();
  return (
    <nav className="side" aria-label="Account">
      {user?.role === 'ADMIN' && <NavLink to="/admin">Manage the site</NavLink>}
      <NavLink to="/dashboard">Appointments</NavLink>
      <NavLink to="/favourites">Saved cars</NavLink>
      <NavLink to="/profile">Your details</NavLink>
    </nav>
  );
}
