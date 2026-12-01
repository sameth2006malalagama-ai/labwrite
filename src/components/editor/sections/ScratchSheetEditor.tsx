import React from 'react';
import { Sparkles } from 'lucide-react';
import { PageLayoutConfig, ScratchSheetData } from '../../../types/report';
import { getDefaultPageLayout } from '../../../templates/builtInTemplates';
import { FreeformCanvasEditor } from './FreeformCanvasEditor';

interface ScratchSheetEditorProps {
  data: ScratchSheetData;
  layout?: PageLayoutConfig;
  selectedElementId?: string | null;
  onSelectElement?: (id: string | null) => void;
  onChange: (data: ScratchSheetData) => void;
  onLayoutChange: (layout: PageLayoutConfig) => void;
}

const SCRATCH_PRESETS: {
  id: string;
  label: string;
  desc: string;
  patch: Partial<PageLayoutConfig>;
}[] = [
  {
    id: 'blank-clean',
    label: 'Blank A4 Sheet',
    desc: 'Empty sheet with optional heading & borders',
    patch: { sheetPattern: 'blank', showHeading: true },
  },
  {
    id: 'ruled-28',
    label: 'Ruled Sheet (Full A4)',
    desc: 'Full-page 8.5 mm lined writing sheet (28 rows)',
    patch: { sheetPattern: 'ruled', ruledRows: 28, ruleSpacingMm: 8.5, showHeading: true },
  },
  {
    id: 'squares-5mm',
    label: '5 mm Math Squares',
    desc: 'Full-page 5 mm engineering square grid',
    patch: {
      sheetPattern: 'squares',
      squareSizeMm: 5,
      gridRows: 0,
      gridCols: 0,
      showHeading: true,
    },
  },
  {
    id: 'squares-10mm',
    label: '10 mm Graph Squares (15×20)',
    desc: '15 columns × 20 rows of 10 mm squares',
    patch: {
      sheetPattern: 'squares',
      squareSizeMm: 10,
      gridRows: 20,
      gridCols: 15,
      showHeading: true,
    },
  },
  {
    id: 'dots-5mm',
    label: '5 mm Dot Grid',
    desc: 'Minimalist dot matrix for sketching & derivations',
    patch: {
      sheetPattern: 'dots',
      squareSizeMm: 5,
      gridRows: 0,
      gridCols: 0,
      showHeading: true,
    },
  },
];

export const ScratchSheetEditor: React.FC<ScratchSheetEditorProps> = ({
  data,
  layout,
  selectedElementId = null,
  onSelectElement,
  onChange,
  onLayoutChange,
}) => {
  const currentLayout = layout ?? getDefaultPageLayout('scratch');

  return (
    <div className="space-y-4">
      <FreeformCanvasEditor
        elements={data.canvasElements ?? []}
        selectedElementId={selectedElementId}
        onSelectElement={(id) => onSelectElement?.(id)}
        onChange={(canvasElements) => onChange({ ...data, canvasElements })}
      />

      <div className="surface-card p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600">
          <Sparkles className="w-4 h-4 text-sky-600" />
          Quick Scratch Sheet Presets
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {SCRATCH_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onLayoutChange({ ...currentLayout, ...preset.patch })}
              className="p-3 rounded-xl border border-slate-200 hover:border-navy-900 hover:bg-navy-50/30 text-left transition-all"
            >
              <div className="text-xs font-bold text-navy-950">{preset.label}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">{preset.desc}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="surface-card p-4 sm:p-5 space-y-3">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Subheading / Sheet Purpose (Optional)
          </label>
          <input
            type="text"
            value={data.subtitle}
            onChange={(e) => onChange({ ...data, subtitle: e.target.value })}
            placeholder="e.g., Rough Vector Diagrams & Free-Body Sketches"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-sky-600"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Personal Scratch Notes (Optional)
          </label>
          <textarea
            rows={5}
            value={data.notes}
            onChange={(e) => onChange({ ...data, notes: e.target.value })}
            placeholder="Jot down rough notes, formulas to remember, or sketch plans here..."
            className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-sky-600"
          />
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={data.showNotesOnPdf}
            onChange={(e) => onChange({ ...data, showNotesOnPdf: e.target.checked })}
            className="rounded border-slate-300 text-navy-900"
          />
          Print these notes lightly on the exported scratch sheet (leave unchecked for a clean
          blank sheet)
        </label>
      </div>
    </div>
  );
};
