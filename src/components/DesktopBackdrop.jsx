import React from 'react';
import { MessageCircle, TrendingUp, Trophy } from 'lucide-react';
import { BrandMicrophone, SteadfastLogo } from './BrandAssets';

/**
 * Full-viewport Steadfast branded backdrop shown on wider screens (faithful to the photo!)
 */
export function DesktopBackdrop({ children, showBrandColumn = true }) {
  return (
    <div className="min-h-screen w-full relative overflow-x-clip flex items-center justify-center py-0 sm:py-6 px-0 sm:px-6 lg:px-10">
      {/* Decorative organic blobs & waves echoing the attached poster */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10 no-print">
        <div className="absolute -top-28 -left-24 w-96 h-96 rounded-full bg-[#b9eff3]/65 blur-2xl" />
        <div className="absolute top-12 right-[-90px] w-[420px] h-[420px] rounded-full bg-[#9ce6ec]/45 blur-3xl" />
        {/* Bottom-left sweeping wave */}
        <svg
          viewBox="0 0 600 220"
          className="absolute bottom-0 left-0 w-[380px] lg:w-[540px] opacity-90"
          aria-hidden="true"
        >
          <path d="M0 95C130 55 210 155 390 120C470 104 540 125 600 220H0V95Z" fill="#0097a7" opacity="0.22" />
          <path d="M0 130C120 90 235 165 375 220H0V130Z" fill="#008996" />
          <path d="M0 162C95 140 185 182 260 220H0V162Z" fill="#0b2c4d" />
        </svg>
        {/* Bottom-right sweeping wave */}
        <svg
          viewBox="0 0 500 260"
          className="absolute bottom-0 right-0 w-[320px] lg:w-[460px] opacity-95"
          aria-hidden="true"
        >
          <path d="M500 30C390 55 315 120 225 145C135 170 70 215 0 260H500V30Z" fill="#26c6da" opacity="0.35" />
          <path d="M500 95C390 120 315 185 165 260H500V95Z" fill="#008996" opacity="0.88" />
          <path d="M500 170C420 185 360 220 295 260H500V170Z" fill="#0b2c4d" />
        </svg>
      </div>

      <div
        className={`w-full relative z-10 flex items-center justify-center ${
          showBrandColumn ? 'max-w-5xl gap-10 lg:gap-16' : 'max-w-6xl'
        }`}
      >
        {showBrandColumn && (
          <div className="hidden lg:flex flex-col items-start max-w-sm shrink-0 no-print">
            <div className="flex flex-col items-center text-center mb-6">
              <SteadfastLogo size={88} className="drop-shadow-md mb-2" />
              <h1 className="text-[40px] font-extrabold tracking-tight text-[#0b2c4d] leading-none">
                Steadfast
              </h1>
              <p className="text-[15px] font-semibold text-[#0b2c4d]/80 mt-1.5 tracking-wide">
                English Speaking Classes
              </p>
            </div>

            <p className="font-script text-[36px] text-[#0b2c4d] leading-[1.08] mb-2">
              Speak Better.
              <br />
              <span className="ml-6">Grow Bigger.</span>
            </p>
            <svg viewBox="0 0 180 14" className="w-36 h-3.5 mb-7 ml-8" aria-hidden="true">
              <path d="M4 10C45 2 125 2 176 7" stroke="#0097a7" strokeWidth="4" strokeLinecap="round" fill="none" />
            </svg>

            <div className="flex flex-col gap-3 w-full max-w-[230px] mb-6">
              {[
                { icon: MessageCircle, label: 'Learn' },
                { icon: TrendingUp, label: 'Improve' },
                { icon: Trophy, label: 'Achieve' },
              ].map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex items-center gap-3.5 bg-white/80 backdrop-blur-sm border border-[#cbecef] rounded-2xl px-4 py-2.5 shadow-sm"
                >
                  <div className="w-9 h-9 rounded-xl bg-[#dff5f7] flex items-center justify-center text-[#0b2c4d]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-bold text-[15px] text-[#0b2c4d]">{label}</span>
                </div>
              ))}
            </div>

            <div className="pl-12">
              <BrandMicrophone className="w-28 h-32 animate-float drop-shadow-lg" />
            </div>
          </div>
        )}

        <div className="w-full flex justify-center">{children}</div>
      </div>
    </div>
  );
}
