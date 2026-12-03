import React, { useRef, useState } from 'react';
import {
  ArrowUpRight,
  Circle,
  Minus,
  Pencil,
  Square,
  Trash2,
  Undo2,
} from 'lucide-react';
import {
  DrawingStroke,
  DrawingToolKind,
  FreeformDrawingElement,
} from '../../../types/report';

interface DrawingPadEditorProps {
  el: FreeformDrawingElement;
  onUpdate: (patch: Partial<FreeformDrawingElement>) => void;
}

const TOOLS: { id: DrawingToolKind; label: string; icon: React.ReactNode }[] = [
  { id: 'pen', label: 'Pen', icon: <Pencil className="w-3.5 h-3.5" /> },
  { id: 'line', label: 'Line', icon: <Minus className="w-3.5 h-3.5" /> },
  { id: 'arrow', label: 'Arrow', icon: <ArrowUpRight className="w-3.5 h-3.5" /> },
  { id: 'rect', label: 'Box', icon: <Square className="w-3.5 h-3.5" /> },
  { id: 'ellipse', label: 'Circle', icon: <Circle className="w-3.5 h-3.5" /> },
];

export const DrawingPadEditor: React.FC<DrawingPadEditorProps> = ({ el, onUpdate }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [tool, setTool] = useState<DrawingToolKind>('pen');
  const [strokeWidthMm, setStrokeWidthMm] = useState<number>(0.45);
  const [dashed, setDashed] = useState<boolean>(false);
  const [draft, setDraft] = useState<DrawingStroke | null>(null);

  const getNormPt = (e: React.PointerEvent<SVGSVGElement>): [number, number] => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return [0, 0];
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    return [Number(nx.toFixed(4)), Number(ny.toFixed(4))];
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.stopPropagation();
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getNormPt(e);
    setDraft({
      id: `stk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
      tool,
      points: [pt, pt],
      strokeWidthMm,
      dashed,
    });
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draft) return;
    e.stopPropagation();
    const pt = getNormPt(e);
    if (draft.tool === 'pen') {
      const last = draft.points[draft.points.length - 1];
      if (last && Math.hypot(pt[0] - last[0], pt[1] - last[1]) < 0.006) return;
      setDraft({ ...draft, points: [...draft.points, pt] });
    } else {
      setDraft({ ...draft, points: [draft.points[0], pt] });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draft) return;
    e.stopPropagation();
    onUpdate({ strokes: [...el.strokes, draft] });
    setDraft(null);
  };

  const allStrokes = draft ? [...el.strokes, draft] : el.strokes;
  const w = Math.max(20, el.widthMm);
  const h = Math.max(20, el.heightMm);

  return (
    <div
      className="space-y-2.5 pt-2 border-t border-slate-100"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <input
          type="text"
          value={el.title}
          onChange={(e) => onUpdate({ title: e.target.value })}
          placeholder="Diagram title (optional)"
          className="flex-1 min-w-[140px] px-2.5 py-1 text-xs border border-slate-300 rounded-lg"
        />
        <div className="flex items-center gap-3">
          <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={el.showBorder}
              onChange={(e) => onUpdate({ showBorder: e.target.checked })}
              className="rounded border-slate-300"
            />
            Frame
          </label>
          <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={el.showGrid}
              onChange={(e) => onUpdate({ showGrid: e.target.checked })}
              className="rounded border-slate-300"
            />
            5 mm Grid
          </label>
        </div>
      </div>

      {/* Drawing Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg p-1.5">
        <div className="flex items-center gap-1">
          {TOOLS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTool(t.id)}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                tool === t.id
                  ? 'bg-navy-900 text-white'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
              title={t.label}
            >
              {t.icon}
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <select
            value={strokeWidthMm}
            onChange={(e) => setStrokeWidthMm(Number(e.target.value))}
            className="px-1.5 py-1 text-[11px] font-mono border border-slate-300 rounded bg-white"
            title="Stroke width (mm)"
          >
            <option value={0.25}>0.25 mm</option>
            <option value={0.45}>0.45 mm</option>
            <option value={0.75}>0.75 mm</option>
            <option value={1.2}>1.20 mm</option>
          </select>
          <label className="inline-flex items-center gap-1 text-[11px] text-slate-600 cursor-pointer px-1">
            <input
              type="checkbox"
              checked={dashed}
              onChange={(e) => setDashed(e.target.checked)}
              className="rounded border-slate-300"
            />
            Dash
          </label>
          <button
            type="button"
            disabled={el.strokes.length === 0}
            onClick={() => onUpdate({ strokes: el.strokes.slice(0, -1) })}
            className="p-1 rounded border border-slate-200 bg-white text-slate-600 hover:text-navy-900 disabled:opacity-40"
            title="Undo last stroke"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={el.strokes.length === 0}
            onClick={() => onUpdate({ strokes: [] })}
            className="p-1 rounded border border-slate-200 bg-white text-slate-600 hover:text-red-600 disabled:opacity-40"
            title="Clear drawing"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive Sketch Pad */}
      <div className="rounded-lg border border-slate-300 bg-white overflow-hidden">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${w} ${h}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className="w-full h-44 block cursor-crosshair touch-none bg-white"
        >
          {el.showGrid && (
            <g>
              {Array.from({ length: Math.floor(w / 5) + 1 }).map((_, i) => (
                <line
                  key={`gv-${i}`}
                  x1={i * 5}
                  y1={0}
                  x2={i * 5}
                  y2={h}
                  stroke="#0284c7"
                  strokeOpacity={i % 5 === 0 ? 0.16 : 0.07}
                  strokeWidth={0.2}
                />
              ))}
              {Array.from({ length: Math.floor(h / 5) + 1 }).map((_, j) => (
                <line
                  key={`gh-${j}`}
                  x1={0}
                  y1={j * 5}
                  x2={w}
                  y2={j * 5}
                  stroke="#0284c7"
                  strokeOpacity={j % 5 === 0 ? 0.16 : 0.07}
                  strokeWidth={0.2}
                />
              ))}
            </g>
          )}
          {allStrokes.map((s) => renderSvgDrawingStroke(s, w, h, '#0f172a'))}
        </svg>
      </div>
      <p className="text-[10px] text-slate-500">
        Draw directly inside the pad above (supports pen, straight lines, vector arrows, boxes, and
        circles). Drag or rotate the diagram on the right-hand A4 preview.
      </p>
    </div>
  );
};

export function renderSvgDrawingStroke(
  s: DrawingStroke,
  wMm: number,
  hMm: number,
  color: string
): React.ReactNode {
  if (s.points.length < 2) return null;
  const dash = s.dashed ? '2,1.5' : undefined;
  const sw = Math.max(0.2, s.strokeWidthMm);
  const p0 = s.points[0];
  const pLast = s.points[s.points.length - 1];
  const x1 = p0[0] * wMm;
  const y1 = p0[1] * hMm;
  const x2 = pLast[0] * wMm;
  const y2 = pLast[1] * hMm;

  if (s.tool === 'pen') {
    const pts = s.points.map(([nx, ny]) => `${(nx * wMm).toFixed(2)},${(ny * hMm).toFixed(2)}`).join(' ');
    return (
      <polyline
        key={s.id}
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth={sw}
        strokeDasharray={dash}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  }

  if (s.tool === 'line') {
    return (
      <line
        key={s.id}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={color}
        strokeWidth={sw}
        strokeDasharray={dash}
        strokeLinecap="round"
      />
    );
  }

  if (s.tool === 'arrow') {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const headLen = Math.max(2.5, sw * 5.5);
    const ax1 = x2 - headLen * Math.cos(angle - Math.PI / 6);
    const ay1 = y2 - headLen * Math.sin(angle - Math.PI / 6);
    const ax2 = x2 - headLen * Math.cos(angle + Math.PI / 6);
    const ay2 = y2 - headLen * Math.sin(angle + Math.PI / 6);
    return (
      <g key={s.id}>
        <line
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke={color}
          strokeWidth={sw}
          strokeDasharray={dash}
          strokeLinecap="round"
        />
        <polyline
          points={`${ax1.toFixed(2)},${ay1.toFixed(2)} ${x2.toFixed(2)},${y2.toFixed(2)} ${ax2.toFixed(2)},${ay2.toFixed(2)}`}
          fill="none"
          stroke={color}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    );
  }

  if (s.tool === 'rect') {
    const rx = Math.min(x1, x2);
    const ry = Math.min(y1, y2);
    const rw = Math.abs(x2 - x1);
    const rh = Math.abs(y2 - y1);
    return (
      <rect
        key={s.id}
        x={rx}
        y={ry}
        width={rw}
        height={rh}
        fill="none"
        stroke={color}
        strokeWidth={sw}
        strokeDasharray={dash}
      />
    );
  }

  // ellipse
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2;
  const rx = Math.abs(x2 - x1) / 2;
  const ry = Math.abs(y2 - y1) / 2;
  return (
    <ellipse
      key={s.id}
      cx={cx}
      cy={cy}
      rx={rx}
      ry={ry}
      fill="none"
      stroke={color}
      strokeWidth={sw}
      strokeDasharray={dash}
    />
  );
}
