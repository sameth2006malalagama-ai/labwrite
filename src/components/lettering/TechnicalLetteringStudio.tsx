import React, { useState } from 'react';
import {
  AlertCircle,
  Download,
  Grid,
  Loader2,
  PenTool,
  Ruler,
  X,
} from 'lucide-react';
import {
  getGlyphStrokes,
  getGlyphWidthRatio,
  getScaledGlyphSvgPath,
} from '../../engine/lettering/glyphs';
import {
  computeLetteringLayout,
  FRONT_PAGE_DETAIL_STYLE,
  FRONT_PAGE_NAME_STYLE,
  FRONT_PAGE_TITLE_STYLE,
  LetteringStyleSpec,
} from '../../engine/lettering/layout';
import { SvgLettering } from '../../engine/lettering/svgRenderer';
import { generateLetteringPracticePdf } from '../../engine/pdf/pdfGenerator';
import { GuideVisibilityMode } from '../../types/report';
import { GREY_GUIDE_PALETTES } from '../../engine/pdf/greyPalette';

interface TechnicalLetteringStudioProps {
  onClose: () => void;
}

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const NUMBERS = '0123456789'.split('');
const PUNCTUATION = ['-', '/', '.', ':', '(', ')', '&', '+', '%'];

type ScaleKey = 'title' | 'subtopic' | 'detail';

const SCALE_PRESETS: Record<
  ScaleKey,
  { label: string; usage: string; style: LetteringStyleSpec }
> = {
  title: {
    label: 'Title Scale (10 × 8 mm)',
    usage: 'Front Page Experiment Title (word gap: 8 mm)',
    style: FRONT_PAGE_TITLE_STYLE,
  },
  subtopic: {
    label: 'Student Name / Subtopic (5 × 4 mm)',
    usage: 'Student Name & Inside Section Headings (word gap: 4 mm)',
    style: FRONT_PAGE_NAME_STYLE,
  },
  detail: {
    label: 'Student Details (4 × 3 mm)',
    usage: 'Reg. No, Group, Semester & Lab Date (word gap: 3 mm)',
    style: FRONT_PAGE_DETAIL_STYLE,
  },
};

export const TechnicalLetteringStudio: React.FC<TechnicalLetteringStudioProps> = ({
  onClose,
}) => {
  const [studioTab, setStudioTab] = useState<'inspector' | 'validation'>('inspector');
  const [selectedChar, setSelectedChar] = useState<string>('A');
  const [scaleKey, setScaleKey] = useState<ScaleKey>('title');
  const [visibilityMode, setVisibilityMode] = useState<GuideVisibilityMode>('normal');
  const [includeOutlines, setIncludeOutlines] = useState<boolean>(true);
  const [downloading, setDownloading] = useState<boolean>(false);

  const preset = SCALE_PRESETS[scaleKey];
  const style = preset.style;
  const strokes = getGlyphStrokes(selectedChar) ?? [];
  const widthRatio = getGlyphWidthRatio(selectedChar);
  const actualCharW = +(style.letterWidthMm * widthRatio).toFixed(2);
  const inspectorPathD = getScaledGlyphSvgPath(selectedChar, 100, 100, 0, 0, 2);

  const sampleLayout = computeLetteringLayout({
    text:
      scaleKey === 'detail'
        ? 'E/22/012 GROUP A1.1'
        : scaleKey === 'subtopic'
          ? 'PERERA K.A.S.'
          : 'PLANE TRUSS',
    xMm: 4,
    yTopMm: 6,
    maxWidthMm: 160,
    align: 'left',
    style,
  });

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
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white border border-slate-200 rounded-xl shadow-2xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-navy-900 text-white flex items-center justify-center">
              <PenTool className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-navy-900">
                Custom SVG Technical Lettering Engine & Practice Mode
              </h2>
              <p className="text-[11px] text-slate-500">
                Serif-free monoline geometric SVG paths • 10×8 mm, 5×4 mm & 4×3 mm physical standards
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 bg-white border border-slate-300 px-2.5 py-1.5 rounded-lg cursor-pointer">
              <input
                type="checkbox"
                checked={includeOutlines}
                onChange={(e) => setIncludeOutlines(e.target.checked)}
                className="rounded border-slate-300 text-navy-900"
              />
              <span>Character outlines</span>
            </label>
            <select
              value={visibilityMode}
              onChange={(e) => setVisibilityMode(e.target.value as GuideVisibilityMode)}
              className="px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-lg text-slate-700"
              aria-label="Practice sheet grey visibility"
            >
              <option value="faint">Faint (~10% Black)</option>
              <option value="normal">Normal (~20% Black)</option>
              <option value="dark">Dark (~30% Black)</option>
              <option value="solid">Solid (100% Black)</option>
            </select>
            <button
              type="button"
              onClick={handleDownloadPracticeSheet}
              disabled={downloading}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg shadow-xs disabled:opacity-50"
            >
              {downloading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              Practice Sheet (PDF)
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-navy-900 hover:bg-slate-200/70 rounded-lg"
              aria-label="Close lettering studio"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Sub-Tabs */}
        <div className="px-5 pt-2.5 border-b border-slate-200 flex items-center gap-5 bg-white text-xs font-semibold">
          <button
            type="button"
            onClick={() => setStudioTab('inspector')}
            className={`pb-2.5 border-b-2 transition-colors ${
              studioTab === 'inspector'
                ? 'border-navy-900 text-navy-900'
                : 'border-transparent text-slate-500 hover:text-navy-900'
            }`}
          >
            1. Character Construction Inspector
          </button>
          <button
            type="button"
            onClick={() => setStudioTab('validation')}
            className={`pb-2.5 border-b-2 inline-flex items-center gap-1.5 transition-colors ${
              studioTab === 'validation'
                ? 'border-navy-900 text-navy-900'
                : 'border-transparent text-slate-500 hover:text-navy-900'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            2. Full Alphabet & Numeral Validation Sheet (A–Z, 0–9)
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* Scale Selector */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(Object.keys(SCALE_PRESETS) as ScaleKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setScaleKey(key)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                    scaleKey === key
                      ? 'bg-navy-900 text-white border-navy-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {SCALE_PRESETS[key].label}
                </button>
              ))}
            </div>
            <span className="text-xs text-slate-500">
              <strong className="text-slate-700">{preset.usage}</strong>
            </span>
          </div>

          {studioTab === 'inspector' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Left: Enlarged Character SVG Path Construction Diagram */}
              <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    SVG Path Construction: "{selectedChar}"
                  </span>
                  <span className="text-[11px] font-mono text-slate-700 bg-white border border-slate-200 px-2 py-0.5 rounded">
                    {strokes.length} monoline stroke{strokes.length === 1 ? '' : 's'}
                  </span>
                </div>

                <div className="bg-white border border-slate-200 rounded-lg p-3 flex justify-center">
                  <svg viewBox="-35 -25 180 175" className="w-full max-w-[260px] h-auto">
                    {[0, 20, 40, 60, 80, 100].map((v) => (
                      <React.Fragment key={v}>
                        <line
                          x1={v}
                          y1={0}
                          x2={v}
                          y2={100}
                          stroke="#e2e8f0"
                          strokeWidth={0.8}
                        />
                        <line
                          x1={0}
                          y1={v}
                          x2={100}
                          y2={v}
                          stroke="#e2e8f0"
                          strokeWidth={0.8}
                        />
                      </React.Fragment>
                    ))}

                    <line
                      x1={-12}
                      y1={0}
                      x2={116}
                      y2={0}
                      stroke="#94a3b8"
                      strokeWidth={1.1}
                      strokeDasharray="4,3"
                    />
                    <line
                      x1={-12}
                      y1={100}
                      x2={116}
                      y2={100}
                      stroke="#475569"
                      strokeWidth={1.3}
                    />
                    <line
                      x1={0}
                      y1={112}
                      x2={100}
                      y2={112}
                      stroke="#94a3b8"
                      strokeWidth={1.1}
                      strokeDasharray="3,2"
                    />

                    {/* Height indicator */}
                    <line x1={-18} y1={0} x2={-18} y2={100} stroke="#0f2942" strokeWidth={1.1} />
                    <line x1={-22} y1={0} x2={-14} y2={0} stroke="#0f2942" strokeWidth={1.1} />
                    <line x1={-22} y1={100} x2={-14} y2={100} stroke="#0f2942" strokeWidth={1.1} />
                    <text
                      x={-24}
                      y={54}
                      textAnchor="middle"
                      fontSize={9}
                      fontWeight={700}
                      fill="#0f2942"
                      transform="rotate(-90 -24 54)"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      H = {style.letterHeightMm} mm
                    </text>

                    {/* Width indicator */}
                    <line x1={0} y1={-12} x2={100} y2={-12} stroke="#0f2942" strokeWidth={1.1} />
                    <line x1={0} y1={-16} x2={0} y2={-8} stroke="#0f2942" strokeWidth={1.1} />
                    <line x1={100} y1={-16} x2={100} y2={-8} stroke="#0f2942" strokeWidth={1.1} />
                    <text
                      x={50}
                      y={-16}
                      textAnchor="middle"
                      fontSize={9}
                      fontWeight={700}
                      fill="#0f2942"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      W = {actualCharW} mm
                    </text>

                    <text
                      x={50}
                      y={128}
                      textAnchor="middle"
                      fontSize={8}
                      fill="#475569"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      Underline: {style.underlineOffsetMm} mm below baseline
                    </text>

                    {/* Pure SVG <path> glyph */}
                    {inspectorPathD && (
                      <path
                        d={inspectorPathD}
                        fill="none"
                        stroke="#0f2942"
                        strokeWidth={3.1}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    )}
                  </svg>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-white border border-slate-200 rounded-lg p-2.5">
                    <div className="text-[10px] uppercase text-slate-400 font-semibold">
                      Letter Height
                    </div>
                    <div className="font-mono font-bold text-navy-900">
                      {style.letterHeightMm} mm
                    </div>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-lg p-2.5">
                    <div className="text-[10px] uppercase text-slate-400 font-semibold">
                      Letter Width
                    </div>
                    <div className="font-mono font-bold text-navy-900">{actualCharW} mm</div>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-lg p-2.5">
                    <div className="text-[10px] uppercase text-slate-400 font-semibold">
                      Letter Spacing
                    </div>
                    <div className="font-mono font-bold text-navy-900">
                      {style.letterSpacingMm} mm
                    </div>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-lg p-2.5">
                    <div className="text-[10px] uppercase text-slate-400 font-semibold">
                      Word Spacing
                    </div>
                    <div className="font-mono font-bold text-navy-900">
                      {style.wordSpacingMm} mm
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Character Pickers & Live Measured Spacing Preview */}
              <div className="lg:col-span-7 space-y-4">
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Uppercase Alphabet (A – Z)
                  </h3>
                  <div className="grid grid-cols-7 sm:grid-cols-9 gap-1.5">
                    {LETTERS.map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => setSelectedChar(ch)}
                        className={`h-9 rounded-lg font-mono text-xs font-bold border transition-all ${
                          selectedChar === ch
                            ? 'bg-navy-900 text-white border-navy-900 shadow-xs'
                            : 'bg-white text-slate-800 border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Numerals (0 – 9) & Student-Detail Symbols
                  </h3>
                  <div className="grid grid-cols-7 sm:grid-cols-10 gap-1.5">
                    {[...NUMBERS, ...PUNCTUATION].map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => setSelectedChar(ch)}
                        className={`h-9 rounded-lg font-mono text-xs font-bold border transition-all ${
                          selectedChar === ch
                            ? 'bg-navy-900 text-white border-navy-900 shadow-xs'
                            : 'bg-white text-slate-800 border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-navy-900">
                    <span className="inline-flex items-center gap-1.5">
                      <Ruler className="w-4 h-4 text-blue-600" />
                      Measured Physical Rendering ({style.letterHeightMm}×{style.letterWidthMm} mm,
                      word gap {style.wordSpacingMm} mm)
                    </span>
                    <span className="text-[11px] font-mono text-slate-500">
                      Total width: {sampleLayout.maxWidthMm.toFixed(1)} mm
                    </span>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-lg p-3 overflow-x-auto">
                    <svg viewBox="0 0 125 22" className="w-full min-w-[340px] h-auto">
                      <line
                        x1={2}
                        y1={6}
                        x2={122}
                        y2={6}
                        stroke="#cbd5e1"
                        strokeWidth={0.22}
                        strokeDasharray="1.5,1"
                      />
                      <line
                        x1={2}
                        y1={6 + style.letterHeightMm}
                        x2={122}
                        y2={6 + style.letterHeightMm}
                        stroke="#94a3b8"
                        strokeWidth={0.28}
                      />
                      <SvgLettering
                        layout={sampleLayout}
                        color="#0f2942"
                        showGlyphBoxes
                        glyphBoxColor="#e2e8f0"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Full A–Z, 0–9 & Punctuation SVG Path Validation Sheet */
            <div className="space-y-4">
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 flex items-start gap-2 text-xs text-emerald-950">
                <AlertCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Verified Against Page 9 &amp; Page 11 Reference:</strong> Reconstructed
                  with exact grid fractions from <em>Guidance for Laboratory Report Writing</em> (A
                  &amp; K at 2/3, E &amp; F mid-bars 2/3 width at 1/2 height, G bar 1/2 width, J
                  stem 2/3, M &amp; W vertical outer stems, pure vertical I &amp; 1, 4 at 2/3, 5
                  drop 1/3, 7 base at 1/2, open-ended C &amp; S without inward hooks) scaled to{' '}
                  <strong>
                    {style.letterHeightMm} mm × {style.letterWidthMm} mm
                  </strong>
                  .
                </div>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-7 md:grid-cols-9 gap-2.5">
                {[...LETTERS, ...NUMBERS, ...PUNCTUATION].map((ch) => {
                  const ratio = getGlyphWidthRatio(ch);
                  const wMm = +(style.letterWidthMm * ratio).toFixed(2);
                  const hMm = style.letterHeightMm;
                  const pathD = getScaledGlyphSvgPath(ch, wMm, hMm, 2, 2, 2);
                  return (
                    <button
                      key={`val-${ch}`}
                      type="button"
                      onClick={() => {
                        setSelectedChar(ch);
                        setStudioTab('inspector');
                      }}
                      className="bg-white border border-slate-200 hover:border-navy-900 rounded-lg p-2 flex flex-col items-center gap-1.5 transition-colors"
                      title={`Inspect "${ch}" (${hMm}x${wMm} mm)`}
                    >
                      <svg
                        viewBox={`0 0 ${style.letterWidthMm + 4} ${hMm + 5}`}
                        className="w-full h-14"
                      >
                        <rect
                          x={2}
                          y={2}
                          width={wMm}
                          height={hMm}
                          fill="none"
                          stroke="#e2e8f0"
                          strokeWidth={0.2}
                        />
                        <line
                          x1={1}
                          y1={2 + hMm}
                          x2={style.letterWidthMm + 3}
                          y2={2 + hMm}
                          stroke="#cbd5e1"
                          strokeWidth={0.25}
                        />
                        {pathD && (
                          <path
                            d={pathD}
                            fill="none"
                            stroke="#0f2942"
                            strokeWidth={style.strokeWidthMm}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        )}
                      </svg>
                      <div className="text-[10px] font-mono text-slate-500">
                        <strong className="text-navy-900">{ch}</strong> • {hMm}×{wMm}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
