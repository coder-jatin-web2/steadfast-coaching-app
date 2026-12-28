import React from 'react';
import { Award, CalendarDays, FileText, Home, IdCard } from 'lucide-react';
import { DesktopBackdrop } from './DesktopBackdrop';

const NAV_ITEMS = [
  { key: 'menu', label: 'Home', icon: Home },
  { key: 'schedule', label: 'Schedule', icon: CalendarDays },
  { key: 'documents', label: 'Docs', icon: FileText },
  { key: 'awards', label: 'Awards', icon: Award },
  { key: 'idcard', label: 'ID Card', icon: IdCard },
];

export function StudentFrame({ children, activeTab = 'menu', onNavigate, showBottomNav = true }) {
  return (
    <DesktopBackdrop showBrandColumn={true}>
      <div className="w-full sm:w-[410px] min-h-screen sm:min-h-[790px] sm:max-h-[880px] bg-white sm:rounded-[38px] sm:border-[6px] sm:border-[#0d1f30] sf-phone-shadow relative overflow-hidden flex flex-col">
        {/* Android status-bar safe spacer */}
        <div className="bg-[#0b2c4d] shrink-0 sm:hidden sf-status-spacer" aria-hidden="true" />
        {/* Scrollable screen body */}
        <div className="flex-1 overflow-y-auto no-scrollbar flex flex-col">{children}</div>

        {/* Sleek bottom navigation bar */}
        {showBottomNav && (
          <nav
            className="bg-white/95 backdrop-blur-md border-t border-[#e3f2f4] px-2 pt-2 sf-safe-bottom flex items-center justify-around shrink-0 z-20 no-print"
            aria-label="Student navigation"
          >
            {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
              const active = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onNavigate(key)}
                  className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all cursor-pointer ${
                    active
                      ? 'text-[#008996]'
                      : 'text-slate-400 hover:text-[#0b2c4d]'
                  }`}
                >
                  <div
                    className={`p-1.5 rounded-xl transition-colors ${
                      active ? 'bg-[#e1f5f7] text-[#007381]' : ''
                    }`}
                  >
                    <Icon className="w-[18px] h-[18px]" strokeWidth={active ? 2.4 : 2} />
                  </div>
                  <span className={`text-[10.5px] ${active ? 'font-bold' : 'font-medium'}`}>
                    {label}
                  </span>
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </DesktopBackdrop>
  );
}
