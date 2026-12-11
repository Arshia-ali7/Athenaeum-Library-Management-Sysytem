import React from 'react';

export function BookCover({ book, compact = false }) {
  const toneClass = `tone-${book.coverTone || 'emerald'}`;
  const isAvailable = (book.availableCopies ?? 0) > 0;

  return (
    <div className={`book-cover ${toneClass}`} style={compact ? { minHeight: '132px' } : undefined}>
      <div className="d-flex justify-content-between align-items-start gap-2 position-relative" style={{ zIndex: 1 }}>
        <span
          className="badge rounded-pill"
          style={{
            background: 'rgba(255,255,255,0.18)',
            color: '#fff',
            fontSize: '0.68rem',
            letterSpacing: '0.03em',
          }}
        >
          {book.category}
        </span>
        {book.shelfLocation && (
          <span className="small text-white-50 fw-semibold" style={{ fontSize: '0.72rem' }}>
            {book.shelfLocation}
          </span>
        )}
      </div>

      <div className="position-relative my-2" style={{ zIndex: 1 }}>
        <div
          className="font-serif fw-semibold text-white"
          style={{
            fontSize: compact ? '0.98rem' : '1.12rem',
            lineHeight: 1.25,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {book.title}
        </div>
        <div className="text-white-50 mt-1" style={{ fontSize: '0.8rem' }}>
          {book.author}
        </div>
      </div>

      <div className="d-flex justify-content-between align-items-center position-relative" style={{ zIndex: 1 }}>
        <span className="small text-white-50" style={{ fontSize: '0.72rem' }}>
          ISBN {book.isbn}
        </span>
        <span
          className="badge rounded-pill"
          style={{
            background: isAvailable ? 'rgba(220, 252, 231, 0.92)' : 'rgba(254, 226, 226, 0.92)',
            color: isAvailable ? '#14532d' : '#7f1d1d',
            fontSize: '0.7rem',
            fontWeight: 700,
          }}
        >
          {book.availableCopies}/{book.totalCopies} avail
        </span>
      </div>
    </div>
  );
}
