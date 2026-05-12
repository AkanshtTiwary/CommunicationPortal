import React from 'react';

const badgeVariants = {
  primary: 'bg-primary-100 text-primary-700',
  success: 'bg-emerald-100 text-emerald-700',
  danger: 'bg-red-100 text-red-700',
  warning: 'bg-amber-100 text-amber-700',
  default: 'bg-surface-100 text-surface-600',
  info: 'bg-blue-100 text-blue-700',
};

export default function Badge({ children, variant = 'default', className = '' }) {
  return (
    <span
      className={`
        inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize
        ${badgeVariants[variant] || badgeVariants.default}
        ${className}
      `}
    >
      {children}
    </span>
  );
}

/** Helper: map update type to badge variant */
export function getUpdateBadgeVariant(type) {
  const map = {
    grade: 'primary',
    assignment: 'info',
    behavior: 'warning',
    announcement: 'default',
  };
  return map[type] || 'default';
}

/** Helper: map meeting status to badge variant */
export function getMeetingBadgeVariant(status) {
  const map = {
    pending: 'warning',
    confirmed: 'success',
    completed: 'primary',
    cancelled: 'danger',
  };
  return map[status] || 'default';
}