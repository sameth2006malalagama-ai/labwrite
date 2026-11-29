import React, { useMemo, useState } from 'react';
import { Lightbulb, Plus, Trash2 } from 'lucide-react';
import { DiscussionData, LabReport } from '../../../types/report';
import { uid } from '../../../templates/builtInTemplates';
import { calculatePercentDifference } from '../../../utils/reportHelpers';

interface DiscussionEditorProps {
  data: DiscussionData;
  report: LabReport;
  onChange: (data: DiscussionData) => void;
}

export const DiscussionEditor: React.FC<DiscussionEditorProps> = ({
  data,
  report,
  onChange,
}) => {
  const [showHelper, setShowHelper] = useState(false);

  // Build grounded talking points strictly from the student's actual entered results/observations
  const groundedFacts = useMemo(() => {
    const facts: string[] = [];
    const resultsSec = report.sections.find((s) => s.type === 'results');
    if (resultsSec && resultsSec.type === 'results') {
      for (const r of resultsSec.data.comparisonRows) {
        if (r.parameter.trim() && (r.experimental.trim() || r.theoretical.trim())) {
          const diff = calculatePercentDifference(r.experimental, r.theoretical);
          facts.push(
            `${r.parameter}: Experimental = ${r.experimental || 'N/A'} ${r.unit}, Theoretical = ${r.theoretical || 'N/A'} ${r.unit}${diff ? ` (${diff} difference)` : ''}.`
          );
        }
      }
    }
    const obsSec = report.sections.find((s) => s.type === 'observation-sheet');
    if (obsSec && obsSec.type === 'observation-sheet' && obsSec.data.notes.trim()) {
      facts.push(`Recorded lab observation note: "${obsSec.data.notes.trim()}"`);
    }
    return facts;
  }, [report.sections]);

  const addQuestion = () => {
    onChange({
      ...data,
      items: [
        ...data.items,
        {
          id: uid('disc'),
          question: `${data.items.length + 1}. `,
          answer: '',
          errorAnalysis: '',
        },
      ],
    });
  };

  const updateItem = (
    id: string,
    patch: Partial<{ question: string; answer: string; errorAnalysis: string }>
  ) => {
    onChange({
      ...data,
      items: data.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    });
  };

  const deleteItem = (id: string) => {
    onChange({ ...data, items: data.items.filter((item) => item.id !== id) });
  };

  const insertFactIntoFirst = (fact: string) => {
    if (data.items.length === 0) return;
    const first = data.items[0];
    const nextAnswer = first.answer.trim() ? `${first.answer.trim()}\n\n${fact}` : fact;
    updateItem(first.id, { answer: nextAnswer });
  };

  return (
    <div className="space-y-5">
      {/* Grounded Drafting Helper (no fabricated conclusions) */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowHelper(!showHelper)}
          className="w-full px-4 py-3 bg-slate-50 flex items-center justify-between text-xs font-semibold text-navy-900 hover:bg-slate-100 transition-colors"
        >
          <span className="inline-flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            Data-Grounded Discussion Helper (Uses Only Your Entered Data)
          </span>
          <span className="text-[11px] text-blue-600">{showHelper ? 'Hide' : 'Show'}</span>
        </button>
        {showHelper && (
          <div className="p-4 space-y-2.5 text-xs text-slate-600 border-t border-slate-200">
            <p>
              LabWrite never invents experimental conclusions. Below are the actual values and
              observations you entered—click any item to insert it as a factual reference into your
              first discussion answer:
            </p>
            {groundedFacts.length === 0 ? (
              <div className="p-2.5 rounded-lg bg-slate-50 border border-dashed border-slate-300 text-slate-500">
                Enter values in the <strong>Results</strong> comparison table or{' '}
                <strong>Observation Sheet</strong> notes first to populate grounded references here.
              </div>
            ) : (
              <div className="space-y-1.5">
                {groundedFacts.map((fact, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-2 p-2 rounded-lg bg-blue-50/60 border border-blue-100"
                  >
                    <span className="text-slate-800">{fact}</span>
                    <button
                      type="button"
                      onClick={() => insertFactIntoFirst(fact)}
                      className="shrink-0 px-2 py-1 text-[11px] font-semibold text-blue-700 bg-white border border-blue-200 rounded hover:bg-blue-50"
                    >
                      Insert
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Question & Answer Items */}
      <div className="space-y-4">
        {data.items.map((item) => (
          <div
            key={item.id}
            className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3 shadow-xs"
          >
            <div className="flex items-start gap-2">
              <div className="flex-1 space-y-1">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Lab-Sheet Question / Discussion Heading
                </label>
                <input
                  type="text"
                  value={item.question}
                  onChange={(e) => updateItem(item.id, { question: e.target.value })}
                  placeholder="Enter the question from your laboratory instruction sheet..."
                  className="w-full px-3 py-1.5 text-xs sm:text-sm font-semibold text-navy-900 border border-slate-300 rounded-lg"
                />
              </div>
              {data.items.length > 1 && (
                <button
                  type="button"
                  onClick={() => deleteItem(item.id)}
                  className="mt-5 p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Written Explanation & Comparison
              </label>
              <textarea
                rows={4}
                value={item.answer}
                onChange={(e) => updateItem(item.id, { answer: e.target.value })}
                placeholder="Write your engineering explanation referencing your recorded data, graph trends, and theoretical expectations..."
                className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600">
                Error Analysis & Sources of Discrepancy (Optional)
              </label>
              <textarea
                rows={2}
                value={item.errorAnalysis ?? ''}
                onChange={(e) => updateItem(item.id, { errorAnalysis: e.target.value })}
                placeholder="e.g., Support friction, pin-joint clearance, dial gauge least count, hysteresis between loading and unloading..."
                className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={addQuestion}
        className="w-full py-2.5 border border-dashed border-slate-300 rounded-xl text-xs font-semibold text-navy-900 hover:bg-slate-100/80 transition-colors inline-flex items-center justify-center gap-1.5"
      >
        <Plus className="w-4 h-4" />
        Add Lab-Sheet Question
      </button>

      {/* Overall Conclusion */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
          Overall Conclusion (Optional)
        </label>
        <textarea
          rows={3}
          value={data.conclusion}
          onChange={(e) => onChange({ ...data, conclusion: e.target.value })}
          placeholder="Summarize the key experimental verification achieved in this practical..."
          className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
        />
      </div>
    </div>
  );
};
