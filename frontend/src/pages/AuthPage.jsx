import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function AuthPage() {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';

  const [mode, setMode] = useState(initialMode);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [regForm, setRegForm] = useState({
    fullName: '',
    email: '',
    username: '',
    password: '',
    phone: '',
    department: '',
    address: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    setMode(searchParams.get('mode') === 'register' ? 'register' : 'login');
  }, [searchParams]);

  useEffect(() => {
    if (user) {
      navigate(user.role === 'ADMIN' ? '/admin' : user.role === 'STAFF' ? '/staff' : '/portal');
    }
  }, [user, navigate]);

  const routeForRole = (role) =>
    role === 'ADMIN' ? '/admin' : role === 'STAFF' ? '/staff' : '/portal';

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const signedIn = await login(identifier, password);
      navigate(routeForRole(signedIn.role));
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const created = await register(regForm);
      navigate(routeForRole(created.role));
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-4 py-lg-5">
      <div className="lib-card p-3 p-lg-4 mx-auto" style={{ maxWidth: '1040px' }}>
        <div className="row g-4 align-items-stretch">
          <div className="col-lg-5">
            <div className="auth-split-left h-100 p-4 d-flex flex-column justify-content-between">
              <div>
                <span className="badge rounded-pill lib-hero-badge px-3 py-2 mb-3">
                  Athenaeum Portal
                </span>
                <h2 className="font-serif fw-bold mb-3">
                  One unified portal for every library role.
                </h2>
                <p className="text-white-50 small lh-base mb-4">
                  Sign in with your library credentials or register a new member profile to search
                  the collection, borrow volumes, and track due dates.
                </p>
              </div>

              <div className="d-grid gap-3">
                <div
                  className="p-3 rounded-3"
                  style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(240,212,147,0.18)' }}
                >
                  <div className="fw-semibold small text-warning mb-1">
                    <i className="bi bi-shield-lock me-2" />Administrator
                  </div>
                  <div className="small text-white-50">
                    Manage book records, staff accounts, member registrations, and circulation reports.
                  </div>
                </div>

                <div
                  className="p-3 rounded-3"
                  style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(240,212,147,0.18)' }}
                >
                  <div className="fw-semibold small text-warning mb-1">
                    <i className="bi bi-journal-check me-2" />Library Staff
                  </div>
                  <div className="small text-white-50">
                    Issue books, record returns, update availability, and monitor overdue records.
                  </div>
                </div>

                <div
                  className="p-3 rounded-3"
                  style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(240,212,147,0.18)' }}
                >
                  <div className="fw-semibold small text-warning mb-1">
                    <i className="bi bi-book me-2" />Library Member
                  </div>
                  <div className="small text-white-50">
                    Search by title, author, or category, borrow available books, and view history.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-7 p-2 p-lg-4">
            <ul className="nav nav-pills lib-pill-tabs mb-4">
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link ${mode === 'login' ? 'active' : ''}`}
                  onClick={() => {
                    setError('');
                    setMode('login');
                  }}
                >
                  <i className="bi bi-box-arrow-in-right me-2" />
                  Sign In
                </button>
              </li>
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link ${mode === 'register' ? 'active' : ''}`}
                  onClick={() => {
                    setError('');
                    setMode('register');
                  }}
                >
                  <i className="bi bi-person-plus me-2" />
                  Register Member Profile
                </button>
              </li>
            </ul>

            {error && (
              <div className="alert alert-danger py-2 small d-flex align-items-center gap-2">
                <i className="bi bi-exclamation-triangle-fill" />
                <span>{error}</span>
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit}>
                <h3 className="font-serif fw-bold mb-1">Welcome back</h3>
                <p className="text-muted small mb-4">
                  Sign in with your username or email address.
                </p>

                <div className="mb-3">
                  <label className="form-label fw-semibold small">Username or Email</label>
                  <input
                    type="text"
                    className="form-control form-control-lg"
                    required
                    placeholder="Enter username or email"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold small">Password</label>
                  <input
                    type="password"
                    className="form-control form-control-lg"
                    required
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-lg w-100"
                  disabled={submitting}
                >
                  {submitting ? 'Signing in...' : 'Sign In to Library System'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit}>
                <h3 className="font-serif fw-bold mb-1">Create Member Profile</h3>
                <p className="text-muted small mb-4">
                  Register as a student, teacher, researcher, or community reader.
                </p>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Full Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={regForm.fullName}
                      onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Username *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={regForm.username}
                      onChange={(e) => setRegForm({ ...regForm, username: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Email Address *</label>
                    <input
                      type="email"
                      className="form-control"
                      required
                      value={regForm.email}
                      onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Password *</label>
                    <input
                      type="password"
                      className="form-control"
                      required
                      minLength={5}
                      value={regForm.password}
                      onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Phone</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="+1 (555) ..."
                      value={regForm.phone}
                      onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small">Department / Faculty</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Computer Science"
                      value={regForm.department}
                      onChange={(e) => setRegForm({ ...regForm, department: e.target.value })}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-semibold small">Address</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Campus hall or street address"
                      value={regForm.address}
                      onChange={(e) => setRegForm({ ...regForm, address: e.target.value })}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-lg w-100 mt-4"
                  disabled={submitting}
                >
                  {submitting ? 'Creating Profile...' : 'Complete Registration'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
