import React from 'react';
import { DataTable, ReportSection } from '../../types/report';
import { getDefaultGraphGridConfig } from '../../templates/builtInTemplates';
import { getMergeAt } from '../../utils/tableMerges';

interface ReferenceSectionPreviewProps {
  section: ReportSection;
  labDate: string;
}

const ReferenceTableBlock: React.FC<{ table: DataTable }> = ({ table }) => {
  const merges = table.merges ?? [];
  const totalWeight = table.columns.reduce((sum, c) => sum + Math.max(0.5, c.widthWeight || 1), 0);
  return (
  <div className="space-y-1">
    {table.title && (
      <div className="text-[9.5px] font-bold text-slate-900">{table.title}</div>
    )}
    <table className="w-full table-fixed border-collapse text-[8.5px]">
      <colgroup>
        {table.columns.map((col) => (
          <col
            key={col.id}
            style={{
              width: `${(Math.max(0.5, col.widthWeight || 1) / (totalWeight || 1)) * 100}%`,
            }}
          />
        ))}
      </colgroup>
      <tbody>
        <tr className="bg-slate-100/80">
          {table.columns.map((col, ci) => {
            const st = getMergeAt(merges, 0, ci);
            if (st.type === 'covered') return null;
            const colSpan = st.type === 'anchor' ? st.merge.colSpan : 1;
            const rowSpan = st.type === 'anchor' ? st.merge.rowSpan : 1;
            return (
            <th
              key={col.id}
              colSpan={colSpan}
              rowSpan={rowSpan}
              className="border border-slate-700 px-1.5 py-1 text-center font-semibold text-slate-900 align-middle"
            >
              {col.label || 'Col'}
              {col.unit ? <span className="text-slate-600 font-normal"> ({col.unit})</span> : null}
            </th>
            );
          })}
        </tr>
        {table.rows.length === 0 ? (
          <tr>
            <td
              colSpan={Math.max(1, table.columns.length)}
              className="border border-slate-400 px-2 py-2 text-center text-slate-400 italic"
            >
              No rows entered yet
            </td>
          </tr>
        ) : (
          table.rows.slice(0, 14).map((row, ri) => (
            <tr key={ri}>
              {table.columns.map((col, ci) => {
                const st = getMergeAt(merges, ri + 1, ci);
                if (st.type === 'covered') return null;
                const colSpan = st.type === 'anchor' ? st.merge.colSpan : 1;
                const rowSpan = st.type === 'anchor' ? st.merge.rowSpan : 1;
                return (
                <td
                  key={col.id}
                  colSpan={colSpan}
                  rowSpan={rowSpan}
                  className="border border-slate-500 px-1.5 py-0.5 text-center font-mono text-slate-800 align-middle"
                >
                  {row[ci] || '—'}
                </td>
                );
              })}
            </tr>
          ))
        )}
      </tbody>
    </table>
  </div>
  );
};

export const ReferenceSectionPreview: React.FC<ReferenceSectionPreviewProps> = ({
  section,
  labDate,
}) => {
  switch (section.type) {
    case 'observation-sheet':
      return (
        <div className="space-y-3 text-slate-900">
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[8.5px] border-b border-slate-300 pb-1.5">
            <span>
              <strong>Date:</strong> {labDate || '—'}
            </span>
            {section.data.conditions.map((c) => (
              <span key={c.id}>
                <strong>{c.label}:</strong> {c.value || '—'} {c.unit}
              </span>
            ))}
          </div>
          {section.data.tables.map((t) => (
            <ReferenceTableBlock key={t.id} table={t} />
          ))}
          {section.data.notes.trim() && (
            <div className="text-[8.5px] leading-relaxed border-t border-slate-200 pt-1.5">
              <strong>Notes:</strong> {section.data.notes}
            </div>
          )}
        </div>
      );

    case 'specimen-calculation':
      return (
        <div className="space-y-2.5 text-slate-900">
          {section.data.description.trim() && (
            <p className="text-[9px] text-slate-700 leading-relaxed">
              {section.data.description}
            </p>
          )}
          {section.data.steps.length === 0 ? (
            <p className="text-[9px] text-slate-400 italic">No specimen steps entered yet.</p>
          ) : (
            section.data.steps.map((step, i) => (
              <div key={step.id} className="border border-slate-400 rounded p-2 space-y-1">
                <div className="text-[9.5px] font-bold text-slate-900">
                  {i + 1}. {step.title || `Calculation Step ${i + 1}`}
                </div>
                {step.formulaLatex && (
                  <div className="text-[8.5px] font-mono text-slate-800">
                    Formula: {step.formulaLatex}
                  </div>
                )}
                {step.substitutionLatex && (
                  <div className="text-[8.5px] font-mono text-slate-700">
                    Substitution: {step.substitutionLatex}
                  </div>
                )}
                {(step.resultValue || step.resultUnit) && (
                  <div className="text-[9px] font-bold text-navy-900">
                    Result: {step.resultValue} {step.resultUnit}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      );

    case 'tabulation':
      return (
        <div className="space-y-3 text-slate-900">
          {section.data.tables.length === 0 ? (
            <p className="text-[9px] text-slate-400 italic">No tables added yet.</p>
          ) : (
            section.data.tables.map((t) => <ReferenceTableBlock key={t.id} table={t} />)
          )}
        </div>
      );

    case 'graphs': {
      const graph = section.data.graphs[0];
      if (!graph) {
        return <p className="text-[9px] text-slate-400 italic">No graph configured yet.</p>;
      }
      const gc = graph.gridConfig ?? getDefaultGraphGridConfig();
      const allPts = graph.series.flatMap((s) =>
        s.points
          .map((p) => ({ x: parseFloat(p.x), y: parseFloat(p.y) }))
          .filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y))
      );
      const minX = allPts.length ? Math.min(0, ...allPts.map((p) => p.x)) : 0;
      const maxX = allPts.length ? Math.max(1, ...allPts.map((p) => p.x)) : 10;
      const minY = allPts.length ? Math.min(0, ...allPts.map((p) => p.y)) : 0;
      const maxY = allPts.length ? Math.max(1, ...allPts.map((p) => p.y)) : 10;
      const spanX = maxX - minX || 1;
      const spanY = maxY - minY || 1;

      const W = 160;
      const H = Math.min(180, Math.max(90, (gc.squaresY / Math.max(1, gc.squaresX)) * W));
      const padL = 18;
      const padB = 14;
      const padT = 8;
      const padR = 6;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;

      return (
        <div className="space-y-1.5 text-slate-900">
          <div className="text-center text-[9.5px] font-bold">
            {graph.title || 'Experimental Graph'}
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block border border-slate-300 bg-white">
            {/* Grid */}
            {Array.from({ length: gc.squaresX + 1 }).map((_, c) => {
              const x = padL + (c / gc.squaresX) * plotW;
              return (
                <line
                  key={`x-${c}`}
                  x1={x}
                  y1={padT}
                  x2={x}
                  y2={padT + plotH}
                  stroke="#cbd5e1"
                  strokeWidth={0.35}
                />
              );
            })}
            {Array.from({ length: gc.squaresY + 1 }).map((_, r) => {
              const y = padT + (r / gc.squaresY) * plotH;
              return (
                <line
                  key={`y-${r}`}
                  x1={padL}
                  y1={y}
                  x2={padL + plotW}
                  y2={y}
                  stroke="#cbd5e1"
                  strokeWidth={0.35}
                />
              );
            })}
            {/* Axes */}
            <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke="#0f172a" strokeWidth={0.7} />
            <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#0f172a" strokeWidth={0.7} />
            {/* Plotted Series */}
            {graph.series.map((s) => {
              const pts = s.points
                .map((p) => ({ x: parseFloat(p.x), y: parseFloat(p.y) }))
                .filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
              if (pts.length === 0) return null;
              const mapped = pts.map((p) => ({
                sx: padL + ((p.x - minX) / spanX) * plotW,
                sy: padT + plotH - ((p.y - minY) / spanY) * plotH,
              }));
              const polyline = mapped.map((m) => `${m.sx},${m.sy}`).join(' ');
              return (
                <g key={s.id}>
                  {s.showLine && mapped.length > 1 && (
                    <polyline
                      points={polyline}
                      fill="none"
                      stroke={s.color || '#0284c7'}
                      strokeWidth={0.8}
                      strokeDasharray={s.dashed ? '2,1.5' : undefined}
                    />
                  )}
                  {mapped.map((m, idx) => (
                    <circle key={idx} cx={m.sx} cy={m.sy} r={1.3} fill={s.color || '#0284c7'} />
                  ))}
                </g>
              );
            })}
            {/* Axis labels */}
            <text x={padL + plotW / 2} y={H - 3} textAnchor="middle" fontSize={3.2} fill="#0f172a">
              {graph.xAxisLabel} {graph.xAxisUnit ? `(${graph.xAxisUnit})` : ''}
            </text>
            <text
              x={5}
              y={padT + plotH / 2}
              textAnchor="middle"
              fontSize={3.2}
              fill="#0f172a"
              transform={`rotate(-90 5 ${padT + plotH / 2})`}
            >
              {graph.yAxisLabel} {graph.yAxisUnit ? `(${graph.yAxisUnit})` : ''}
            </text>
          </svg>
          {graph.caption && (
            <div className="text-center text-[8px] text-slate-600 italic">{graph.caption}</div>
          )}
        </div>
      );
    }

    case 'calculations':
      return (
        <div className="space-y-2.5 text-slate-900">
          {section.data.introduction.trim() && (
            <p className="text-[9px] text-slate-700 leading-relaxed">{section.data.introduction}</p>
          )}
          {section.data.steps.length === 0 ? (
            <p className="text-[9px] text-slate-400 italic">No calculation steps entered yet.</p>
          ) : (
            section.data.steps.map((step, i) => (
              <div key={step.id} className="border-b border-slate-300 pb-2 space-y-0.5">
                <div className="text-[9.5px] font-bold">
                  {i + 1}. {step.title || `Calculation ${i + 1}`}
                </div>
                {step.formulaLatex && (
                  <div className="text-[8.5px] font-mono text-slate-800">{step.formulaLatex}</div>
                )}
                {step.substitutionLatex && (
                  <div className="text-[8.5px] font-mono text-slate-700">
                    = {step.substitutionLatex}
                  </div>
                )}
                {(step.resultValue || step.resultUnit) && (
                  <div className="text-[9px] font-bold text-navy-900">
                    = {step.resultValue} {step.resultUnit}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      );

    case 'results':
      return (
        <div className="space-y-2.5 text-slate-900">
          {section.data.summaryStatements.filter((s) => s.trim()).length > 0 && (
            <ul className="list-disc pl-4 space-y-1 text-[9px]">
              {section.data.summaryStatements
                .filter((s) => s.trim())
                .map((stmt, i) => (
                  <li key={i}>{stmt}</li>
                ))}
            </ul>
          )}
          {section.data.comparisonRows.some(
            (r) => r.parameter || r.experimental || r.theoretical
          ) && (
            <table className="w-full border-collapse text-[8.5px]">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-700 px-1.5 py-1">Parameter</th>
                  <th className="border border-slate-700 px-1.5 py-1">Experimental</th>
                  <th className="border border-slate-700 px-1.5 py-1">Theoretical</th>
                  <th className="border border-slate-700 px-1.5 py-1">Unit</th>
                </tr>
              </thead>
              <tbody>
                {section.data.comparisonRows.map((r) => (
                  <tr key={r.id}>
                    <td className="border border-slate-500 px-1.5 py-0.5">{r.parameter || '—'}</td>
                    <td className="border border-slate-500 px-1.5 py-0.5 text-center font-mono">
                      {r.experimental || '—'}
                    </td>
                    <td className="border border-slate-500 px-1.5 py-0.5 text-center font-mono">
                      {r.theoretical || '—'}
                    </td>
                    <td className="border border-slate-500 px-1.5 py-0.5 text-center">{r.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {section.data.tables.map((t) => (
            <ReferenceTableBlock key={t.id} table={t} />
          ))}
        </div>
      );

    case 'discussion':
      return (
        <div className="space-y-2.5 text-slate-900">
          {section.data.items.map((item, i) => (
            <div key={item.id} className="space-y-0.5 border-b border-slate-200 pb-2">
              <div className="text-[9px] font-bold">
                Q{i + 1}: {item.question || `Discussion Question ${i + 1}`}
              </div>
              <div className="text-[8.5px] leading-relaxed text-slate-800 whitespace-pre-wrap">
                {item.answer || <span className="text-slate-400 italic">No answer entered yet</span>}
              </div>
              {item.errorAnalysis?.trim() && (
                <div className="text-[8px] text-slate-600">
                  <strong>Error Analysis:</strong> {item.errorAnalysis}
                </div>
              )}
            </div>
          ))}
          {section.data.conclusion.trim() && (
            <div className="text-[8.5px] leading-relaxed pt-1">
              <strong>Conclusion:</strong> {section.data.conclusion}
            </div>
          )}
        </div>
      );

    case 'references':
      return (
        <div className="space-y-2 text-slate-900">
          <div className="text-[8px] uppercase tracking-wider text-slate-500 font-semibold">
            Format: {section.data.style.toUpperCase()}
          </div>
          {section.data.entries.length === 0 ? (
            <p className="text-[9px] text-slate-400 italic">No references added yet.</p>
          ) : (
            <ol className="space-y-1.5 text-[8.5px] leading-relaxed">
              {section.data.entries.map((ref, i) => (
                <li key={ref.id} className="flex gap-1.5">
                  <span className="font-mono font-semibold text-slate-700 shrink-0">[{i + 1}]</span>
                  <span>
                    {ref.authors ? `${ref.authors}, ` : ''}
                    <em>{ref.title || 'Untitled'}</em>
                    {ref.source ? `, ${ref.source}` : ''}
                    {ref.year ? ` (${ref.year})` : ''}
                    {ref.pages ? `, pp. ${ref.pages}` : ''}.
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>
      );

    case 'scratch':
      return (
        <div className="space-y-2 text-slate-900">
          {section.data.subtitle.trim() && (
            <div className="text-[9.5px] font-semibold text-slate-800">{section.data.subtitle}</div>
          )}
          {section.data.notes.trim() && (
            <div className="text-[8.5px] leading-relaxed whitespace-pre-wrap text-slate-800">
              {section.data.notes}
            </div>
          )}
        </div>
      );

    case 'lab-sheets':
    case 'coursework-submission':
    case 'custom':
      return (
        <div className="space-y-2 text-slate-900">
          {section.data.subtitle.trim() && (
            <div className="text-[9.5px] font-semibold text-slate-800">{section.data.subtitle}</div>
          )}
          {section.data.notes.trim() && (
            <div className="text-[8.5px] leading-relaxed whitespace-pre-wrap text-slate-800">
              {section.data.notes}
            </div>
          )}
          {section.data.checklist.length > 0 && (
            <ul className="space-y-1 text-[8.5px] pt-1">
              {section.data.checklist.map((item) => (
                <li key={item.id} className="flex items-center gap-1.5">
                  <span className="font-mono">{item.checked ? '[x]' : '[ ]'}</span>
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      );

    default:
      return null;
  }
};
