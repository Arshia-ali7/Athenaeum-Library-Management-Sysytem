import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, backendMode, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [navOpen, setNavOpen] = useState(false);

  const roleBadge = {
    ADMIN: { label: 'Administrator', cls: 'badge-soft-danger' },
    STAFF: { label: 'Library Staff', cls: 'badge-soft-warning' },
    USER: { label: 'Member', cls: 'badge-soft-success' },
  };

  const portalPath =
    user?.role === 'ADMIN'
      ? '/admin'
      : user?.role === 'STAFF'
      ? '/staff'
      : '/portal';

  const handleLogout = () => {
    logout();
    setNavOpen(false);
    navigate('/');
  };

  return (
    <nav className="navbar navbar-expand-lg lib-navbar sticky-top no-print py-2">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center gap-2 text-decoration-none" to="/">
          <span className="lib-brand-mark">
            <i className="bi bi-book-half" />
          </span>
          <div>
            <div className="font-serif fw-bold lh-1" style={{ color: 'var(--lib-primary)', fontSize: '1.15rem' }}>
              Athenaeum
            </div>
            <div className="text-muted" style={{ fontSize: '0.7rem', letterSpacing: '0.04em' }}>
              LIBRARY MANAGEMENT SYSTEM
            </div>
          </div>
        </Link>

        <button
          className="navbar-toggler border-0"
          type="button"
          aria-label="Toggle navigation"
          onClick={() => setNavOpen((v) => !v)}
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className={`collapse navbar-collapse ${navOpen ? 'show' : ''}`}>
          <ul className="navbar-nav me-auto ms-lg-4 gap-lg-1 mt-2 mt-lg-0">
            <li className="nav-item">
              <Link
                className={`nav-link fw-semibold ${location.pathname === '/' ? 'text-lib-primary' : ''}`}
                to="/"
                onClick={() => setNavOpen(false)}
              >
                <i className="bi bi-compass me-1" /> Catalog
              </Link>
            </li>
            {user && (
              <li className="nav-item">
                <Link
                  className={`nav-link fw-semibold ${location.pathname === portalPath ? 'text-lib-primary' : ''}`}
                  to={portalPath}
                  onClick={() => setNavOpen(false)}
                >
                  <i className="bi bi-grid-1x2 me-1" />
                  {user.role === 'ADMIN'
                    ? 'Admin Console'
                    : user.role === 'STAFF'
                    ? 'Staff Desk'
                    : 'My Library'}
                </Link>
              </li>
            )}
          </ul>

          <div className="d-flex flex-wrap align-items-center gap-2 mt-2 mt-lg-0">
            <span
              className={`badge rounded-pill px-3 py-2 ${
                backendMode === 'java' ? 'badge-soft-success' : 'badge-soft-info'
              }`}
              title={
                backendMode === 'java'
                  ? 'Connected to live Java Spring Boot REST API'
                  : 'Running in browser-persisted Vercel Live Mode (connect VITE_API_BASE_URL for remote Java API)'
              }
            >
              <i
                className={`bi ${
                  backendMode === 'java' ? 'bi-cup-hot-fill' : 'bi-cloud-check-fill'
                } me-1`}
              />
              {backendMode === 'java' ? 'Java API Live' : 'Live Cloud Mode'}
            </span>

            {user ? (
              <div className="d-flex align-items-center gap-2 ms-lg-2">
                <div className="text-end d-none d-md-block">
                  <div className="fw-semibold small lh-1">{user.fullName}</div>
                  <span className={`badge rounded-pill mt-1 ${roleBadge[user.role]?.cls}`}>
                    {roleBadge[user.role]?.label} · {user.memberCode}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger"
                  onClick={handleLogout}
                >
                  <i className="bi bi-box-arrow-right me-1" /> Sign Out
                </button>
              </div>
            ) : (
              <div className="d-flex gap-2">
                <Link
                  to="/auth"
                  className="btn btn-sm btn-outline-primary px-3"
                  onClick={() => setNavOpen(false)}
                >
                  Sign In
                </Link>
                <Link
                  to="/auth?mode=register"
                  className="btn btn-sm btn-primary px-3"
                  onClick={() => setNavOpen(false)}
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
