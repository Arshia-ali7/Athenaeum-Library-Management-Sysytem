import React, { useEffect, useState } from 'react';
import { libraryApi } from '../api/libraryApi';
import { useAuth } from '../context/AuthContext';

export function StaffDashboard() {
  const { notify } = useAuth();
  const [tab, setTab] = useState('records');
  const [recordFilter, setRecordFilter] = useState('ALL');

  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [records, setRecords] = useState([]);
  const [bookSearch, setBookSearch] = useState('');
  const [availableOnly, setAvailableOnly] = useState(true);
  const [loading, setLoading] = useState(true);

  const [issueForm, setIssueForm] = useState({
    userId: '',
    bookId: '',
    loanDays: 14,
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [bookList, memberList, borrowList] = await Promise.all([
        libraryApi.listBooks({ q: bookSearch, availableOnly: false }),
        libraryApi.listAccounts('USER'),
        libraryApi.listBorrows(recordFilter),
      ]);
      setBooks(bookList);
      setMembers(memberList.filter((m) => m.status === 'ACTIVE'));
      setRecords(borrowList);
    } catch (err) {
      notify(err.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [recordFilter]);

  const availableBooks = books.filter((b) => b.availableCopies > 0);
  const filteredCatalog = books.filter((b) => {
    const q = bookSearch.trim().toLowerCase();
    const matchesQ =
      !q ||
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.category.toLowerCase().includes(q) ||
      b.isbn.toLowerCase().includes(q);
    return matchesQ && (!availableOnly || b.availableCopies > 0);
  });

  const handleIssueBook = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await libraryApi.borrowOrIssue({
        bookId: Number(issueForm.bookId),
        userId: Number(issueForm.userId),
        loanDays: Number(issueForm.loanDays),
        notes: issueForm.notes,
      });
      notify('Book issued to member successfully.', 'success');
      setIssueForm({ userId: '', bookId: '', loanDays: 14, notes: '' });
      await loadData();
      setTab('records');
    } catch (err) {
      notify(err.message, 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReturn = async (rec) => {
    try {
      const updated = await libraryApi.returnBook(rec.id);
      const fineNote =
        updated.fineAmount > 0 ? ` Overdue fine recorded: $${updated.fineAmount.toFixed(2)}.` : '';
      notify(`Recorded return for "${rec.book?.title}".${fineNote}`, 'success');
      await loadData();
    } catch (err) {
      notify(err.message, 'danger');
    }
  };

  const handleApprove = async (rec) => {
    try {
      await libraryApi.approveRequest(rec.id, 14);
      notify(`Approved & issued "${rec.book?.title}" to ${rec.user?.fullName}.`, 'success');
      await loadData();
    } catch (err) {
      notify(err.message, 'danger');
    }
  };

  const handleReject = async (rec) => {
    try {
      await libraryApi.rejectRequest(rec.id, 'Declined by circulation staff');
      notify(`Request for "${rec.book?.title}" declined.`, 'info');
      await loadData();
    } catch (err) {
      notify(err.message, 'danger');
    }
  };

  const overdueCount = records.filter((r) => r.overdue).length;
  const pendingCount = records.filter((r) => r.status === 'REQUESTED').length;
  const issuedCount = records.filter((r) => r.status === 'ISSUED').length;

  return (
    <div className="container py-4">
      {/* Header */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <span className="badge badge-soft-warning rounded-pill px-3 py-1 mb-2">
            STAFF CIRCULATION DESK
          </span>
          <h2 className="font-serif fw-bold mb-0">Daily Circulation & Overdue Tracking</h2>
          <p className="text-muted small mb-0">
            Search available books, issue copies to registered members, record returns, and track overdue loans.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setTab('issue')}
        >
          <i className="bi bi-journal-arrow-up me-2" /> Issue a Book
        </button>
      </div>

      {/* Quick Counters */}
      <div className="row g-3 mb-4">
        <div className="col-sm-4">
          <div className="lib-card p-3 d-flex align-items-center gap-3">
            <div className="stat-icon-box" style={{ background: '#ebf0f7', color: '#1b365d' }}>
              <i className="bi bi-book" />
            </div>
            <div>
              <div className="small text-muted fw-semibold">Active Issued</div>
              <div className="fs-4 fw-bold font-serif">{issuedCount}</div>
            </div>
          </div>
        </div>
        <div className="col-sm-4">
          <div className="lib-card p-3 d-flex align-items-center gap-3">
            <div className="stat-icon-box" style={{ background: '#feeceb', color: '#b42318' }}>
              <i className="bi bi-alarm" />
            </div>
            <div>
              <div className="small text-muted fw-semibold">Overdue Loans</div>
              <div className="fs-4 fw-bold font-serif">{overdueCount}</div>
            </div>
          </div>
        </div>
        <div className="col-sm-4">
          <div className="lib-card p-3 d-flex align-items-center gap-3">
            <div className="stat-icon-box" style={{ background: '#faf1dc', color: '#a6731e' }}>
              <i className="bi bi-inbox" />
            </div>
            <div>
              <div className="small text-muted fw-semibold">Pending Requests</div>
              <div className="fs-4 fw-bold font-serif">{pendingCount}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <ul className="nav nav-pills lib-pill-tabs mb-4 gap-2">
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${tab === 'records' ? 'active' : ''}`}
            onClick={() => setTab('records')}
          >
            <i className="bi bi-list-check me-2" /> Borrowing Records & Returns
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${tab === 'issue' ? 'active' : ''}`}
            onClick={() => setTab('issue')}
          >
            <i className="bi bi-journal-plus me-2" /> Issue Book to User
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${tab === 'books' ? 'active' : ''}`}
            onClick={() => setTab('books')}
          >
            <i className="bi bi-search me-2" /> Search Available Books
          </button>
        </li>
      </ul>

      {/* TAB 1: BORROWING RECORDS & RETURNS */}
      {tab === 'records' && (
        <div className="lib-card p-3 p-md-4">
          <div className="d-flex flex-wrap gap-2 mb-3">
            {[
              { id: 'ALL', label: 'All Records' },
              { id: 'ISSUED', label: 'Issued' },
              { id: 'OVERDUE', label: 'Overdue' },
              { id: 'REQUESTED', label: 'Pending Requests' },
              { id: 'RETURNED', label: 'Returned' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                className={`lib-cat-chip ${recordFilter === f.id ? 'active' : ''}`}
                onClick={() => setRecordFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="text-center py-4">
              <div className="spinner-border text-lib-primary" />
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table lib-table align-middle mb-0">
                <thead>
                  <tr>
                    <th>Book</th>
                    <th>Registered Member</th>
                    <th>Borrowed</th>
                    <th>Due Date</th>
                    <th>Status</th>
                    <th className="text-end">Circulation Action</th>
                  </tr>
                </thead>
                <tbody>
                  {records.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center text-muted py-4">
                        No borrowing records match this filter.
                      </td>
                    </tr>
                  ) : (
                    records.map((rec) => (
                      <tr key={rec.id}>
                        <td>
                          <div className="fw-semibold">{rec.book?.title}</div>
                          <div className="text-muted small">
                            {rec.book?.author} · Shelf {rec.book?.shelfLocation || '—'}
                          </div>
                        </td>
                        <td>
                          <div className="fw-semibold">{rec.user?.fullName}</div>
                          <div className="text-muted small">
                            {rec.user?.memberCode} · {rec.user?.email}
                          </div>
                        </td>
                        <td className="small">{rec.borrowDate}</td>
                        <td className="small fw-semibold">{rec.dueDate}</td>
                        <td>
                          {rec.status === 'REQUESTED' && (
                            <span className="badge badge-soft-warning rounded-pill">Requested</span>
                          )}
                          {rec.status === 'ISSUED' && !rec.overdue && (
                            <span className="badge badge-soft-info rounded-pill">Issued</span>
                          )}
                          {rec.status === 'ISSUED' && rec.overdue && (
                            <span className="badge badge-soft-danger rounded-pill">
                              Overdue {rec.overdueDays}d (${(rec.overdueDays * 1.5).toFixed(2)})
                            </span>
                          )}
                          {rec.status === 'RETURNED' && (
                            <span className="badge badge-soft-success rounded-pill">
                              Returned {rec.returnDate}
                              {rec.fineAmount > 0 ? ` · Fine $${rec.fineAmount.toFixed(2)}` : ''}
                            </span>
                          )}
                          {rec.status === 'REJECTED' && (
                            <span className="badge badge-soft-neutral rounded-pill">Declined</span>
                          )}
                        </td>
                        <td className="text-end">
                          {rec.status === 'ISSUED' && (
                            <button
                              type="button"
                              className="btn btn-sm btn-success"
                              onClick={() => handleReturn(rec)}
                            >
                              <i className="bi bi-check2-circle me-1" /> Record Return
                            </button>
                          )}
                          {rec.status === 'REQUESTED' && (
                            <div className="btn-group btn-group-sm">
                              <button
                                type="button"
                                className="btn btn-primary"
                                onClick={() => handleApprove(rec)}
                              >
                                Approve & Issue
                              </button>
                              <button
                                type="button"
                                className="btn btn-outline-danger"
                                onClick={() => handleReject(rec)}
                              >
                                Decline
                              </button>
                            </div>
                          )}
                          {(rec.status === 'RETURNED' || rec.status === 'REJECTED') && (
                            <span className="text-muted small">Completed</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ISSUE BOOK FORM */}
      {tab === 'issue' && (
        <div className="lib-card p-4 mx-auto" style={{ maxWidth: '720px' }}>
          <h4 className="font-serif fw-bold mb-1">Issue Book to Registered Member</h4>
          <p className="text-muted small mb-4">
            Select an active member and an available title to record a new checkout.
          </p>

          <form onSubmit={handleIssueBook}>
            <div className="mb-3">
              <label className="form-label fw-semibold small">Registered Member *</label>
              <select
                className="form-select form-select-lg"
                required
                value={issueForm.userId}
                onChange={(e) => setIssueForm({ ...issueForm, userId: e.target.value })}
              >
                <option value="">Choose a member...</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.fullName} ({m.memberCode}) — {m.email}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold small">Available Book *</label>
              <select
                className="form-select form-select-lg"
                required
                value={issueForm.bookId}
                onChange={(e) => setIssueForm({ ...issueForm, bookId: e.target.value })}
              >
                <option value="">Choose an available book...</option>
                {availableBooks.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title} — {b.author} ({b.availableCopies} avail)
                  </option>
                ))}
              </select>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-5">
                <label className="form-label fw-semibold small">Loan Period</label>
                <select
                  className="form-select"
                  value={issueForm.loanDays}
                  onChange={(e) => setIssueForm({ ...issueForm, loanDays: Number(e.target.value) })}
                >
                  <option value={7}>7 Days (Short Loan)</option>
                  <option value={14}>14 Days (Standard)</option>
                  <option value={21}>21 Days (Extended)</option>
                  <option value={30}>30 Days (Faculty / Research)</option>
                </select>
              </div>
              <div className="col-md-7">
                <label className="form-label fw-semibold small">Circulation Notes</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Optional desk note"
                  value={issueForm.notes}
                  onChange={(e) => setIssueForm({ ...issueForm, notes: e.target.value })}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-lg w-100" disabled={submitting}>
              {submitting ? 'Issuing Book...' : 'Confirm & Issue Book'}
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: SEARCH AVAILABLE BOOKS */}
      {tab === 'books' && (
        <div className="lib-card p-3 p-md-4">
          <div className="row g-3 align-items-center mb-3">
            <div className="col-md-7">
              <div className="input-group">
                <span className="input-group-text bg-white">
                  <i className="bi bi-search text-muted" />
                </span>
                <input
                  type="search"
                  className="form-control"
                  placeholder="Search title, author, category, or ISBN..."
                  value={bookSearch}
                  onChange={(e) => setBookSearch(e.target.value)}
                />
              </div>
            </div>
            <div className="col-md-5 d-flex justify-content-md-end">
              <div className="form-check form-switch">
                <input
                  id="staffAvailSwitch"
                  className="form-check-input"
                  type="checkbox"
                  checked={availableOnly}
                  onChange={(e) => setAvailableOnly(e.target.checked)}
                />
                <label className="form-check-label small fw-semibold" htmlFor="staffAvailSwitch">
                  Available copies only
                </label>
              </div>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table lib-table align-middle mb-0">
              <thead>
                <tr>
                  <th>Title & Author</th>
                  <th>Category</th>
                  <th>Shelf</th>
                  <th>Availability</th>
                  <th className="text-end">Quick Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredCatalog.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <div className="fw-semibold">{b.title}</div>
                      <div className="text-muted small">
                        {b.author} · ISBN {b.isbn}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-soft-info rounded-pill">{b.category}</span>
                    </td>
                    <td className="small">{b.shelfLocation || '—'}</td>
                    <td>
                      <span
                        className={`badge rounded-pill ${
                          b.availableCopies > 0 ? 'badge-soft-success' : 'badge-soft-danger'
                        }`}
                      >
                        {b.availableCopies} / {b.totalCopies} available
                      </span>
                    </td>
                    <td className="text-end">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary"
                        disabled={b.availableCopies <= 0}
                        onClick={() => {
                          setIssueForm({ ...issueForm, bookId: String(b.id) });
                          setTab('issue');
                        }}
                      >
                        Issue This Book
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
