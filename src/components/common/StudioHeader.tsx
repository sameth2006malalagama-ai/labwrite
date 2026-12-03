import React from 'react';
import { MessageSquare, Plus } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export type StudioNavTab = 'dashboard' | 'editor' | 'lettering' | 'guide';

interface StudioHeaderProps {
  activeTab: StudioNavTab;
  onNavigate: (tab: StudioNavTab) => void;
  onNewReport: () => void;
  onOpenFeedback: () => void;
}

const NAV_ITEMS: { id: StudioNavTab; label: string }[] = [
  { id: 'dashboard', label: 'Studio Dashboard' },
  { id: 'editor', label: 'Blueprint Builder' },
  { id: 'lettering', label: 'Lettering Practice' },
  { id: 'guide', label: 'Formatting Guide' },
];

export const StudioHeader: React.FC<StudioHeaderProps> = ({
  activeTab,
  onNavigate,
  onNewReport,
  onOpenFeedback,
}) => {
  return (
    <header className="sticky top-0 w-full z-40 bg-white/90 backdrop-blur-xl border-b border-[#c6c6cd]/50 shrink-0">
      <div className="h-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-3">
        {/* Brand + A4 Spec Pill */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-2 text-left focus:outline-none"
          >
            <BrandLogo />
          </button>
          <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded bg-[#f2f4f6] border border-[#c6c6cd]/60 font-mono text-[10px] font-medium tracking-[0.05em] text-[#45464d] uppercase">
            A4 · 210×297MM
          </span>
        </div>

        {/* Center Navigation Tabs */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Studio navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'bg-[#131b2e] text-white font-semibold'
                    : 'text-[#45464d] font-medium hover:bg-[#e6e8ea] hover:text-[#191c1e]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onNewReport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#000000] text-white text-xs sm:text-sm font-medium hover:bg-[#131b2e] transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>New A4 Report</span>
          </button>
          <button
            type="button"
            onClick={onOpenFeedback}
            title="Send feedback or report an issue"
            className="w-9 h-9 rounded-full bg-[#131b2e] text-white flex items-center justify-center hover:bg-[#006398] transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Compact Tab Bar */}
      <div className="lg:hidden border-t border-[#c6c6cd]/40 bg-[#f7f9fb] px-3 py-1.5 flex items-center gap-1 overflow-x-auto">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-[#131b2e] text-white font-semibold'
                  : 'text-[#45464d] font-medium hover:bg-[#e6e8ea]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </header>
  );
};
