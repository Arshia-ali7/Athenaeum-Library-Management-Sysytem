import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { libraryApi } from '../api/libraryApi';
import { BookCover } from '../components/BookCover';
import { BookDetailModal } from '../components/BookDetailModal';
import { useAuth } from '../context/AuthContext';

export function LandingCatalog() {
  const { user, notify } = useAuth();
  const navigate = useNavigate();

  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeBook, setActiveBook] = useState(null);
  const [busy, setBusy] = useState(false);

  const fetchCatalog = async (q = query, cat = selectedCategory, avail = availableOnly) => {
    setLoading(true);
    try {
      const [list, cats] = await Promise.all([
        libraryApi.listBooks({ q, category: cat, availableOnly: avail }),
        libraryApi.listCategories(),
      ]);
      setBooks(list);
      setCategories(cats);
    } catch (err) {
      notify(err.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCatalog('', '', false);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCatalog(query, selectedCategory, availableOnly);
    }, 180);
    return () => clearTimeout(timer);
  }, [query, selectedCategory, availableOnly]);

  const totalCopies = books.reduce((sum, b) => sum + (b.totalCopies || 0), 0);
  const availableCopies = books.reduce((sum, b) => sum + (b.availableCopies || 0), 0);

  const handleBorrow = async (book, asRequest = false) => {
    if (!user) {
      navigate('/auth');
      return;
    }
    setBusy(true);
    try {
      await libraryApi.borrowOrIssue({ bookId: book.id, asRequest });
      notify(
        asRequest
          ? `Borrow request submitted for "${book.title}".`
          : `"${book.title}" borrowed! Check My Library for your due date.`,
        'success'
      );
      setActiveBook(null);
      await fetchCatalog();
    } catch (err) {
      notify(err.message, 'danger');
    } finally {
      setBusy(false);
    }
  };

  const portalTarget =
    user?.role === 'ADMIN' ? '/admin' : user?.role === 'STAFF' ? '/staff' : '/portal';

  return (
    <div className="container py-4 py-lg-5">
      {/* Hero Banner */}
      <section className="lib-hero p-4 p-lg-5 mb-4">
        <div className="row align-items-center g-4">
          <div className="col-lg-7">
            <h1 className="display-5 fw-bold mb-3">
              Curated knowledge, effortless circulation.
            </h1>
            <p className="lead text-white-50 mb-4" style={{ maxWidth: '580px' }}>
              Search the Athenaeum catalog by title, author, or category, borrow books online,
              and streamline daily library operations for administrators, staff, and readers.
            </p>
            <div className="d-flex flex-wrap gap-2">
              {user ? (
                <Link to={portalTarget} className="btn btn-light btn-lg fw-semibold px-4 text-lib-primary">
                  <i className="bi bi-speedometer2 me-2" />
                  Open {user.role === 'ADMIN' ? 'Admin Console' : user.role === 'STAFF' ? 'Staff Desk' : 'My Library'}
                </Link>
              ) : (
                <>
                  <Link to="/auth" className="btn btn-light btn-lg fw-semibold px-4 text-lib-primary">
                    <i className="bi bi-box-arrow-in-right me-2" />
                    Sign In
                  </Link>
                  <Link to="/auth?mode=register" className="btn btn-outline-light btn-lg px-4">
                    <i className="bi bi-person-plus me-2" />
                    Create Member Profile
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="col-lg-5">
            <div className="row g-3">
              <div className="col-6">
                <div className="p-3 rounded-4" style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)' }}>
                  <div className="small text-white-50">Catalog Titles</div>
                  <div className="display-6 fw-bold font-serif">{books.length}</div>
                </div>
              </div>
              <div className="col-6">
                <div className="p-3 rounded-4" style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)' }}>
                  <div className="small text-white-50">Copies Available</div>
                  <div className="display-6 fw-bold font-serif">{availableCopies}</div>
                </div>
              </div>
              <div className="col-12">
                <div className="p-3 rounded-4" style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(240,212,147,0.2)' }}>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="small fw-semibold text-warning">
                      <i className="bi bi-bookmark-star-fill me-1" /> Reading Room Services
                    </span>
                    <span className="small text-white-50">{categories.length} Subjects</span>
                  </div>
                  <div className="small text-white-50 lh-base">
                    Browse available volumes, borrow with a standard 14-day loan period, and track
                    due dates online.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search & Category Filter Bar */}
      <section className="lib-card p-3 p-md-4 mb-4">
        <div className="row g-3 align-items-center">
          <div className="col-lg-6">
            <div className="input-group input-group-lg">
              <span className="input-group-text bg-white border-end-0 text-muted">
                <i className="bi bi-search" />
              </span>
              <input
                type="search"
                className="form-control border-start-0 ps-0"
                placeholder="Search by book title, author, category, or ISBN..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-4 col-lg-3">
            <select
              className="form-select form-select-lg"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-8 col-lg-3 d-flex justify-content-lg-end align-items-center">
            <div className="form-check form-switch">
              <input
                id="catalogAvailableSwitch"
                className="form-check-input"
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => setAvailableOnly(e.target.checked)}
              />
              <label className="form-check-label fw-semibold small" htmlFor="catalogAvailableSwitch">
                Available copies only
              </label>
            </div>
          </div>
        </div>

        {categories.length > 0 && (
          <div className="d-flex flex-wrap gap-2 mt-3 pt-3 border-top">
            <button
              type="button"
              className={`lib-cat-chip ${selectedCategory === '' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('')}
            >
              All ({totalCopies} vols)
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`lib-cat-chip ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Catalog Grid */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-lib-primary" role="status" />
          <p className="text-muted mt-2 small">Loading library collection...</p>
        </div>
      ) : books.length === 0 ? (
        <div className="lib-card p-5 text-center">
          <i className="bi bi-journal-x display-5 text-muted" />
          <h4 className="font-serif mt-3">No matching books found</h4>
          <p className="text-muted small mb-3">
            Try clearing your search term or selecting a different category.
          </p>
          <button
            type="button"
            className="btn btn-outline-primary btn-sm"
            onClick={() => {
              setQuery('');
              setSelectedCategory('');
              setAvailableOnly(false);
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="row g-4">
          {books.map((book) => {
            const avail = book.availableCopies > 0;
            return (
              <div key={book.id} className="col-sm-6 col-lg-4 col-xl-3">
                <div className="lib-card lib-card-interactive h-100 p-3 d-flex flex-column">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setActiveBook(book)}
                    onKeyDown={(e) => e.key === 'Enter' && setActiveBook(book)}
                  >
                    <BookCover book={book} />
                  </div>

                  <div className="mt-3 flex-grow-1 d-flex flex-column">
                    <p
                      className="text-muted small mb-3 flex-grow-1"
                      style={{
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {book.description || `${book.publisher || 'Library Edition'} (${book.publicationYear || 'N/A'})`}
                    </p>

                    <div className="d-flex justify-content-between align-items-center pt-2 border-top gap-2">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary"
                        onClick={() => setActiveBook(book)}
                      >
                        Details
                      </button>

                      {user?.role === 'USER' ? (
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          disabled={!avail || busy}
                          onClick={() => handleBorrow(book, false)}
                        >
                          {avail ? 'Borrow Book' : 'Unavailable'}
                        </button>
                      ) : !user ? (
                        <Link to="/auth" className="btn btn-sm btn-primary">
                          Sign in to Borrow
                        </Link>
                      ) : (
                        <span className={`badge rounded-pill ${avail ? 'badge-soft-success' : 'badge-soft-danger'}`}>
                          {avail ? `${book.availableCopies} Available` : 'All Issued'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <BookDetailModal
        book={activeBook}
        onClose={() => setActiveBook(null)}
        onBorrow={(b) => handleBorrow(b, false)}
        onRequest={(b) => handleBorrow(b, true)}
        user={user}
        busy={busy}
      />
    </div>
  );
}
