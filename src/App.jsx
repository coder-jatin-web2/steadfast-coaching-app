import React, { useState } from 'react';
import { Headphones, Loader2, Mail, MapPin, Phone, X } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { SteadfastLogo } from './components/BrandAssets';
import { Toast } from './components/Toast';
import { LoginPage } from './pages/LoginPage';
import { StudentFrame } from './components/StudentFrame';
import { StudentDashboard } from './pages/student/StudentDashboard';
import { AttendancePage } from './pages/student/AttendancePage';
import { SchedulePage } from './pages/student/SchedulePage';
import { DocumentsPage } from './pages/student/DocumentsPage';
import { AwardsPage } from './pages/student/AwardsPage';
import { ProfilePage } from './pages/student/ProfilePage';
import { IdCardPage } from './pages/student/IdCardPage';
import { StaffPortal } from './pages/staff/StaffPortal';

function SupportModal({ open, onClose }) {
  const { submitSupportMessage } = useApp();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  if (!open) return null;

  const handleSend = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    setSending(true);
    try {
      const ok = await submitSupportMessage({ subject, message });
      if (ok) {
        setSubject('');
        setMessage('');
        onClose();
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#0b2c4d]/45 backdrop-blur-[2px] flex items-center justify-center p-4 z-50 no-print">
      <div className="bg-white rounded-3xl p-5 w-full max-w-sm shadow-2xl border border-[#d6ecef] animate-fade-in">
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-[#e2f5f7] text-[#007381] flex items-center justify-center">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-[15.5px] font-extrabold text-[#0b2c4d]">Support & Help</h3>
              <p className="text-[11px] text-slate-400 font-medium">Steadfast Coaching Desk</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>

        <div className="space-y-2 text-xs mb-3.5">
          <div className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-[#f4fafb] border border-[#dfeff1]">
            <Phone className="w-4 h-4 text-[#008996] shrink-0" />
            <div>
              <p className="font-bold text-[#0b2c4d]">+91 98220 99001</p>
              <p className="text-[10.5px] text-slate-500">Mon – Sat, 9:00 AM – 6:30 PM</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-[#f4fafb] border border-[#dfeff1]">
            <Mail className="w-4 h-4 text-[#008996] shrink-0" />
            <p className="font-bold text-[#0b2c4d] truncate">support@steadfastclasses.com</p>
          </div>
          <div className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-[#f4fafb] border border-[#dfeff1]">
            <MapPin className="w-4 h-4 text-[#008996] shrink-0" />
            <p className="font-bold text-[#0b2c4d]">Steadfast Campus, Pune</p>
          </div>
        </div>

        <form onSubmit={handleSend} className="space-y-2.5 border-t border-[#e8f3f4] pt-3">
          <p className="text-[11px] font-extrabold text-[#0b2c4d] uppercase tracking-wide">
            Send a Message
          </p>
          <input
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject (e.g. Attendance query)"
            className="w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3 py-2 text-xs font-semibold text-[#0b2c4d] outline-none focus:border-[#0092a1]"
          />
          <textarea
            required
            rows={2}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your question or request..."
            className="w-full rounded-xl bg-[#f4fafb] border border-[#d6ecef] px-3 py-2 text-xs font-medium text-[#0b2c4d] outline-none focus:border-[#0092a1]"
          />
          <button
            type="submit"
            disabled={sending}
            className="w-full py-2.5 rounded-full sf-btn-gradient disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
          >
            {sending ? 'Sending...' : 'Submit Support Request'}
          </button>
        </form>
      </div>
    </div>
  );
}

function AppRouter() {
  const { currentUser, authLoading } = useApp();
  const [studentPage, setStudentPage] = useState('menu');
  const [supportOpen, setSupportOpen] = useState(false);

  if (authLoading) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0b2c4d] via-[#006f7e] to-[#0faab6] text-white px-6 relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#26c6da]/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#071e36]/40 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-[28px] bg-white shadow-2xl flex items-center justify-center mb-4">
            <SteadfastLogo size={68} />
          </div>
          <h1 className="text-[32px] font-extrabold tracking-tight leading-none">Steadfast</h1>
          <p className="text-[13px] font-medium text-[#c9f4f8] mt-1.5">
            English Speaking Classes
          </p>
          <p className="font-script text-[22px] text-[#8ef0f6] mt-2">
            Speak Better. Grow Bigger.
          </p>
          <div className="mt-7 flex items-center gap-2 text-xs font-semibold text-white/80">
            <Loader2 className="w-4 h-4 animate-spin text-[#7fe9f0]" />
            <span>Opening your dashboard...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <>
        <LoginPage />
        <Toast />
      </>
    );
  }

  if (currentUser.role === 'staff' || currentUser.role === 'owner') {
    return (
      <>
        <StaffPortal />
        <Toast />
      </>
    );
  }

  const navigate = (page) => setStudentPage(page);

  const renderStudentScreen = () => {
    switch (studentPage) {
      case 'attendance':
        return <AttendancePage onBack={() => navigate('menu')} />;
      case 'schedule':
        return <SchedulePage onBack={() => navigate('menu')} />;
      case 'documents':
        return <DocumentsPage onBack={() => navigate('menu')} />;
      case 'awards':
        return <AwardsPage onBack={() => navigate('menu')} />;
      case 'profile':
        return (
          <ProfilePage
            onBack={() => navigate('menu')}
            onOpenSupport={() => setSupportOpen(true)}
          />
        );
      case 'idcard':
        return <IdCardPage onBack={() => navigate('menu')} />;
      case 'menu':
      default:
        return (
          <StudentDashboard
            onNavigate={navigate}
            onOpenSupport={() => setSupportOpen(true)}
          />
        );
    }
  };

  return (
    <>
      <StudentFrame
        activeTab={studentPage === 'attendance' || studentPage === 'profile' ? 'menu' : studentPage}
        onNavigate={navigate}
      >
        {renderStudentScreen()}
      </StudentFrame>
      <SupportModal open={supportOpen} onClose={() => setSupportOpen(false)} />
      <Toast />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
