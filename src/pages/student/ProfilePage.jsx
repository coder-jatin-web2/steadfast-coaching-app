import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Headphones,
  Info,
  KeyRound,
  LogOut,
  Mail,
  Share2,
  ShieldCheck,
  Star,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../../components/BrandAssets';

export function ProfilePage({ onBack, onOpenSupport }) {
  const { activeStudent, logout, updateStudent, changeOwnPassword, submitRating, showToast } =
    useApp();
  const [modal, setModal] = useState(null); // 'details' | 'postal' | 'password' | 'about' | 'privacy' | 'rate'
  const [phone, setPhone] = useState(activeStudent.phone || '');
  const [dob, setDob] = useState(activeStudent.dob || '');
  const [guardian, setGuardian] = useState(activeStudent.guardian || '');
  const [address, setAddress] = useState(activeStudent.address || '');
  const [newPassword, setNewPassword] = useState('');
  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState('');

  const handleSaveDetails = (e) => {
    e.preventDefault();
    updateStudent(activeStudent.id, { phone, dob, guardian });
    setModal(null);
  };

  const handleSavePostal = (e) => {
    e.preventDefault();
    updateStudent(activeStudent.id, { address });
    setModal(null);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword.trim().length < 6) {
      showToast('Password must be at least 6 characters', 'error');
      return;
    }
    const ok = await changeOwnPassword(newPassword.trim());
    if (ok) {
      setNewPassword('');
      setModal(null);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator
        .share({
          title: 'Steadfast English Speaking Classes',
          text: 'Check out Steadfast English Speaking Classes — Speak Better. Grow Bigger.',
        })
        .catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
      showToast('App link copied to clipboard!');
    } else {
      showToast('Share link ready!');
    }
  };

  const MenuRow = ({ icon: Icon, label, onClick }) => (
    <button
      type="button"
      onClick={onClick}
      className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-[#f4fbfc] transition-colors cursor-pointer"
    >
      <div className="flex items-center gap-3.5">
        <Icon className="w-[18px] h-[18px] text-[#0b2c4d]/80" strokeWidth={1.9} />
        <span className="text-[13.5px] font-semibold text-[#0b2c4d]">{label}</span>
      </div>
      <ChevronRight className="w-4 h-4 text-slate-400" />
    </button>
  );

  return (
    <div className="flex flex-col flex-1 bg-[#f4fafb] relative">
      {/* Curved Dark-Teal Header matching photo Page 3 exactly */}
      <div className="sf-header-gradient px-4 pt-5 pb-7 rounded-b-[32px] relative overflow-hidden">
        <div className="absolute -right-10 -top-6 w-36 h-36 rounded-full bg-[#26c6da]/25 pointer-events-none" />
        <div className="absolute -left-12 -bottom-10 w-36 h-36 rounded-full bg-[#0b2c4d]/35 pointer-events-none" />

        <div className="flex items-center justify-between relative z-10 mb-5">
          <button
            type="button"
            onClick={onBack}
            className="w-9 h-9 rounded-full hover:bg-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
            aria-label="Back"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-[17.5px] font-extrabold text-white">Profile Details</h1>
          <div className="w-9" />
        </div>

        <div className="flex items-center gap-4 px-2 relative z-10">
          <Avatar
            name={activeStudent.name}
            color={activeStudent.avatarColor}
            photoUrl={activeStudent.photoUrl}
            size="xl"
            ring={true}
          />
          <div className="min-w-0">
            <h2 className="text-[18px] font-extrabold text-white leading-snug">
              {activeStudent.name}
            </h2>
            <p className="text-[12px] font-medium text-[#d4f6f9] mt-0.5">{activeStudent.branch}</p>
            <p className="text-[12px] font-medium text-white/85">{activeStudent.batch}</p>
          </div>
        </div>
      </div>

      {/* Exact 3 grouped white cards matching photo */}
      <div className="px-4 py-5 space-y-4 flex-1">
        {/* Card 1 */}
        <div className="bg-white rounded-[22px] sf-card-shadow border border-[#e6f2f4] overflow-hidden divide-y divide-[#eef6f7]">
          <MenuRow icon={User} label="Profile Details" onClick={() => setModal('details')} />
          <MenuRow icon={Mail} label="Postal Detail" onClick={() => setModal('postal')} />
          <MenuRow icon={KeyRound} label="Change Password" onClick={() => setModal('password')} />
        </div>

        {/* Card 2 */}
        <div className="bg-white rounded-[22px] sf-card-shadow border border-[#e6f2f4] overflow-hidden divide-y divide-[#eef6f7]">
          <MenuRow icon={Info} label="About Us" onClick={() => setModal('about')} />
          <MenuRow
            icon={ShieldCheck}
            label="Privacy Policies"
            onClick={() => setModal('privacy')}
          />
          <MenuRow icon={Headphones} label="Support" onClick={onOpenSupport} />
        </div>

        {/* Card 3 */}
        <div className="bg-white rounded-[22px] sf-card-shadow border border-[#e6f2f4] overflow-hidden divide-y divide-[#eef6f7]">
          <MenuRow icon={Share2} label="Share App" onClick={handleShare} />
          <MenuRow icon={Star} label="Rate App" onClick={() => setModal('rate')} />
        </div>

        {/* Red outlined Logout button matching photo */}
        <button
          type="button"
          onClick={logout}
          className="w-full py-3.5 rounded-2xl border-[1.5px] border-rose-300 bg-rose-50/60 hover:bg-rose-50 text-rose-700 font-bold text-[14px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>

      {/* Modal Sheet for each profile option */}
      {modal && (
        <div className="absolute inset-0 bg-[#0b2c4d]/45 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl w-full p-5 shadow-2xl border border-[#d6ecef] animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[15.5px] font-extrabold text-[#0b2c4d]">
                {modal === 'details' && 'Personal Details'}
                {modal === 'postal' && 'Postal Detail'}
                {modal === 'password' && 'Change Password'}
                {modal === 'about' && 'About Steadfast'}
                {modal === 'privacy' && 'Privacy Policies'}
                {modal === 'rate' && 'Rate Steadfast App'}
              </h3>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            {modal === 'details' && (
              <form onSubmit={handleSaveDetails} className="space-y-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase">Email</label>
                  <input
                    disabled
                    value={activeStudent.email}
                    className="mt-1 w-full rounded-xl bg-slate-100 px-3 py-2 text-xs text-slate-500 font-medium"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase">Phone</label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#d3eaed] px-3 py-2 text-xs font-medium text-[#0b2c4d] outline-none focus:border-[#0092a1]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[11px] font-bold text-slate-500 uppercase">DOB</label>
                    <input
                      value={dob}
                      onChange={(e) => setDob(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#d3eaed] px-3 py-2 text-xs font-medium text-[#0b2c4d] outline-none focus:border-[#0092a1]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-500 uppercase">
                      Guardian
                    </label>
                    <input
                      value={guardian}
                      onChange={(e) => setGuardian(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#d3eaed] px-3 py-2 text-xs font-medium text-[#0b2c4d] outline-none focus:border-[#0092a1]"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-full sf-btn-gradient text-white text-xs font-bold mt-2 cursor-pointer"
                >
                  Save Changes
                </button>
              </form>
            )}

            {modal === 'postal' && (
              <form onSubmit={handleSavePostal} className="space-y-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase">
                    Residential Address
                  </label>
                  <textarea
                    rows={3}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#d3eaed] px-3 py-2 text-xs font-medium text-[#0b2c4d] outline-none focus:border-[#0092a1]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-full sf-btn-gradient text-white text-xs font-bold cursor-pointer"
                >
                  Update Address
                </button>
              </form>
            )}

            {modal === 'password' && (
              <form onSubmit={handleChangePassword} className="space-y-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase">
                    New Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="mt-1 w-full rounded-xl border border-[#d3eaed] px-3 py-2.5 text-xs font-medium text-[#0b2c4d] outline-none focus:border-[#0092a1]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-full sf-btn-gradient text-white text-xs font-bold cursor-pointer"
                >
                  Update Password
                </button>
              </form>
            )}

            {modal === 'about' && (
              <div className="space-y-2.5 text-xs text-slate-600 leading-relaxed">
                <p className="font-bold text-[#0b2c4d]">
                  Steadfast English Speaking Classes — Speak Better. Grow Bigger.
                </p>
                <p>
                  We empower learners to build fluency, confidence, and strong public speaking
                  skills through structured Theory sessions and interactive Presentation days.
                </p>
              </div>
            )}

            {modal === 'privacy' && (
              <div className="space-y-2.5 text-xs text-slate-600 leading-relaxed">
                <p>
                  Your attendance records, profile details, batch documents, and award recognitions
                  are used strictly for academic coaching management within Steadfast.
                </p>
                <p>Demo data is stored locally in your browser via localStorage.</p>
              </div>
            )}

            {modal === 'rate' && (
              <div className="text-center space-y-3.5">
                <p className="text-xs text-slate-600">How is your experience with Steadfast?</p>
                <div className="flex items-center justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      className="cursor-pointer transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-8 h-8 ${
                          n <= rating
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-slate-200 fill-slate-100'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Optional feedback or suggestion..."
                  className="w-full rounded-xl border border-[#d3eaed] px-3 py-2 text-xs font-medium text-[#0b2c4d] outline-none focus:border-[#0092a1]"
                />
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await submitRating({ rating, feedback });
                    if (ok) {
                      setFeedback('');
                      setModal(null);
                    }
                  }}
                  className="w-full py-2.5 rounded-full sf-btn-gradient text-white text-xs font-bold cursor-pointer"
                >
                  Submit Rating
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
