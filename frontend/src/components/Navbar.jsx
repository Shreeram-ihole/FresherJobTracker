import { BriefcaseBusiness, ChartNoAxesColumn, ClipboardList, LayoutDashboard, LogOut, Shield, UserRound } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="topbar">
      <Link to={user ? '/dashboard' : '/jobs'} className="brand">
        <BriefcaseBusiness size={24} />
        <span>FresherJobTracker</span>
      </Link>
      <nav className="navlinks">
        {user && <NavLink to="/dashboard"><LayoutDashboard size={17} />Dashboard</NavLink>}
        {user && <NavLink to="/applications"><ClipboardList size={17} />Applications</NavLink>}
        <NavLink to="/jobs"><BriefcaseBusiness size={17} />Jobs</NavLink>
        {user && <NavLink to="/analytics"><ChartNoAxesColumn size={17} />Analytics</NavLink>}
        {user?.is_admin && <NavLink to="/admin/jobs"><Shield size={17} />Admin Jobs</NavLink>}
      </nav>
      <div className="userbar">
        {user ? (
          <>
            <span className="user-chip"><UserRound size={16} />{user.name}</span>
            <button className="icon-button" onClick={handleLogout} title="Logout" aria-label="Logout">
              <LogOut size={18} />
            </button>
          </>
        ) : (
          <>
            <Link className="button ghost" to="/login">Login</Link>
            <Link className="button primary" to="/signup">Signup</Link>
          </>
        )}
      </div>
    </header>
  );
}
