import React from 'react';
import { useAuth } from '../context/AuthContext';

export function ToastBanner() {
  const { toast, setToast } = useAuth();
  if (!toast) return null;

  const iconMap = {
    success: 'bi-check-circle-fill text-success',
    danger: 'bi-exclamation-triangle-fill text-danger',
    warning: 'bi-exclamation-circle-fill text-warning',
    info: 'bi-info-circle-fill text-primary',
  };

  return (
    <div
      className="position-fixed bottom-0 end-0 p-3 no-print"
      style={{ zIndex: 1080, maxWidth: '400px', width: '100%' }}
    >
      <div className="lib-card p-3 shadow-lg border d-flex align-items-start gap-3">
        <i className={`bi ${iconMap[toast.variant] || iconMap.info} fs-5`} />
        <div className="flex-grow-1 small fw-medium">{toast.message}</div>
        <button
          type="button"
          className="btn-close btn-sm"
          aria-label="Close"
          onClick={() => setToast(null)}
        />
      </div>
    </div>
  );
}
