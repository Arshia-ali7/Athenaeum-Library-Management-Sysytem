import React, { useEffect, useState } from 'react';
import { libraryApi } from '../api/libraryApi';
import { BookCover } from '../components/BookCover';
import { BookDetailModal } from '../components/BookDetailModal';
import { useAuth } from '../context/AuthContext';

export function UserPortal() {
  const { user, updateProfile, notify } = useAuth();
  const [tab, setTab] = useState('browse');

  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [myRecords, setMyRecords] = useState([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);

  const [activeBook, setActiveBook] = useState(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    department: user?.department || '',
    address: user?.address || '',
  });

  useEffect(() => {
    if (user) {
      setProfileForm({
        fullName: user.fullName || '',
        email: user.email || '',
        phone: user.phone || '',
        department: user.department || '',
        address: user.address || '',
      });
    }
  }, [user]);

  const loadPortal = async (q = query, cat = category, avail = availableOnly) => {
    setLoading(true);
    try {
      const [bookList, catList, history] = await Promise.all([
        libraryApi.listBooks({ q, category: cat, availableOnly: avail }),
        libraryApi.listCategories(),
        libraryApi.listMyBorrows(),
      ]);
      setBooks(bookList);
      setCategories(catList);
      setMyRecords(history);
    } catch (err) {
      notify(err.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPortal();
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      loadPortal(query, category, availableOnly);
    }, 180);
    return () => clearTimeout(t);
  }, [query, category, availableOnly]);

  const handleBorrow = async (book, asRequest = false) => {
    setBusy(true);
    try {
      await libraryApi.borrowOrIssue({ bookId: book.id, asRequest });
      notify(
        asRequest
          ? `Request submitted for "${book.title}". Staff will issue your copy shortly.`
          : `Borrowed "${book.title}"! View your due date in Issued Books & History.`,
        'success'
      );
      setActiveBook(null);
      await loadPortal();
    } catch (err) {
      notify(err.message, 'danger');
    } finally {
      setBusy(false);
    }
  };

  const handleReturn = async (rec) => {
    setBusy(true);
    try {
      const updated = await libraryApi.returnBook(rec.id);
      const fineNote =
        updated.fineAmount > 0 ? ` Late return fee: $${updated.fineAmount.toFixed(2)}.` : '';
      notify(`Returned "${rec.book?.title}".${fineNote}`, 'success');
      await loadPortal();
    } catch (err) {
      notify(err.message, 'danger');
    } finally {
      setBusy(false);
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await updateProfile(profileForm);
    } catch (err) {
      notify(err.message, 'danger');
    } finally {
      setBusy(false);
    }
  };

  const activeIssued = myRecords.filter((r) => r.status === 'ISSUED');
  const overdueLoans = activeIssued.filter((r) => r.overdue);
  const pendingRequests = myRecords.filter((r) => r.status === 'REQUESTED');

  return (
    <div className="container py-4">
      {/* Member Header */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <span className="badge badge-soft-success rounded-pill px-3 py-1 mb-2">
            MEMBER PORTAL · {user?.memberCode}
          </span>
          <h2 className="font-serif fw-bold mb-0">Welcome, {user?.fullName}</h2>
          <p className="text-muted small mb-0">
            Search available books, borrow or request titles, and keep track of your due dates.
          </p>
        </div>

        <div className="d-flex gap-2">
          <div className="lib-card px-3 py-2 text-center">
            <div className="small text-muted">Active Loans</div>
            <div className="fs-5 fw-bold font-serif">{activeIssued.length}</div>
          </div>
          <div className="lib-card px-3 py-2 text-center">
            <div className="small text-muted">Overdue</div>
            <div className={`fs-5 fw-bold font-serif ${overdueLoans.length > 0 ? 'text-danger' : ''}`}>
              {overdueLoans.length}
            </div>
          </div>
        </div>
      </div>

      {overdueLoans.length > 0 && (
        <div className="alert alert-danger d-flex align-items-center gap-2 mb-4">
          <i className="bi bi-exclamation-triangle-fill fs-5" />
          <div className="small">
            You have <strong>{overdueLoans.length}</strong> overdue book(s). Please return them promptly
            to avoid additional daily late fees.
          </div>
        </div>
      )}

      {/* Tabs */}
      <ul className="nav nav-pills lib-pill-tabs mb-4 gap-2">
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${tab === 'browse' ? 'active' : ''}`}
            onClick={() => setTab('browse')}
          >
            <i className="bi bi-search me-2" /> Search & Borrow Books
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${tab === 'loans' ? 'active' : ''}`}
            onClick={() => setTab('loans')}
          >
            <i className="bi bi-clock-history me-2" /> Issued Books & History ({myRecords.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${tab === 'profile' ? 'active' : ''}`}
            onClick={() => setTab('profile')}
          >
            <i className="bi bi-person-vcard me-2" /> My Profile
          </button>
        </li>
      </ul>

      {/* TAB 1: SEARCH & BORROW */}
      {tab === 'browse' && (
        <>
          <div className="lib-card p-3 p-md-4 mb-4">
            <div className="row g-3 align-items-center">
              <div className="col-lg-6">
                <div className="input-group">
                  <span className="input-group-text bg-white">
                    <i className="bi bi-search text-muted" />
                  </span>
                  <input
                    type="search"
                    className="form-control"
                    placeholder="Search by title, author, or category..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
              </div>
              <div className="col-md-6 col-lg-3">
                <select
                  className="form-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="">All Categories</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-6 col-lg-3 d-flex justify-content-lg-end">
                <div className="form-check form-switch">
                  <input
                    id="memberAvailSwitch"
                    className="form-check-input"
                    type="checkbox"
                    checked={availableOnly}
                    onChange={(e) => setAvailableOnly(e.target.checked)}
                  />
                  <label className="form-check-label small fw-semibold" htmlFor="memberAvailSwitch">
                    Available only
                  </label>
                </div>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-lib-primary" />
            </div>
          ) : (
            <div className="row g-4">
              {books.map((book) => {
                const avail = book.availableCopies > 0;
                const holding = myRecords.some(
                  (r) => r.book?.id === book.id && (r.status === 'ISSUED' || r.status === 'REQUESTED')
                );
                return (
                  <div key={book.id} className="col-sm-6 col-lg-4 col-xl-3">
                    <div className="lib-card lib-card-interactive h-100 p-3 d-flex flex-column">
                      <div role="button" tabIndex={0} onClick={() => setActiveBook(book)}>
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
                          {book.description}
                        </p>
                        <div className="d-flex justify-content-between align-items-center gap-2 pt-2 border-top">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() => setActiveBook(book)}
                          >
                            Details
                          </button>
                          {holding ? (
                            <span className="badge badge-soft-info rounded-pill py-2 px-3">
                              In Your List
                            </span>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-sm btn-primary"
                              disabled={!avail || busy}
                              onClick={() => handleBorrow(book, false)}
                            >
                              {avail ? 'Borrow' : 'Unavailable'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* TAB 2: ISSUED BOOKS, DUE DATES & BORROWING HISTORY */}
      {tab === 'loans' && (
        <div className="d-grid gap-4">
          {pendingRequests.length > 0 && (
            <div className="lib-card p-3 p-md-4">
              <h5 className="font-serif fw-bold mb-3">Pending Borrow Requests</h5>
              <div className="d-flex flex-wrap gap-3">
                {pendingRequests.map((req) => (
                  <div key={req.id} className="p-3 rounded-3 border bg-light flex-grow-1" style={{ minWidth: '240px' }}>
                    <div className="fw-semibold">{req.book?.title}</div>
                    <div className="small text-muted">Requested on {req.borrowDate}</div>
                    <span className="badge badge-soft-warning rounded-pill mt-2">
                      Awaiting Staff Issue
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="lib-card p-3 p-md-4">
            <h4 className="font-serif fw-bold mb-1">Issued Books & Borrowing History</h4>
            <p className="text-muted small mb-3">
              Track due dates for active loans and review previously returned titles.
            </p>

            <div className="table-responsive">
              <table className="table lib-table align-middle mb-0">
                <thead>
                  <tr>
                    <th>Book</th>
                    <th>Borrow Date</th>
                    <th>Due Date</th>
                    <th>Return Date</th>
                    <th>Status</th>
                    <th className="text-end">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {myRecords.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center text-muted py-4">
                        You have not borrowed any books yet. Browse the catalog to get started!
                      </td>
                    </tr>
                  ) : (
                    myRecords.map((rec) => (
                      <tr key={rec.id}>
                        <td>
                          <div className="fw-semibold">{rec.book?.title}</div>
                          <div className="text-muted small">{rec.book?.author}</div>
                        </td>
                        <td className="small">{rec.borrowDate}</td>
                        <td className="small fw-semibold">{rec.dueDate}</td>
                        <td className="small">{rec.returnDate || '—'}</td>
                        <td>
                          {rec.status === 'ISSUED' && rec.overdue && (
                            <span className="badge badge-soft-danger rounded-pill">
                              Overdue {rec.overdueDays}d
                            </span>
                          )}
                          {rec.status === 'ISSUED' && !rec.overdue && (
                            <span className="badge badge-soft-info rounded-pill">Issued</span>
                          )}
                          {rec.status === 'REQUESTED' && (
                            <span className="badge badge-soft-warning rounded-pill">Requested</span>
                          )}
                          {rec.status === 'RETURNED' && (
                            <span className="badge badge-soft-success rounded-pill">
                              Returned {rec.fineAmount > 0 ? `(Fine $${rec.fineAmount.toFixed(2)})` : ''}
                            </span>
                          )}
                          {rec.status === 'REJECTED' && (
                            <span className="badge badge-soft-neutral rounded-pill">Declined</span>
                          )}
                        </td>
                        <td className="text-end">
                          {rec.status === 'ISSUED' ? (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-success"
                              disabled={busy}
                              onClick={() => handleReturn(rec)}
                            >
                              Return Book
                            </button>
                          ) : (
                            <span className="text-muted small">—</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MY PROFILE */}
      {tab === 'profile' && (
        <div className="lib-card p-4 mx-auto" style={{ maxWidth: '680px' }}>
          <div className="d-flex align-items-center gap-3 mb-4 pb-3 border-bottom">
            <div className="lib-brand-mark" style={{ width: '54px', height: '54px', fontSize: '1.4rem' }}>
              <i className="bi bi-person-fill" />
            </div>
            <div>
              <h4 className="font-serif fw-bold mb-0">{user?.fullName}</h4>
              <div className="text-muted small">
                Member ID: <strong>{user?.memberCode}</strong> · @{user?.username}
              </div>
            </div>
          </div>

          <form onSubmit={handleProfileSave}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Full Name</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  value={profileForm.fullName}
                  onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Email</label>
                <input
                  type="email"
                  className="form-control"
                  required
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Phone</label>
                <input
                  type="text"
                  className="form-control"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Department</label>
                <input
                  type="text"
                  className="form-control"
                  value={profileForm.department}
                  onChange={(e) => setProfileForm({ ...profileForm, department: e.target.value })}
                />
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Address</label>
                <input
                  type="text"
                  className="form-control"
                  value={profileForm.address}
                  onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary mt-4 px-4" disabled={busy}>
              {busy ? 'Saving...' : 'Update Profile'}
            </button>
          </form>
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
