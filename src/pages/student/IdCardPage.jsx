import React from 'react';
import { CalendarPlus, ChevronLeft, Printer } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Avatar, BottomWaveBanner, SteadfastLogo } from '../../components/BrandAssets';
import { formatDisplayDate } from '../../utils/studentHelpers';

/**
 * Page 4 — ID Card
 *  - All ID card info & photo managed by Admin/Staff
 *  - Shows Branch, Batch, Date of Joining, Batch Duration (with Extended badge if extended), and Phone
 *  - No Roll No., Barcode, Student ID (STD...) badge, or Principal/Director signature
 */
export function IdCardPage({ onBack }) {
  const { activeStudent } = useApp();
  const extendedMonths = Number(activeStudent.extendedMonths) || 0;

  return (
    <div className="flex flex-col flex-1 bg-[#f4fafb]">
      {/* Header */}
      <header className="bg-white px-4 pt-5 pb-3.5 flex items-center justify-between shadow-sm no-print">
        <button
          type="button"
          onClick={onBack}
          className="w-9 h-9 rounded-full hover:bg-[#eaf6f7] flex items-center justify-center text-[#0b2c4d] transition-colors cursor-pointer"
          aria-label="Back"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h1 className="text-[17.5px] font-extrabold text-[#0b2c4d]">ID Card</h1>
        <button
          type="button"
          onClick={() => window.print()}
          className="w-9 h-9 rounded-full hover:bg-[#eaf6f7] flex items-center justify-center text-[#007381] transition-colors cursor-pointer"
          title="Print ID Card"
        >
          <Printer className="w-4.5 h-4.5" />
        </button>
      </header>

      {/* ID Card Body */}
      <div className="flex-1 p-5 flex flex-col items-center justify-center">
        <div className="w-full max-w-[338px] bg-white rounded-[28px] overflow-hidden sf-card-shadow border border-[#dceef0] print-only-card flex flex-col relative">
          {/* Top Navy-Teal Curved Banner matching photo */}
          <div className="sf-header-gradient pt-6 pb-16 px-5 relative overflow-hidden">
            <div className="flex items-center justify-center gap-2.5 relative z-10">
              <SteadfastLogo size={42} className="drop-shadow" />
              <div className="text-left">
                <p className="text-[20px] font-extrabold text-white leading-none tracking-tight">
                  Steadfast
                </p>
                <p className="text-[10.5px] font-medium text-[#d2f5f8] mt-0.5">
                  English Speaking Classes
                </p>
              </div>
            </div>
            {/* Decorative light wave overlap */}
            <svg
              viewBox="0 0 360 60"
              preserveAspectRatio="none"
              className="absolute inset-x-0 bottom-0 w-full h-14 pointer-events-none"
              aria-hidden="true"
            >
              <path d="M0 30C90 0 180 58 280 24C320 10 345 14 360 22V60H0V30Z" fill="#9ae6ec" opacity="0.55" />
              <path d="M0 40C95 16 190 64 295 34C328 24 348 26 360 32V60H0V40Z" fill="#ffffff" />
            </svg>
          </div>

          {/* Student Photo (uploaded by Staff/Admin) overlapping wave */}
          <div className="flex flex-col items-center -mt-14 relative z-10 px-5 pb-7">
            <Avatar
              name={activeStudent.name}
              color={activeStudent.avatarColor}
              photoUrl={activeStudent.photoUrl}
              size="2xl"
              ring={true}
            />

            <h2 className="text-[20px] font-extrabold text-[#0b2c4d] mt-3.5 text-center leading-snug">
              {activeStudent.name}
            </h2>

            {/* Info rows: Branch, Batch, Date of Joining, Batch Duration, Phone */}
            <div className="w-full mt-5 bg-[#f5fbfc] border border-[#dfeff1] rounded-2xl p-4 space-y-2.5">
              <div className="flex items-start text-[12.5px]">
                <span className="w-[106px] shrink-0 font-bold text-[#0b2c4d]">Branch</span>
                <span className="font-bold text-[#008996] mr-2">:</span>
                <span className="font-semibold text-[#1d3b54] flex-1">
                  {activeStudent.branch || 'English Speaking'}
                </span>
              </div>

              <div className="border-t border-[#e4f2f4]" />
              <div className="flex items-start text-[12.5px]">
                <span className="w-[106px] shrink-0 font-bold text-[#0b2c4d]">Batch</span>
                <span className="font-bold text-[#008996] mr-2">:</span>
                <span className="font-semibold text-[#1d3b54] flex-1">{activeStudent.batch}</span>
              </div>

              <div className="border-t border-[#e4f2f4]" />
              <div className="flex items-start text-[12.5px]">
                <span className="w-[106px] shrink-0 font-bold text-[#0b2c4d]">Date of Joining</span>
                <span className="font-bold text-[#008996] mr-2">:</span>
                <span className="font-semibold text-[#1d3b54] flex-1">
                  {formatDisplayDate(activeStudent.joinedDate)}
                </span>
              </div>

              <div className="border-t border-[#e4f2f4]" />
              <div className="flex items-start text-[12.5px]">
                <span className="w-[106px] shrink-0 font-bold text-[#0b2c4d]">Batch Duration</span>
                <span className="font-bold text-[#008996] mr-2">:</span>
                <div className="flex-1 min-w-0">
                  <span className="font-semibold text-[#1d3b54]">
                    {activeStudent.batchDuration || '—'}
                  </span>
                  {extendedMonths > 0 && (
                    <span className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#dff5f7] text-[#007381] border border-[#b4e4e9]">
                      <CalendarPlus className="w-3 h-3" />
                      Extended (+{extendedMonths} {extendedMonths === 1 ? 'Month' : 'Months'})
                    </span>
                  )}
                  {activeStudent.extensionNote && extendedMonths > 0 && (
                    <p className="text-[10.5px] text-slate-500 mt-1 leading-snug">
                      {activeStudent.extensionNote}
                    </p>
                  )}
                </div>
              </div>

              {activeStudent.phone && (
                <>
                  <div className="border-t border-[#e4f2f4]" />
                  <div className="flex items-start text-[12.5px]">
                    <span className="w-[106px] shrink-0 font-bold text-[#0b2c4d]">Phone</span>
                    <span className="font-bold text-[#008996] mr-2">:</span>
                    <span className="font-semibold text-[#1d3b54] flex-1">
                      {activeStudent.phone}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Bottom Wave matching photo */}
          <BottomWaveBanner className="h-[52px]" />
        </div>

        <p className="text-[11px] text-slate-400 mt-4 text-center no-print">
          ID card photo and details are managed by Steadfast staff.
        </p>

        {/* Helpful Print action */}
        <button
          type="button"
          onClick={() => window.print()}
          className="mt-3 px-6 py-2.5 rounded-full sf-btn-gradient text-white text-xs font-bold flex items-center gap-2 cursor-pointer no-print"
        >
          <Printer className="w-4 h-4" />
          Print / Save ID Card
        </button>
      </div>
    </div>
  );
}
