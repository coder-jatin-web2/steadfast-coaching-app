import React, { useMemo, useState } from 'react';
import {
  Bell,
  CalendarDays,
  ChevronRight,
  ClipboardCheck,
  FileText,
  Headphones,
  IdCard,
  Sun,
  Trophy,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../../components/BrandAssets';
import { CircularProgress } from '../../components/CircularProgress';

export function StudentDashboard({ onNavigate, onOpenSupport }) {
  const { activeStudent, getStudentAttendanceStats, notifications } = useApp();
  const [showNotifs, setShowNotifs] = useState(false);

  const stats = useMemo(
    () => getStudentAttendanceStats(activeStudent.id),
    [activeStudent.id, getStudentAttendanceStats]
  );

  const myNotifs = useMemo(
    () =>
      notifications.filter(
        (n) => n.targetBatch === 'All Batches' || n.targetBatch === activeStudent.batch
      ),
    [notifications, activeStudent.batch]
  );

  // Academic section — EXACTLY what user requested:
  // Kept: Attendance, Class Schedule
  // Added: Documents, Award Ceremony
  // Removed: Online Class, Exam Time Table, Exam Hall Ticket, Result, Internal Marks, Registered Subject, LMS
  const academicItems = [
    {
      key: 'attendance',
      label: 'Attendance',
      icon: ClipboardCheck,
      iconBg: 'bg-[#e3f1fc]',
      iconColor: 'text-[#1c75bc]',
    },
    {
      key: 'schedule',
      label: 'Class Schedule',
      icon: CalendarDays,
      iconBg: 'bg-[#e6ecfa]',
      iconColor: 'text-[#3949ab]',
    },
    {
      key: 'documents',
      label: 'Documents',
      icon: FileText,
      iconBg: 'bg-[#e0f5f4]',
      iconColor: 'text-[#00897b]',
    },
    {
      key: 'awards',
      label: 'Award Ceremony',
      icon: Trophy,
      iconBg: 'bg-[#fef6dc]',
      iconColor: 'text-[#d99100]',
    },
  ];

  return (
    <div className="flex flex-col flex-1 bg-[#f6fbfc] relative">
      {/* Top Bar matching photo */}
      <header className="bg-white px-5 pt-5 pb-3 flex items-center justify-between">
        <div className="w-8" />
        <h1 className="text-[17.5px] font-extrabold text-[#0b2c4d] tracking-tight">
          Student Menu
        </h1>
        <button
          type="button"
          onClick={() => setShowNotifs((v) => !v)}
          className="relative w-9 h-9 rounded-full hover:bg-[#eaf6f7] flex items-center justify-center text-[#0b2c4d] transition-colors cursor-pointer"
          aria-label="Notifications"
        >
          <Bell className="w-5 h-5" />
          {myNotifs.length > 0 && (
            <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-[#00a9b7] ring-2 ring-white" />
          )}
        </button>
      </header>

      {/* Greeting Banner matching photo's dark teal wave banner */}
      <div className="px-4 pb-3 bg-white">
        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="w-full sf-header-gradient rounded-[22px] p-4 flex items-center gap-3.5 text-left relative overflow-hidden shadow-lg hover:brightness-105 transition-all cursor-pointer group"
        >
          <div className="absolute -right-6 -bottom-8 w-28 h-28 rounded-full bg-[#26c6da]/25 pointer-events-none" />
          <Avatar
            name={activeStudent.name}
            color={activeStudent.avatarColor}
            photoUrl={activeStudent.photoUrl}
            size="lg"
            ring={true}
          />
          <div className="flex-1 min-w-0 relative z-10">
            <p className="text-[12px] font-medium text-[#c5f4f7] flex items-center gap-1">
              Good Morning <Sun className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
            </p>
            <h2 className="text-[16.5px] font-bold text-white truncate mt-0.5">
              {activeStudent.name}
            </h2>
            <p className="text-[11px] font-medium text-white/75 truncate mt-0.5">
              {activeStudent.batch} • Tap for profile
            </p>
          </div>
          <ChevronRight className="w-5 h-5 text-white/75 group-hover:translate-x-0.5 transition-transform shrink-0 relative z-10" />
        </button>
      </div>

      {/* Main Content */}
      <div className="px-5 py-4 space-y-5 flex-1">
        {/* Attendance Section: Theory, Presentation, Overall */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[15.5px] font-extrabold text-[#0b2c4d]">Attendance</h3>
            <button
              type="button"
              onClick={() => onNavigate('attendance')}
              className="text-[11.5px] font-bold text-[#008996] hover:text-[#0b2c4d] cursor-pointer"
            >
              View Details
            </button>
          </div>
          <div className="bg-white rounded-[22px] px-3 py-4 sf-card-shadow border border-[#e6f3f5] grid grid-cols-3 gap-2">
            <CircularProgress
              value={stats.theory.percent}
              label="Theory"
              color="#2580e8"
              trackColor="#e4f0fb"
              size={84}
              strokeWidth={6}
            />
            <CircularProgress
              value={stats.presentation.percent}
              label="Presentation"
              color="#0fa4b8"
              trackColor="#dff4f7"
              size={84}
              strokeWidth={6}
            />
            <CircularProgress
              value={stats.overall.percent}
              label="Overall"
              color="#1ca74c"
              trackColor="#e3f6e8"
              size={84}
              strokeWidth={6}
            />
          </div>
        </section>

        {/* Academic Section */}
        <section>
          <h3 className="text-[15.5px] font-extrabold text-[#0b2c4d] mb-3">Academic</h3>
          <div className="grid grid-cols-2 gap-3.5">
            {academicItems.map(({ key, label, icon: Icon, iconBg, iconColor }) => (
              <button
                key={key}
                type="button"
                onClick={() => onNavigate(key)}
                className="bg-white rounded-[20px] px-4 py-5 sf-card-shadow border border-[#e7f3f5] flex flex-col items-center justify-center gap-2.5 hover:border-[#7cd6de] hover:-translate-y-0.5 transition-all cursor-pointer group"
              >
                <div
                  className={`w-12 h-12 rounded-2xl ${iconBg} ${iconColor} flex items-center justify-center group-hover:scale-105 transition-transform`}
                >
                  <Icon className="w-6 h-6" strokeWidth={2.1} />
                </div>
                <span className="text-[12.5px] font-bold text-[#0b2c4d] text-center leading-tight">
                  {label}
                </span>
              </button>
            ))}
          </div>

          {/* Handy ID Card quick chip */}
          <button
            type="button"
            onClick={() => onNavigate('idcard')}
            className="mt-3.5 w-full bg-[#eaf7f8] border border-[#cdebee] rounded-2xl px-4 py-3 flex items-center justify-between hover:bg-[#ddf2f4] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center text-[#007381] shadow-sm">
                <IdCard className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-[12.5px] font-bold text-[#0b2c4d]">Digital ID Card</p>
                <p className="text-[11px] text-[#007381] font-medium">
                  {activeStudent.batch} • Tap to view
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#007381]" />
          </button>
        </section>

        {/* Services Section matching photo */}
        <section className="pb-2">
          <h3 className="text-[15.5px] font-extrabold text-[#0b2c4d] mb-2.5">Services</h3>
          <button
            type="button"
            onClick={onOpenSupport}
            className="w-full bg-white rounded-[20px] px-4 py-3.5 sf-card-shadow border border-[#e7f3f5] flex items-center justify-between hover:border-[#8bd9e0] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-[#e7f4f6] flex items-center justify-center text-[#0b2c4d]">
                <Headphones className="w-[18px] h-[18px]" />
              </div>
              <span className="text-[13.5px] font-bold text-[#0b2c4d]">Support & Help</span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>
        </section>
      </div>

      {/* Notifications Popover */}
      {showNotifs && (
        <div className="absolute inset-0 bg-[#0b2c4d]/35 backdrop-blur-[1px] z-40 flex items-start justify-center p-4 pt-16">
          <div className="bg-white w-full rounded-3xl shadow-2xl border border-[#d7eef0] overflow-hidden animate-fade-in">
            <div className="px-5 py-3.5 border-b border-[#e8f3f4] flex items-center justify-between bg-[#f4fbfc]">
              <h4 className="font-extrabold text-[#0b2c4d] text-sm">Notifications</h4>
              <button
                type="button"
                onClick={() => setShowNotifs(false)}
                className="p-1 rounded-full hover:bg-white cursor-pointer"
              >
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto divide-y divide-[#eef6f7]">
              {myNotifs.length === 0 ? (
                <p className="p-5 text-xs text-center text-slate-400">You are all caught up!</p>
              ) : (
                myNotifs.map((n) => (
                  <div key={n.id} className="px-5 py-3.5 hover:bg-[#f8fcfd]">
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <p className="text-xs font-bold text-[#0b2c4d]">{n.title}</p>
                      <span className="text-[10px] font-medium text-slate-400 shrink-0">
                        {n.time}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-slate-600 leading-relaxed">{n.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
