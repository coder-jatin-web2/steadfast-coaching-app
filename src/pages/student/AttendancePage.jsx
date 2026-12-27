import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, ChevronLeft, Mic2, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CircularProgress } from '../../components/CircularProgress';

export function AttendancePage({ onBack }) {
  const { activeStudent, getStudentAttendanceStats } = useApp();
  const [filter, setFilter] = useState('all');

  const stats = useMemo(
    () => getStudentAttendanceStats(activeStudent.id),
    [activeStudent.id, getStudentAttendanceStats]
  );

  const filteredHistory = stats.history.filter((entry) =>
    filter === 'all' ? true : entry.dayType === filter
  );

  return (
    <div className="flex flex-col flex-1 bg-[#f5fafb]">
      {/* Header */}
      <div className="sf-header-gradient px-4 pt-5 pb-6 rounded-b-[28px] relative overflow-hidden">
        <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-[#26c6da]/25 pointer-events-none" />
        <div className="flex items-center gap-3 relative z-10 mb-1">
          <button
            type="button"
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors cursor-pointer"
            aria-label="Back"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-[18px] font-extrabold text-white">Attendance</h1>
            <p className="text-[11.5px] text-[#c5f4f7] font-medium">{activeStudent.batch}</p>
          </div>
        </div>
      </div>

      {/* Ring Summary Card */}
      <div className="px-4 -mt-4 relative z-10">
        <div className="bg-white rounded-[24px] p-4 sf-card-shadow border border-[#e3f2f4] grid grid-cols-3 gap-2">
          <CircularProgress
            value={stats.theory.percent}
            label="Theory"
            sublabel={`${stats.theory.present}/${stats.theory.total} days`}
            color="#2580e8"
            trackColor="#e4f0fb"
            size={78}
            strokeWidth={6}
          />
          <CircularProgress
            value={stats.presentation.percent}
            label="Presentation"
            sublabel={`${stats.presentation.present}/${stats.presentation.total} days`}
            color="#0fa4b8"
            trackColor="#dff4f7"
            size={78}
            strokeWidth={6}
          />
          <CircularProgress
            value={stats.overall.percent}
            label="Overall"
            sublabel={`${stats.overall.present}/${stats.overall.total} days`}
            color="#1ca74c"
            trackColor="#e3f6e8"
            size={78}
            strokeWidth={6}
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="px-4 pt-5 pb-3">
        <div className="flex items-center gap-2 bg-[#eaf5f6] p-1 rounded-full">
          {[
            { key: 'all', label: 'All Days' },
            { key: 'theory', label: 'Theory' },
            { key: 'presentation', label: 'Presentation' },
          ].map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`flex-1 py-1.5 rounded-full text-[12px] font-bold transition-all cursor-pointer ${
                filter === key
                  ? 'bg-[#0b2c4d] text-white shadow-sm'
                  : 'text-[#007381] hover:text-[#0b2c4d]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Day-by-Day Log */}
      <div className="px-4 pb-6 space-y-2.5 flex-1">
        {filteredHistory.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 text-center text-xs text-slate-400 border border-[#e6f2f4]">
            No attendance records found for this filter.
          </div>
        ) : (
          filteredHistory.map((item) => {
            const isPresentation = item.dayType === 'presentation';
            const isPresent = item.status === 'present';
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-3.5 border border-[#e6f2f4] flex items-center justify-between shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      isPresentation
                        ? 'bg-[#dff6f8] text-[#007c8a]'
                        : 'bg-[#e6f0fc] text-[#1c64c4]'
                    }`}
                  >
                    {isPresentation ? <Mic2 className="w-5 h-5" /> : <BookOpen className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="text-[13px] font-bold text-[#0b2c4d]">{item.date}</p>
                    <p className="text-[11px] font-semibold text-slate-500">
                      {isPresentation ? 'Presentation Day' : 'Theory Day'}
                    </p>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                    isPresent
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-rose-50 text-rose-600 border border-rose-200'
                  }`}
                >
                  {isPresent ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5" />
                  )}
                  {isPresent ? 'Present' : 'Absent'}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
