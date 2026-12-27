import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  History,
  Mic2,
  Save,
  Users,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TODAY_ISO } from '../../data/seedData';
import { Avatar } from '../../components/BrandAssets';

export function StaffAttendance() {
  const {
    batches,
    students,
    attendanceSessions,
    saveAttendanceSession,
    getStudentAttendanceStats,
  } = useApp();

  const [selectedDate, setSelectedDate] = useState(TODAY_ISO);
  const [selectedBatch, setSelectedBatch] = useState(batches[batches.length - 1] || batches[0]);
  const [dayType, setDayType] = useState('theory');
  const [records, setRecords] = useState({});

  // Keep selectedBatch valid if a batch is renamed or deleted
  useEffect(() => {
    if (!batches.includes(selectedBatch) && batches.length > 0) {
      setSelectedBatch(batches[0]);
    }
  }, [batches, selectedBatch]);

  const batchStudents = useMemo(
    () => students.filter((s) => s.batch === selectedBatch),
    [students, selectedBatch]
  );

  // Load existing session when date or batch changes
  useEffect(() => {
    const existing = attendanceSessions.find(
      (s) => s.date === selectedDate && s.batch === selectedBatch
    );
    if (existing) {
      setDayType(existing.dayType);
      const next = {};
      batchStudents.forEach((st) => {
        next[st.id] = existing.records?.[st.id] || 'present';
      });
      setRecords(next);
    } else {
      const next = {};
      batchStudents.forEach((st) => {
        next[st.id] = 'present';
      });
      setRecords(next);
    }
  }, [selectedDate, selectedBatch, attendanceSessions, batchStudents]);

  const setStatus = (studentId, status) => {
    setRecords((prev) => ({ ...prev, [studentId]: status }));
  };

  const markAll = (status) => {
    const next = {};
    batchStudents.forEach((st) => {
      next[st.id] = status;
    });
    setRecords(next);
  };

  const presentCount = batchStudents.filter((s) => records[s.id] === 'present').length;
  const absentCount = batchStudents.length - presentCount;

  const existingSession = attendanceSessions.find(
    (s) => s.date === selectedDate && s.batch === selectedBatch
  );

  const handleSave = () => {
    if (batchStudents.length === 0) return;
    saveAttendanceSession({
      date: selectedDate,
      batch: selectedBatch,
      dayType,
      records,
    });
  };

  const recentSessions = useMemo(
    () => [...attendanceSessions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 8),
    [attendanceSessions]
  );

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Controls Card */}
      <div className="bg-white rounded-[24px] p-5 sf-card-shadow border border-[#e1f1f3]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-[18px] font-extrabold text-[#0b2c4d]">Mark Daily Attendance</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Choose the date, batch, and whether today is a{' '}
              <span className="font-bold text-[#1c64c4]">Theory Day</span> or a{' '}
              <span className="font-bold text-[#008996]">Presentation Day</span>.
            </p>
          </div>
          {existingSession && (
            <span className="self-start sm:self-auto text-[11px] font-bold bg-[#eaf6f7] text-[#007381] border border-[#cdebee] px-3 py-1 rounded-full">
              Editing Saved Session
            </span>
          )}
        </div>

        {/* Date, Batch & Day Type Picker */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wide text-slate-500 flex items-center gap-1.5 mb-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#008996]" /> Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3.5 py-2.5 text-sm font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase tracking-wide text-slate-500 flex items-center gap-1.5 mb-1.5">
              <Users className="w-3.5 h-3.5 text-[#008996]" /> Batch
            </label>
            <select
              value={selectedBatch}
              onChange={(e) => setSelectedBatch(e.target.value)}
              className="w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3.5 py-2.5 text-sm font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
            >
              {batches.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          {/* THEORY DAY / PRESENTATION DAY TOGGLE */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wide text-slate-500 mb-1.5 block">
              Day Type (Required)
            </label>
            <div className="grid grid-cols-2 gap-1.5 bg-[#eaf5f6] p-1 rounded-xl border border-[#d2ecef]">
              <button
                type="button"
                onClick={() => setDayType('theory')}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                  dayType === 'theory'
                    ? 'bg-[#1e6dd6] text-white shadow-sm'
                    : 'text-[#0b2c4d]/70 hover:text-[#0b2c4d]'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                Theory Day
              </button>
              <button
                type="button"
                onClick={() => setDayType('presentation')}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                  dayType === 'presentation'
                    ? 'bg-[#008996] text-white shadow-sm'
                    : 'text-[#0b2c4d]/70 hover:text-[#0b2c4d]'
                }`}
              >
                <Mic2 className="w-3.5 h-3.5" />
                Presentation
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Student Roll Call List */}
      <div className="bg-white rounded-[24px] p-5 sf-card-shadow border border-[#e1f1f3]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-[#eaf4f5]">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-extrabold text-[#0b2c4d]">
              {selectedBatch} ({batchStudents.length})
            </span>
            <span className="text-[11px] font-bold bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full">
              Present: {presentCount}
            </span>
            <span className="text-[11px] font-bold bg-rose-50 text-rose-600 px-2.5 py-0.5 rounded-full">
              Absent: {absentCount}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => markAll('present')}
              className="text-[11.5px] font-bold px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
            >
              All Present
            </button>
            <button
              type="button"
              onClick={() => markAll('absent')}
              className="text-[11.5px] font-bold px-3 py-1.5 rounded-full bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
            >
              All Absent
            </button>
          </div>
        </div>

        {batchStudents.length === 0 ? (
          <p className="text-center text-sm text-slate-400 py-8">
            No students enrolled in {selectedBatch}. Add students in the Students tab.
          </p>
        ) : (
          <div className="space-y-2.5">
            {batchStudents.map((st) => {
              const status = records[st.id] || 'present';
              const liveStats = getStudentAttendanceStats(st.id);
              return (
                <div
                  key={st.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-2xl bg-[#f7fbfc] border border-[#e3f1f3]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar
                      name={st.name}
                      color={st.avatarColor}
                      photoUrl={st.photoUrl}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0b2c4d] truncate">{st.name}</p>
                      <p className="text-[11px] text-slate-500 font-medium">
                        Theory {liveStats.theory.percent}% • Presentation{' '}
                        {liveStats.presentation.percent}%
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                    <button
                      type="button"
                      onClick={() => setStatus(st.id, 'present')}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        status === 'present'
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                          : 'bg-white text-slate-500 border-slate-200 hover:border-emerald-300'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Present
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatus(st.id, 'absent')}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        status === 'absent'
                          ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                          : 'bg-white text-slate-500 border-slate-200 hover:border-rose-300'
                      }`}
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Absent
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={handleSave}
            disabled={batchStudents.length === 0}
            className="sf-btn-gradient disabled:opacity-50 text-white font-bold text-sm px-6 py-3 rounded-full flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Save as {dayType === 'presentation' ? 'Presentation Day' : 'Theory Day'}
          </button>
        </div>
      </div>

      {/* Recent Attendance History */}
      <div className="bg-white rounded-[24px] p-5 sf-card-shadow border border-[#e1f1f3]">
        <h3 className="text-[15px] font-extrabold text-[#0b2c4d] flex items-center gap-2 mb-3">
          <History className="w-4 h-4 text-[#008996]" /> Recent Sessions (click to edit)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {recentSessions.map((sess) => {
            const vals = Object.values(sess.records || {});
            const p = vals.filter((v) => v === 'present').length;
            const isPres = sess.dayType === 'presentation';
            return (
              <button
                key={sess.id}
                type="button"
                onClick={() => {
                  setSelectedDate(sess.date);
                  setSelectedBatch(sess.batch);
                }}
                className="text-left p-3 rounded-2xl bg-[#f5fafb] hover:bg-[#e8f6f7] border border-[#dfeff1] transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-xs font-extrabold text-[#0b2c4d]">{sess.date}</span>
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                      isPres ? 'bg-[#dff5f7] text-[#007381]' : 'bg-[#e3effd] text-[#1c64c4]'
                    }`}
                  >
                    {isPres ? 'Presentation' : 'Theory'}
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-slate-500 truncate">{sess.batch}</p>
                <p className="text-[11px] font-bold text-emerald-700 mt-1">
                  {p}/{vals.length} Present
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
