import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  GraduationCap,
  PlusCircle,
  LayoutDashboard,
  User,
  LogOut,
  LogIn,
} from 'lucide-react';

export default function Navbar() {
  const { student, token, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/login');
  };

  return (
    <header className="navbar">
      <Link to={token ? '/dashboard' : '/'} className="navbar-brand">
        <div className="logo-icon">
          <GraduationCap size={22} />
        </div>
        <span>Student Performance Predictor</span>
      </Link>

      <div className="navbar-links">
        {token ? (
          <>
            <Link
              to="/entry"
              className={`nav-link ${location.pathname === '/entry' ? 'active' : ''}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
            >
              <PlusCircle size={16} />
              <span>New Exam Record</span>
            </Link>

            <Link
              to="/dashboard"
              className={`nav-link ${location.pathname.startsWith('/dashboard') ? 'active' : ''}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
            >
              <LayoutDashboard size={16} />
              <span>Dashboard</span>
            </Link>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                backgroundColor: 'var(--primary-light)',
                color: 'var(--primary-color)',
                padding: '0.4rem 0.85rem',
                borderRadius: '8px',
                fontSize: '0.88rem',
                fontWeight: 600,
              }}
            >
              <User size={15} />
              <span>{student?.name || 'Student'}</span>
            </div>

            <button
              onClick={handleLogout}
              className="btn btn-secondary"
              style={{
                padding: '0.45rem 0.85rem',
                fontSize: '0.85rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
              }}
              title="Sign Out"
            >
              <LogOut size={15} />
              <span>Logout</span>
            </button>
          </>
        ) : (
          <>
            <Link
              to="/"
              className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
            >
              Home
            </Link>

            <Link
              to="/login"
              className={`nav-link ${location.pathname === '/login' ? 'active' : ''}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
            >
              <LogIn size={16} />
              <span>Sign In</span>
            </Link>

            <Link to="/register" className="btn btn-primary" style={{ padding: '0.45rem 1rem', fontSize: '0.9rem' }}>
              Register
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
