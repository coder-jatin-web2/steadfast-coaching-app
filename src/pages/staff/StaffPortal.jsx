import React, { useEffect, useState } from 'react';
import {
  CalendarDays,
  ClipboardCheck,
  Crown,
  FileText,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Trophy,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Avatar, SteadfastLogo } from '../../components/BrandAssets';
import { StaffAttendance } from './StaffAttendance';
import { StaffSchedule } from './StaffSchedule';
import { StaffDocuments } from './StaffDocuments';
import { StaffAwards } from './StaffAwards';
import { StaffStudents } from './StaffStudents';
import { StaffManageTeam } from './StaffManageTeam';

const BASE_TABS = [
  { key: 'attendance', label: 'Attendance', icon: ClipboardCheck },
  { key: 'schedule', label: 'Class Schedule', icon: CalendarDays },
  { key: 'documents', label: 'Documents', icon: FileText },
  { key: 'awards', label: 'Award Ceremony', icon: Trophy },
  { key: 'students', label: 'Students', icon: Users },
];

export function StaffPortal() {
  const {
    activeStaff,
    isOwner,
    staff,
    students,
    batches,
    attendanceSessions,
    documents,
    logout,
    refreshData,
    dataLoading,
  } = useApp();
  const [tab, setTab] = useState('attendance');

  // Owner gets every Staff tab PLUS the Owner-only "Manage Staff" tab
  const tabs = isOwner
    ? [...BASE_TABS, { key: 'team', label: 'Manage Staff', icon: ShieldCheck }]
    : BASE_TABS;

  useEffect(() => {
    if (!isOwner && tab === 'team') {
      setTab('attendance');
    }
  }, [isOwner, tab]);

  const todayStr = new Date().toISOString().split('T')[0];
  const todaySession = attendanceSessions.find((s) => s.date === todayStr);

  return (
    <div className="min-h-screen bg-[#eff8f9] pb-28 md:pb-10">
      {/* Top Portal Header Banner (safe-area padded for Android status bar) */}
      <header className="sf-header-gradient text-white shadow-lg relative overflow-hidden sf-safe-top">
        <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-[#26c6da]/20 pointer-events-none" />
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between gap-2.5 sm:gap-4 relative z-10">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-white/95 flex items-center justify-center shadow shrink-0">
              <SteadfastLogo size={32} />
            </div>
            <div className="min-w-0">
              <h1 className="text-[16px] sm:text-[19px] font-extrabold leading-tight tracking-tight flex items-center gap-2 truncate">
                <span className="truncate">
                  {isOwner ? 'Steadfast Owner Portal' : 'Steadfast Staff Portal'}
                </span>
                {isOwner && (
                  <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-extrabold bg-amber-300 text-[#0b2c4d] px-2 py-0.5 rounded-full shrink-0">
                    <Crown className="w-3 h-3" /> OWNER
                  </span>
                )}
              </h1>
              <p className="text-[10.5px] sm:text-[11.5px] text-[#c8f4f7] font-medium mt-0.5 truncate">
                {isOwner
                  ? 'Full Staff Access + Staff Management Console'
                  : 'English Speaking Classes • Management Console'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <div className="hidden sm:flex items-center gap-2.5 bg-white/12 px-3 py-1.5 rounded-full border border-white/15">
              <Avatar
                name={activeStaff?.name || 'Staff'}
                color={activeStaff?.avatarColor}
                photoUrl={activeStaff?.photoUrl}
                size="xs"
              />
              <div className="pr-1">
                <p className="text-[12px] font-bold leading-none">{activeStaff?.name}</p>
                <p className="text-[10px] text-[#c8f4f7] mt-0.5">
                  {isOwner ? 'Owner & Director' : activeStaff?.role || 'Staff Member'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={refreshData}
              disabled={dataLoading}
              className="p-2 sm:p-2.5 rounded-full bg-white/12 hover:bg-white/22 text-white transition-colors cursor-pointer disabled:opacity-50"
              title="Sync with Supabase"
            >
              <RefreshCw className={`w-4 h-4 ${dataLoading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 p-2 sm:px-3.5 sm:py-2 rounded-full bg-white/15 hover:bg-rose-500/85 text-white text-xs font-bold transition-colors cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 space-y-5">
        {/* Quick KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            {
              label: 'Total Students',
              value: students.length,
              sub: `Across ${batches.length} batches`,
            },
            {
              label: "Today's Day Type",
              value: todaySession
                ? todaySession.dayType === 'presentation'
                  ? 'Presentation'
                  : 'Theory'
                : 'Not Set Yet',
              sub: todayStr,
              onClick: () => setTab('attendance'),
            },
            {
              label: isOwner ? 'Team Members' : 'Sessions Logged',
              value: isOwner ? staff.length : attendanceSessions.length,
              sub: isOwner ? 'Owners & Staff (tap to manage)' : 'Theory & Presentation',
              onClick: isOwner ? () => setTab('team') : undefined,
            },
            {
              label: 'Documents Shared',
              value: documents.length,
              sub: 'Batch-targeted files',
            },
          ].map((stat) => {
            const Wrapper = stat.onClick ? 'button' : 'div';
            return (
              <Wrapper
                key={stat.label}
                type={stat.onClick ? 'button' : undefined}
                onClick={stat.onClick}
                className={`text-left bg-white rounded-[20px] p-4 sf-card-shadow border border-[#e0f0f2] ${
                  stat.onClick ? 'hover:border-[#7cd6de] transition-colors cursor-pointer' : ''
                }`}
              >
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                  {stat.label}
                </p>
                <p className="text-[22px] font-extrabold text-[#0b2c4d] mt-1 leading-tight">
                  {stat.value}
                </p>
                <p className="text-[11px] font-semibold text-[#008996] mt-0.5">{stat.sub}</p>
              </Wrapper>
            );
          })}
        </div>

        {/* Desktop Tab Pills */}
        <nav className="hidden md:flex items-center flex-wrap gap-1.5 bg-white p-1.5 rounded-2xl sf-card-shadow border border-[#e0f0f2] w-fit">
          {tabs.map(({ key, label, icon: Icon }) => {
            const active = tab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#0b2c4d] text-white shadow-md'
                    : 'text-[#007381] hover:bg-[#eaf6f7]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            );
          })}
        </nav>

        {/* Active Module */}
        <div>
          {tab === 'attendance' && <StaffAttendance />}
          {tab === 'schedule' && <StaffSchedule />}
          {tab === 'documents' && <StaffDocuments />}
          {tab === 'awards' && <StaffAwards />}
          {tab === 'students' && <StaffStudents />}
          {tab === 'team' && isOwner && <StaffManageTeam />}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-[#d8eef0] px-1 pt-2 sf-safe-bottom flex items-center justify-around z-30 shadow-[0_-8px_20px_-10px_rgba(11,44,77,0.12)]">
        {tabs.map(({ key, label, icon: Icon }) => {
          const active = tab === key;
          const shortLabel =
            key === 'team' ? 'Staff' : key === 'schedule' ? 'Schedule' : label.split(' ')[0];
          return (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`flex flex-col items-center gap-0.5 px-1.5 py-1 rounded-xl cursor-pointer ${
                active ? 'text-[#007381]' : 'text-slate-400'
              }`}
            >
              <div className={`p-1.5 rounded-xl ${active ? 'bg-[#dff5f7]' : ''}`}>
                <Icon className="w-4 h-4" strokeWidth={active ? 2.4 : 2} />
              </div>
              <span className={`text-[9.5px] ${active ? 'font-bold' : 'font-medium'}`}>
                {shortLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
