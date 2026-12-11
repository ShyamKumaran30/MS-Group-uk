import React from 'react';

/**
 * Displays the bespoke MS Group UK emblem framed in white, blush pink, and strong orange.
 */
export default function MSLogo({ size = 'md', showWordmark = true, className = '' }) {
  const sizes = {
    sm: 'h-9 w-9',
    md: 'h-11 w-11',
    lg: 'h-20 w-20',
  };

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <div
        className={`${sizes[size] || sizes.md} relative rounded-full overflow-hidden border-2 border-flame-500 bg-white shadow-[0_6px_20px_rgba(249,115,22,0.22)] flex-shrink-0`}
      >
        <img
          src="/images/ms-group-uk-logo.jpg"
          alt="MS Group UK Crest"
          className="h-full w-full object-cover scale-125"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
            const fallback = e.currentTarget.nextElementSibling;
            if (fallback) fallback.style.display = 'flex';
          }}
        />
        <svg
          viewBox="0 0 64 64"
          className="hidden h-full w-full p-2 text-flame-600"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M12 48V24C12 14.059 20.954 6 32 6C43.046 6 52 14.059 52 24V48"
            stroke="currentColor"
            strokeWidth="2.5"
          />
          <path
            d="M18 44V22L32 38L46 22V44"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {showWordmark && (
        <div className="leading-tight">
          <span className="block font-serif text-lg tracking-wider text-plum-950 font-bold">
            MS GROUP <span className="text-flame-600">UK</span>
          </span>
          <span className="block text-[10px] uppercase tracking-[0.26em] text-blush-600 font-semibold">
            Hospitality &bull; Events
          </span>
        </div>
      )}
    </div>
  );
}
