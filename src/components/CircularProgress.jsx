import React from 'react';

export function CircularProgress({
  value = 0,
  label = '',
  sublabel = '',
  color = '#1e88e5',
  trackColor = '#e6f2f5',
  size = 86,
  strokeWidth = 6,
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={trackColor}
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-extrabold text-[#0b2c4d] leading-none">{clamped}%</span>
        </div>
      </div>
      <div className="text-center">
        <p className="text-[12.5px] font-semibold text-[#1e3a52] leading-tight">{label}</p>
        {sublabel ? <p className="text-[10.5px] text-slate-400 mt-0.5">{sublabel}</p> : null}
      </div>
    </div>
  );
}
