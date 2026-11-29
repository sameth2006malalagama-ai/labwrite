import React from 'react';
import { Plus } from 'lucide-react';
import { DataTable, TabulationData } from '../../../types/report';
import { uid } from '../../../templates/builtInTemplates';
import { EditableDataTable } from '../../common/EditableDataTable';

interface TabulationEditorProps {
  data: TabulationData;
  onChange: (data: TabulationData) => void;
}

export const TabulationEditor: React.FC<TabulationEditorProps> = ({ data, onChange }) => {
  const addTable = () => {
    const newTbl: DataTable = {
      id: uid('tbl'),
      title: `Table ${data.tables.length + 1}: Processed Data`,
      columns: [
        { id: uid('col'), label: 'Load (W)', unit: 'N', group: 'none', widthWeight: 1 },
        { id: uid('col'), label: 'Loading', unit: 'mm', group: 'loading', widthWeight: 1.2 },
        { id: uid('col'), label: 'Unloading', unit: 'mm', group: 'unloading', widthWeight: 1.2 },
        { id: uid('col'), label: 'Mean', unit: 'mm', group: 'none', widthWeight: 1.2 },
      ],
      rows: [
        ['', '', '', ''],
        ['', '', '', ''],
        ['', '', '', ''],
      ],
    };
    onChange({ tables: [...data.tables, newTbl] });
  };

  const updateTable = (idx: number, updated: DataTable) => {
    onChange({
      tables: data.tables.map((t, i) => (i === idx ? updated : t)),
    });
  };

  const duplicateTable = (idx: number) => {
    const src = data.tables[idx];
    const copy: DataTable = {
      ...src,
      id: uid('tbl'),
      title: `${src.title} (Copy)`,
      columns: src.columns.map((c) => ({ ...c, id: uid('col') })),
      rows: src.rows.map((r) => [...r]),
    };
    onChange({ tables: [...data.tables, copy] });
  };

  const deleteTable = (idx: number) => {
    onChange({ tables: data.tables.filter((_, i) => i !== idx) });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-600">
          Organize loading/unloading measurements with units and adjustable column widths. You can
          import any table directly into the <strong>Graphs</strong> section.
        </p>
        <button
          type="button"
          onClick={addTable}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg"
        >
          <Plus className="w-3.5 h-3.5" />
          New Table
        </button>
      </div>

      {data.tables.map((tbl, idx) => (
        <EditableDataTable
          key={tbl.id}
          table={tbl}
          onChange={(updated) => updateTable(idx, updated)}
          onDuplicate={() => duplicateTable(idx)}
          onDelete={() => deleteTable(idx)}
          canDelete={data.tables.length > 1}
          allowGrouping
        />
      ))}
    </div>
  );
};
