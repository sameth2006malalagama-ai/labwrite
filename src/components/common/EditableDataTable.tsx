import React from 'react';
import { Copy, Plus, Trash2 } from 'lucide-react';
import { DataTable, TableColumn } from '../../types/report';
import { uid } from '../../templates/builtInTemplates';

interface EditableDataTableProps {
  table: DataTable;
  onChange: (updated: DataTable) => void;
  onDuplicate?: () => void;
  onDelete?: () => void;
  canDelete?: boolean;
  allowGrouping?: boolean;
}

export const EditableDataTable: React.FC<EditableDataTableProps> = ({
  table,
  onChange,
  onDuplicate,
  onDelete,
  canDelete = false,
  allowGrouping = true,
}) => {
  const updateColumn = (colIdx: number, patch: Partial<TableColumn>) => {
    const columns = table.columns.map((c, i) => (i === colIdx ? { ...c, ...patch } : c));
    onChange({ ...table, columns });
  };

  const addColumn = () => {
    const newCol: TableColumn = {
      id: uid('col'),
      label: `Column ${table.columns.length + 1}`,
      unit: '',
      group: 'none',
      widthWeight: 1.2,
    };
    onChange({
      ...table,
      columns: [...table.columns, newCol],
      rows: table.rows.map((r) => [...r, '']),
    });
  };

  const removeColumn = (colIdx: number) => {
    if (table.columns.length <= 1) return;
    onChange({
      ...table,
      columns: table.columns.filter((_, i) => i !== colIdx),
      rows: table.rows.map((r) => r.filter((_, i) => i !== colIdx)),
    });
  };

  const addRow = () => {
    onChange({
      ...table,
      rows: [...table.rows, table.columns.map(() => '')],
    });
  };

  const removeRow = (rowIdx: number) => {
    if (table.rows.length <= 1) return;
    onChange({
      ...table,
      rows: table.rows.filter((_, i) => i !== rowIdx),
    });
  };

  const updateCell = (rowIdx: number, colIdx: number, value: string) => {
    const rows = table.rows.map((r, ri) =>
      ri === rowIdx ? r.map((c, ci) => (ci === colIdx ? value : c)) : r
    );
    onChange({ ...table, rows });
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
      {/* Table Header Bar */}
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <input
          type="text"
          value={table.title}
          onChange={(e) => onChange({ ...table, title: e.target.value })}
          placeholder="Table Title (e.g., Table 1: Load vs Deflection)"
          className="flex-1 min-w-[200px] bg-white px-2.5 py-1.5 text-xs font-semibold text-navy-900 border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
        />
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={addColumn}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100"
          >
            <Plus className="w-3 h-3" />
            Column
          </button>
          <button
            type="button"
            onClick={addRow}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100"
          >
            <Plus className="w-3 h-3" />
            Row
          </button>
          {onDuplicate && (
            <button
              type="button"
              onClick={onDuplicate}
              className="p-1.5 text-slate-500 hover:text-navy-900 hover:bg-slate-200/70 rounded-lg"
              title="Duplicate table"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
          )}
          {canDelete && onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
              title="Delete table"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Column Setup & Data Grid */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50/70 border-b border-slate-200">
              <th className="w-8 px-2 py-2 text-[10px] text-slate-400 font-medium text-center border-r border-slate-200">
                #
              </th>
              {table.columns.map((col, colIdx) => (
                <th
                  key={col.id}
                  className="p-2 border-r border-slate-200 align-top min-w-[130px]"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1">
                      <input
                        type="text"
                        value={col.label}
                        onChange={(e) => updateColumn(colIdx, { label: e.target.value })}
                        placeholder="Heading"
                        className="w-full px-2 py-1 text-xs font-semibold text-navy-900 bg-white border border-slate-300 rounded"
                      />
                      {table.columns.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeColumn(colIdx)}
                          className="p-1 text-slate-400 hover:text-red-600 rounded"
                          title="Remove column"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <input
                        type="text"
                        value={col.unit}
                        onChange={(e) => updateColumn(colIdx, { unit: e.target.value })}
                        placeholder="Unit (e.g. mm)"
                        className="w-20 px-1.5 py-0.5 text-[11px] font-mono bg-white border border-slate-200 rounded text-slate-600"
                      />
                      {allowGrouping && (
                        <select
                          value={col.group ?? 'none'}
                          onChange={(e) =>
                            updateColumn(colIdx, {
                              group: e.target.value as TableColumn['group'],
                            })
                          }
                          className="flex-1 px-1 py-0.5 text-[10px] bg-white border border-slate-200 rounded text-slate-600"
                          title="Loading/Unloading group"
                        >
                          <option value="none">No Group</option>
                          <option value="loading">Loading</option>
                          <option value="unloading">Unloading</option>
                        </select>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                      <span>Width</span>
                      <input
                        type="range"
                        min={0.6}
                        max={3}
                        step={0.2}
                        value={col.widthWeight}
                        onChange={(e) =>
                          updateColumn(colIdx, { widthWeight: Number(e.target.value) })
                        }
                        className="flex-1 h-1 accent-navy-900"
                      />
                    </div>
                  </div>
                </th>
              ))}
              <th className="w-8" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {table.rows.map((row, rowIdx) => (
              <tr key={rowIdx} className="hover:bg-slate-50/50">
                <td className="px-2 py-1.5 text-center text-[11px] text-slate-400 font-mono border-r border-slate-200">
                  {rowIdx + 1}
                </td>
                {table.columns.map((col, colIdx) => (
                  <td key={col.id} className="p-1 border-r border-slate-200">
                    <input
                      type="text"
                      value={row[colIdx] ?? ''}
                      onChange={(e) => updateCell(rowIdx, colIdx, e.target.value)}
                      placeholder="—"
                      className="w-full px-2 py-1 text-xs font-mono text-slate-800 bg-transparent focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 rounded"
                    />
                  </td>
                ))}
                <td className="px-1 text-center">
                  {table.rows.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeRow(rowIdx)}
                      className="p-1 text-slate-300 hover:text-red-600 rounded"
                      title="Delete row"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
