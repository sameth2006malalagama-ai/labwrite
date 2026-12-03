import React, { useState } from 'react';
import { Eye, EyeOff, Loader2, Printer } from 'lucide-react';
import {
  getGlyphStrokes,
  getGlyphWidthRatio,
  getScaledGlyphSvgPath,
} from '../../engine/lettering/glyphs';
import {
  FRONT_PAGE_DETAIL_STYLE,
  FRONT_PAGE_NAME_STYLE,
  FRONT_PAGE_TITLE_STYLE,
  LetteringStyleSpec,
} from '../../engine/lettering/layout';
import { generateLetteringPracticePdf } from '../../engine/pdf/pdfGenerator';
import { GuideVisibilityMode } from '../../types/report';
import { GREY_GUIDE_PALETTES } from '../../engine/pdf/greyPalette';

interface TechnicalLetteringStudioProps {
  onClose?: () => void;
}

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const NUMBERS = '0123456789'.split('');
const SYMBOLS = ['-', '/', '.', ':', '(', ')', '&', '+', '%'];

type ScaleKey = 'title' | 'subtopic' | 'detail';
type CharTab = 'A-Z' | '0-9' | 'symbols';

const SCALE_PRESETS: Record<
  ScaleKey,
  { shortLabel: string; usage: string; style: LetteringStyleSpec }
> = {
  title: {
    shortLabel: '10×8 mm',
    usage: 'Front Page Experiment Title (word gap: 8 mm)',
    style: FRONT_PAGE_TITLE_STYLE,
  },
  subtopic: {
    shortLabel: '5×4 mm',
    usage: 'Student Name & Inside Section Headings (word gap: 4 mm)',
    style: FRONT_PAGE_NAME_STYLE,
  },
  detail: {
    shortLabel: '4×3 mm',
    usage: 'Reg. No, Group, Semester & Lab Date (word gap: 3 mm)',
    style: FRONT_PAGE_DETAIL_STYLE,
  },
};

export const TechnicalLetteringStudio: React.FC<TechnicalLetteringStudioProps> = () => {
  const [charTab, setCharTab] = useState<CharTab>('A-Z');
  const [selectedChar, setSelectedChar] = useState<string>('R');
  const [scaleKey, setScaleKey] = useState<ScaleKey>('subtopic');
  const [visibilityMode, setVisibilityMode] = useState<GuideVisibilityMode>('normal');
  const [showStrokeGuides, setShowStrokeGuides] = useState<boolean>(true);
  const [includeOutlines, setIncludeOutlines] = useState<boolean>(true);
  const [downloading, setDownloading] = useState<boolean>(false);

  const preset = SCALE_PRESETS[scaleKey];
  const style = preset.style;
  const strokes = getGlyphStrokes(selectedChar) ?? [];
  const widthRatio = getGlyphWidthRatio(selectedChar);
  const actualCharW = +(style.letterWidthMm * widthRatio).toFixed(1);
  const strokeWeightMm = +(style.letterHeightMm / 10).toFixed(2);

  // Canvas coordinates: glyph sits inside 100×120 box centered in 480×240 viewBox
  const glyphW = Math.max(24, 96 * widthRatio);
  const glyphH = 120;
  const glyphX = (480 - glyphW) / 2;
  const glyphY = 58;
  const mainGlyphPath = getScaledGlyphSvgPath(selectedChar, glyphW, glyphH, glyphX, glyphY, 2);
  const stripGlyphPath = getScaledGlyphSvgPath(selectedChar, 24 * widthRatio, 30, (44 - 24 * widthRatio) / 2, 10, 2);

  const activeChars = charTab === 'A-Z' ? LETTERS : charTab === '0-9' ? NUMBERS : SYMBOLS;

  const handleDownloadPracticeSheet = async () => {
    setDownloading(true);
    try {
      const bytes = await generateLetteringPracticePdf(visibilityMode, includeOutlines);
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const outlineTag = includeOutlines ? 'WithOutlines' : 'GuidesOnly';
      a.download = `LabWrite_Lettering_Practice_${GREY_GUIDE_PALETTES[visibilityMode].blackPercent}pct_${outlineTag}_A4.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6 flex-1">
      {/* Top Calibration Control Bar */}
      <div className="bg-white rounded-xl border border-[#c6c6cd]/50 shadow-sm px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          {/* Grid Preset */}
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-[#45464d]">
              Grid Preset
            </span>
            <div className="inline-flex bg-[#f2f4f6] rounded-lg p-0.5 border border-[#c6c6cd]/40">
              {(['title', 'subtopic', 'detail'] as ScaleKey[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setScaleKey(k)}
                  className={`px-2.5 py-1 rounded-md font-mono text-[11px] font-medium transition-colors ${
                    scaleKey === k
                      ? 'bg-[#cce5ff] text-[#004b73]'
                      : 'text-[#45464d] hover:text-[#191c1e]'
                  }`}
                >
                  {SCALE_PRESETS[k].shortLabel}
                </button>
              ))}
            </div>
          </div>

          {/* Ink Density */}
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-[#45464d]">
              Print Grey
            </span>
            <div className="inline-flex bg-[#f2f4f6] rounded-lg p-0.5 border border-[#c6c6cd]/40">
              {(['faint', 'normal', 'dark'] as GuideVisibilityMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setVisibilityMode(m)}
                  className={`px-2.5 py-1 rounded-md font-mono text-[11px] font-medium transition-colors ${
                    visibilityMode === m
                      ? 'bg-[#cce5ff] text-[#004b73]'
                      : 'text-[#45464d] hover:text-[#191c1e]'
                  }`}
                >
                  {GREY_GUIDE_PALETTES[m].blackPercent}%
                </button>
              ))}
            </div>
          </div>

          {/* Stroke Guides Toggle */}
          <button
            type="button"
            onClick={() => setShowStrokeGuides((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-[11px] font-medium border transition-colors ${
              showStrokeGuides
                ? 'bg-[#cce5ff]/70 text-[#004b73] border-[#93ccff]'
                : 'bg-[#f2f4f6] text-[#45464d] border-[#c6c6cd]/50'
            }`}
          >
            {showStrokeGuides ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            Stroke Guides: {showStrokeGuides ? 'ON' : 'OFF'}
          </button>

          {/* Outlines in PDF Toggle */}
          <label className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#45464d] cursor-pointer">
            <input
              type="checkbox"
              checked={includeOutlines}
              onChange={(e) => setIncludeOutlines(e.target.checked)}
              className="rounded border-slate-300 text-[#006398]"
            />
            PDF Outlines
          </label>
        </div>

        {/* Right: Standard Badge + Print Practice Sheet */}
        <div className="flex items-center gap-2.5">
          <span className="hidden md:inline-flex px-2.5 py-1 rounded bg-[#f2f4f6] border border-[#c6c6cd]/50 font-mono text-[10px] text-[#45464d]">
            ISO 3098-1
          </span>
          <button
            type="button"
            disabled={downloading}
            onClick={handleDownloadPracticeSheet}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#000000] text-white text-xs sm:text-sm font-medium hover:bg-[#131b2e] transition-colors disabled:opacity-60"
          >
            {downloading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Printer className="w-4 h-4" />
            )}
            <span>Print Practice Sheet</span>
          </button>
        </div>
      </div>

      {/* Main 12-Col Grid: Left Selector (4) + Right Canvas & Tracing Strip (8) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: 01 / Character Index + Stroke Proportion */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white rounded-xl border border-[#c6c6cd]/50 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-[#006398]">
                  01 / Character Index
                </div>
                <h2 className="font-display text-lg font-semibold text-[#191c1e]">
                  Lettering Selector
                </h2>
              </div>
              <div className="w-9 h-9 rounded-lg bg-[#000000] text-white font-mono text-sm font-semibold flex items-center justify-center">
                {selectedChar}
              </div>
            </div>

            {/* Character Category Tabs */}
            <div className="grid grid-cols-3 bg-[#f2f4f6] rounded-lg p-0.5 border border-[#c6c6cd]/40">
              {(
                [
                  { id: 'A-Z', label: 'A–Z' },
                  { id: '0-9', label: '0–9' },
                  { id: 'symbols', label: '± / &' },
                ] as { id: CharTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setCharTab(tab.id);
                    const first =
                      tab.id === 'A-Z' ? 'A' : tab.id === '0-9' ? '0' : SYMBOLS[0];
                    setSelectedChar(first);
                  }}
                  className={`py-1.5 rounded-md font-mono text-[11px] font-medium transition-colors ${
                    charTab === tab.id
                      ? 'bg-white text-[#191c1e] shadow-xs'
                      : 'text-[#45464d] hover:text-[#191c1e]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Character Grid */}
            <div className="grid grid-cols-6 gap-1.5">
              {activeChars.map((ch) => {
                const active = selectedChar === ch;
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setSelectedChar(ch)}
                    className={`h-10 rounded-lg font-mono text-sm font-medium transition-all ${
                      active
                        ? 'bg-[#000000] text-white shadow-sm'
                        : 'bg-[#f2f4f6] text-[#191c1e] hover:bg-[#e6e8ea]'
                    }`}
                  >
                    {ch}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stroke Proportion Card */}
          <div className="bg-white rounded-xl border border-[#c6c6cd]/50 shadow-sm p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-[#45464d]">
                Stroke Proportion
              </span>
              <span className="font-mono text-[11px] font-medium text-[#006398]">
                h : d = 10 : 1
              </span>
            </div>
            <p className="text-xs text-[#45464d] leading-relaxed">
              {preset.usage}. Maintain uniform technical pen pressure; anchor vertical stems cleanly
              on the baseline before curved bowls.
            </p>
            <div className="grid grid-cols-3 gap-2 pt-1">
              <div className="rounded-lg bg-[#f7f9fb] border border-[#c6c6cd]/50 p-2.5">
                <div className="font-mono text-[9px] text-[#76777d] uppercase">Cap H</div>
                <div className="font-mono text-sm font-semibold text-[#191c1e]">
                  {style.letterHeightMm.toFixed(1)}mm
                </div>
              </div>
              <div className="rounded-lg bg-[#f7f9fb] border border-[#c6c6cd]/50 p-2.5">
                <div className="font-mono text-[9px] text-[#76777d] uppercase">Char W</div>
                <div className="font-mono text-sm font-semibold text-[#191c1e]">
                  {actualCharW.toFixed(1)}mm
                </div>
              </div>
              <div className="rounded-lg bg-[#f7f9fb] border border-[#c6c6cd]/50 p-2.5">
                <div className="font-mono text-[9px] text-[#76777d] uppercase">Stroke</div>
                <div className="font-mono text-sm font-semibold text-[#191c1e]">
                  {strokeWeightMm.toFixed(1)}mm
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: 02 / Calibrated Blueprint Canvas + 03 / A4 Tracing Strip */}
        <div className="lg:col-span-8 space-y-5">
          {/* 02 / Calibrated Blueprint Canvas */}
          <div className="bg-white rounded-xl border border-[#c6c6cd]/50 shadow-sm p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-[#006398]">
                  02 / Calibrated Blueprint Canvas
                </span>
                <span className="px-2 py-0.5 rounded bg-[#f2f4f6] border border-[#c6c6cd]/50 font-mono text-[10px] text-[#45464d]">
                  GRID: {preset.shortLabel}
                </span>
                <span className="px-2 py-0.5 rounded bg-[#f2f4f6] border border-[#c6c6cd]/50 font-mono text-[10px] text-[#45464d]">
                  ANGLE: 90°
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase text-[#45464d]">
                <span className="w-2 h-2 rounded-full bg-[#006398]" />
                Stroke Sequence Active
              </div>
            </div>

            {/* Interactive Calibrated SVG Drafting Canvas */}
            <div
              className="relative rounded-lg border border-[#c6c6cd]/50 overflow-hidden bg-[#f7f9fb]"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(2,132,199,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(2,132,199,0.08) 1px, transparent 1px)',
                backgroundSize: '20px 20px',
              }}
            >
              <svg viewBox="0 0 480 230" className="w-full h-auto block">
                {/* Cap Height Line */}
                <line
                  x1={16}
                  y1={glyphY}
                  x2={464}
                  y2={glyphY}
                  stroke="#0284c7"
                  strokeOpacity={0.45}
                  strokeWidth={1}
                />
                <text
                  x={22}
                  y={glyphY - 6}
                  fontSize={9.5}
                  fill="#006398"
                  fontFamily="JetBrains Mono, monospace"
                >
                  CAP HEIGHT · {style.letterHeightMm.toFixed(1)}mm
                </text>

                {/* Mid-Height Line */}
                <line
                  x1={16}
                  y1={glyphY + glyphH * 0.5}
                  x2={464}
                  y2={glyphY + glyphH * 0.5}
                  stroke="#0284c7"
                  strokeOpacity={0.25}
                  strokeDasharray="4 3"
                  strokeWidth={1}
                />
                <text
                  x={22}
                  y={glyphY + glyphH * 0.5 - 5}
                  fontSize={9}
                  fill="#45464d"
                  fontFamily="JetBrains Mono, monospace"
                >
                  MID-LINE · {(style.letterHeightMm * 0.5).toFixed(1)}mm
                </text>

                {/* Baseline */}
                <line
                  x1={16}
                  y1={glyphY + glyphH}
                  x2={464}
                  y2={glyphY + glyphH}
                  stroke="#131b2e"
                  strokeOpacity={0.65}
                  strokeWidth={1.25}
                />
                <text
                  x={22}
                  y={glyphY + glyphH + 14}
                  fontSize={9.5}
                  fill="#191c1e"
                  fontFamily="JetBrains Mono, monospace"
                >
                  BASELINE · 0.0mm
                </text>

                {/* Underline 1 mm guide */}
                <line
                  x1={glyphX - 8}
                  y1={glyphY + glyphH + 12}
                  x2={glyphX + glyphW + 8}
                  y2={glyphY + glyphH + 12}
                  stroke="#0284c7"
                  strokeOpacity={0.4}
                  strokeDasharray="3 2"
                  strokeWidth={1}
                />

                {/* Bounding cell box */}
                <rect
                  x={glyphX}
                  y={glyphY}
                  width={glyphW}
                  height={glyphH}
                  fill="none"
                  stroke="#0284c7"
                  strokeOpacity={0.25}
                  strokeDasharray="2 2"
                />

                {/* Soft grey background stroke silhouette */}
                <path
                  d={mainGlyphPath}
                  fill="none"
                  stroke="#cbd5e1"
                  strokeWidth={16}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Primary single-stroke vector path */}
                <path
                  d={mainGlyphPath}
                  fill="none"
                  stroke="#131b2e"
                  strokeWidth={showStrokeGuides ? 2.5 : 4}
                  strokeDasharray={showStrokeGuides ? '5 3' : undefined}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Numbered Stroke Order Callouts */}
                {showStrokeGuides &&
                  strokes.map((poly, idx) => {
                    const start = poly[0];
                    if (!start) return null;
                    const sx = glyphX + start[0] * glyphW;
                    const sy = glyphY + start[1] * glyphH;
                    return (
                      <g key={idx}>
                        <circle cx={sx} cy={sy} r={8.5} fill="#006398" stroke="#ffffff" strokeWidth={1.5} />
                        <text
                          x={sx}
                          y={sy + 3}
                          textAnchor="middle"
                          fontSize={9}
                          fontWeight={700}
                          fill="#ffffff"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {idx + 1}
                        </text>
                      </g>
                    );
                  })}
              </svg>

              {/* Bottom-Right Coordinate Readout */}
              <div className="absolute bottom-2.5 right-3 px-2.5 py-1 rounded bg-white/90 border border-[#c6c6cd]/60 font-mono text-[10px] text-[#45464d]">
                CHAR: {selectedChar} · {actualCharW}×{style.letterHeightMm}mm · {strokes.length}{' '}
                {strokes.length === 1 ? 'STROKE' : 'STROKES'}
              </div>
            </div>

            {/* Stroke Steps Legend */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#45464d]">
              {strokes.map((_, idx) => (
                <div key={idx} className="inline-flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-[#131b2e] text-white font-mono text-[10px] font-semibold flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <span>
                    {idx === 0
                      ? 'Primary stem / anchor stroke'
                      : idx === 1
                        ? 'Secondary bar / bowl'
                        : `Finishing stroke ${idx + 1}`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 03 / A4 Tracing Strip */}
          <div className="bg-white rounded-xl border border-[#c6c6cd]/50 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-[#006398]">
                  03 / A4 Tracing Strip
                </div>
                <h3 className="font-display text-lg font-semibold text-[#191c1e]">
                  Multi-Row Guided Practice
                </h3>
              </div>
              <span className="font-mono text-[10px] text-[#45464d]">A4 · 210×297mm</span>
            </div>

            {(
              [
                { label: 'ROW 01 · REFERENCE & TRACE', opacities: [1, 0.35, 0.3, 0.25, 0.2, 0] },
                { label: 'ROW 02 · LIGHT TRACE', opacities: [0.3, 0.22, 0.16, 0, 0, 0] },
                { label: 'ROW 03 · FREEHAND', opacities: [0.22, 0, 0, 0, 0, 0] },
              ] as const
            ).map((row) => (
              <div key={row.label} className="space-y-1.5">
                <div className="font-mono text-[10px] text-[#45464d] uppercase">{row.label}</div>
                <div className="grid grid-cols-6 gap-2 bg-[#f7f9fb] p-2 rounded-lg border border-[#c6c6cd]/40">
                  {row.opacities.map((op, ci) => (
                    <div
                      key={ci}
                      className="bg-white rounded border border-[#c6c6cd]/40 h-12 flex items-center justify-center relative overflow-hidden"
                    >
                      <svg viewBox="0 0 44 48" className="w-11 h-12">
                        <line x1={2} y1={10} x2={42} y2={10} stroke="#0284c7" strokeOpacity={0.22} strokeDasharray="2 2" strokeWidth={0.7} />
                        <line x1={2} y1={40} x2={42} y2={40} stroke="#0284c7" strokeOpacity={0.35} strokeWidth={0.8} />
                        {op > 0 && (
                          <path
                            d={stripGlyphPath}
                            fill="none"
                            stroke="#131b2e"
                            strokeOpacity={op}
                            strokeWidth={2.2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        )}
                      </svg>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
