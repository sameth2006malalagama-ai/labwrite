import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { OptionalSectionData } from '../../../types/report';
import { uid } from '../../../templates/builtInTemplates';
import { FreeformCanvasEditor } from './FreeformCanvasEditor';

interface OptionalSectionEditorProps {
  data: OptionalSectionData;
  enableFreeformCanvas?: boolean;
  selectedElementId?: string | null;
  onSelectElement?: (id: string | null) => void;
  onChange: (data: OptionalSectionData) => void;
}

export const OptionalSectionEditor: React.FC<OptionalSectionEditorProps> = ({
  data,
  enableFreeformCanvas = false,
  selectedElementId = null,
  onSelectElement,
  onChange,
}) => {
  const addChecklistItem = () => {
    onChange({
      ...data,
      checklist: [...data.checklist, { id: uid('chk'), label: '', checked: false }],
    });
  };

  return (
    <div className="space-y-4">
      {enableFreeformCanvas && (
        <FreeformCanvasEditor
          elements={data.canvasElements ?? []}
          selectedElementId={selectedElementId}
          onSelectElement={(id) => onSelectElement?.(id)}
          onChange={(canvasElements) => onChange({ ...data, canvasElements })}
        />
      )}

      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-slate-700">Subheading</label>
        <input
          type="text"
          value={data.subtitle}
          onChange={(e) => onChange({ ...data, subtitle: e.target.value })}
          placeholder="Optional section subtitle"
          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-slate-700">Content / Notes</label>
        <textarea
          rows={5}
          value={data.notes}
          onChange={(e) => onChange({ ...data, notes: e.target.value })}
          placeholder="Enter declaration details, lab sheet notes, or custom section content..."
          className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg"
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-700">Checklist Items</label>
          <button
            type="button"
            onClick={addChecklistItem}
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Item
          </button>
        </div>

        {data.checklist.map((item) => (
          <div key={item.id} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={item.checked}
              onChange={(e) =>
                onChange({
                  ...data,
                  checklist: data.checklist.map((c) =>
                    c.id === item.id ? { ...c, checked: e.target.checked } : c
                  ),
                })
              }
              className="w-4 h-4 rounded border-slate-300 text-navy-900"
            />
            <input
              type="text"
              value={item.label}
              onChange={(e) =>
                onChange({
                  ...data,
                  checklist: data.checklist.map((c) =>
                    c.id === item.id ? { ...c, label: e.target.value } : c
                  ),
                })
              }
              placeholder="Checklist item..."
              className="flex-1 px-2.5 py-1 text-xs border border-slate-300 rounded-lg"
            />
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...data,
                  checklist: data.checklist.filter((c) => c.id !== item.id),
                })
              }
              className="p-1 text-slate-400 hover:text-red-600"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
      </div>
    </div>
  );
};
