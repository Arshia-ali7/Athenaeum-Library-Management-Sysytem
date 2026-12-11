import React, { useEffect, useState } from 'react';
import { libraryApi } from '../api/libraryApi';
import { useAuth } from '../context/AuthContext';

const EMPTY_BOOK = {
  isbn: '',
  title: '',
  author: '',
  category: '',
  publisher: '',
  publicationYear: new Date().getFullYear(),
  shelfLocation: '',
  description: '',
  coverTone: 'emerald',
  totalCopies: 3,
  availableCopies: 3,
};

const EMPTY_ACCOUNT = {
  fullName: '',
  email: '',
  username: '',
  password: '',
  role: 'STAFF',
  status: 'ACTIVE',
  phone: '',
  department: '',
  address: '',
  newPassword: '',
};

export function AdminDashboard() {
  const { notify } = useAuth();
  const [tab, setTab] = useState('reports');
  const [reportTab, setReportTab] = useState('overdue');

  const [report, setReport] = useState(null);
  const [books, setBooks] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [bookSearch, setBookSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [bookModal, setBookModal] = useState(null); // null | { mode: 'create'|'edit', data }
  const [accountModal, setAccountModal] = useState(null); // null | { mode: 'create'|'edit', data }
  const [saving, setSaving] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [rep, bookList, acctList] = await Promise.all([
        libraryApi.getSummaryReport(),
        libraryApi.listBooks({ q: bookSearch }),
        libraryApi.listAccounts(),
      ]);
      setReport(rep);
      setBooks(bookList);
      setAccounts(acctList);
    } catch (err) {
      notify(err.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    const t = setTimeout(async () => {
      try {
        const list = await libraryApi.listBooks({ q: bookSearch });
        setBooks(list);
      } catch {
        // ignore search error
      }
    }, 180);
    return () => clearTimeout(t);
  }, [bookSearch]);

  const staffList = accounts.filter((a) => a.role === 'STAFF');
  const memberList = accounts.filter((a) => a.role === 'USER');
  const pendingUsers = memberList.filter((a) => a.status === 'PENDING');

  const handleSaveBook = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...bookModal.data,
        publicationYear: bookModal.data.publicationYear ? Number(bookModal.data.publicationYear) : null,
        totalCopies: Number(bookModal.data.totalCopies),
        availableCopies:
          bookModal.data.availableCopies !== '' && bookModal.data.availableCopies !== null
            ? Number(bookModal.data.availableCopies)
            : null,
      };
      if (bookModal.mode === 'create') {
        await libraryApi.createBook(payload);
        notify(`Added "${payload.title}" to catalog.`, 'success');
      } else {
        await libraryApi.updateBook(bookModal.data.id, payload);
        notify(`Updated "${payload.title}".`, 'success');
      }
      setBookModal(null);
      await loadAll();
    } catch (err) {
      notify(err.message, 'danger');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBook = async (book) => {
    if (!window.confirm(`Remove "${book.title}" from the catalog?`)) return;
    try {
      await libraryApi.deleteBook(book.id);
      notify(`Removed "${book.title}".`, 'info');
      await loadAll();
    } catch (err) {
      notify(err.message, 'danger');
    }
  };

  const handleSaveAccount = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (accountModal.mode === 'create') {
        await libraryApi.createAccount(accountModal.data);
        notify(`Created ${accountModal.data.role.toLowerCase()} account for ${accountModal.data.fullName}.`, 'success');
      } else {
        await libraryApi.updateAccount(accountModal.data.id, accountModal.data);
        notify(`Updated account for ${accountModal.data.fullName}.`, 'success');
      }
      setAccountModal(null);
      await loadAll();
    } catch (err) {
      notify(err.message, 'danger');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatus = async (acct, status) => {
    try {
      await libraryApi.updateAccount(acct.id, {
        fullName: acct.fullName,
        email: acct.email,
        role: acct.role,
        status,
        phone: acct.phone || '',
        department: acct.department || '',
        address: acct.address || '',
      });
      notify(`${acct.fullName} is now ${status.toLowerCase()}.`, 'success');
      await loadAll();
    } catch (err) {
      notify(err.message, 'danger');
    }
  };

  const handleDeleteAccount = async (acct) => {
    if (!window.confirm(`Delete account "${acct.username}" (${acct.fullName})?`)) return;
    try {
      await libraryApi.deleteAccount(acct.id);
      notify(`Deleted account ${acct.username}.`, 'info');
      await loadAll();
    } catch (err) {
      notify(err.message, 'danger');
    }
  };

  const exportCsv = () => {
    if (!report) return;
    const rows =
      reportTab === 'issued'
        ? report.issuedRecords
        : reportTab === 'returned'
        ? report.returnedRecords
        : report.overdueRecords;

    const header = ['Record ID', 'Book Title', 'ISBN', 'Borrower', 'Member ID', 'Borrow Date', 'Due Date', 'Return Date', 'Status', 'Fine'];
    const lines = [
      header.join(','),
      ...rows.map((r) =>
        [
          r.id,
          `"${(r.book?.title || '').replace(/"/g, '""')}"`,
          r.book?.isbn || '',
          `"${(r.user?.fullName || '').replace(/"/g, '""')}"`,
          r.user?.memberCode || '',
          r.borrowDate || '',
          r.dueDate || '',
          r.returnDate || '',
          r.overdue ? 'OVERDUE' : r.status,
          r.fineAmount ?? 0,
        ].join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `library-${reportTab}-report.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const activeReportRows = report
    ? reportTab === 'issued'
      ? report.issuedRecords
      : reportTab === 'returned'
      ? report.returnedRecords
      : report.overdueRecords
    : [];

  return (
    <div className="container py-4">
      {/* Header */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <span className="badge badge-soft-danger rounded-pill px-3 py-1 mb-2">
            ADMINISTRATOR CONSOLE
          </span>
          <h2 className="font-serif fw-bold mb-0">Library Governance & Reports</h2>
          <p className="text-muted small mb-0">
            Manage catalog records, staff & user accounts, registrations, and circulation reports.
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2 no-print">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setBookModal({ mode: 'create', data: { ...EMPTY_BOOK } })}
          >
            <i className="bi bi-plus-lg me-1" /> Add Book
          </button>
          <button
            type="button"
            className="btn btn-outline-primary"
            onClick={() =>
              setAccountModal({ mode: 'create', data: { ...EMPTY_ACCOUNT, role: 'STAFF' } })
            }
          >
            <i className="bi bi-person-badge me-1" /> Add Staff
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <ul className="nav nav-pills lib-pill-tabs mb-4 gap-2 no-print">
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${tab === 'reports' ? 'active' : ''}`}
            onClick={() => setTab('reports')}
          >
            <i className="bi bi-bar-chart-line me-2" />
            Reports & Overview
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${tab === 'books' ? 'active' : ''}`}
            onClick={() => setTab('books')}
          >
            <i className="bi bi-bookshelf me-2" />
            Manage Books ({books.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${tab === 'staff' ? 'active' : ''}`}
            onClick={() => setTab('staff')}
          >
            <i className="bi bi-person-workspace me-2" />
            Staff Accounts ({staffList.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${tab === 'users' ? 'active' : ''}`}
            onClick={() => setTab('users')}
          >
            <i className="bi bi-people me-2" />
            User Accounts ({memberList.length})
            {pendingUsers.length > 0 && (
              <span className="badge bg-warning text-dark ms-2">{pendingUsers.length} pending</span>
            )}
          </button>
        </li>
      </ul>

      {loading && !report ? (
        <div className="text-center py-5">
          <div className="spinner-border text-lib-primary" />
        </div>
      ) : (
        <>
          {/* TAB 1: REPORTS & OVERVIEW */}
          {tab === 'reports' && report && (
            <div className="d-grid gap-4">
              <div className="row g-3">
                {[
                  {
                    label: 'Catalog Inventory',
                    value: `${report.availableCopies} / ${report.totalCopies}`,
                    sub: `${report.totalTitles} distinct titles`,
                    icon: 'bi-journal-richtext',
                    bg: '#ebf0f7',
                    color: '#1b365d',
                  },
                  {
                    label: 'Currently Issued',
                    value: report.issuedCount,
                    sub: `${report.pendingRequestsCount} pending requests`,
                    icon: 'bi-arrow-up-right-circle',
                    bg: '#efece4',
                    color: '#4f5866',
                  },
                  {
                    label: 'Overdue Books',
                    value: report.overdueCount,
                    sub: 'Past due date & unreturned',
                    icon: 'bi-exclamation-octagon',
                    bg: '#feeceb',
                    color: '#b42318',
                  },
                  {
                    label: 'Returned Loans',
                    value: report.returnedCount,
                    sub: `$${Number(report.collectedFines || 0).toFixed(2)} fines recorded`,
                    icon: 'bi-check2-circle',
                    bg: '#faf1dc',
                    color: '#a6731e',
                  },
                ].map((kpi) => (
                  <div key={kpi.label} className="col-sm-6 col-xl-3">
                    <div className="lib-card p-3 h-100 d-flex align-items-center gap-3">
                      <div
                        className="stat-icon-box flex-shrink-0"
                        style={{ backgroundColor: kpi.bg, color: kpi.color }}
                      >
                        <i className={`bi ${kpi.icon}`} />
                      </div>
                      <div>
                        <div className="text-muted small fw-semibold">{kpi.label}</div>
                        <div className="fs-4 fw-bold font-serif lh-sm">{kpi.value}</div>
                        <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                          {kpi.sub}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Circulation Reports Table */}
              <div className="lib-card p-3 p-md-4">
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
                  <div>
                    <h4 className="font-serif fw-bold mb-1">Circulation Reports</h4>
                    <p className="text-muted small mb-0">
                      Inspect issued, returned, and overdue borrowing activity.
                    </p>
                  </div>
                  <div className="d-flex flex-wrap gap-2 no-print">
                    <button type="button" className="btn btn-sm btn-outline-secondary" onClick={exportCsv}>
                      <i className="bi bi-download me-1" /> Export CSV
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => window.print()}
                    >
                      <i className="bi bi-printer me-1" /> Print Report
                    </button>
                  </div>
                </div>

                <div className="btn-group mb-3 no-print" role="group">
                  <button
                    type="button"
                    className={`btn btn-sm ${reportTab === 'overdue' ? 'btn-danger' : 'btn-outline-danger'}`}
                    onClick={() => setReportTab('overdue')}
                  >
                    Overdue Books ({report.overdueCount})
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${reportTab === 'issued' ? 'btn-primary' : 'btn-outline-primary'}`}
                    onClick={() => setReportTab('issued')}
                  >
                    Issued Books ({report.issuedCount})
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${reportTab === 'returned' ? 'btn-success' : 'btn-outline-success'}`}
                    onClick={() => setReportTab('returned')}
                  >
                    Returned Books ({report.returnedCount})
                  </button>
                </div>

                <div className="table-responsive">
                  <table className="table lib-table align-middle mb-0">
                    <thead>
                      <tr>
                        <th>Book</th>
                        <th>Member</th>
                        <th>Borrow Date</th>
                        <th>Due Date</th>
                        <th>{reportTab === 'returned' ? 'Return Date' : 'Status'}</th>
                        <th>Fine / Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeReportRows.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="text-center text-muted py-4">
                            No records in this report view.
                          </td>
                        </tr>
                      ) : (
                        activeReportRows.map((rec) => (
                          <tr key={rec.id}>
                            <td>
                              <div className="fw-semibold">{rec.book?.title}</div>
                              <div className="text-muted small">ISBN {rec.book?.isbn}</div>
                            </td>
                            <td>
                              <div className="fw-semibold">{rec.user?.fullName}</div>
                              <div className="text-muted small">{rec.user?.memberCode}</div>
                            </td>
                            <td className="small">{rec.borrowDate}</td>
                            <td className="small fw-semibold">{rec.dueDate}</td>
                            <td>
                              {reportTab === 'returned' ? (
                                <span className="badge badge-soft-success rounded-pill">
                                  Returned {rec.returnDate}
                                </span>
                              ) : rec.overdue ? (
                                <span className="badge badge-soft-danger rounded-pill">
                                  Overdue {rec.overdueDays}d
                                </span>
                              ) : (
                                <span className="badge badge-soft-info rounded-pill">On Time</span>
                              )}
                            </td>
                            <td className="small">
                              {rec.fineAmount > 0 ? (
                                <span className="text-danger fw-bold">${rec.fineAmount.toFixed(2)}</span>
                              ) : rec.overdue ? (
                                <span className="text-danger fw-semibold">
                                  Est. ${(rec.overdueDays * 1.5).toFixed(2)}
                                </span>
                              ) : (
                                <span className="text-muted">{rec.notes || '—'}</span>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Category Breakdown */}
              <div className="lib-card p-3 p-md-4">
                <h5 className="font-serif fw-bold mb-3">Collection Distribution by Category</h5>
                <div className="table-responsive">
                  <table className="table lib-table align-middle mb-0">
                    <thead>
                      <tr>
                        <th>Category</th>
                        <th>Titles</th>
                        <th>Total Copies</th>
                        <th>Available</th>
                        <th style={{ width: '32%' }}>Shelf Availability</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.categoryBreakdown.map((c) => {
                        const pct = c.totalCopies > 0 ? Math.round((c.availableCopies / c.totalCopies) * 100) : 0;
                        return (
                          <tr key={c.category}>
                            <td className="fw-semibold">{c.category}</td>
                            <td>{c.titles}</td>
                            <td>{c.totalCopies}</td>
                            <td>{c.availableCopies}</td>
                            <td>
                              <div className="d-flex align-items-center gap-2">
                                <div className="progress flex-grow-1" style={{ height: '8px' }}>
                                  <div className="progress-bar bg-success" style={{ width: `${pct}%` }} />
                                </div>
                                <span className="small text-muted">{pct}%</span>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MANAGE BOOKS */}
          {tab === 'books' && (
            <div className="lib-card p-3 p-md-4">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
                <div className="input-group" style={{ maxWidth: '420px' }}>
                  <span className="input-group-text bg-white">
                    <i className="bi bi-search text-muted" />
                  </span>
                  <input
                    type="search"
                    className="form-control"
                    placeholder="Filter books by title, author, category, ISBN..."
                    value={bookSearch}
                    onChange={(e) => setBookSearch(e.target.value)}
                  />
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setBookModal({ mode: 'create', data: { ...EMPTY_BOOK } })}
                >
                  <i className="bi bi-plus-lg me-1" /> Add New Book
                </button>
              </div>

              <div className="table-responsive">
                <table className="table lib-table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Title & Author</th>
                      <th>Category</th>
                      <th>ISBN</th>
                      <th>Shelf</th>
                      <th>Copies (Avail / Total)</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {books.map((b) => (
                      <tr key={b.id}>
                        <td>
                          <div className="fw-semibold">{b.title}</div>
                          <div className="text-muted small">
                            {b.author} {b.publicationYear ? `· ${b.publicationYear}` : ''}
                          </div>
                        </td>
                        <td>
                          <span className="badge badge-soft-info rounded-pill">{b.category}</span>
                        </td>
                        <td className="small font-monospace">{b.isbn}</td>
                        <td className="small">{b.shelfLocation || '—'}</td>
                        <td>
                          <span
                            className={`badge rounded-pill ${
                              b.availableCopies > 0 ? 'badge-soft-success' : 'badge-soft-danger'
                            }`}
                          >
                            {b.availableCopies} / {b.totalCopies}
                          </span>
                        </td>
                        <td className="text-end">
                          <div className="btn-group btn-group-sm">
                            <button
                              type="button"
                              className="btn btn-outline-primary"
                              onClick={() => setBookModal({ mode: 'edit', data: { ...b } })}
                            >
                              <i className="bi bi-pencil" /> Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline-danger"
                              onClick={() => handleDeleteBook(b)}
                            >
                              <i className="bi bi-trash" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: STAFF ACCOUNTS */}
          {tab === 'staff' && (
            <div className="lib-card p-3 p-md-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <h5 className="font-serif fw-bold mb-0">Library Staff Accounts</h5>
                  <span className="text-muted small">
                    Staff manage daily circulation, book issuing, returns, and overdue monitoring.
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() =>
                    setAccountModal({ mode: 'create', data: { ...EMPTY_ACCOUNT, role: 'STAFF' } })
                  }
                >
                  <i className="bi bi-person-plus me-1" /> New Staff Account
                </button>
              </div>

              <div className="table-responsive">
                <table className="table lib-table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Staff Member</th>
                      <th>Code / Username</th>
                      <th>Department</th>
                      <th>Status</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {staffList.map((s) => (
                      <tr key={s.id}>
                        <td>
                          <div className="fw-semibold">{s.fullName}</div>
                          <div className="text-muted small">{s.email}</div>
                        </td>
                        <td className="small">
                          <span className="fw-semibold">{s.memberCode}</span> · @{s.username}
                        </td>
                        <td className="small">{s.department || 'Circulation'}</td>
                        <td>
                          <span
                            className={`badge rounded-pill ${
                              s.status === 'ACTIVE' ? 'badge-soft-success' : 'badge-soft-danger'
                            }`}
                          >
                            {s.status}
                          </span>
                        </td>
                        <td className="text-end">
                          <div className="btn-group btn-group-sm">
                            <button
                              type="button"
                              className="btn btn-outline-primary"
                              onClick={() =>
                                setAccountModal({ mode: 'edit', data: { ...s, newPassword: '' } })
                              }
                            >
                              Edit
                            </button>
                            {s.status === 'ACTIVE' ? (
                              <button
                                type="button"
                                className="btn btn-outline-warning"
                                onClick={() => handleQuickStatus(s, 'SUSPENDED')}
                              >
                                Suspend
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="btn btn-outline-success"
                                onClick={() => handleQuickStatus(s, 'ACTIVE')}
                              >
                                Activate
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn btn-outline-danger"
                              onClick={() => handleDeleteAccount(s)}
                            >
                              <i className="bi bi-trash" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: USER ACCOUNTS & REGISTRATIONS */}
          {tab === 'users' && (
            <div className="lib-card p-3 p-md-4">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div>
                  <h5 className="font-serif fw-bold mb-0">Registered Readers & Approvals</h5>
                  <span className="text-muted small">
                    Approve pending registrations, update user profiles, or manage access.
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() =>
                    setAccountModal({ mode: 'create', data: { ...EMPTY_ACCOUNT, role: 'USER' } })
                  }
                >
                  <i className="bi bi-person-plus me-1" /> Register User
                </button>
              </div>

              <div className="table-responsive">
                <table className="table lib-table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Member</th>
                      <th>ID / Username</th>
                      <th>Department & Contact</th>
                      <th>Status</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {memberList.map((u) => (
                      <tr key={u.id}>
                        <td>
                          <div className="fw-semibold">{u.fullName}</div>
                          <div className="text-muted small">{u.email}</div>
                        </td>
                        <td className="small">
                          <span className="fw-semibold">{u.memberCode}</span> · @{u.username}
                        </td>
                        <td className="small">
                          <div>{u.department || 'General Member'}</div>
                          <div className="text-muted">{u.phone || '—'}</div>
                        </td>
                        <td>
                          <span
                            className={`badge rounded-pill ${
                              u.status === 'ACTIVE'
                                ? 'badge-soft-success'
                                : u.status === 'PENDING'
                                ? 'badge-soft-warning'
                                : 'badge-soft-danger'
                            }`}
                          >
                            {u.status}
                          </span>
                        </td>
                        <td className="text-end">
                          <div className="btn-group btn-group-sm">
                            {u.status === 'PENDING' && (
                              <button
                                type="button"
                                className="btn btn-success"
                                onClick={() => handleQuickStatus(u, 'ACTIVE')}
                              >
                                <i className="bi bi-check-lg me-1" /> Approve
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn btn-outline-primary"
                              onClick={() =>
                                setAccountModal({ mode: 'edit', data: { ...u, newPassword: '' } })
                              }
                            >
                              Edit
                            </button>
                            {u.status === 'ACTIVE' ? (
                              <button
                                type="button"
                                className="btn btn-outline-warning"
                                onClick={() => handleQuickStatus(u, 'SUSPENDED')}
                              >
                                Suspend
                              </button>
                            ) : u.status === 'SUSPENDED' ? (
                              <button
                                type="button"
                                className="btn btn-outline-success"
                                onClick={() => handleQuickStatus(u, 'ACTIVE')}
                              >
                                Reactivate
                              </button>
                            ) : null}
                            <button
                              type="button"
                              className="btn btn-outline-danger"
                              onClick={() => handleDeleteAccount(u)}
                            >
                              <i className="bi bi-trash" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* BOOK MODAL */}
      {bookModal && (
        <div
          className="modal d-block"
          style={{ backgroundColor: 'rgba(15,23,42,0.55)', zIndex: 1060 }}
          onClick={() => setBookModal(null)}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <form className="modal-content border-0 shadow-lg" onSubmit={handleSaveBook}>
              <div className="modal-header">
                <h5 className="modal-title font-serif fw-bold">
                  {bookModal.mode === 'create' ? 'Add Book to Catalog' : 'Update Book Record'}
                </h5>
                <button type="button" className="btn-close" onClick={() => setBookModal(null)} />
              </div>
              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-md-8">
                    <label className="form-label small fw-semibold">Book Title *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={bookModal.data.title}
                      onChange={(e) =>
                        setBookModal({ ...bookModal, data: { ...bookModal.data, title: e.target.value } })
                      }
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">ISBN *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={bookModal.data.isbn}
                      onChange={(e) =>
                        setBookModal({ ...bookModal, data: { ...bookModal.data, isbn: e.target.value } })
                      }
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Author *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={bookModal.data.author}
                      onChange={(e) =>
                        setBookModal({ ...bookModal, data: { ...bookModal.data, author: e.target.value } })
                      }
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Category *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      placeholder="e.g. Computer Science, History"
                      value={bookModal.data.category}
                      onChange={(e) =>
                        setBookModal({ ...bookModal, data: { ...bookModal.data, category: e.target.value } })
                      }
                    />
                  </div>
                  <div className="col-md-5">
                    <label className="form-label small fw-semibold">Publisher</label>
                    <input
                      type="text"
                      className="form-control"
                      value={bookModal.data.publisher || ''}
                      onChange={(e) =>
                        setBookModal({ ...bookModal, data: { ...bookModal.data, publisher: e.target.value } })
                      }
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label small fw-semibold">Year</label>
                    <input
                      type="number"
                      className="form-control"
                      value={bookModal.data.publicationYear || ''}
                      onChange={(e) =>
                        setBookModal({
                          ...bookModal,
                          data: { ...bookModal.data, publicationYear: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Shelf Location</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. CS-A12"
                      value={bookModal.data.shelfLocation || ''}
                      onChange={(e) =>
                        setBookModal({
                          ...bookModal,
                          data: { ...bookModal.data, shelfLocation: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Total Copies *</label>
                    <input
                      type="number"
                      min={1}
                      className="form-control"
                      required
                      value={bookModal.data.totalCopies}
                      onChange={(e) =>
                        setBookModal({
                          ...bookModal,
                          data: { ...bookModal.data, totalCopies: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Available Copies</label>
                    <input
                      type="number"
                      min={0}
                      className="form-control"
                      value={bookModal.data.availableCopies ?? ''}
                      onChange={(e) =>
                        setBookModal({
                          ...bookModal,
                          data: { ...bookModal.data, availableCopies: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Cover Tone</label>
                    <select
                      className="form-select"
                      value={bookModal.data.coverTone || 'emerald'}
                      onChange={(e) =>
                        setBookModal({
                          ...bookModal,
                          data: { ...bookModal.data, coverTone: e.target.value },
                        })
                      }
                    >
                      <option value="emerald">Forest Emerald</option>
                      <option value="slate">Slate Charcoal</option>
                      <option value="indigo">Deep Indigo</option>
                      <option value="burgundy">Classic Burgundy</option>
                      <option value="amber">Warm Amber</option>
                      <option value="terracotta">Terracotta</option>
                    </select>
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-semibold">Description</label>
                    <textarea
                      rows={3}
                      className="form-control"
                      value={bookModal.data.description || ''}
                      onChange={(e) =>
                        setBookModal({
                          ...bookModal,
                          data: { ...bookModal.data, description: e.target.value },
                        })
                      }
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline-secondary" onClick={() => setBookModal(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Book'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ACCOUNT MODAL */}
      {accountModal && (
        <div
          className="modal d-block"
          style={{ backgroundColor: 'rgba(15,23,42,0.55)', zIndex: 1060 }}
          onClick={() => setAccountModal(null)}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <form className="modal-content border-0 shadow-lg" onSubmit={handleSaveAccount}>
              <div className="modal-header">
                <h5 className="modal-title font-serif fw-bold">
                  {accountModal.mode === 'create' ? 'Create Account' : 'Update Account'}
                </h5>
                <button type="button" className="btn-close" onClick={() => setAccountModal(null)} />
              </div>
              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Full Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={accountModal.data.fullName}
                      onChange={(e) =>
                        setAccountModal({
                          ...accountModal,
                          data: { ...accountModal.data, fullName: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Email *</label>
                    <input
                      type="email"
                      className="form-control"
                      required
                      value={accountModal.data.email}
                      onChange={(e) =>
                        setAccountModal({
                          ...accountModal,
                          data: { ...accountModal.data, email: e.target.value },
                        })
                      }
                    />
                  </div>
                  {accountModal.mode === 'create' && (
                    <>
                      <div className="col-md-6">
                        <label className="form-label small fw-semibold">Username *</label>
                        <input
                          type="text"
                          className="form-control"
                          required
                          value={accountModal.data.username}
                          onChange={(e) =>
                            setAccountModal({
                              ...accountModal,
                              data: { ...accountModal.data, username: e.target.value },
                            })
                          }
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label small fw-semibold">Password *</label>
                        <input
                          type="password"
                          className="form-control"
                          required
                          value={accountModal.data.password}
                          onChange={(e) =>
                            setAccountModal({
                              ...accountModal,
                              data: { ...accountModal.data, password: e.target.value },
                            })
                          }
                        />
                      </div>
                    </>
                  )}
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Role</label>
                    <select
                      className="form-select"
                      value={accountModal.data.role}
                      onChange={(e) =>
                        setAccountModal({
                          ...accountModal,
                          data: { ...accountModal.data, role: e.target.value },
                        })
                      }
                    >
                      <option value="STAFF">STAFF</option>
                      <option value="USER">USER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Status</label>
                    <select
                      className="form-select"
                      value={accountModal.data.status}
                      onChange={(e) =>
                        setAccountModal({
                          ...accountModal,
                          data: { ...accountModal.data, status: e.target.value },
                        })
                      }
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="PENDING">PENDING</option>
                      <option value="SUSPENDED">SUSPENDED</option>
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Phone</label>
                    <input
                      type="text"
                      className="form-control"
                      value={accountModal.data.phone || ''}
                      onChange={(e) =>
                        setAccountModal({
                          ...accountModal,
                          data: { ...accountModal.data, phone: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Department</label>
                    <input
                      type="text"
                      className="form-control"
                      value={accountModal.data.department || ''}
                      onChange={(e) =>
                        setAccountModal({
                          ...accountModal,
                          data: { ...accountModal.data, department: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Address</label>
                    <input
                      type="text"
                      className="form-control"
                      value={accountModal.data.address || ''}
                      onChange={(e) =>
                        setAccountModal({
                          ...accountModal,
                          data: { ...accountModal.data, address: e.target.value },
                        })
                      }
                    />
                  </div>
                  {accountModal.mode === 'edit' && (
                    <div className="col-12">
                      <label className="form-label small fw-semibold">
                        Reset Password (leave blank to keep existing)
                      </label>
                      <input
                        type="password"
                        className="form-control"
                        value={accountModal.data.newPassword || ''}
                        onChange={(e) =>
                          setAccountModal({
                            ...accountModal,
                            data: { ...accountModal.data, newPassword: e.target.value },
                          })
                        }
                      />
                    </div>
                  )}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline-secondary" onClick={() => setAccountModal(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
