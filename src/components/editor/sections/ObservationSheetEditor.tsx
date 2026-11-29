import React from 'react';
import { AlertCircle, Plus, Trash2 } from 'lucide-react';
import { DataTable, ObservationSheetData } from '../../../types/report';
import { uid } from '../../../templates/builtInTemplates';
import { EditableDataTable } from '../../common/EditableDataTable';

interface ObservationSheetEditorProps {
  data: ObservationSheetData;
  onChange: (data: ObservationSheetData) => void;
}

export const ObservationSheetEditor: React.FC<ObservationSheetEditorProps> = ({
  data,
  onChange,
}) => {
  const addCondition = () => {
    onChange({
      ...data,
      conditions: [
        ...data.conditions,
        { id: uid('cond'), label: '', value: '', unit: '' },
      ],
    });
  };

  const updateCondition = (id: string, field: 'label' | 'value' | 'unit', val: string) => {
    onChange({
      ...data,
      conditions: data.conditions.map((c) => (c.id === id ? { ...c, [field]: val } : c)),
    });
  };

  const removeCondition = (id: string) => {
    onChange({
      ...data,
      conditions: data.conditions.filter((c) => c.id !== id),
    });
  };

  const addTable = () => {
    const newTbl: DataTable = {
      id: uid('tbl'),
      title: `Table ${data.tables.length + 1}: Recorded Observations`,
      columns: [
        { id: uid('col'), label: 'Parameter', unit: '', group: 'none', widthWeight: 1.2 },
        { id: uid('col'), label: 'Reading 1', unit: '', group: 'none', widthWeight: 1.2 },
        { id: uid('col'), label: 'Reading 2', unit: '', group: 'none', widthWeight: 1.2 },
      ],
      rows: [
        ['', '', ''],
        ['', '', ''],
      ],
    };
    onChange({ ...data, tables: [...data.tables, newTbl] });
  };

  const updateTable = (idx: number, updated: DataTable) => {
    onChange({
      ...data,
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
    onChange({ ...data, tables: [...data.tables, copy] });
  };

  const deleteTable = (idx: number) => {
    onChange({ ...data, tables: data.tables.filter((_, i) => i !== idx) });
  };

  return (
    <div className="space-y-5">
      {/* Lab Session Reminder */}
      <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-2.5">
        <div className="flex items-start gap-2.5 text-xs text-amber-950">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold">Laboratory Session Recording Reminder</div>
            <p className="text-amber-900/90 mt-0.5">
              Experimental observations and the laboratory date must be recorded during the actual
              laboratory class. Enter only genuine measurements—LabWrite never fabricates readings.
            </p>
          </div>
        </div>
        <label className="flex items-center gap-2 text-xs font-medium text-amber-950 cursor-pointer pl-6">
          <input
            type="checkbox"
            checked={data.sessionConfirmed}
            onChange={(e) => onChange({ ...data, sessionConfirmed: e.target.checked })}
            className="w-4 h-4 rounded border-amber-400 text-navy-900"
          />
          I confirm these observations and the laboratory date were recorded during the lab session.
        </label>
      </div>

      {/* Experimental Conditions */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Experimental Conditions & Apparatus Parameters
          </h3>
          <button
            type="button"
            onClick={addCondition}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-navy-900 bg-slate-100 hover:bg-slate-200 rounded-lg"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Parameter
          </button>
        </div>

        <div className="space-y-2">
          {data.conditions.map((cond) => (
            <div key={cond.id} className="grid grid-cols-12 gap-2 items-center">
              <input
                type="text"
                value={cond.label}
                onChange={(e) => updateCondition(cond.id, 'label', e.target.value)}
                placeholder="Parameter (e.g., Span Length L)"
                className="col-span-5 px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg"
              />
              <input
                type="text"
                value={cond.value}
                onChange={(e) => updateCondition(cond.id, 'value', e.target.value)}
                placeholder="Measured value"
                className="col-span-4 px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-lg"
              />
              <input
                type="text"
                value={cond.unit}
                onChange={(e) => updateCondition(cond.id, 'unit', e.target.value)}
                placeholder="Unit"
                className="col-span-2 px-2 py-1.5 text-xs font-mono border border-slate-300 rounded-lg"
              />
              <button
                type="button"
                onClick={() => removeCondition(cond.id)}
                className="col-span-1 p-1.5 text-slate-400 hover:text-red-600 rounded-lg justify-self-center"
                title="Remove parameter"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Observation Tables */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Recorded Readings & Observation Tables
          </h3>
          <button
            type="button"
            onClick={addTable}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Observation Table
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
          />
        ))}
      </div>

      {/* Additional Notes */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
          Experimental Observations & Qualitative Notes
        </label>
        <textarea
          rows={3}
          value={data.notes}
          onChange={(e) => onChange({ ...data, notes: e.target.value })}
          placeholder="Record any zero-error checks, apparatus behavior, or visual observations made during the session..."
          className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
        />
      </div>
    </div>
  );
};
