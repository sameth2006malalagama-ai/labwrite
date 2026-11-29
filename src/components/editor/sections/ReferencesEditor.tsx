import React from 'react';
import { BookMarked, Plus, Trash2 } from 'lucide-react';
import { ReferenceEntry, ReferencesData, ReferenceType } from '../../../types/report';
import { uid } from '../../../templates/builtInTemplates';
import { formatReferenceEntry } from '../../../utils/reportHelpers';

interface ReferencesEditorProps {
  data: ReferencesData;
  onChange: (data: ReferencesData) => void;
}

const REF_TYPE_LABELS: Record<ReferenceType, string> = {
  manual: 'Laboratory Manual',
  book: 'Book / Textbook',
  paper: 'Research Paper',
  website: 'Website',
  other: 'Other Academic Source',
};

export const ReferencesEditor: React.FC<ReferencesEditorProps> = ({ data, onChange }) => {
  const addEntry = (type: ReferenceType = 'manual') => {
    const entry: ReferenceEntry = {
      id: uid('ref'),
      type,
      authors: '',
      year: new Date().getFullYear().toString(),
      title: '',
      source: '',
      url: '',
      pages: '',
    };
    onChange({ ...data, entries: [...data.entries, entry] });
  };

  const updateEntry = (id: string, patch: Partial<ReferenceEntry>) => {
    onChange({
      ...data,
      entries: data.entries.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    });
  };

  const deleteEntry = (id: string) => {
    onChange({ ...data, entries: data.entries.filter((e) => e.id !== id) });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-4">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-semibold text-slate-700">Citation Style:</span>
          <div className="inline-flex bg-slate-100 rounded-lg p-0.5">
            {(['ieee', 'harvard'] as const).map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => onChange({ ...data, style })}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                  data.style === style
                    ? 'bg-navy-900 text-white'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                {style.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => addEntry('manual')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Reference
        </button>
      </div>

      {data.entries.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center space-y-3">
          <BookMarked className="w-8 h-8 text-slate-300 mx-auto" />
          <div className="space-y-1">
            <div className="text-sm font-semibold text-navy-900">No references added yet</div>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Cite your university laboratory manual, structural mechanics textbook, or any academic
              references used during your analysis.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            {(['manual', 'book', 'paper', 'website'] as ReferenceType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => addEntry(t)}
                className="px-3 py-1.5 text-xs font-medium text-navy-900 bg-slate-100 hover:bg-slate-200 rounded-lg"
              >
                + {REF_TYPE_LABELS[t]}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {data.entries.map((entry, idx) => (
            <div
              key={entry.id}
              className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-slate-500">[{idx + 1}]</span>
                  <select
                    value={entry.type}
                    onChange={(e) =>
                      updateEntry(entry.id, { type: e.target.value as ReferenceType })
                    }
                    className="px-2.5 py-1 text-xs font-medium bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    {(Object.keys(REF_TYPE_LABELS) as ReferenceType[]).map((k) => (
                      <option key={k} value={k}>
                        {REF_TYPE_LABELS[k]}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => deleteEntry(entry.id)}
                  className="p-1 text-slate-400 hover:text-red-600 rounded"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="sm:col-span-2">
                  <label className="block font-medium text-slate-600 mb-1">
                    Author(s) / Department
                  </label>
                  <input
                    type="text"
                    value={entry.authors}
                    onChange={(e) => updateEntry(entry.id, { authors: e.target.value })}
                    placeholder="e.g., R. C. Hibbeler / Dept. of Civil Engineering"
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-600 mb-1">Year</label>
                  <input
                    type="text"
                    value={entry.year}
                    onChange={(e) => updateEntry(entry.id, { year: e.target.value })}
                    placeholder="2024"
                    className="w-full px-2.5 py-1.5 font-mono border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block font-medium text-slate-600 mb-1">
                    Title of Book / Manual / Article
                  </label>
                  <input
                    type="text"
                    value={entry.title}
                    onChange={(e) => updateEntry(entry.id, { title: e.target.value })}
                    placeholder="e.g., Structural Analysis, 10th Edition"
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-medium text-slate-600 mb-1">
                    Publisher / Journal / Website Name
                  </label>
                  <input
                    type="text"
                    value={entry.source}
                    onChange={(e) => updateEntry(entry.id, { source: e.target.value })}
                    placeholder="e.g., Pearson Education"
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-600 mb-1">Pages (Optional)</label>
                  <input
                    type="text"
                    value={entry.pages ?? ''}
                    onChange={(e) => updateEntry(entry.id, { pages: e.target.value })}
                    placeholder="e.g., 112-128"
                    className="w-full px-2.5 py-1.5 font-mono border border-slate-300 rounded-lg"
                  />
                </div>
                {entry.type === 'website' && (
                  <div className="sm:col-span-3">
                    <label className="block font-medium text-slate-600 mb-1">URL</label>
                    <input
                      type="url"
                      value={entry.url ?? ''}
                      onChange={(e) => updateEntry(entry.id, { url: e.target.value })}
                      placeholder="https://..."
                      className="w-full px-2.5 py-1.5 font-mono border border-slate-300 rounded-lg"
                    />
                  </div>
                )}
              </div>

              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                  Formatted Preview ({data.style.toUpperCase()})
                </span>
                {formatReferenceEntry(entry, idx, data.style)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
