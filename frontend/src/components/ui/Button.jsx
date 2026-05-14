import React from 'react';
import { Loader2 } from 'lucide-react';

const variants = {
  primary: 'bg-primary-600 text-white hover:bg-primary-500 active:scale-[0.98] hover:scale-[1.02] transition-all duration-200 shadow-[0_4px_14px_0_rgba(99,102,241,0.39)] hover:shadow-[0_6px_20px_rgba(99,102,241,0.23)]',
  secondary: 'border border-surface-200 bg-white/50 backdrop-blur-md text-surface-900 hover:bg-white/80 active:scale-[0.98] transition-all duration-200 shadow-sm',
  danger: 'bg-danger-500 text-white hover:bg-danger-400 active:scale-[0.98] hover:scale-[1.02] transition-all duration-200 shadow-[0_4px_14px_0_rgba(239,68,68,0.39)]',
  ghost: 'text-primary-600 bg-transparent hover:bg-primary-50 active:scale-[0.98] transition-all duration-200',
};

const sizes = {
  sm: 'px-3 py-1.5 text-xs gap-1.5',
  md: 'px-4 py-2 text-sm gap-2',
  lg: 'px-6 py-3 text-base gap-2',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  ...props
}) {
  return (
    <button
      disabled={disabled || loading}
      className={`
        inline-flex items-center justify-center font-medium rounded-lg
        transition-all duration-200 cursor-pointer
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant] || variants.primary}
        ${sizes[size] || sizes.md}
        ${className}
      `}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
}