Here is the full updated FreeformCanvasEditor.tsx with the draft-friendly NumField and 0 minimum allowed on Word Gap (mm):
import React, { useEffect, useState } from 'react';
import {
  AlignLeft,
  Columns,
  Copy,
  Grid,
  LineChart,
  Move,
  Pencil,
  Plus,
  RotateCcw,
  RotateCw,
  Rows,
  Table2,
  Trash2,
  Type,
  X,
} from 'lucide-react';
import {
  addMergeRegion,
  clampMerges,
  removeMergeAt,
} from '../../../utils/tableMerges';
import {
  FreeformElement,
  FreeformElementKind,
  FreeformGraphElement,
  FreeformLetteringBox,
  FreeformRuledLinesElement,
  FreeformSquareGridElement,
  FreeformTableElement,
} from '../../../types/report';
import { createFreeformElement } from '../../../templates/builtInTemplates';
import { DrawingPadEditor } from './DrawingPadEditor';

interface FreeformCanvasEditorProps {
  elements: FreeformElement[];
  selectedElementId: string | null;
  onSelectElement: (id: string | null) => void;
  onChange: (elements: FreeformElement[]) => void;
}

const ELEMENT_PALETTE: {
  kind: FreeformElementKind;
  label: string;
  desc: string;
  icon: React.ReactNode;
}[] = [
  {
    kind: 'lettering-box',
    label: 'Lettering Box',
    desc: 'Custom letter size & boxes',
    icon: <Type className="w-3.5 h-3.5" />,
  },
  {
    kind: 'graph',
    label: 'Graph Grid',
    desc: 'Movable graph sheet',
    icon: <LineChart className="w-3.5 h-3.5" />,
  },
  {
    kind: 'square-grid',
    label: 'Square Grid',
    desc: 'Custom square sheet',
    icon: <Grid className="w-3.5 h-3.5" />,
  },
  {
    kind: 'table',
    label: 'Table',
    desc: 'Movable data table',
    icon: <Table2 className="w-3.5 h-3.5" />,
  },
  {
    kind: 'ruled-lines',
    label: 'Ruled Block',
    desc: 'Movable writing lines',
    icon: <AlignLeft className="w-3.5 h-3.5" />,
  },
  {
    kind: 'drawing',
    label: 'Drawing',
    desc: 'Pen, arrows & shapes',
    icon: <Pencil className="w-3.5 h-3.5" />,
  },
];

const KIND_LABELS: Record<FreeformElementKind, string> = {
  'lettering-box': 'Lettering Box',
  graph: 'Graph Grid',
  'square-grid': 'Square Sheet Grid',
  table: 'Table',
  'ruled-lines': 'Ruled Block',
  drawing: 'Drawing / Sketch',
};

export const FreeformCanvasEditor: React.FC<FreeformCanvasEditorProps> = ({
  elements,
  selectedElementId,
  onSelectElement,
  onChange,
}) => {
  const addElement = (kind: FreeformElementKind) => {
    const el = createFreeformElement(kind, elements.length);
    onChange([...elements, el]);
    onSelectElement(el.id);
  };

  const updateElement = (id: string, updater: (el: FreeformElement) => FreeformElement) => {
    onChange(elements.map((el) => (el.id === id ? updater(el) : el)));
  };

  const duplicateElement = (el: FreeformElement) => {
    const copy: FreeformElement = {
      ...JSON.parse(JSON.stringify(el)),
      id: `el-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      xMm: Math.min(180, el.xMm + 8),
      yMm: Math.min(260, el.yMm + 8),
    };
    onChange([...elements, copy]);
    onSelectElement(copy.id);
  };

  const deleteElement = (id: string) => {
    onChange(elements.filter((el) => el.id !== id));
    if (selectedElementId === id) {
      onSelectElement(null);
    }
  };

  return (
    <div className="surface-card p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-navy-900">
            <Move className="w-4 h-4 text-sky-600" />
            Movable Page Components (Drag Directly on A4 Preview)
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Add custom-sized lettering boxes, graphs, square grids, tables, or ruled blocks, then
            drag or resize them freely on the right-hand A4 preview.
          </p>
        </div>
      </div>

      {/* Add Component Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {ELEMENT_PALETTE.map((item) => (
          <button
            key={item.kind}
            type="button"
            onClick={() => addElement(item.kind)}
            className="flex flex-col items-start gap-1 p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-navy-50/50 hover:border-navy-900 text-left transition-all"
          >
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-navy-950">
              <Plus className="w-3 h-3 text-sky-600" />
              {item.icon}
              <span>{item.label}</span>
            </div>
            <span className="text-[10px] text-slate-500 leading-tight">{item.desc}</span>
          </button>
        ))}
      </div>

      {/* Element List */}
      {elements.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-4 py-5 text-center text-xs text-slate-500">
          No movable components added yet. Click any button above to place a custom lettering box,
          graph, square grid, table, or ruled block onto this A4 sheet.
        </div>
      ) : (
        <div className="space-y-3">
          {elements.map((el, idx) => {
            const isSelected = selectedElementId === el.id;
            return (
              <div
                key={el.id}
                onClick={() => onSelectElement(el.id)}
                className={`rounded-xl border p-3.5 space-y-3 transition-all cursor-pointer ${
                  isSelected
                    ? 'border-sky-500 bg-sky-50/30 ring-1 ring-sky-400/50'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                {/* Header */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-navy-900 text-white text-[10px] font-mono font-bold shrink-0">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-bold text-navy-950 truncate">
                      {KIND_LABELS[el.kind]}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 hidden sm:inline">
                      ({Math.round(el.xMm)}mm, {Math.round(el.yMm)}mm · {Math.round(el.widthMm)}×
                      {Math.round(el.heightMm)}mm)
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        duplicateElement(el);
                      }}
                      title="Duplicate component"
                      className="p-1.5 rounded-lg text-slate-500 hover:text-navy-900 hover:bg-slate-100"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteElement(el.id);
                      }}
                      title="Delete component"
                      className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Exact Position, Size & Rotation Controls (mm / deg) */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 items-end">
                  <NumField
                    label="X (mm)"
                    value={el.xMm}
                    min={0}
                    max={200}
                    step={1}
                    onChange={(v) =>
                      updateElement(el.id, (cur) => ({ ...cur, xMm: Math.max(0, Math.min(200, v)) }))
                    }
                  />
                  <NumField
                    label="Y (mm)"
                    value={el.yMm}
                    min={0}
                    max={285}
                    step={1}
                    onChange={(v) =>
                      updateElement(el.id, (cur) => ({ ...cur, yMm: Math.max(0, Math.min(285, v)) }))
                    }
                  />
                  <NumField
                    label="Width (mm)"
                    value={el.widthMm}
                    min={10}
                    max={200}
                    step={1}
                    onChange={(v) =>
                      updateElement(el.id, (cur) => ({
                        ...cur,
                        widthMm: Math.max(10, Math.min(200, v)),
                      }))
                    }
                  />
                  <NumField
                    label="Height (mm)"
                    value={el.heightMm}
                    min={8}
                    max={275}
                    step={1}
                    onChange={(v) =>
                      updateElement(el.id, (cur) => ({
                        ...cur,
                        heightMm: Math.max(8, Math.min(275, v)),
                      }))
                    }
                  />
                  <div className="space-y-0.5 col-span-2 sm:col-span-1">
                    <span className="block text-[10px] font-semibold text-slate-500">
                      Rotate (°)
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        title="Rotate -90°"
                        onClick={(e) => {
                          e.stopPropagation();
                          updateElement(el.id, (cur) => ({
                            ...cur,
                            rotationDeg: (((cur.rotationDeg ?? 0) - 90) % 360 + 360) % 360,
                          }));
                        }}
                        className="p-1 rounded border border-slate-300 bg-white hover:bg-slate-100 text-slate-600"
                      >
                        <RotateCcw className="w-3 h-3" />
                      </button>
                      <input
                        type="number"
                        min={-360}
                        max={360}
                        step={5}
                        value={Math.round(el.rotationDeg ?? 0)}
                        onChange={(e) => {
                          const parsed = parseFloat(e.target.value);
                          if (!Number.isNaN(parsed)) {
                            updateElement(el.id, (cur) => ({
                              ...cur,
                              rotationDeg: ((parsed % 360) + 360) % 360,
                            }));
                          }
                        }}
                        className="w-full min-w-[44px] px-1.5 py-1 text-xs font-mono border border-slate-300 rounded-lg bg-white text-center focus:outline-none focus:border-sky-600"
                      />
                      <button
                        type="button"
                        title="Rotate +90°"
                        onClick={(e) => {
                          e.stopPropagation();
                          updateElement(el.id, (cur) => ({
                            ...cur,
                            rotationDeg: ((cur.rotationDeg ?? 0) + 90) % 360,
                          }));
                        }}
                        className="p-1 rounded border border-slate-300 bg-white hover:bg-slate-100 text-slate-600"
                      >
                        <RotateCw className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Type-Specific Controls */}
                {el.kind === 'lettering-box' && (
                  <LetteringBoxFields
                    el={el}
                    onUpdate={(patch) =>
                      updateElement(el.id, (cur) =>
                        cur.kind === 'lettering-box' ? { ...cur, ...patch } : cur
                      )
                    }
                  />
                )}

                {el.kind === 'graph' && (
                  <GraphElementFields
                    el={el}
                    onUpdate={(patch) =>
                      updateElement(el.id, (cur) =>
                        cur.kind === 'graph' ? { ...cur, ...patch } : cur
                      )
                    }
                  />
                )}

                {el.kind === 'square-grid' && (
                  <SquareGridElementFields
                    el={el}
                    onUpdate={(patch) =>
                      updateElement(el.id, (cur) =>
                        cur.kind === 'square-grid' ? { ...cur, ...patch } : cur
                      )
                    }
                  />
                )}

                {el.kind === 'table' && (
                  <TableElementFields
                    el={el}
                    onUpdate={(patch) =>
                      updateElement(el.id, (cur) =>
                        cur.kind === 'table' ? { ...cur, ...patch } : cur
                      )
                    }
                  />
                )}

                {el.kind === 'ruled-lines' && (
                  <RuledLinesElementFields
                    el={el}
                    onUpdate={(patch) =>
                      updateElement(el.id, (cur) =>
                        cur.kind === 'ruled-lines' ? { ...cur, ...patch } : cur
                      )
                    }
                  />
                )}

                {el.kind === 'drawing' && (
                  <DrawingPadEditor
                    el={el}
                    onUpdate={(patch) =>
                      updateElement(el.id, (cur) =>
                        cur.kind === 'drawing' ? { ...cur, ...patch } : cur
                      )
                    }
                  />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const NumField: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
}> = ({ label, value, min, max, step = 1, onChange }) => {
  const formatted = Number.isFinite(value) ? String(Number(value.toFixed(1))) : String(min);
  const [draft, setDraft] = useState<string>(formatted);
  const [focused, setFocused] = useState<boolean>(false);

  useEffect(() => {
    if (!focused) {
      setDraft(formatted);
    }
  }, [formatted, focused]);

  return (
    <label className="block space-y-0.5">
      <span className="block text-[10px] font-semibold text-slate-500">{label}</span>
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={focused ? draft : formatted}
        onFocus={() => {
          setFocused(true);
          setDraft(formatted);
        }}
        onChange={(e) => {
          const raw = e.target.value;
          setDraft(raw);
          const parsed = parseFloat(raw);
          if (!Number.isNaN(parsed)) onChange(parsed);
        }}
        onBlur={() => {
          setFocused(false);
          const parsed = parseFloat(draft);
          if (Number.isNaN(parsed)) {
            onChange(min);
            setDraft(String(min));
          } else {
            const clamped = Math.max(min, Math.min(max, parsed));
            onChange(clamped);
            setDraft(String(Number(clamped.toFixed(1))));
          }
        }}
        className="w-full px-2 py-1 text-xs font-mono border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-sky-600"
      />
    </label>
  );
};

const LETTER_SIZE_PRESETS = [
  { label: '10×8 Title', h: 10, w: 8 },
  { label: '7×5.5 Sub', h: 7, w: 5.5 },
  { label: '5×4 Head', h: 5, w: 4 },
  { label: '4×3 Detail', h: 4, w: 3 },
  { label: '3×2.5 Small', h: 3, w: 2.5 },
];

const LetteringBoxFields: React.FC<{
  el: FreeformLetteringBox;
  onUpdate: (patch: Partial<FreeformLetteringBox>) => void;
}> = ({ el, onUpdate }) => {
  const textLines = (el.text || 'TEXT').split(/\r?\n/);
  const hasLineStyles = Boolean(el.lineStyles && el.lineStyles.length > 0);

  const togglePerLineStyles = (enabled: boolean) => {
    if (!enabled) {
      onUpdate({ lineStyles: undefined });
      return;
    }
    const next = textLines.map((_, i) => ({
      heightMm: el.lineStyles?.[i]?.heightMm ?? el.letterHeightMm,
      widthMm: el.lineStyles?.[i]?.widthMm ?? el.letterWidthMm,
      underline: el.lineStyles?.[i]?.underline ?? el.underline,
    }));
    onUpdate({ lineStyles: next });
  };

  const updateLineStyle = (
    idx: number,
    patch: Partial<{ heightMm: number; widthMm: number; underline: boolean }>
  ) => {
    const next = textLines.map((_, i) => {
      const base = el.lineStyles?.[i] ?? {
        heightMm: el.letterHeightMm,
        widthMm: el.letterWidthMm,
        underline: el.underline,
      };
      return i === idx ? { ...base, ...patch } : base;
    });
    onUpdate({ lineStyles: next });
  };

  return (
    <div className="space-y-2.5 pt-2 border-t border-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-slate-700">
          Lettering Text (press Enter for multi-line height/width variations)
        </span>
        <div className="flex flex-wrap items-center gap-1">
          {LETTER_SIZE_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onUpdate({ letterHeightMm: p.h, letterWidthMm: p.w });
              }}
              className="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-sky-100 text-[10px] font-mono text-slate-700 hover:text-sky-900 transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>
      <textarea
        rows={2}
        value={el.text}
        onChange={(e) => onUpdate({ text: e.target.value })}
        placeholder="e.g., FREE BODY DIAGRAM"
        className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-sky-600"
      />

      <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
        <NumField
          label="Letter H (mm)"
          value={el.letterHeightMm}
          min={2.5}
          max={25}
          step={0.5}
          onChange={(v) => onUpdate({ letterHeightMm: Math.max(2.5, Math.min(25, v)) })}
        />
        <NumField
          label="Letter W (mm)"
          value={el.letterWidthMm}
          min={2}
          max={20}
          step={0.5}
          onChange={(v) => onUpdate({ letterWidthMm: Math.max(2, Math.min(20, v)) })}
        />
        <NumField
          label="Char Gap (mm)"
          value={el.letterSpacingMm}
          min={0.5}
          max={5}
          step={0.5}
          onChange={(v) => onUpdate({ letterSpacingMm: Math.max(0.5, Math.min(5, v)) })}
        />
        <NumField
          label="Word Gap (mm)"
          value={el.wordSpacingMm}
          min={0}
          max={15}
          step={0.5}
          onChange={(v) => onUpdate({ wordSpacingMm: Math.max(0, Math.min(15, v)) })}
        />
        <label className="block space-y-0.5">
          <span className="block text-[10px] font-semibold text-slate-500">H-Align</span>
          <select
            value={el.align}
            onChange={(e) => onUpdate({ align: e.target.value as 'left' | 'center' | 'right' })}
            className="w-full px-2 py-1 text-xs border border-slate-300 rounded-lg bg-white"
          >
            <option value="left">Left</option>
            <option value="center">Center</option>
            <option value="right">Right</option>
          </select>
        </label>
        <label className="block space-y-0.5">
          <span className="block text-[10px] font-semibold text-slate-500">V-Align</span>
          <select
            value={el.verticalAlign ?? 'middle'}
            onChange={(e) =>
              onUpdate({ verticalAlign: e.target.value as 'top' | 'middle' | 'bottom' })
            }
            className="w-full px-2 py-1 text-xs border border-slate-300 rounded-lg bg-white"
          >
            <option value="top">Top</option>
            <option value="middle">Middle</option>
            <option value="bottom">Bottom</option>
          </select>
        </label>
      </div>

      <div className="flex flex-wrap gap-3 pt-1">
        <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={el.showLetterBoxes}
            onChange={(e) => onUpdate({ showLetterBoxes: e.target.checked })}
            className="rounded border-slate-300"
          />
          Individual Letter Boxes
        </label>
        <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={el.showOuterBox}
            onChange={(e) => onUpdate({ showOuterBox: e.target.checked })}
            className="rounded border-slate-300"
          />
          Outer Frame Box
        </label>
        <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={el.underline}
            onChange={(e) => onUpdate({ underline: e.target.checked })}
            className="rounded border-slate-300"
          />
          Underline (1 mm)
        </label>
        <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={el.showTextInPdf}
            onChange={(e) => onUpdate({ showTextInPdf: e.target.checked })}
            className="rounded border-slate-300"
          />
          Print Letters on PDF
        </label>
        <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-sky-800 cursor-pointer">
          <input
            type="checkbox"
            checked={hasLineStyles}
            onChange={(e) => togglePerLineStyles(e.target.checked)}
            className="rounded border-slate-300"
          />
          Per-Line Height &amp; Width Variations
        </label>
      </div>

      {hasLineStyles && (
        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Line-by-Line Letter Height &amp; Width (mm)
          </div>
          {textLines.map((lineText, idx) => {
            const ov = el.lineStyles?.[idx] ?? {
              heightMm: el.letterHeightMm,
              widthMm: el.letterWidthMm,
              underline: el.underline,
            };
            return (
              <div
                key={idx}
                className="grid grid-cols-12 gap-1.5 items-center text-[11px]"
              >
                <span className="col-span-4 font-mono text-[10px] text-slate-600 truncate">
                  L{idx + 1}: {lineText || '(empty)'}
                </span>
                <div className="col-span-3">
                  <NumField
                    label="H (mm)"
                    value={ov.heightMm}
                    min={2}
                    max={25}
                    step={0.5}
                    onChange={(v) => updateLineStyle(idx, { heightMm: Math.max(2, Math.min(25, v)) })}
                  />
                </div>
                <div className="col-span-3">
                  <NumField
                    label="W (mm)"
                    value={ov.widthMm}
                    min={1.5}
                    max={20}
                    step={0.5}
                    onChange={(v) => updateLineStyle(idx, { widthMm: Math.max(1.5, Math.min(20, v)) })}
                  />
                </div>
                <label className="col-span-2 inline-flex items-center justify-end gap-1 text-[10px] text-slate-600 pt-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ov.underline ?? el.underline}
                    onChange={(e) => updateLineStyle(idx, { underline: e.target.checked })}
                    className="rounded border-slate-300"
                  />
                  UL
                </label>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const GraphElementFields: React.FC<{
  el: FreeformGraphElement;
  onUpdate: (patch: Partial<FreeformGraphElement>) => void;
}> = ({ el, onUpdate }) => {
  const gc = el.gridConfig;
  const updateGc = (patch: Partial<typeof gc>) => {
    const next = { ...gc, ...patch };
    onUpdate({
      gridConfig: next,
      widthMm: Math.min(190, Math.max(20, next.squaresX * next.squareSizeMm)),
      heightMm: Math.min(250, Math.max(20, next.squaresY * next.squareSizeMm)),
    });
  };
  return (
    <div className="space-y-2.5 pt-2 border-t border-slate-100">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <input
          type="text"
          value={el.title}
          onChange={(e) => onUpdate({ title: e.target.value })}
          placeholder="Graph title"
          className="px-2.5 py-1 text-xs border border-slate-300 rounded-lg"
        />
        <input
          type="text"
          value={el.xAxisLabel}
          onChange={(e) => onUpdate({ xAxisLabel: e.target.value })}
          placeholder="X-axis label"
          className="px-2.5 py-1 text-xs border border-slate-300 rounded-lg"
        />
        <input
          type="text"
          value={el.yAxisLabel}
          onChange={(e) => onUpdate({ yAxisLabel: e.target.value })}
          placeholder="Y-axis label"
          className="px-2.5 py-1 text-xs border border-slate-300 rounded-lg"
        />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <NumField
          label="Squares X"
          value={gc.squaresX}
          min={2}
          max={35}
          onChange={(v) => updateGc({ squaresX: Math.max(2, Math.min(35, Math.round(v))) })}
        />
        <NumField
          label="Squares Y"
          value={gc.squaresY}
          min={2}
          max={45}
          onChange={(v) => updateGc({ squaresY: Math.max(2, Math.min(45, Math.round(v))) })}
        />
        <label className="block space-y-0.5">
          <span className="block text-[10px] font-semibold text-slate-500">Square Size</span>
          <select
            value={gc.squareSizeMm}
            onChange={(e) => updateGc({ squareSizeMm: Number(e.target.value) })}
            className="w-full px-2 py-1 text-xs border border-slate-300 rounded-lg bg-white"
          >
            <option value={5}>5 mm</option>
            <option value={10}>10 mm</option>
            <option value={15}>15 mm</option>
            <option value={20}>20 mm</option>
          </select>
        </label>
        <label className="block space-y-0.5">
          <span className="block text-[10px] font-semibold text-slate-500">Subdivisions</span>
          <select
            value={gc.subdivisions}
            onChange={(e) => updateGc({ subdivisions: Number(e.target.value) })}
            className="w-full px-2 py-1 text-xs border border-slate-300 rounded-lg bg-white"
          >
            <option value={1}>1 (None)</option>
            <option value={2}>2</option>
            <option value={5}>5</option>
            <option value={10}>10</option>
          </select>
        </label>
      </div>
      <div className="flex flex-wrap gap-3">
        <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={gc.showAxes}
            onChange={(e) => updateGc({ showAxes: e.target.checked })}
            className="rounded border-slate-300"
          />
          Axes
        </label>
        <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={gc.showScaleBox}
            onChange={(e) => updateGc({ showScaleBox: e.target.checked })}
            className="rounded border-slate-300"
          />
          Scale Box
        </label>
        <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={gc.showLegendBox}
            onChange={(e) => updateGc({ showLegendBox: e.target.checked })}
            className="rounded border-slate-300"
          />
          Legend Box
        </label>
      </div>
    </div>
  );
};

const SquareGridElementFields: React.FC<{
  el: FreeformSquareGridElement;
  onUpdate: (patch: Partial<FreeformSquareGridElement>) => void;
}> = ({ el, onUpdate }) => {
  const updateGrid = (patch: Partial<FreeformSquareGridElement>) => {
    const next = { ...el, ...patch };
    onUpdate({
      ...patch,
      widthMm: Math.min(190, Math.max(10, next.cols * next.squareSizeMm)),
      heightMm: Math.min(260, Math.max(10, next.rows * next.squareSizeMm)),
    });
  };
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-100">
      <NumField
        label="Columns"
        value={el.cols}
        min={2}
        max={38}
        onChange={(v) => updateGrid({ cols: Math.max(2, Math.min(38, Math.round(v))) })}
      />
      <NumField
        label="Rows"
        value={el.rows}
        min={2}
        max={50}
        onChange={(v) => updateGrid({ rows: Math.max(2, Math.min(50, Math.round(v))) })}
      />
      <label className="block space-y-0.5">
        <span className="block text-[10px] font-semibold text-slate-500">Square Size</span>
        <select
          value={el.squareSizeMm}
          onChange={(e) => updateGrid({ squareSizeMm: Number(e.target.value) })}
          className="w-full px-2 py-1 text-xs border border-slate-300 rounded-lg bg-white"
        >
          <option value={5}>5 mm</option>
          <option value={10}>10 mm</option>
          <option value={15}>15 mm</option>
          <option value={20}>20 mm</option>
        </select>
      </label>
      <NumField
        label="Bold Every N"
        value={el.majorEvery}
        min={0}
        max={10}
        onChange={(v) => onUpdate({ majorEvery: Math.max(0, Math.min(10, Math.round(v))) })}
      />
    </div>
  );
};

const TableElementFields: React.FC<{
  el: FreeformTableElement;
  onUpdate: (patch: Partial<FreeformTableElement>) => void;
}> = ({ el, onUpdate }) => {
  const [mergeRow, setMergeRow] = useState<number>(0);
  const [mergeCol, setMergeCol] = useState<number>(0);
  const [mergeColSpan, setMergeColSpan] = useState<number>(2);
  const [mergeRowSpan, setMergeRowSpan] = useState<number>(1);

  const totalGridRows = el.rows + 1;
  const totalCols = el.headers.length;
  const merges = el.merges ?? [];

  const updateColCount = (count: number) => {
    const c = Math.max(1, Math.min(10, count));
    const headers = Array.from({ length: c }, (_, i) => el.headers[i] ?? `Col ${i + 1}`);
    const cells = el.cells.map((row) => Array.from({ length: c }, (_, i) => row[i] ?? ''));
    onUpdate({
      headers,
      cells,
      merges: clampMerges(merges, totalGridRows, c),
    });
  };
  const updateRowCount = (count: number) => {
    const r = Math.max(1, Math.min(25, count));
    const cells = Array.from({ length: r }, (_, ri) =>
      Array.from({ length: el.headers.length }, (__, ci) => el.cells[ri]?.[ci] ?? '')
    );
    onUpdate({
      rows: r,
      cells,
      heightMm: Math.min(250, (r + 1) * el.rowHeightMm),
      merges: clampMerges(merges, r + 1, totalCols),
    });
  };
  return (
    <div className="space-y-2.5 pt-2 border-t border-slate-100">
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
        <label className="block space-y-0.5 sm:col-span-1">
          <span className="block text-[10px] font-semibold text-slate-500">Title</span>
          <input
            type="text"
            value={el.title}
            onChange={(e) => onUpdate({ title: e.target.value })}
            className="w-full px-2 py-1 text-xs border border-slate-300 rounded-lg"
          />
        </label>
        <NumField
          label="Columns"
          value={el.headers.length}
          min={1}
          max={10}
          onChange={(v) => updateColCount(Math.round(v))}
        />
        <NumField
          label="Data Rows"
          value={el.rows}
          min={1}
          max={25}
          onChange={(v) => updateRowCount(Math.round(v))}
        />
        <NumField
          label="Row H (mm)"
          value={el.rowHeightMm}
          min={5}
          max={20}
          step={0.5}
          onChange={(v) => {
            const rh = Math.max(5, Math.min(20, v));
            onUpdate({ rowHeightMm: rh, heightMm: Math.min(250, (el.rows + 1) * rh) });
          }}
        />
      </div>
      <div className="space-y-1">
        <span className="block text-[10px] font-semibold text-slate-500">
          Column Headers (shown in Reference Placement View & optional prompts)
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {el.headers.map((h, i) => (
            <input
              key={i}
              type="text"
              value={h}
              onChange={(e) => {
                const next = [...el.headers];
                next[i] = e.target.value;
                onUpdate({ headers: next });
              }}
              placeholder={`Col ${i + 1}`}
              className="px-2 py-1 text-xs border border-slate-300 rounded-lg"
            />
          ))}
        </div>
      </div>

      {/* Merge Columns & Merge Rows */}
      <div className="space-y-1.5 pt-2 border-t border-slate-100">
        <span className="block text-[10px] font-semibold text-slate-500">
          Merge Columns & Rows
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 items-end">
          <label className="block space-y-0.5">
            <span className="block text-[10px] text-slate-500">Start Row</span>
            <select
              value={mergeRow}
              onChange={(e) => setMergeRow(Number(e.target.value))}
              className="w-full px-1.5 py-1 text-xs border border-slate-300 rounded-lg bg-white"
            >
              <option value={0}>Header</option>
              {Array.from({ length: el.rows }).map((_, ri) => (
                <option key={ri} value={ri + 1}>
                  Row {ri + 1}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-0.5">
            <span className="block text-[10px] text-slate-500">Start Col</span>
            <select
              value={mergeCol}
              onChange={(e) => setMergeCol(Number(e.target.value))}
              className="w-full px-1.5 py-1 text-xs border border-slate-300 rounded-lg bg-white"
            >
              {el.headers.map((_, ci) => (
                <option key={ci} value={ci}>
                  Col {ci + 1}
                </option>
              ))}
            </select>
          </label>
          <NumField
            label="Merge Cols"
            value={mergeColSpan}
            min={1}
            max={Math.max(1, totalCols - mergeCol)}
            onChange={(v) => setMergeColSpan(Math.max(1, Math.round(v)))}
          />
          <NumField
            label="Merge Rows"
            value={mergeRowSpan}
            min={1}
            max={Math.max(1, totalGridRows - mergeRow)}
            onChange={(v) => setMergeRowSpan(Math.max(1, Math.round(v)))}
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              const next = addMergeRegion(
                merges,
                {
                  row: mergeRow,
                  col: mergeCol,
                  colSpan: mergeColSpan,
                  rowSpan: mergeRowSpan,
                },
                totalGridRows,
                totalCols
              );
              onUpdate({ merges: next });
            }}
            className="inline-flex items-center justify-center gap-1 px-2 py-1 text-xs font-semibold rounded-lg bg-navy-900 text-white hover:bg-navy-800"
          >
            <Columns className="w-3 h-3" />
            <Rows className="w-3 h-3" />
            Merge
          </button>
        </div>

        {merges.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {merges.map((m) => (
              <span
                key={m.id}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-[10px] font-mono text-sky-900"
              >
                {m.row === 0 ? 'Hdr' : `R${m.row}`}C{m.col + 1} ({m.colSpan}c×{m.rowSpan}r)
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdate({ merges: removeMergeAt(merges, m.row, m.col) });
                  }}
                  className="text-sky-600 hover:text-red-600"
                  title="Unmerge"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const RuledLinesElementFields: React.FC<{
  el: FreeformRuledLinesElement;
  onUpdate: (patch: Partial<FreeformRuledLinesElement>) => void;
}> = ({ el, onUpdate }) => (
  <div className="space-y-2 pt-2 border-t border-slate-100">
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
      <label className="block space-y-0.5">
        <span className="block text-[10px] font-semibold text-slate-500">Block Label</span>
        <input
          type="text"
          value={el.title}
          onChange={(e) => onUpdate({ title: e.target.value })}
          className="w-full px-2 py-1 text-xs border border-slate-300 rounded-lg"
        />
      </label>
      <NumField
        label="Rows"
        value={el.rows}
        min={1}
        max={30}
        onChange={(v) => {
          const r = Math.max(1, Math.min(30, Math.round(v)));
          onUpdate({ rows: r, heightMm: Math.min(250, r * el.lineSpacingMm + 6) });
        }}
      />
      <NumField
        label="Line Gap (mm)"
        value={el.lineSpacingMm}
        min={4}
        max={18}
        step={0.5}
        onChange={(v) => {
          const sp = Math.max(4, Math.min(18, v));
          onUpdate({ lineSpacingMm: sp, heightMm: Math.min(250, el.rows * sp + 6) });
        }}
      />
    </div>
    <label className="block space-y-0.5">
      <span className="block text-[10px] font-semibold text-slate-500">
        Reference Notes (shown in Reference Placement View)
      </span>
      <textarea
        rows={2}
        value={el.notes}
        onChange={(e) => onUpdate({ notes: e.target.value })}
        placeholder="Optional reference text to preview on these lines..."
        className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
      />
    </label>
  </div>
);

