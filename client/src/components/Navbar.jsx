import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="navbar__brand">AppTrack</Link>
        <nav className="navbar__links" aria-label="Main">
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/applications" end>Applications</NavLink>
          <NavLink to="/applications/new">Add new</NavLink>
        </nav>
        <div className="navbar__user">
          <span className="muted">{user?.name}</span>
          <button type="button" className="btn btn--ghost" onClick={logout}>Log out</button>
        </div>
      </div>
    </header>
  );
}
