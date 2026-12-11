import React from 'react';
import { BookCover } from './BookCover';

export function BookDetailModal({ book, onClose, onBorrow, onRequest, user, busy }) {
  if (!book) return null;
  const available = book.availableCopies > 0;
  const availPct = book.totalCopies > 0 ? Math.round((book.availableCopies / book.totalCopies) * 100) : 0;

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(15, 23, 42, 0.55)', zIndex: 1055 }}
      onClick={onClose}
    >
      <div className="modal-dialog modal-lg modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
        <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '18px' }}>
          <div className="modal-header border-0 pb-0">
            <span className="badge badge-soft-neutral px-3 py-2 rounded-pill">
              <i className="bi bi-upc-scan me-1" /> ISBN: {book.isbn}
            </span>
            <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
          </div>

          <div className="modal-body p-4">
            <div className="row g-4 align-items-start">
              <div className="col-md-5">
                <BookCover book={book} />
                <div className="mt-3 p-3 rounded-3" style={{ background: 'var(--lib-surface-soft)' }}>
                  <div className="d-flex justify-content-between small fw-semibold mb-1">
                    <span>Shelf Availability</span>
                    <span>
                      {book.availableCopies} of {book.totalCopies} copies
                    </span>
                  </div>
                  <div className="progress" style={{ height: '8px' }}>
                    <div
                      className={`progress-bar ${available ? 'bg-success' : 'bg-danger'}`}
                      style={{ width: `${availPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="col-md-7">
                <span className="badge badge-soft-info rounded-pill mb-2">{book.category}</span>
                <h3 className="font-serif fw-bold mb-1">{book.title}</h3>
                <p className="text-muted fw-medium mb-3">by {book.author}</p>

                <p className="text-secondary small lh-base mb-4">
                  {book.description || 'No synopsis recorded for this title.'}
                </p>

                <div className="row g-2 small mb-4">
                  <div className="col-6">
                    <div className="p-2 rounded border bg-light">
                      <div className="text-muted" style={{ fontSize: '0.72rem' }}>PUBLISHER</div>
                      <div className="fw-semibold">{book.publisher || '—'}</div>
                    </div>
                  </div>
                  <div className="col-3">
                    <div className="p-2 rounded border bg-light">
                      <div className="text-muted" style={{ fontSize: '0.72rem' }}>YEAR</div>
                      <div className="fw-semibold">{book.publicationYear || '—'}</div>
                    </div>
                  </div>
                  <div className="col-3">
                    <div className="p-2 rounded border bg-light">
                      <div className="text-muted" style={{ fontSize: '0.72rem' }}>SHELF</div>
                      <div className="fw-semibold">{book.shelfLocation || '—'}</div>
                    </div>
                  </div>
                </div>

                {user?.role === 'USER' && (
                  <div className="d-flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="btn btn-primary px-4"
                      disabled={!available || busy}
                      onClick={() => onBorrow(book)}
                    >
                      <i className="bi bi-journal-check me-2" />
                      {available ? 'Borrow Now (14 Days)' : 'Currently Unavailable'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-primary"
                      disabled={!available || busy}
                      onClick={() => onRequest(book)}
                    >
                      <i className="bi bi-send me-2" />
                      Request Staff Issue
                    </button>
                  </div>
                )}

                {!user && (
                  <div className="alert alert-light border small mb-0">
                    <i className="bi bi-info-circle me-2 text-primary" />
                    Sign in as a Library Member to borrow or request this book.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
