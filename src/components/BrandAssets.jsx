import React from 'react';

/**
 * Stylized swirling "S" ribbon emblem matching the Steadfast photo
 */
export function SteadfastLogo({ size = 56, className = '' }) {
  const id = React.useId().replace(/:/g, '');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Steadfast Logo"
    >
      <defs>
        <linearGradient id={`sfTop-${id}`} x1="18" y1="8" x2="66" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#26c6da" />
          <stop offset="55%" stopColor="#0097a7" />
          <stop offset="100%" stopColor="#0b2c4d" />
        </linearGradient>
        <linearGradient id={`sfBot-${id}`} x1="60" y1="70" x2="16" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0b2c4d" />
          <stop offset="55%" stopColor="#007f8e" />
          <stop offset="100%" stopColor="#26c6da" />
        </linearGradient>
      </defs>
      {/* Top ribbon swoop */}
      <path
        d="M60.5 18.5C55.2 12.6 46.5 9.8 36.8 11.4C24.8 13.4 16.5 21.8 17.8 30.8C18.9 38.2 26.8 42.1 38.2 44.1C33.4 40.3 30.5 36.4 30.9 31.4C31.5 24.4 38.8 19.6 48.2 19.9C53.2 20.1 57.4 21.3 61.5 23.6L60.5 18.5Z"
        fill={`url(#sfTop-${id})`}
      />
      {/* Bottom ribbon swoop */}
      <path
        d="M19.5 61.5C24.8 67.4 33.5 70.2 43.2 68.6C55.2 66.6 63.5 58.2 62.2 49.2C61.1 41.8 53.2 37.9 41.8 35.9C46.6 39.7 49.5 43.6 49.1 48.6C48.5 55.6 41.2 60.4 31.8 60.1C26.8 59.9 22.6 58.7 18.5 56.4L19.5 61.5Z"
        fill={`url(#sfBot-${id})`}
      />
      {/* Center sheen */}
      <path
        d="M27.5 34.5C32.5 39.2 46.5 39.8 52.5 45.5C47.2 38.2 34.2 35.8 27.5 34.5Z"
        fill="#7fe9f0"
        fillOpacity="0.65"
      />
    </svg>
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
