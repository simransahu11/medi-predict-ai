import React, { useState } from 'react';

const VARIANTS = {
  warning: {
    wrapper: 'bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-300',
    icon: '⚠️',
    titleColor: 'text-yellow-800',
    textColor: 'text-yellow-700',
    closeColor: 'text-yellow-500 hover:text-yellow-700',
    bar: 'bg-yellow-400',
  },
  info: {
    wrapper: 'bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-300',
    icon: 'ℹ️',
    titleColor: 'text-blue-800',
    textColor: 'text-blue-700',
    closeColor: 'text-blue-400 hover:text-blue-600',
    bar: 'bg-blue-400',
  },
  danger: {
    wrapper: 'bg-gradient-to-r from-red-50 to-rose-50 border-red-300',
    icon: '🚨',
    titleColor: 'text-red-800',
    textColor: 'text-red-700',
    closeColor: 'text-red-400 hover:text-red-600',
    bar: 'bg-red-400',
  },
};

/**
 * MedicalDisclaimer — reusable disclaimer banner
 *
 * Props:
 *   variant   : 'warning' | 'info' | 'danger'   (default: 'warning')
 *   title     : string
 *   message   : string
 *   dismissible: boolean  (default: true)
 *   className : extra tailwind classes
 */
const MedicalDisclaimer = ({
  variant = 'warning',
  title,
  message,
  dismissible = true,
  className = '',
}) => {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  const v = VARIANTS[variant] || VARIANTS.warning;

  return (
    <div className={`relative rounded-2xl border-2 overflow-hidden mb-6 animate-fadeIn ${v.wrapper} ${className}`}>
      {/* Left accent bar */}
      <div className={`absolute left-0 top-0 bottom-0 w-1 ${v.bar}`} />

      <div className="flex items-start gap-3 px-5 py-4 pl-6">
        <span className="text-2xl flex-shrink-0 mt-0.5">{v.icon}</span>

        <div className="flex-1 min-w-0">
          {title && (
            <p className={`font-bold text-sm mb-0.5 ${v.titleColor}`}>{title}</p>
          )}
          <p className={`text-sm leading-relaxed ${v.textColor}`}>{message}</p>
        </div>

        {dismissible && (
          <button
            onClick={() => setDismissed(true)}
            className={`flex-shrink-0 text-lg font-bold transition-colors mt-0.5 ${v.closeColor}`}
            aria-label="Dismiss"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
};

export default MedicalDisclaimer;
