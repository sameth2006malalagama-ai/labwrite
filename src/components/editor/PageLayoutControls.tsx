import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Grid, SlidersHorizontal } from 'lucide-react';
import {
  PageBorderEdges,
  PageLayoutConfig,
  SectionType,
  SheetPattern,
} from '../../types/report';
import { getDefaultPageLayout } from '../../templates/builtInTemplates';

interface PageLayoutControlsProps {
  sectionType: SectionType;
  layout?: PageLayoutConfig;
  onChange: (updated: PageLayoutConfig) => void;
}

const PATTERN_OPTIONS: {
  value: SheetPattern;
  label: string;
  desc: string;
  types?: SectionType[];
}[] = [
  { value: 'default', label: 'Section Default', desc: 'Standard section template' },
  { value: 'squares', label: 'Square Grid', desc: 'Custom rows × cols squares' },
  { value: 'ruled', label: 'Normal Rules', desc: 'Horizontal ruled lines' },
  { value: 'blank', label: 'Blank + Topic', desc: 'Clean blank writing space' },
  { value: 'dots', label: 'Dot Grid', desc: 'Subtle drafting dots' },
  {
    value: 'boxes',
    label: 'Working Boxes',
    desc: 'Formula / Substitution / Result boxes',
    types: ['specimen-calculation'],
  },
];

export const PageLayoutControls: React.FC<PageLayoutControlsProps> = ({
  sectionType,
  layout,
  onChange,
}) => {
  const [open, setOpen] = useState(sectionType === 'calculations' || sectionType === 'scratch');
  const current = layout ?? getDefaultPageLayout(sectionType);

  const update = (patch: Partial<PageLayoutConfig>) => {
    onChange({ ...current, ...patch });
  };

  const toggleEdge = (edge: keyof PageBorderEdges) => {
    update({
      borders: {
        ...current.borders,
        [edge]: !current.borders[edge],
      },
    });
  };

  const setAllBorders = (val: boolean) => {
    update({
      borders: { top: val, right: val, bottom: val, left: val },
    });
  };

  const activeBordersCount = Object.values(current.borders).filter(Boolean).length;
  const supportsPatternPicker =
    sectionType === 'calculations' ||
    sectionType === 'specimen-calculation' ||
    sectionType === 'discussion' ||
    sectionType === 'results' ||
    sectionType === 'scratch' ||
    sectionType === 'custom' ||
    sectionType === 'lab-sheets' ||
    sectionType === 'coursework-submission';

  const availablePatterns = PATTERN_OPTIONS.filter((opt) => {
    if (opt.types && !opt.types.includes(sectionType)) return false;
    if (
      (sectionType === 'calculations' || sectionType === 'scratch') &&
      opt.value === 'default'
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="surface-card overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full px-4 py-3 bg-slate-50/80 flex items-center justify-between gap-2 text-xs font-semibold text-navy-900 hover:bg-slate-100/80 transition-colors"
      >
        <span className="inline-flex items-center gap-2">
          <SlidersHorizontal className="w-3.5 h-3.5 text-sky-600" />
          <span>Page Layout, Borders & Sheet Style</span>
          <span className="text-[10.5px] font-mono font-normal text-slate-500">
            Borders: {activeBordersCount}/4 •{' '}
            {current.showHeading ? 'With Topic' : 'No Topic'} •{' '}
            <span className="capitalize">{current.sheetPattern}</span>
          </span>
        </span>
        {open ? (
          <ChevronUp className="w-4 h-4 text-slate-500" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-500" />
        )}
      </button>

      {open && (
        <div className="p-4 space-y-4 border-t border-slate-200/80 bg-white text-xs">
          {/* Row 1: Individual Border Lines & Heading Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Page Border Lines
                </span>
                <button
                  type="button"
                  onClick={() => setAllBorders(true)}
                  className="text-[10.5px] text-sky-700 hover:underline font-medium"
                >
                  All On
                </button>
                <span className="text-slate-300">|</span>
                <button
                  type="button"
                  onClick={() => setAllBorders(false)}
                  className="text-[10.5px] text-slate-500 hover:underline font-medium"
                >
                  All Off
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(['top', 'right', 'bottom', 'left'] as const).map((edge) => {
                  const active = current.borders[edge];
                  return (
                    <button
                      key={edge}
                      type="button"
                      onClick={() => toggleEdge(edge)}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold capitalize transition-colors ${
                        active
                          ? 'bg-navy-900 text-white border-navy-900'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {edge}
                    </button>
                  );
                })}
              </div>
            </div>

            {sectionType !== 'front-page' && (
              <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl">
                <input
                  type="checkbox"
                  checked={current.showHeading}
                  onChange={(e) => update({ showHeading: e.target.checked })}
                  className="rounded border-slate-300 text-navy-900"
                />
                Show Section Topic / Heading
              </label>
            )}
          </div>

          {/* Row 2: Sheet Pattern Selector */}
          {supportsPatternPicker && (
            <div className="space-y-2 pt-3 border-t border-slate-100">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <Grid className="w-3.5 h-3.5 text-sky-600" />
                Sheet Pattern & Background
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                {availablePatterns.map((opt) => {
                  const active = current.sheetPattern === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => update({ sheetPattern: opt.value })}
                      className={`p-2 rounded-xl border text-left transition-all ${
                        active
                          ? 'border-navy-900 bg-navy-50/40 ring-1 ring-navy-900'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="font-semibold text-navy-950 text-[11.5px]">
                        {opt.label}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5 leading-tight">
                        {opt.desc}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Pattern-specific dimensions */}
              {(current.sheetPattern === 'squares' || current.sheetPattern === 'dots') && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Square Size (mm)
                    </label>
                    <input
                      type="number"
                      min={2}
                      max={25}
                      step={1}
                      value={current.squareSizeMm}
                      onChange={(e) =>
                        update({
                          squareSizeMm: Math.max(2, Math.min(25, Number(e.target.value) || 5)),
                        })
                      }
                      className="w-full px-2.5 py-1.5 font-mono border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Rows (0 = Full Page)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={current.gridRows}
                      onChange={(e) =>
                        update({
                          gridRows: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                        })
                      }
                      className="w-full px-2.5 py-1.5 font-mono border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Columns (0 = Full Width)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={85}
                      value={current.gridCols}
                      onChange={(e) =>
                        update({
                          gridCols: Math.max(0, Math.min(85, Number(e.target.value) || 0)),
                        })
                      }
                      className="w-full px-2.5 py-1.5 font-mono border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
              )}

              {current.sheetPattern === 'ruled' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Number of Ruled Rows
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={current.ruledRows}
                      onChange={(e) =>
                        update({
                          ruledRows: Math.max(1, Math.min(50, Number(e.target.value) || 20)),
                        })
                      }
                      className="w-full px-2.5 py-1.5 font-mono border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Line Spacing (mm)
                    </label>
                    <input
                      type="number"
                      min={4}
                      max={20}
                      step={0.5}
                      value={current.ruleSpacingMm}
                      onChange={(e) =>
                        update({
                          ruleSpacingMm: Math.max(4, Math.min(20, Number(e.target.value) || 8.5)),
                        })
                      }
                      className="w-full px-2.5 py-1.5 font-mono border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
