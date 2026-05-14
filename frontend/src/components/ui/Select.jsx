import React, { forwardRef } from 'react';

const Select = forwardRef(({
  label,
  options = [],
  error,
  className = '',
  ...props
}, ref) => {
  return (
    <div className="space-y-1">
      {label && (
        <label className="block text-sm font-medium text-surface-700">
          {label}
        </label>
      )}
      <select
        ref={ref}
        className={`
          block w-full rounded-lg border bg-white px-3 py-2 text-sm
          transition-all duration-200 focus:outline-none
          ${error
            ? 'border-danger-500 ring-4 ring-danger-500/20 animate-shake'
            : 'border-surface-200 focus:border-accent-500 focus:ring-4 focus:ring-accent-500/20'
          }
          ${className}
        `}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-sm text-danger-600">{error}</p>}
    </div>
  );
});

Select.displayName = 'Select';
export default Select;