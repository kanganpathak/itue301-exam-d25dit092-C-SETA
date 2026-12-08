import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const linkClass = (path) =>
    location.pathname === path ? 'nav-link active' : 'nav-link';

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">SP</span>
          <span>SwiftParcel</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <Link to="/" className={linkClass('/')}>
            Login
          </Link>
          <Link to="/book" className={linkClass('/book')}>
            Book Parcel
          </Link>
          <Link to="/my-parcels" className={linkClass('/my-parcels')}>
            My Parcels
          </Link>
          <Link to="/agent" className={linkClass('/agent')}>
            Agent Panel
          </Link>
        </nav>

        <div className="nav-user">
          {token && customer ? (
            <>
              <span className="role-pill">
                {customer.name} · {role}
              </span>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <span className="role-pill">Guest</span>
          )}
        </div>
      </div>
    </header>
  );
}
