import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarPlus,
  Camera,
  Check,
  Edit3,
  FolderPlus,
  Plus,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../../components/BrandAssets';
import { computeExtendedDuration, formatDisplayDate } from '../../utils/studentHelpers';

// Resize uploaded photo to compact JPEG data URL so localStorage stays fast and clean
function resizeImageFile(file, maxSize = 320) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function PhotoUploader({ name, photoUrl, color, onChange }) {
  const inputRef = useRef(null);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFile(file);
      onChange(dataUrl);
    } catch {
      // Ignore invalid image errors
    }
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="flex items-center gap-3.5 bg-[#f4fafb] border border-[#d6ecef] rounded-2xl p-3">
      <Avatar name={name || 'S'} color={color} photoUrl={photoUrl} size="lg" ring={true} />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold text-[#0b2c4d]">ID Card Photo</p>
        <p className="text-[10.5px] text-slate-500 mb-2">Uploaded by Admin / Staff</p>
        <div className="flex items-center gap-2 flex-wrap">
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0b2c4d] hover:bg-[#007381] text-white text-[11px] font-bold cursor-pointer transition-colors">
            <Camera className="w-3.5 h-3.5" />
            {photoUrl ? 'Change Photo' : 'Upload Photo'}
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={handleFile}
              className="hidden"
            />
          </label>
          {photoUrl && (
            <button
              type="button"
              onClick={() => onChange(null)}
              className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
            >
              Remove
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function StaffStudents() {
  const {
    students,
    batches,
    addStudent,
    updateStudent,
    deleteStudent,
    addBatch,
    renameBatch,
    deleteBatch,
    extendStudentDuration,
    getStudentAttendanceStats,
  } = useApp();

  const [filterBatch, setFilterBatch] = useState('All');
  const [newBatch, setNewBatch] = useState('');
  const [editingBatchName, setEditingBatchName] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [confirmDeleteBatch, setConfirmDeleteBatch] = useState(null);
  const [reassignTarget, setReassignTarget] = useState('');

  const [editingStudent, setEditingStudent] = useState(null);
  const [extendMonths, setExtendMonths] = useState('1');
  const [extendNote, setExtendNote] = useState('');

  const todayIso = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: 'password123',
    phone: '',
    branch: 'English Speaking',
    batch: batches[0] || 'Beginner Batch',
    joinedDate: todayIso,
    batchDuration: '6 Months',
    photoUrl: null,
  });

  // Keep selected filters and form batch valid if a batch is renamed/deleted
  useEffect(() => {
    if (filterBatch !== 'All' && !batches.includes(filterBatch)) {
      setFilterBatch('All');
    }
    if (!batches.includes(form.batch) && batches.length > 0) {
      setForm((prev) => ({ ...prev, batch: batches[0] }));
    }
  }, [batches, filterBatch, form.batch]);

  const handleAddStudent = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    await addStudent({
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password.trim() || 'password123',
      phone: form.phone.trim(),
      branch: form.branch.trim() || 'English Speaking',
      batch: form.batch,
      joinedDate: form.joinedDate || todayIso,
      batchDuration: form.batchDuration.trim() || '6 Months',
      extendedMonths: 0,
      photoUrl: form.photoUrl,
    });
    setForm({
      name: '',
      email: '',
      password: 'password123',
      phone: '',
      branch: 'English Speaking',
      batch: form.batch,
      joinedDate: todayIso,
      batchDuration: '6 Months',
      photoUrl: null,
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingStudent || !editingStudent.name.trim()) return;
    await updateStudent(editingStudent.id, {
      name: editingStudent.name.trim(),
      email: editingStudent.email.trim(),
      phone: editingStudent.phone.trim(),
      branch: editingStudent.branch.trim() || 'English Speaking',
      batch: editingStudent.batch,
      joinedDate: editingStudent.joinedDate || todayIso,
      batchDuration: editingStudent.batchDuration.trim() || '6 Months',
      dob: editingStudent.dob,
      guardian: editingStudent.guardian,
      address: editingStudent.address,
      photoUrl: editingStudent.photoUrl || null,
    });
    setEditingStudent(null);
  };

  const handleExtendDuration = async () => {
    if (!editingStudent) return;
    const monthsNum = Number(extendMonths);
    if (!monthsNum || monthsNum <= 0) return;
    const updated = await extendStudentDuration(editingStudent.id, monthsNum, extendNote);
    if (updated) {
      setEditingStudent({ ...updated });
      setExtendNote('');
    }
  };

  const handleAddBatch = async (e) => {
    e.preventDefault();
    if (await addBatch(newBatch)) setNewBatch('');
  };

  const startRenameBatch = (batchName) => {
    setConfirmDeleteBatch(null);
    setEditingBatchName(batchName);
    setRenameValue(batchName);
  };

  const submitRenameBatch = async (oldName) => {
    if (await renameBatch(oldName, renameValue)) {
      if (filterBatch === oldName) setFilterBatch(renameValue.trim());
      if (form.batch === oldName) setForm((prev) => ({ ...prev, batch: renameValue.trim() }));
      setEditingBatchName(null);
      setRenameValue('');
    }
  };

  const promptDeleteBatch = (batchName) => {
    setEditingBatchName(null);
    setConfirmDeleteBatch(batchName);
    const other = batches.find((b) => b !== batchName) || '';
    setReassignTarget(other);
  };

  const executeDeleteBatch = async () => {
    if (!confirmDeleteBatch) return;
    if (await deleteBatch(confirmDeleteBatch, reassignTarget)) {
      setConfirmDeleteBatch(null);
      setReassignTarget('');
    }
  };

  const visibleStudents = useMemo(
    () => (filterBatch === 'All' ? students : students.filter((s) => s.batch === filterBatch)),
    [students, filterBatch]
  );

  const previewExtended = editingStudent
    ? computeExtendedDuration(editingStudent.batchDuration, extendMonths)
    : '';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-fade-in">
      {/* Left column: Enroll Student + Manage Batches (Create / Edit / Delete) */}
      <div className="lg:col-span-4 space-y-5">
        <form
          onSubmit={handleAddStudent}
          className="bg-white rounded-[24px] p-5 sf-card-shadow border border-[#e1f1f3] space-y-3"
        >
          <h2 className="text-[16px] font-extrabold text-[#0b2c4d] flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-[#008996]" /> Enroll Student &amp; ID Card
          </h2>

          <PhotoUploader
            name={form.name || 'New Student'}
            photoUrl={form.photoUrl}
            color="from-[#0b2c4d] to-[#0092a1]"
            onChange={(url) => setForm({ ...form, photoUrl: url })}
          />

          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Full name"
            className="w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3.5 py-2.5 text-xs font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
          />
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="student.email@steadfast.com"
            className="w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3.5 py-2.5 text-xs font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
          />
          <input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="Phone number"
            className="w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3.5 py-2.5 text-xs font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
          />
          <input
            value={form.branch}
            onChange={(e) => setForm({ ...form, branch: e.target.value })}
            placeholder="Branch (e.g. English Speaking)"
            className="w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3.5 py-2.5 text-xs font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
          />
          <select
            value={form.batch}
            onChange={(e) => setForm({ ...form, batch: e.target.value })}
            className="w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3.5 py-2.5 text-xs font-bold text-[#0b2c4d] outline-none"
          >
            {batches.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          {/* Date of Joining & Batch Duration */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[10px] font-bold uppercase text-slate-500">
                Date of Joining
              </label>
              <input
                type="date"
                value={form.joinedDate}
                onChange={(e) => setForm({ ...form, joinedDate: e.target.value })}
                className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-2.5 py-2 text-[11.5px] font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase text-slate-500">
                Batch Duration
              </label>
              <input
                value={form.batchDuration}
                onChange={(e) => setForm({ ...form, batchDuration: e.target.value })}
                placeholder="e.g. 6 Months"
                className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-2.5 py-2 text-[11.5px] font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
              />
            </div>
          </div>

          <input
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Login password (min 6 chars)"
            className="w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3.5 py-2.5 text-xs font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
          />
          <p className="text-[10.5px] text-slate-400">
            Student signs in with this email &amp; password on the Login screen.
          </p>
          <button
            type="submit"
            className="w-full sf-btn-gradient text-white font-bold text-xs py-3 rounded-full flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Student
          </button>
        </form>

        {/* Manage Batches: Create, Edit (Rename), and Delete */}
        <div className="bg-white rounded-[24px] p-5 sf-card-shadow border border-[#e1f1f3] space-y-3">
          <h3 className="text-[15px] font-extrabold text-[#0b2c4d] flex items-center gap-2">
            <FolderPlus className="w-4 h-4 text-[#008996]" /> Manage Batches
          </h3>

          <form onSubmit={handleAddBatch} className="flex gap-2">
            <input
              value={newBatch}
              onChange={(e) => setNewBatch(e.target.value)}
              placeholder="Create new batch..."
              className="flex-1 rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3 py-2 text-xs font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#0b2c4d] hover:bg-[#007381] text-white text-xs font-bold cursor-pointer transition-colors"
            >
              Add
            </button>
          </form>

          <div className="space-y-2 pt-1">
            {batches.map((b) => {
              const count = students.filter((s) => s.batch === b).length;
              const isEditing = editingBatchName === b;
              const isDeleting = confirmDeleteBatch === b;

              return (
                <div
                  key={b}
                  className="rounded-2xl bg-[#f5fbfc] border border-[#dceef0] p-2.5 space-y-2"
                >
                  {isEditing ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        autoFocus
                        value={renameValue}
                        onChange={(e) => setRenameValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            submitRenameBatch(b);
                          }
                          if (e.key === 'Escape') setEditingBatchName(null);
                        }}
                        className="flex-1 rounded-lg bg-white border border-[#0092a1] px-2.5 py-1.5 text-xs font-bold text-[#0b2c4d] outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => submitRenameBatch(b)}
                        className="p-1.5 rounded-lg bg-[#008996] text-white hover:bg-[#007381] cursor-pointer"
                        title="Save batch name"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingBatchName(null)}
                        className="p-1.5 rounded-lg bg-white border border-[#dceef0] text-slate-500 hover:bg-slate-100 cursor-pointer"
                        title="Cancel"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-[#0b2c4d] truncate">{b}</p>
                        <p className="text-[10.5px] text-slate-500 font-medium">
                          {count} {count === 1 ? 'student' : 'students'}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => startRenameBatch(b)}
                          className="p-1.5 rounded-lg bg-white hover:bg-[#e5f5f7] border border-[#dceef0] text-[#007381] cursor-pointer"
                          title="Edit batch name"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={batches.length <= 1}
                          onClick={() => promptDeleteBatch(b)}
                          className="p-1.5 rounded-lg bg-white hover:bg-rose-50 border border-[#dceef0] text-rose-600 disabled:opacity-40 cursor-pointer"
                          title={
                            batches.length <= 1
                              ? 'At least one batch is required'
                              : 'Delete batch'
                          }
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {isDeleting && (
                    <div className="rounded-xl bg-rose-50 border border-rose-200 p-2.5 space-y-2 text-[11px]">
                      <p className="font-bold text-rose-700">
                        Delete &ldquo;{b}&rdquo;?
                        {count > 0 &&
                          ` Move ${count} student${count === 1 ? '' : 's'} to:`}
                      </p>
                      {count > 0 && (
                        <select
                          value={reassignTarget}
                          onChange={(e) => setReassignTarget(e.target.value)}
                          className="w-full rounded-lg bg-white border border-rose-200 px-2 py-1.5 text-[11px] font-bold text-[#0b2c4d] outline-none"
                        >
                          {batches
                            .filter((other) => other !== b)
                            .map((other) => (
                              <option key={other} value={other}>
                                {other}
                              </option>
                            ))}
                        </select>
                      )}
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteBatch(null)}
                          className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 font-bold cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={executeDeleteBatch}
                          className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold cursor-pointer"
                        >
                          Confirm Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right column: Students Directory (with Edit ID Card & Extend Duration) */}
      <div className="lg:col-span-8 bg-white rounded-[24px] p-5 sf-card-shadow border border-[#e1f1f3]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-[16px] font-extrabold text-[#0b2c4d]">
              Enrolled Students ({visibleStudents.length})
            </h3>
            <p className="text-[11px] text-slate-400">
              Edit any student to update photo, date of joining, batch duration, or extend duration.
            </p>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {['All', ...batches].map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setFilterBatch(b)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                  filterBatch === b
                    ? 'bg-[#0b2c4d] text-white'
                    : 'bg-[#f1f9fa] text-[#007381] hover:bg-[#e1f2f4]'
                }`}
              >
                {b === 'All' ? 'All' : b.replace(' Batch', '')}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          {visibleStudents.map((st) => {
            const stats = getStudentAttendanceStats(st.id);
            const ext = Number(st.extendedMonths) || 0;
            return (
              <div
                key={st.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#f7fbfc] border border-[#e3f1f3]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar
                    name={st.name}
                    color={st.avatarColor}
                    photoUrl={st.photoUrl}
                    size="md"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold text-[#0b2c4d] truncate">{st.name}</p>
                    <p className="text-[11px] text-slate-500 font-medium truncate">
                      {st.branch || 'English Speaking'} • {st.batch}
                    </p>
                    <div className="flex items-center flex-wrap gap-1.5 mt-1">
                      <span className="text-[10px] font-semibold bg-white border border-[#dfeff1] text-[#0b2c4d] px-2 py-0.5 rounded-full">
                        Joined: {formatDisplayDate(st.joinedDate)}
                      </span>
                      <span className="text-[10px] font-bold bg-[#eaf6f7] text-[#007381] px-2 py-0.5 rounded-full">
                        {st.batchDuration || '—'}
                        {ext > 0 ? ` (+${ext}m ext)` : ''}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 self-end sm:self-auto shrink-0">
                  <span className="text-[10.5px] font-bold bg-[#e3f0fb] text-[#1c64c4] px-2 py-1 rounded-lg">
                    T: {stats.theory.percent}%
                  </span>
                  <span className="text-[10.5px] font-bold bg-[#dff5f7] text-[#007381] px-2 py-1 rounded-lg">
                    P: {stats.presentation.percent}%
                  </span>
                  <span className="text-[10.5px] font-bold bg-emerald-50 text-emerald-700 px-2 py-1 rounded-lg">
                    {stats.overall.percent}%
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingStudent({ ...st });
                      setExtendMonths('1');
                      setExtendNote('');
                    }}
                    className="p-2 rounded-xl bg-white hover:bg-[#e5f5f7] border border-[#dfeff1] text-[#007381] cursor-pointer"
                    title="Edit Student, ID Card & Extend Duration"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteStudent(st.id)}
                    className="p-2 rounded-xl bg-white hover:bg-rose-50 border border-[#dfeff1] text-rose-600 cursor-pointer"
                    title="Remove Student"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Edit Student, ID Card & Extend Duration Modal */}
      {editingStudent && (
        <div className="fixed inset-0 bg-[#0b2c4d]/45 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleSaveEdit}
            className="bg-white rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-5 shadow-2xl border border-[#d6ecef] space-y-4 animate-fade-in"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[16px] font-extrabold text-[#0b2c4d]">
                  Edit Student &amp; ID Card
                </h3>
                <p className="text-[11px] text-slate-500">
                  Changes instantly update the student&apos;s digital ID card.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            <PhotoUploader
              name={editingStudent.name}
              photoUrl={editingStudent.photoUrl}
              color={editingStudent.avatarColor}
              onChange={(url) => setEditingStudent({ ...editingStudent, photoUrl: url })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="text-[10.5px] font-bold uppercase text-slate-500">
                  Full Name
                </label>
                <input
                  required
                  value={editingStudent.name}
                  onChange={(e) => setEditingStudent({ ...editingStudent, name: e.target.value })}
                  className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3 py-2 text-xs font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
                />
              </div>

              <div>
                <label className="text-[10.5px] font-bold uppercase text-slate-500">Branch</label>
                <input
                  value={editingStudent.branch || ''}
                  onChange={(e) =>
                    setEditingStudent({ ...editingStudent, branch: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3 py-2 text-xs font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
                />
              </div>

              <div>
                <label className="text-[10.5px] font-bold uppercase text-slate-500">Batch</label>
                <select
                  value={editingStudent.batch}
                  onChange={(e) => setEditingStudent({ ...editingStudent, batch: e.target.value })}
                  className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3 py-2 text-xs font-bold text-[#0b2c4d] outline-none"
                >
                  {batches.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10.5px] font-bold uppercase text-slate-500">
                  Date of Joining
                </label>
                <input
                  type="date"
                  value={editingStudent.joinedDate || ''}
                  onChange={(e) =>
                    setEditingStudent({ ...editingStudent, joinedDate: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3 py-2 text-xs font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
                />
              </div>

              <div>
                <label className="text-[10.5px] font-bold uppercase text-slate-500">
                  Batch Duration
                </label>
                <input
                  value={editingStudent.batchDuration || ''}
                  onChange={(e) =>
                    setEditingStudent({ ...editingStudent, batchDuration: e.target.value })
                  }
                  placeholder="e.g. 6 Months"
                  className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3 py-2 text-xs font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
                />
              </div>

              <div>
                <label className="text-[10.5px] font-bold uppercase text-slate-500">Email</label>
                <input
                  required
                  type="email"
                  value={editingStudent.email}
                  onChange={(e) => setEditingStudent({ ...editingStudent, email: e.target.value })}
                  className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3 py-2 text-xs font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
                />
              </div>

              <div>
                <label className="text-[10.5px] font-bold uppercase text-slate-500">Phone</label>
                <input
                  value={editingStudent.phone || ''}
                  onChange={(e) => setEditingStudent({ ...editingStudent, phone: e.target.value })}
                  className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3 py-2 text-xs font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
                />
              </div>

              <div>
                <label className="text-[10.5px] font-bold uppercase text-slate-500">DOB</label>
                <input
                  value={editingStudent.dob || ''}
                  onChange={(e) => setEditingStudent({ ...editingStudent, dob: e.target.value })}
                  className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3 py-2 text-xs font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
                />
              </div>

              <div>
                <label className="text-[10.5px] font-bold uppercase text-slate-500">Guardian</label>
                <input
                  value={editingStudent.guardian || ''}
                  onChange={(e) =>
                    setEditingStudent({ ...editingStudent, guardian: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3 py-2 text-xs font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-[10.5px] font-bold uppercase text-slate-500">Address</label>
                <textarea
                  rows={2}
                  value={editingStudent.address || ''}
                  onChange={(e) =>
                    setEditingStudent({ ...editingStudent, address: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3 py-2 text-xs font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
                />
              </div>
            </div>

            {/* Dedicated Extend Batch Duration Control */}
            <div className="rounded-2xl bg-[#eaf7f8] border border-[#bce5e9] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-extrabold text-[#0b2c4d] flex items-center gap-1.5">
                  <CalendarPlus className="w-4 h-4 text-[#008996]" />
                  Extend Batch Duration
                </p>
                {Number(editingStudent.extendedMonths) > 0 && (
                  <span className="text-[10px] font-extrabold bg-white text-[#007381] px-2 py-0.5 rounded-full border border-[#bce5e9]">
                    Total extended: +{editingStudent.extendedMonths}m
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {[1, 2, 3, 6].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setExtendMonths(String(m))}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer transition-colors ${
                      Number(extendMonths) === m
                        ? 'bg-[#0b2c4d] text-white'
                        : 'bg-white text-[#007381] border border-[#cbecef] hover:bg-[#dff4f6]'
                    }`}
                  >
                    +{m} {m === 1 ? 'Month' : 'Months'}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  min="1"
                  max="36"
                  value={extendMonths}
                  onChange={(e) => setExtendMonths(e.target.value)}
                  className="rounded-xl bg-white border border-[#cbecef] px-3 py-2 text-xs font-bold text-[#0b2c4d] outline-none"
                  placeholder="Months"
                />
                <input
                  value={extendNote}
                  onChange={(e) => setExtendNote(e.target.value)}
                  placeholder="Reason / note (optional)"
                  className="col-span-2 rounded-xl bg-white border border-[#cbecef] px-3 py-2 text-xs font-medium text-[#0b2c4d] outline-none"
                />
              </div>

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <p className="text-[11px] font-semibold text-[#007381]">
                  {editingStudent.batchDuration || '—'} →{' '}
                  <span className="font-extrabold text-[#0b2c4d]">{previewExtended}</span>
                </p>
                <button
                  type="button"
                  onClick={handleExtendDuration}
                  className="px-3.5 py-1.5 rounded-full bg-[#008996] hover:bg-[#007381] text-white text-[11px] font-bold cursor-pointer transition-colors shrink-0"
                >
                  Apply Extension
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="px-4 py-2 rounded-full text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-full sf-btn-gradient text-white text-xs font-bold cursor-pointer"
              >
                Save ID Card Details
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
