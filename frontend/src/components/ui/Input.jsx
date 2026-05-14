import React, { forwardRef } from 'react';

const Input = forwardRef(({
  label,
  error,
  icon: Icon,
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
      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Icon className="w-4 h-4 text-surface-400" />
          </div>
        )}
        <input
          ref={ref}
          className={`
            block w-full rounded-lg border bg-white px-3 py-2 text-sm
            transition-all duration-200 focus:outline-none
            ${Icon ? 'pl-10' : ''}
            ${error
              ? 'border-danger-500 ring-4 ring-danger-500/20 animate-shake'
              : 'border-surface-200 focus:border-accent-500 focus:ring-4 focus:ring-accent-500/20'
            }
            ${className}
          `}
          {...props}
        />
      </div>
      {error && <p className="text-sm text-danger-600">{error}</p>}
    </div>
  );
});

Input.displayName = 'Input';
export default Input;