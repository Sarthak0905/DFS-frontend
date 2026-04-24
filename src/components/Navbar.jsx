import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HiShieldCheck, HiOutlineViewGrid, HiOutlineCollection, HiOutlineUpload, HiOutlineCube, HiOutlineUser, HiOutlineLogout, HiOutlineMenu, HiOutlineX } from 'react-icons/hi';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  const initials = user ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() : 'U';

  const navLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: <HiOutlineViewGrid /> },
    { path: '/evidence', label: 'Evidence', icon: <HiOutlineCollection /> },
    { path: '/upload', label: 'Upload', icon: <HiOutlineUpload /> },
    { path: '/blockchain', label: 'Blockchain', icon: <HiOutlineCube /> },
  ];

  return (
    <nav className="navbar" id="main-navbar">
      <div className="navbar__inner">
        <Link to="/dashboard" className="navbar__brand">
          <div className="navbar__brand-icon">
            <HiShieldCheck />
          </div>
          <span>DFA Security</span>
        </Link>

        <div className={`navbar__links ${mobileOpen ? 'navbar__links--mobile-open' : ''}`}>
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`navbar__link ${isActive(link.path) ? 'navbar__link--active' : ''}`}
              id={`nav-${link.label.toLowerCase()}`}
            >
              {link.icon}
              {link.label}
            </Link>
          ))}
        </div>

        <div className="navbar__user">
          <div className="navbar__user-menu" ref={dropdownRef}>
            <div
              className="navbar__avatar"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              id="user-avatar-btn"
              title={user ? `${user.firstName} ${user.lastName}` : 'User'}
            >
              {initials}
            </div>

            {dropdownOpen && (
              <div className="navbar__dropdown" id="user-dropdown">
                <div style={{ padding: '8px 16px', borderBottom: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontSize: 'var(--fs-sm)', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {user?.firstName} {user?.lastName}
                  </div>
                  <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-muted)' }}>
                    {user?.email}
                  </div>
                </div>
                <div style={{ padding: '4px 0' }}>
                  <button
                    className="navbar__dropdown-item"
                    onClick={() => { navigate('/profile'); setDropdownOpen(false); }}
                    id="dropdown-profile"
                  >
                    <HiOutlineUser />
                    Profile
                  </button>
                  <div className="navbar__dropdown-divider" />
                  <button
                    className="navbar__dropdown-item navbar__dropdown-item--danger"
                    onClick={handleLogout}
                    id="dropdown-logout"
                  >
                    <HiOutlineLogout />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            className="navbar__mobile-toggle"
            onClick={() => setMobileOpen(!mobileOpen)}
            id="mobile-menu-toggle"
          >
            {mobileOpen ? <HiOutlineX /> : <HiOutlineMenu />}
          </button>
        </div>
      </div>
    </nav>
  );
}
