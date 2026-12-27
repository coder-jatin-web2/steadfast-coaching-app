import React, { useEffect, useMemo, useState } from 'react';
import { Edit3, Plus, Trash2, User, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DAYS } from '../../data/seedData';

export function StaffSchedule() {
  const { batches, schedules, addSchedule, updateSchedule, deleteSchedule } = useApp();
  const [selectedDay, setSelectedDay] = useState('Wed');
  const [batchFilter, setBatchFilter] = useState('All');
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    day: 'Wed',
    batch: batches[batches.length - 1] || batches[0],
    teacher: '',
    topic: '',
  });

  useEffect(() => {
    if (batchFilter !== 'All' && !batches.includes(batchFilter)) {
      setBatchFilter('All');
    }
    if (form.batch !== 'All Batches' && !batches.includes(form.batch) && batches.length > 0) {
      setForm((prev) => ({ ...prev, batch: batches[0] }));
    }
  }, [batches, batchFilter, form.batch]);

  const filtered = useMemo(() => {
    return schedules.filter(
      (s) => s.day === selectedDay && (batchFilter === 'All' || s.batch === batchFilter)
    );
  }, [schedules, selectedDay, batchFilter]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.teacher.trim() || !form.topic.trim()) return;
    if (editingId) {
      updateSchedule(editingId, form);
      setEditingId(null);
    } else {
      addSchedule(form);
    }
    setSelectedDay(form.day);
    setForm((prev) => ({ ...prev, teacher: '', topic: '' }));
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setForm({
      day: item.day,
      batch: item.batch,
      teacher: item.teacher,
      topic: item.topic,
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({
      day: selectedDay,
      batch: batches[batches.length - 1] || batches[0],
      teacher: '',
      topic: '',
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-fade-in">
      {/* Add / Edit Lecture Form — NO start/end time */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 bg-white rounded-[24px] p-5 sf-card-shadow border border-[#e1f1f3] h-fit space-y-3.5"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-[17px] font-extrabold text-[#0b2c4d]">
              {editingId ? 'Edit Lecture' : 'Add Lecture Schedule'}
            </h2>
            <p className="text-xs text-slate-500">
              Students see day, teacher name &amp; topic name.
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={cancelEdit}
              className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4 text-slate-500" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-[11px] font-bold uppercase text-slate-500">Day</label>
            <select
              value={form.day}
              onChange={(e) => setForm({ ...form, day: e.target.value })}
              className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3 py-2 text-xs font-bold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
            >
              {DAYS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[11px] font-bold uppercase text-slate-500">Batch</label>
            <select
              value={form.batch}
              onChange={(e) => setForm({ ...form, batch: e.target.value })}
              className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3 py-2 text-xs font-bold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
            >
              {batches.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
              <option value="All Batches">All Batches</option>
            </select>
          </div>
        </div>

        <div>
          <label className="text-[11px] font-bold uppercase text-slate-500">Teacher Name</label>
          <input
            required
            value={form.teacher}
            onChange={(e) => setForm({ ...form, teacher: e.target.value })}
            placeholder="e.g. Tara Abhay Sen"
            className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3.5 py-2.5 text-xs font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
          />
        </div>

        <div>
          <label className="text-[11px] font-bold uppercase text-slate-500">Lecture Topic Name</label>
          <input
            required
            value={form.topic}
            onChange={(e) => setForm({ ...form, topic: e.target.value })}
            placeholder="e.g. Public Speaking & Body Language"
            className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3.5 py-2.5 text-xs font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
          />
        </div>

        <button
          type="submit"
          className="w-full sf-btn-gradient text-white font-bold text-sm py-3 rounded-full flex items-center justify-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {editingId ? 'Save Changes' : 'Add to Schedule'}
        </button>
      </form>

      {/* Schedule List */}
      <div className="lg:col-span-7 bg-white rounded-[24px] p-5 sf-card-shadow border border-[#e1f1f3]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-1.5 flex-wrap">
            {DAYS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setSelectedDay(d)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedDay === d
                    ? 'bg-[#0b2c4d] text-white shadow-sm'
                    : 'bg-[#f1f9fa] text-[#007381] hover:bg-[#e1f2f4]'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
          <select
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
            className="rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3 py-1.5 text-xs font-bold text-[#0b2c4d] outline-none"
          >
            <option value="All">All Batches</option>
            {batches.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <p className="text-center text-sm text-slate-400 py-10">
            No lectures scheduled on {selectedDay}. Add one on the left!
          </p>
        ) : (
          <div className="space-y-3">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[#dfeff1] border-l-4 border-l-[#0092a1] bg-[#f8fcfd] p-4 flex items-start justify-between gap-3"
              >
                <div className="min-w-0 space-y-1.5">
                  <span className="inline-block text-[11px] font-bold bg-[#eaf0f6] text-[#0b2c4d] px-2.5 py-0.5 rounded-full">
                    {item.batch}
                  </span>
                  <p className="text-[15px] font-extrabold text-[#0b2c4d]">{item.topic}</p>
                  <p className="text-xs font-semibold text-[#007381] flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#008996]" /> {item.teacher}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="p-2 rounded-xl bg-white hover:bg-[#e5f5f7] border border-[#dfeff1] text-[#007381] cursor-pointer"
                    title="Edit"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSchedule(item.id)}
                    className="p-2 rounded-xl bg-white hover:bg-rose-50 border border-[#dfeff1] text-rose-600 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
