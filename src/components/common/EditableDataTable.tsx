import React, { useState } from 'react';
import { Columns, Copy, Plus, Rows, Split, Trash2 } from 'lucide-react';
import { DataTable, TableColumn } from '../../types/report';
import { uid } from '../../templates/builtInTemplates';
import {
  addMergeRegion,
  clampMerges,
  getMergeAt,
  removeMergeAt,
} from '../../utils/tableMerges';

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
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const totalGridRows = table.rows.length + 1;
  const totalCols = table.columns.length;
  const merges = table.merges ?? [];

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
    const nextCols = table.columns.length - 1;
    onChange({
      ...table,
      columns: table.columns.filter((_, i) => i !== colIdx),
      rows: table.rows.map((r) => r.filter((_, i) => i !== colIdx)),
      merges: clampMerges(merges, totalGridRows, nextCols),
    });
    setSelectedCell(null);
  };

  const addRow = () => {
    onChange({
      ...table,
      rows: [...table.rows, table.columns.map(() => '')],
    });
  };

  const removeRow = (rowIdx: number) => {
    if (table.rows.length <= 1) return;
    const nextGridRows = table.rows.length;
    onChange({
      ...table,
      rows: table.rows.filter((_, i) => i !== rowIdx),
      merges: clampMerges(merges, nextGridRows, totalCols),
    });
    setSelectedCell(null);
  };

  const updateCell = (rowIdx: number, colIdx: number, value: string) => {
    const rows = table.rows.map((r, ri) =>
      ri === rowIdx ? r.map((c, ci) => (ci === colIdx ? value : c)) : r
    );
    onChange({ ...table, rows });
  };

  const selectedStatus = selectedCell
    ? getMergeAt(merges, selectedCell.row, selectedCell.col)
    : null;
  const activeAnchor =
    selectedCell && selectedStatus
      ? selectedStatus.type === 'anchor'
        ? selectedStatus.merge
        : { row: selectedCell.row, col: selectedCell.col, rowSpan: 1, colSpan: 1 }
      : null;

  const canMergeRight = Boolean(
    activeAnchor && activeAnchor.col + activeAnchor.colSpan < totalCols
  );
  const canMergeDown = Boolean(
    activeAnchor && activeAnchor.row + activeAnchor.rowSpan < totalGridRows
  );
  const canUnmerge = Boolean(selectedStatus && selectedStatus.type !== 'normal');

  const handleMergeRight = () => {
    if (!activeAnchor || !canMergeRight) return;
    const nextMerges = addMergeRegion(
      merges,
      {
        row: activeAnchor.row,
        col: activeAnchor.col,
        rowSpan: activeAnchor.rowSpan,
        colSpan: activeAnchor.colSpan + 1,
      },
      totalGridRows,
      totalCols
    );
    onChange({ ...table, merges: nextMerges });
  };

  const handleMergeDown = () => {
    if (!activeAnchor || !canMergeDown) return;
    const nextMerges = addMergeRegion(
      merges,
      {
        row: activeAnchor.row,
        col: activeAnchor.col,
        rowSpan: activeAnchor.rowSpan + 1,
        colSpan: activeAnchor.colSpan,
      },
      totalGridRows,
      totalCols
    );
    onChange({ ...table, merges: nextMerges });
  };

  const handleUnmerge = () => {
    if (!selectedCell || !canUnmerge) return;
    onChange({
      ...table,
      merges: removeMergeAt(merges, selectedCell.row, selectedCell.col),
    });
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

      {/* Merge Columns / Merge Rows Toolbar */}
      <div className="px-4 py-2 bg-slate-50/60 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <span className="text-slate-500">
          {selectedCell
            ? `Selected: ${selectedCell.row === 0 ? 'Header' : `Row ${selectedCell.row}`}, Col ${selectedCell.col + 1}${
                activeAnchor && (activeAnchor.colSpan > 1 || activeAnchor.rowSpan > 1)
                  ? ` (${activeAnchor.colSpan}×${activeAnchor.rowSpan} merged)`
                  : ''
              }`
            : 'Click any header or data cell to merge columns or rows'}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!canMergeRight}
            onClick={handleMergeRight}
            className="inline-flex items-center gap-1 px-2 py-1 font-medium rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
            title="Merge selected cell with the column to its right"
          >
            <Columns className="w-3 h-3 text-sky-600" />
            Merge Columns
          </button>
          <button
            type="button"
            disabled={!canMergeDown}
            onClick={handleMergeDown}
            className="inline-flex items-center gap-1 px-2 py-1 font-medium rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
            title="Merge selected data cell with the row below it"
          >
            <Rows className="w-3 h-3 text-sky-600" />
            Merge Rows
          </button>
          <button
            type="button"
            disabled={!canUnmerge}
            onClick={handleUnmerge}
            className="inline-flex items-center gap-1 px-2 py-1 font-medium rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-red-50 hover:text-red-700 hover:border-red-200 disabled:opacity-40 disabled:cursor-not-allowed"
            title="Split selected merged cell back into individual cells"
          >
            <Split className="w-3 h-3" />
            Unmerge
          </button>
        </div>
      </div>

      {/* Column Setup & Data Grid */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <tbody className="divide-y divide-slate-100">
            <tr className="bg-slate-50/70 border-b border-slate-200">
              <th className="w-8 px-2 py-2 text-[10px] text-slate-400 font-medium text-center border-r border-slate-200">
                #
              </th>
              {table.columns.map((col, colIdx) => {
                const status = getMergeAt(merges, 0, colIdx);
                if (status.type === 'covered') return null;
                const colSpan = status.type === 'anchor' ? status.merge.colSpan : 1;
                const rowSpan = status.type === 'anchor' ? status.merge.rowSpan : 1;
                const isSel = selectedCell?.row === 0 && selectedCell?.col === colIdx;
                return (
                <th
                  key={col.id}
                  colSpan={colSpan}
                  rowSpan={rowSpan}
                  onClick={() => setSelectedCell({ row: 0, col: colIdx })}
                  className={`p-2 border-r border-slate-200 align-top min-w-[130px] cursor-pointer transition-colors ${
                    isSel ? 'bg-sky-50/80 ring-2 ring-inset ring-sky-400' : ''
                  }`}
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
                );
              })}
              <th className="w-8" />
            </tr>
            {table.rows.map((row, rowIdx) => (
              <tr key={rowIdx} className="hover:bg-slate-50/50">
                <td className="px-2 py-1.5 text-center text-[11px] text-slate-400 font-mono border-r border-slate-200">
                  {rowIdx + 1}
                </td>
                {table.columns.map((col, colIdx) => {
                  const gridRow = rowIdx + 1;
                  const status = getMergeAt(merges, gridRow, colIdx);
                  if (status.type === 'covered') return null;
                  const colSpan = status.type === 'anchor' ? status.merge.colSpan : 1;
                  const rowSpan = status.type === 'anchor' ? status.merge.rowSpan : 1;
                  const isSel = selectedCell?.row === gridRow && selectedCell?.col === colIdx;
                  return (
                  <td
                    key={col.id}
                    colSpan={colSpan}
                    rowSpan={rowSpan}
                    onClick={() => setSelectedCell({ row: gridRow, col: colIdx })}
                    className={`p-1 border-r border-slate-200 align-middle cursor-pointer ${
                      isSel
                        ? 'bg-sky-50/80 ring-2 ring-inset ring-sky-400'
                        : colSpan > 1 || rowSpan > 1
                          ? 'bg-slate-50/60'
                          : ''
                    }`}
                  >
                    <input
                      type="text"
                      value={row[colIdx] ?? ''}
                      onFocus={() => setSelectedCell({ row: gridRow, col: colIdx })}
                      onChange={(e) => updateCell(rowIdx, colIdx, e.target.value)}
                      placeholder="—"
                      className="w-full px-2 py-1 text-xs font-mono text-slate-800 bg-transparent focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 rounded"
                    />
                  </td>
                  );
                })}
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
