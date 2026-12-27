import React from 'react';

/**
 * Official Steadfast — "The Radical Change" logo mark
 */
export function SteadfastLogo({ size = 56, className = '' }) {
  return (
    <img
      src="/steadfast-logo.png"
      alt="Steadfast — The Radical Change"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={`rounded-full object-contain bg-white shrink-0 ${className}`}
    />
  );
}

/**
 * Stylized microphone illustration inspired by the Steadfast brand backdrop
 */
export function BrandMicrophone({ className = '' }) {
  return (
    <svg
      viewBox="0 0 120 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="micBody" x1="36" y1="20" x2="84" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1ca8b8" />
          <stop offset="55%" stopColor="#0a5b7c" />
          <stop offset="100%" stopColor="#0b2c4d" />
        </linearGradient>
      </defs>
      {/* Sound waves */}
      <path d="M24 44C18 52 18 68 24 76" stroke="#26c6da" strokeWidth="3.2" strokeLinecap="round" opacity="0.8" />
      <path d="M14 36C4 49 4 71 14 84" stroke="#26c6da" strokeWidth="2.8" strokeLinecap="round" opacity="0.45" />
      <path d="M96 44C102 52 102 68 96 76" stroke="#26c6da" strokeWidth="3.2" strokeLinecap="round" opacity="0.8" />
      <path d="M106 36C116 49 116 71 106 84" stroke="#26c6da" strokeWidth="2.8" strokeLinecap="round" opacity="0.45" />
      {/* Capsule */}
      <rect x="38" y="18" width="44" height="72" rx="22" fill="url(#micBody)" />
      {/* Grille lines */}
      {[34, 44, 54, 64, 74].map((y) => (
        <line key={y} x1="45" y1={y} x2="75" y2={y} stroke="#7ce7ef" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
      ))}
      {/* U-bracket */}
      <path
        d="M28 58C28 80 42 98 60 98C78 98 92 80 92 58"
        stroke="#0b2c4d"
        strokeWidth="6"
        strokeLinecap="round"
      />
      {/* Stem & base */}
      <line x1="60" y1="98" x2="60" y2="128" stroke="#0b2c4d" strokeWidth="7" strokeLinecap="round" />
      <ellipse cx="60" cy="132" rx="24" ry="7" fill="#0b2c4d" />
      <ellipse cx="60" cy="130" rx="20" ry="4" fill="#138496" opacity="0.4" />
    </svg>
  );
}

/**
 * Circular avatar showing student/staff initials on a matching Steadfast gradient (or custom uploaded photo)
 */
export function Avatar({ name = 'Student', color = 'from-[#0b2c4d] to-[#0092a1]', photoUrl = null, size = 'md', ring = false, className = '' }) {
  const initials = name
    .replace(/^Prof\.\s*/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const sizeClasses = {
    xs: 'w-8 h-8 text-xs',
    sm: 'w-10 h-10 text-sm',
    md: 'w-12 h-12 text-base',
    lg: 'w-16 h-16 text-xl',
    xl: 'w-24 h-24 text-2xl',
    '2xl': 'w-28 h-28 text-3xl',
  };

  return (
    <div
      className={`rounded-full overflow-hidden flex items-center justify-center shrink-0 font-bold text-white shadow-md ${
        photoUrl ? 'bg-white' : `bg-gradient-to-br ${color}`
      } ${ring ? 'ring-4 ring-white shadow-lg' : ''} ${sizeClasses[size] || sizeClasses.md} ${className}`}
    >
      {photoUrl ? (
        <img src={photoUrl} alt={name} className="w-full h-full object-cover" />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  );
}

/**
 * Top organic wave decoration matching the Login & ID Card screens
 */
export function TopWaveBanner({ className = '' }) {
  return (
    <svg
      viewBox="0 0 400 120"
      preserveAspectRatio="none"
      className={`w-full pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="waveNavy" x1="0" y1="0" x2="400" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0b2c4d" />
          <stop offset="60%" stopColor="#007381" />
          <stop offset="100%" stopColor="#26c6da" />
        </linearGradient>
      </defs>
      <path d="M0 0H400V55C340 95 265 10 190 62C120 110 55 82 0 112V0Z" fill="#a8ebf0" opacity="0.6" />
      <path d="M0 0H400V36C315 72 245 0 155 48C88 84 42 74 0 92V0Z" fill="url(#waveNavy)" />
    </svg>
  );
}

/**
 * Bottom wave matching Login and ID Card footers
 */
export function BottomWaveBanner({ className = '' }) {
  return (
    <svg
      viewBox="0 0 400 90"
      preserveAspectRatio="none"
      className={`w-full pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <path d="M0 78C95 22 190 88 295 40C340 19 375 10 400 4V90H0V78Z" fill="#95e5ec" opacity="0.65" />
      <path d="M0 86C110 52 215 92 315 48C354 31 382 22 400 18V90H0V86Z" fill="#008996" />
      <path d="M235 90C295 55 348 48 400 32V90H235Z" fill="#0b2c4d" />
    </svg>
  );
}

/**
 * Subtle Principal/Director handwritten SVG signature for ID Card
 */
export function SignatureMark() {
  return (
    <svg viewBox="0 0 120 42" fill="none" className="w-24 h-9" aria-hidden="true">
      <path
        d="M12 31C18 14 29 5 33 10C37 15 24 27 29 30C35 33 44 17 48 18C52 19 46 28 53 28C60 28 65 20 71 21C76 22 73 27 80 26C86 25 94 21 108 23"
        stroke="#0b2c4d"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22 36C45 33 70 32 98 34"
        stroke="#008996"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}
