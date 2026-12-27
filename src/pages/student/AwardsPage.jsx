import React from 'react';
import { CalendarCheck2, ChevronLeft, Mic, Sparkles, Trophy } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AWARD_CATEGORIES } from '../../data/seedData';
import { Avatar } from '../../components/BrandAssets';

const ICON_MAP = {
  'calendar-check': CalendarCheck2,
  trophy: Trophy,
  mic: Mic,
};

export function AwardsPage({ onBack }) {
  const { awards, students, activeStudent } = useApp();

  return (
    <div className="flex flex-col flex-1 bg-[#f5fafb]">
      {/* Celebratory Steadfast Header */}
      <div className="sf-header-gradient px-4 pt-5 pb-7 rounded-b-[30px] relative overflow-hidden">
        <div className="absolute -right-8 -top-10 w-36 h-36 rounded-full bg-[#26c6da]/25 pointer-events-none" />
        <div className="absolute left-6 -bottom-10 w-24 h-24 rounded-full bg-amber-300/20 blur-lg pointer-events-none" />
        <div className="flex items-center gap-3 relative z-10">
          <button
            type="button"
            onClick={onBack}
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors cursor-pointer"
            aria-label="Back"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-[18px] font-extrabold text-white flex items-center gap-1.5">
              Award Ceremony <Sparkles className="w-4 h-4 text-amber-300" />
            </h1>
            <p className="text-[11.5px] text-[#c5f4f7] font-medium">
              Honoring excellence at Steadfast
            </p>
          </div>
        </div>
      </div>

      {/* 3 Award Category Cards (supports MULTIPLE award holders per category!) */}
      <div className="px-4 -mt-3 pb-6 space-y-4 flex-1 relative z-10">
        {AWARD_CATEGORIES.map((meta) => {
          const winners = awards.filter((a) => a.category === meta.key);
          const Icon = ICON_MAP[meta.icon] || Trophy;

          return (
            <div
              key={meta.key}
              className="bg-white rounded-[24px] overflow-hidden sf-card-shadow border border-[#e3f2f4] animate-fade-in"
            >
              {/* Award Ribbon Header */}
              <div
                className={`bg-gradient-to-r ${meta.accent} px-4 py-3 flex items-center justify-between text-white`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-[14.5px] font-extrabold leading-tight">{meta.title}</h2>
                    <p className="text-[10.5px] text-white/80 font-medium">{meta.subtitle}</p>
                  </div>
                </div>
                <span className="text-[10.5px] font-bold bg-white/20 px-2.5 py-1 rounded-full shrink-0">
                  {winners.length} {winners.length === 1 ? 'Winner' : 'Winners'}
                </span>
              </div>

              {/* Winner List */}
              <div className="p-4 space-y-3">
                {winners.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-3">
                    Winners will be announced soon!
                  </p>
                ) : (
                  winners.map((entry) => {
                    const studentObj = students.find((s) => s.id === entry.studentId);
                    const isMe = entry.studentId === activeStudent?.id;
                    return (
                      <div
                        key={entry.id}
                        className="rounded-2xl bg-[#f7fbfc] border border-[#e5f3f5] p-3.5"
                      >
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <Avatar
                              name={entry.studentName || 'TBA'}
                              color={
                                entry.avatarColor ||
                                studentObj?.avatarColor ||
                                'from-[#0b2c4d] to-[#0092a1]'
                              }
                              photoUrl={entry.photoUrl || studentObj?.photoUrl}
                              size="md"
                              ring={true}
                            />
                            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-amber-400 border-2 border-white flex items-center justify-center shadow">
                              <Trophy className="w-3 h-3 text-[#0b2c4d]" />
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center flex-wrap gap-1.5">
                              <h3 className="text-[14.5px] font-extrabold text-[#0b2c4d] truncate">
                                {entry.studentName}
                              </h3>
                              {isMe && (
                                <span className="text-[9.5px] font-extrabold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                                  That&apos;s You!
                                </span>
                              )}
                            </div>
                            <div className="flex items-center flex-wrap gap-2 mt-0.5">
                              <p className="text-[11.5px] font-semibold text-[#008996]">
                                {entry.batch || 'Steadfast Batch'}
                              </p>
                              {entry.period && (
                                <span className="text-[10px] font-bold bg-[#eaf3f6] text-[#0b2c4d] px-2 py-0.5 rounded-full">
                                  {entry.period}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {entry.citation && (
                          <p className="text-[11.5px] text-slate-600 leading-relaxed mt-2.5 bg-white border border-[#e8f4f6] rounded-xl p-2.5">
                            &ldquo;{entry.citation}&rdquo;
                          </p>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}

        <div className="text-center pt-1 pb-2">
          <p className="font-script text-[20px] text-[#007381]">Keep speaking, keep shining!</p>
        </div>
      </div>
    </div>
  );
}
