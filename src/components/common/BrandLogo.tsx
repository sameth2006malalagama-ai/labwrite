import React from 'react';
import { getScaledGlyphSvgPath } from '../../engine/lettering/glyphs';

interface BrandLogoProps {
  compact?: boolean;
  tone?: 'light' | 'dark';
}

// Logo mark drawn with LabWrite's own single-stroke technical lettering glyphs ("L" + "W").
const MARK_L = getScaledGlyphSvgPath('L', 7, 11, 5.5, 6.5, 2);
const MARK_W = getScaledGlyphSvgPath('W', 9, 11, 14, 6.5, 2);

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, tone = 'light' }) => {
  const isDark = tone === 'dark';
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`relative w-9 h-9 rounded-xl flex items-center justify-center shadow-sm ${
          isDark ? 'bg-white/10 ring-1 ring-white/20' : 'bg-navy-900'
        }`}
      >
        <svg viewBox="0 0 28 28" className="w-7 h-7" aria-hidden="true">
          <path
            d={MARK_L}
            fill="none"
            stroke="#ffffff"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={MARK_W}
            fill="none"
            stroke="#7cc4ff"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line
            x1={5.5}
            y1={20.5}
            x2={23}
            y2={20.5}
            stroke="#7cc4ff"
            strokeWidth={1}
            strokeLinecap="round"
          />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <div
            className={`font-display text-[17px] font-bold tracking-tight ${
              isDark ? 'text-white' : 'text-navy-950'
            }`}
          >
            LabWrite
          </div>
          <div
            className={`text-[10px] font-medium uppercase tracking-[0.14em] ${
              isDark ? 'text-blueprint-400/80' : 'text-slate-500'
            }`}
          >
            Lab Report Studio
          </div>
        </div>
      )}
    </div>
  );
};
