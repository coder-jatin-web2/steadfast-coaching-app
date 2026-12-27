import React, { useMemo, useState } from 'react';
import { CalendarCheck2, ChevronLeft, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DAYS } from '../../data/seedData';

export function SchedulePage({ onBack }) {
  const { activeStudent, schedules } = useApp();
  const [selectedDay, setSelectedDay] = useState('Wed');

  const dayLectures = useMemo(() => {
    return schedules.filter(
      (s) => s.day === selectedDay && (s.batch === activeStudent.batch || s.batch === 'All Batches')
    );
  }, [schedules, selectedDay, activeStudent.batch]);

  return (
    <div className="flex flex-col flex-1 bg-[#f5fafb] justify-between relative">
      <div>
        {/* Top Bar matching photo */}
        <header className="bg-white px-4 pt-5 pb-4 rounded-b-[26px] shadow-[0_6px_18px_-10px_rgba(11,44,77,0.1)]">
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={onBack}
              className="w-9 h-9 rounded-full hover:bg-[#eaf6f7] flex items-center justify-center text-[#0b2c4d] transition-colors cursor-pointer"
              aria-label="Back"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h1 className="text-[17.5px] font-extrabold text-[#0b2c4d]">Class Schedule</h1>
            <div className="w-9" />
          </div>

          {/* Day Selector Pills (Mon - Sat) matching photo */}
          <div className="flex items-center justify-between gap-1.5 px-1">
            {DAYS.map((day) => {
              const active = day === selectedDay;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`flex-1 py-2 rounded-xl text-[12.5px] font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#0b2c4d] text-white shadow-md scale-[1.03]'
                      : 'bg-[#f1f9fa] text-[#28506b] hover:bg-[#e1f3f5]'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </header>

        {/* Lecture Cards — STRICTLY Teacher Name and Topic Name */}
        <div className="px-4 py-5 space-y-3.5">
          {dayLectures.length === 0 ? (
            <div className="bg-white rounded-[22px] p-8 text-center border border-[#e3f2f4] sf-card-shadow">
              <div className="w-12 h-12 rounded-2xl bg-[#eaf6f7] text-[#008996] flex items-center justify-center mx-auto mb-3">
                <CalendarCheck2 className="w-6 h-6" />
              </div>
              <p className="text-[14px] font-bold text-[#0b2c4d]">No classes on {selectedDay}</p>
              <p className="text-[12px] text-slate-400 mt-1">
                Try another day tab above to view scheduled lectures.
              </p>
            </div>
          ) : (
            dayLectures.map((lecture) => (
              <div
                key={lecture.id}
                className="bg-white rounded-[22px] overflow-hidden sf-card-shadow border border-[#e1f2f4] border-l-4 border-l-[#0092a1] animate-fade-in"
              >
                {/* Teacher & Topic ONLY */}
                <div className="px-4 py-4 space-y-2">
                  <div className="flex items-center gap-2 text-[#007381]">
                    <User className="w-4 h-4 text-[#008996] shrink-0" />
                    <span className="text-[13px] font-semibold">{lecture.teacher}</span>
                  </div>

                  <p className="text-[15.5px] font-extrabold text-[#0b2c4d] leading-snug">
                    {lecture.topic}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Bottom Motivational Wave Footer matching photo */}
      <div className="relative mt-4 pt-6 overflow-hidden">
        <div className="flex items-end justify-between px-5 relative z-10 pb-3">
          <div className="pb-1">
            <p className="font-script text-[18px] text-white leading-tight drop-shadow">
              Learn Today...
              <br />
              <span className="ml-3">Lead Tomorrow...</span>
            </p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-white/95 shadow-lg border border-[#cbecef] flex items-center justify-center text-[#007381] -rotate-6 mb-1">
            <CalendarCheck2 className="w-8 h-8" strokeWidth={2.1} />
          </div>
        </div>
        <svg
          viewBox="0 0 400 100"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 w-full h-[96px] -z-0 pointer-events-none"
          aria-hidden="true"
        >
          <path d="M0 32C95 8 195 72 300 32C345 15 375 8 400 4V100H0V32Z" fill="#95e5ec" opacity="0.55" />
          <path d="M0 44C105 22 205 68 310 38C352 26 382 20 400 18V100H0V44Z" fill="#008996" />
          <path d="M0 58C95 28 195 48 270 100H0V58Z" fill="#0b2c4d" />
        </svg>
      </div>
    </div>
  );
}
