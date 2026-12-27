import React, { useRef, useState } from 'react';
import {
  Camera,
  Crown,
  Edit3,
  Eye,
  EyeOff,
  Plus,
  ShieldCheck,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../../components/BrandAssets';

function resizeImageFile(file, maxSize = 280) {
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

function StaffPhotoPicker({ name, photoUrl, color, onChange }) {
  const ref = useRef(null);
  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFile(file);
      onChange(dataUrl);
    } catch {
      // ignore invalid image
    }
    if (ref.current) ref.current.value = '';
  };

  return (
    <div className="flex items-center gap-3 bg-[#f4fafb] border border-[#d6ecef] rounded-2xl p-3">
      <Avatar name={name || 'S'} color={color} photoUrl={photoUrl} size="md" ring={true} />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold text-[#0b2c4d]">Profile Photo (optional)</p>
        <div className="flex items-center gap-2 mt-1">
          <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0b2c4d] hover:bg-[#007381] text-white text-[10.5px] font-bold cursor-pointer">
            <Camera className="w-3 h-3" />
            {photoUrl ? 'Change' : 'Upload'}
            <input ref={ref} type="file" accept="image/*" onChange={handleFile} className="hidden" />
          </label>
          {photoUrl && (
            <button
              type="button"
              onClick={() => onChange(null)}
              className="text-[10.5px] font-bold text-rose-600 hover:underline cursor-pointer"
            >
              Remove
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function StaffManageTeam() {
  const {
    staff,
    currentUser,
    addStaffMember,
    updateStaffMember,
    deleteStaffMember,
  } = useApp();

  const [showPass, setShowPass] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'English Trainer',
    password: 'password123',
    accessLevel: 'staff',
    photoUrl: null,
  });

  const ownerCount = staff.filter((m) => m.accessLevel === 'owner').length;

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    if (await addStaffMember(form)) {
      setForm({
        name: '',
        email: '',
        phone: '',
        role: 'English Trainer',
        password: 'password123',
        accessLevel: 'staff',
        photoUrl: null,
      });
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingMember || !editingMember.name.trim() || !editingMember.email.trim()) return;
    const ok = await updateStaffMember(editingMember.id, {
      name: editingMember.name.trim(),
      email: editingMember.email.trim(),
      phone: editingMember.phone?.trim() || '',
      role: editingMember.role?.trim() || 'English Trainer',
      password: editingMember.password?.trim() || '',
      accessLevel: editingMember.accessLevel,
      photoUrl: editingMember.photoUrl || null,
    });
    if (ok) setEditingMember(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-fade-in">
      {/* Add Staff / Owner Form */}
      <form
        onSubmit={handleAdd}
        className="lg:col-span-5 bg-white rounded-[24px] p-5 sf-card-shadow border border-[#e1f1f3] h-fit space-y-3"
      >
        <div>
          <h2 className="text-[17px] font-extrabold text-[#0b2c4d] flex items-center gap-2">
            <UserPlus className="w-4.5 h-4.5 text-[#008996]" /> Add Staff Member
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Only the Owner can add, edit, or remove staff accounts.
          </p>
        </div>

        <StaffPhotoPicker
          name={form.name || 'New Staff'}
          photoUrl={form.photoUrl}
          color="from-[#007381] to-[#26c6da]"
          onChange={(url) => setForm({ ...form, photoUrl: url })}
        />

        <div>
          <label className="text-[10.5px] font-bold uppercase text-slate-500">Full Name</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Ravi Jadhav"
            className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3.5 py-2.5 text-xs font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
          />
        </div>

        <div>
          <label className="text-[10.5px] font-bold uppercase text-slate-500">Login Email</label>
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="ravi@steadfast.com"
            className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3.5 py-2.5 text-xs font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-[10.5px] font-bold uppercase text-slate-500">Designation</label>
            <input
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              placeholder="English Trainer"
              className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3 py-2 text-xs font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
            />
          </div>
          <div>
            <label className="text-[10.5px] font-bold uppercase text-slate-500">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98..."
              className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3 py-2 text-xs font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-[10.5px] font-bold uppercase text-slate-500">Access Role</label>
            <select
              value={form.accessLevel}
              onChange={(e) => setForm({ ...form, accessLevel: e.target.value })}
              className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3 py-2 text-xs font-bold text-[#0b2c4d] outline-none"
            >
              <option value="staff">Staff</option>
              <option value="owner">Owner</option>
            </select>
          </div>
          <div>
            <label className="text-[10.5px] font-bold uppercase text-slate-500">Password</label>
            <div className="mt-1 relative flex items-center bg-[#f4fafb] border border-[#d6ecef] rounded-xl px-3 py-2 focus-within:border-[#0092a1]">
              <input
                required
                type={showPass ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full bg-transparent text-xs font-semibold text-[#0b2c4d] outline-none pr-1"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="text-slate-400 hover:text-[#007381] cursor-pointer"
              >
                {showPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="w-full sf-btn-gradient text-white font-bold text-sm py-3 rounded-full flex items-center justify-center gap-2 cursor-pointer mt-1"
        >
          <Plus className="w-4 h-4" />
          Add {form.accessLevel === 'owner' ? 'Owner' : 'Staff Member'}
        </button>
      </form>

      {/* Team Directory */}
      <div className="lg:col-span-7 bg-white rounded-[24px] p-5 sf-card-shadow border border-[#e1f1f3]">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
          <div>
            <h3 className="text-[16px] font-extrabold text-[#0b2c4d]">
              Staff &amp; Owners ({staff.length})
            </h3>
            <p className="text-xs text-slate-500">
              {ownerCount} {ownerCount === 1 ? 'Owner' : 'Owners'} • {staff.length - ownerCount}{' '}
              Staff
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1 rounded-full">
            <Crown className="w-3.5 h-3.5" /> Owner Access Only
          </span>
        </div>

        <div className="space-y-3">
          {staff.map((member) => {
            const isMemberOwner = member.accessLevel === 'owner';
            const isSelf = member.id === currentUser?.id;
            return (
              <div
                key={member.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#f7fbfc] border border-[#e3f1f3]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar
                    name={member.name}
                    color={member.avatarColor}
                    photoUrl={member.photoUrl}
                    size="md"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center flex-wrap gap-1.5">
                      <p className="text-sm font-extrabold text-[#0b2c4d] truncate">
                        {member.name}
                      </p>
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                          isMemberOwner
                            ? 'bg-amber-100 text-amber-800 border border-amber-200'
                            : 'bg-[#dff5f7] text-[#007381] border border-[#bae6ea]'
                        }`}
                      >
                        {isMemberOwner ? (
                          <Crown className="w-2.5 h-2.5" />
                        ) : (
                          <ShieldCheck className="w-2.5 h-2.5" />
                        )}
                        {isMemberOwner ? 'Owner' : 'Staff'}
                      </span>
                      {isSelf && (
                        <span className="text-[9.5px] font-bold bg-[#eaf0f6] text-[#0b2c4d] px-2 py-0.5 rounded-full">
                          You
                        </span>
                      )}
                    </div>
                    <p className="text-[11.5px] font-semibold text-[#007381] mt-0.5 truncate">
                      {member.role}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {member.email}
                      {member.phone ? ` • ${member.phone}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 self-end sm:self-auto shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditingMember({ ...member })}
                    className="p-2 rounded-xl bg-white hover:bg-[#e5f5f7] border border-[#dfeff1] text-[#007381] cursor-pointer"
                    title="Edit staff account"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={isSelf || (isMemberOwner && ownerCount <= 1)}
                    onClick={() => deleteStaffMember(member.id)}
                    className="p-2 rounded-xl bg-white hover:bg-rose-50 border border-[#dfeff1] text-rose-600 disabled:opacity-35 cursor-pointer"
                    title={
                      isSelf
                        ? 'Cannot delete your own account'
                        : isMemberOwner && ownerCount <= 1
                        ? 'At least one Owner must remain'
                        : 'Remove staff member'
                    }
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Edit Staff / Owner Modal */}
      {editingMember && (
        <div className="fixed inset-0 bg-[#0b2c4d]/45 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleSaveEdit}
            className="bg-white rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto p-5 shadow-2xl border border-[#d6ecef] space-y-3.5 animate-fade-in"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-extrabold text-[#0b2c4d]">Edit Team Account</h3>
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            <StaffPhotoPicker
              name={editingMember.name}
              photoUrl={editingMember.photoUrl}
              color={editingMember.avatarColor}
              onChange={(url) => setEditingMember({ ...editingMember, photoUrl: url })}
            />

            <div className="space-y-3">
              <div>
                <label className="text-[10.5px] font-bold uppercase text-slate-500">
                  Full Name
                </label>
                <input
                  required
                  value={editingMember.name}
                  onChange={(e) => setEditingMember({ ...editingMember, name: e.target.value })}
                  className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3 py-2 text-xs font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
                />
              </div>
              <div>
                <label className="text-[10.5px] font-bold uppercase text-slate-500">
                  Login Email
                </label>
                <input
                  required
                  type="email"
                  value={editingMember.email}
                  onChange={(e) => setEditingMember({ ...editingMember, email: e.target.value })}
                  className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3 py-2 text-xs font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10.5px] font-bold uppercase text-slate-500">
                    Designation
                  </label>
                  <input
                    value={editingMember.role || ''}
                    onChange={(e) => setEditingMember({ ...editingMember, role: e.target.value })}
                    className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3 py-2 text-xs font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
                  />
                </div>
                <div>
                  <label className="text-[10.5px] font-bold uppercase text-slate-500">Phone</label>
                  <input
                    value={editingMember.phone || ''}
                    onChange={(e) => setEditingMember({ ...editingMember, phone: e.target.value })}
                    className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3 py-2 text-xs font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10.5px] font-bold uppercase text-slate-500">
                    Access Role
                  </label>
                  <select
                    value={editingMember.accessLevel}
                    onChange={(e) =>
                      setEditingMember({ ...editingMember, accessLevel: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3 py-2 text-xs font-bold text-[#0b2c4d] outline-none"
                  >
                    <option value="staff">Staff</option>
                    <option value="owner">Owner</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10.5px] font-bold uppercase text-slate-500">
                    Password
                  </label>
                  <input
                    value={editingMember.password || ''}
                    onChange={(e) =>
                      setEditingMember({ ...editingMember, password: e.target.value })
                    }
                    placeholder="Leave blank to keep"
                    className="mt-1 w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3 py-2 text-xs font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="px-4 py-2 rounded-full text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-full sf-btn-gradient text-white text-xs font-bold cursor-pointer"
              >
                Save Account
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
