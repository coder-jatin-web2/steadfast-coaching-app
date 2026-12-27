import React from 'react';
import { CheckCircle2, Info, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function Toast() {
  const { toast } = useApp();
  if (!toast) return null;

  const styles = {
    success: 'bg-[#0b2c4d] text-white border-[#26c6da]/40',
    info: 'bg-[#007381] text-white border-[#9ce6ec]/40',
    error: 'bg-rose-600 text-white border-rose-300/40',
  };

  const Icon =
    toast.type === 'error' ? AlertCircle : toast.type === 'info' ? Info : CheckCircle2;

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[100] px-4 w-full max-w-sm pointer-events-none no-print">
      <div
        className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl border backdrop-blur-md animate-fade-in ${
          styles[toast.type] || styles.success
        }`}
      >
        <Icon className="w-5 h-5 shrink-0 text-[#5ce6ed]" />
        <p className="text-sm font-medium leading-snug">{toast.message}</p>
      </div>
    </div>
  );
}
