import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { ComparisonRow, DataTable, ResultsData } from '../../../types/report';
import { uid } from '../../../templates/builtInTemplates';
import { calculatePercentDifference } from '../../../utils/reportHelpers';
import { EditableDataTable } from '../../common/EditableDataTable';

interface ResultsEditorProps {
  data: ResultsData;
  onChange: (data: ResultsData) => void;
}

export const ResultsEditor: React.FC<ResultsEditorProps> = ({ data, onChange }) => {
  const addComparisonRow = () => {
    const row: ComparisonRow = {
      id: uid('cmp'),
      parameter: '',
      experimental: '',
      theoretical: '',
      unit: '',
    };
    onChange({ ...data, comparisonRows: [...data.comparisonRows, row] });
  };

  const updateComparisonRow = (id: string, patch: Partial<ComparisonRow>) => {
    onChange({
      ...data,
      comparisonRows: data.comparisonRows.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    });
  };

  const deleteComparisonRow = (id: string) => {
    onChange({
      ...data,
      comparisonRows: data.comparisonRows.filter((r) => r.id !== id),
    });
  };

  const addStatement = () => {
    onChange({ ...data, summaryStatements: [...data.summaryStatements, ''] });
  };

  const updateStatement = (idx: number, val: string) => {
    onChange({
      ...data,
      summaryStatements: data.summaryStatements.map((s, i) => (i === idx ? val : s)),
    });
  };

  const deleteStatement = (idx: number) => {
    onChange({
      ...data,
      summaryStatements: data.summaryStatements.filter((_, i) => i !== idx),
    });
  };

  const addResultTable = () => {
    const tbl: DataTable = {
      id: uid('tbl'),
      title: `Result Table ${data.tables.length + 1}`,
      columns: [
        { id: uid('col'), label: 'Member / Item', unit: '', group: 'none', widthWeight: 1.4 },
        { id: uid('col'), label: 'Calculated Value', unit: '', group: 'none', widthWeight: 1.2 },
        { id: uid('col'), label: 'Remarks', unit: '', group: 'none', widthWeight: 1.4 },
      ],
      rows: [['', '', '']],
    };
    onChange({ ...data, tables: [...data.tables, tbl] });
  };

  return (
    <div className="space-y-5">
      {/* Experimental vs Theoretical Comparison */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Experimental vs. Theoretical Comparison
            </h3>
            <p className="text-[11px] text-slate-500">
              Percentage difference is automatically computed only when you provide both numeric
              values.
            </p>
          </div>
          <button
            type="button"
            onClick={addComparisonRow}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Row
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-y border-slate-200 text-slate-600 text-left">
                <th className="py-2 px-2 font-semibold">Parameter</th>
                <th className="py-2 px-2 font-semibold">Experimental</th>
                <th className="py-2 px-2 font-semibold">Theoretical</th>
                <th className="py-2 px-2 font-semibold w-20">Unit</th>
                <th className="py-2 px-2 font-semibold w-24">% Diff</th>
                <th className="w-8" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.comparisonRows.map((row) => {
                const diff = calculatePercentDifference(row.experimental, row.theoretical);
                return (
                  <tr key={row.id}>
                    <td className="p-1.5">
                      <input
                        type="text"
                        value={row.parameter}
                        onChange={(e) =>
                          updateComparisonRow(row.id, { parameter: e.target.value })
                        }
                        placeholder="e.g., Max Joint Deflection"
                        className="w-full px-2 py-1 border border-slate-300 rounded"
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        type="text"
                        value={row.experimental}
                        onChange={(e) =>
                          updateComparisonRow(row.id, { experimental: e.target.value })
                        }
                        placeholder="0.00"
                        className="w-full px-2 py-1 font-mono border border-slate-300 rounded"
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        type="text"
                        value={row.theoretical}
                        onChange={(e) =>
                          updateComparisonRow(row.id, { theoretical: e.target.value })
                        }
                        placeholder="0.00"
                        className="w-full px-2 py-1 font-mono border border-slate-300 rounded"
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        type="text"
                        value={row.unit}
                        onChange={(e) => updateComparisonRow(row.id, { unit: e.target.value })}
                        placeholder="mm"
                        className="w-full px-2 py-1 font-mono border border-slate-300 rounded"
                      />
                    </td>
                    <td className="p-1.5 font-mono text-slate-700 font-semibold">
                      {diff ?? '—'}
                    </td>
                    <td className="p-1 text-center">
                      <button
                        type="button"
                        onClick={() => deleteComparisonRow(row.id)}
                        className="p-1 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Additional Result Tables */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Additional Result Tables (Optional)
          </h3>
          <button
            type="button"
            onClick={addResultTable}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-navy-900 bg-slate-100 hover:bg-slate-200 rounded-lg"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Result Table
          </button>
        </div>
        {data.tables.map((tbl, idx) => (
          <EditableDataTable
            key={tbl.id}
            table={tbl}
            onChange={(updated) =>
              onChange({
                ...data,
                tables: data.tables.map((t, i) => (i === idx ? updated : t)),
              })
            }
            onDelete={() =>
              onChange({
                ...data,
                tables: data.tables.filter((_, i) => i !== idx),
              })
            }
            canDelete
            allowGrouping={false}
          />
        ))}
      </div>

      {/* Concise Result Statements */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Summary Result Statements
          </h3>
          <button
            type="button"
            onClick={addStatement}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Statement
          </button>
        </div>

        <div className="space-y-2">
          {data.summaryStatements.map((stmt, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <span className="mt-2 text-xs font-mono text-slate-400">{idx + 1}.</span>
              <textarea
                rows={2}
                value={stmt}
                onChange={(e) => updateStatement(idx, e.target.value)}
                placeholder="State a concise, objective experimental result with its unit..."
                className="flex-1 px-3 py-1.5 text-xs sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
              {data.summaryStatements.length > 1 && (
                <button
                  type="button"
                  onClick={() => deleteStatement(idx)}
                  className="mt-1.5 p-1 text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
