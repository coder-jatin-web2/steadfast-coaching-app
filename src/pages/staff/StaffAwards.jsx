import React, { useEffect, useState } from 'react';
import { CalendarCheck2, Edit3, Mic, Plus, Sparkles, Trash2, Trophy, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AWARD_CATEGORIES } from '../../data/seedData';
import { Avatar } from '../../components/BrandAssets';

const ICON_MAP = {
  'calendar-check': CalendarCheck2,
  trophy: Trophy,
  mic: Mic,
};

function AwardCategoryManager({ meta, winners, students, onAdd, onUpdate, onDelete }) {
  const [studentId, setStudentId] = useState(students[0]?.id || '');
  const [period, setPeriod] = useState('December 2026');
  const [citation, setCitation] = useState('');
  const [editingId, setEditingId] = useState(null);
  const Icon = ICON_MAP[meta.icon] || Trophy;

  useEffect(() => {
    if (!studentId && students.length > 0) {
      setStudentId(students[0].id);
    }
  }, [students, studentId]);

  const chosenStudent = students.find((s) => s.id === studentId);

  const resetForm = () => {
    setEditingId(null);
    setStudentId(students[0]?.id || '');
    setPeriod('December 2026');
    setCitation('');
  };

  const handleEdit = (entry) => {
    setEditingId(entry.id);
    setStudentId(entry.studentId || students[0]?.id || '');
    setPeriod(entry.period || 'December 2026');
    setCitation(entry.citation || '');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!chosenStudent) return;
    const payload = {
      category: meta.key,
      studentId: chosenStudent.id,
      studentName: chosenStudent.name,
      batch: chosenStudent.batch,
      period: period.trim() || 'December 2026',
      citation: citation.trim(),
    };
    if (editingId) {
      onUpdate(editingId, payload);
    } else {
      onAdd(payload);
    }
    resetForm();
  };

  return (
    <div className="bg-white rounded-[24px] overflow-hidden sf-card-shadow border border-[#e1f1f3] flex flex-col">
      {/* Category Header */}
      <div className={`bg-gradient-to-r ${meta.accent} px-5 py-4 text-white flex items-center justify-between gap-2`}>
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
            <Icon className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-[15.5px] font-extrabold leading-tight truncate">{meta.title}</h3>
            <p className="text-[11px] text-white/80 font-medium">{meta.subtitle}</p>
          </div>
        </div>
        <span className="text-[10.5px] font-extrabold bg-white/20 px-2.5 py-1 rounded-full shrink-0">
          {winners.length} {winners.length === 1 ? 'Holder' : 'Holders'}
        </span>
      </div>

      {/* Existing Multiple Award Holders */}
      <div className="p-4 space-y-2.5 border-b border-[#e9f4f5] bg-[#f9fdfe]">
        {winners.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-2">
            No winners added yet. Add one below!
          </p>
        ) : (
          winners.map((entry) => {
            const st = students.find((s) => s.id === entry.studentId);
            return (
              <div
                key={entry.id}
                className="bg-white rounded-2xl p-3 border border-[#e0f0f2] flex items-start gap-2.5"
              >
                <Avatar
                  name={entry.studentName}
                  color={st?.avatarColor || 'from-[#0b2c4d] to-[#0092a1]'}
                  photoUrl={st?.photoUrl}
                  size="sm"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-extrabold text-[#0b2c4d] truncate">
                    {entry.studentName}
                  </p>
                  <p className="text-[10.5px] font-semibold text-[#008996]">
                    {entry.batch} • {entry.period}
                  </p>
                  {entry.citation && (
                    <p className="text-[10.5px] text-slate-500 mt-1 line-clamp-2">
                      {entry.citation}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleEdit(entry)}
                    className="p-1.5 rounded-lg bg-[#f1f9fa] hover:bg-[#dff3f5] text-[#007381] cursor-pointer"
                    title="Edit holder"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(entry.id)}
                    className="p-1.5 rounded-lg bg-[#f1f9fa] hover:bg-rose-50 text-rose-600 cursor-pointer"
                    title="Remove holder"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add / Edit Holder Form */}
      <form onSubmit={handleSubmit} className="p-4 space-y-3 mt-auto">
        <div className="flex items-center justify-between">
          <p className="text-[11.5px] font-extrabold text-[#0b2c4d] uppercase tracking-wide">
            {editingId ? 'Edit Award Holder' : 'Add Award Holder'}
          </p>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="p-1 rounded-full hover:bg-slate-100 cursor-pointer"
              title="Cancel edit"
            >
              <X className="w-3.5 h-3.5 text-slate-500" />
            </button>
          )}
        </div>

        <select
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          className="w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3 py-2 text-xs font-bold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
        >
          {students.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.batch})
            </option>
          ))}
        </select>

        <input
          required
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          placeholder="Month / Cycle (e.g. December 2026)"
          className="w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3 py-2 text-xs font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
        />

        <textarea
          rows={2}
          value={citation}
          onChange={(e) => setCitation(e.target.value)}
          placeholder="Short appreciation note (optional)..."
          className="w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3 py-2 text-xs font-medium text-[#0b2c4d] outline-none focus:border-[#0092a1]"
        />

        <button
          type="submit"
          disabled={!chosenStudent}
          className="w-full sf-btn-gradient disabled:opacity-50 text-white font-bold text-xs py-2.5 rounded-full flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {editingId ? 'Save Changes' : students.length === 0 ? 'Enroll Students First' : 'Add Winner'}
        </button>
      </form>
    </div>
  );
}

export function StaffAwards() {
  const { awards, students, addAwardHolder, updateAwardHolder, deleteAwardHolder } = useApp();

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="bg-white rounded-[22px] p-4 sf-card-shadow border border-[#e1f1f3]">
        <h2 className="text-[18px] font-extrabold text-[#0b2c4d] flex items-center gap-2">
          Edit Award Ceremony <Sparkles className="w-4 h-4 text-amber-500" />
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Add, edit, or remove multiple award holders in each of the 3 categories. Changes appear
          immediately on every student&apos;s Award Ceremony page.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {AWARD_CATEGORIES.map((meta) => (
          <AwardCategoryManager
            key={meta.key}
            meta={meta}
            winners={awards.filter((a) => a.category === meta.key)}
            students={students}
            onAdd={addAwardHolder}
            onUpdate={updateAwardHolder}
            onDelete={deleteAwardHolder}
          />
        ))}
      </div>
    </div>
  );
}
