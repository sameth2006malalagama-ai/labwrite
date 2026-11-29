import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { CalculationStep } from '../../../types/report';
import { uid } from '../../../templates/builtInTemplates';
import { MATH_SNIPPETS, MathPreview } from '../../common/MathPreview';

interface CalculationStepsEditorProps {
  introLabel: string;
  introValue: string;
  onIntroChange: (val: string) => void;
  steps: CalculationStep[];
  onStepsChange: (steps: CalculationStep[]) => void;
  addButtonLabel?: string;
}

export const CalculationStepsEditor: React.FC<CalculationStepsEditorProps> = ({
  introLabel,
  introValue,
  onIntroChange,
  steps,
  onStepsChange,
  addButtonLabel = 'Add Calculation Step',
}) => {
  const addStep = () => {
    onStepsChange([
      ...steps,
      {
        id: uid('step'),
        title: `Calculation Step ${steps.length + 1}`,
        formulaLatex: '',
        variables: [],
        substitutionLatex: '',
        resultValue: '',
        resultUnit: '',
        notes: '',
      },
    ]);
  };

  const updateStep = (id: string, patch: Partial<CalculationStep>) => {
    onStepsChange(steps.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const removeStep = (id: string) => {
    onStepsChange(steps.filter((s) => s.id !== id));
  };

  const insertSnippet = (
    stepId: string,
    field: 'formulaLatex' | 'substitutionLatex',
    snippet: string
  ) => {
    const target = steps.find((s) => s.id === stepId);
    if (!target) return;
    updateStep(stepId, { [field]: `${target[field]}${snippet}` });
  };

  const addVariable = (stepId: string) => {
    const target = steps.find((s) => s.id === stepId);
    if (!target) return;
    updateStep(stepId, {
      variables: [
        ...target.variables,
        { id: uid('var'), symbol: '', description: '', value: '', unit: '' },
      ],
    });
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
          {introLabel}
        </label>
        <textarea
          rows={2}
          value={introValue}
          onChange={(e) => onIntroChange(e.target.value)}
          placeholder="Briefly describe the calculation method or which trial / load increment is shown..."
          className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
        />
      </div>

      <div className="space-y-4">
        {steps.map((step, idx) => (
          <div
            key={step.id}
            className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2 flex-1">
                <span className="w-6 h-6 rounded-md bg-navy-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <input
                  type="text"
                  value={step.title}
                  onChange={(e) => updateStep(step.id, { title: e.target.value })}
                  placeholder="Step title (e.g., Member Force in AB)"
                  className="flex-1 text-sm font-semibold text-navy-900 px-2.5 py-1 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
              {steps.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeStep(step.id)}
                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                  title="Remove step"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Formula Editor + Symbol Bar */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-semibold text-slate-700">
                  Governing Equation (LaTeX)
                </label>
                <div className="flex flex-wrap gap-1">
                  {MATH_SNIPPETS.map((sn) => (
                    <button
                      key={sn.label}
                      type="button"
                      title={sn.title}
                      onClick={() => insertSnippet(step.id, 'formulaLatex', sn.latex)}
                      className="px-1.5 py-0.5 text-[11px] font-mono bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 border border-slate-200 rounded"
                    >
                      {sn.label}
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="text"
                value={step.formulaLatex}
                onChange={(e) => updateStep(step.id, { formulaLatex: e.target.value })}
                placeholder="e.g., \sigma = \frac{F}{A}"
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
              <div className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg min-h-[42px] flex items-center">
                <MathPreview latex={step.formulaLatex} />
              </div>
            </div>

            {/* Variables List */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">
                  Variables & Measured Values
                </label>
                <button
                  type="button"
                  onClick={() => addVariable(step.id)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 hover:underline"
                >
                  <Plus className="w-3 h-3" />
                  Add Variable
                </button>
              </div>
              {step.variables.length > 0 && (
                <div className="space-y-1.5">
                  {step.variables.map((v) => (
                    <div key={v.id} className="grid grid-cols-12 gap-1.5 items-center">
                      <input
                        type="text"
                        value={v.symbol}
                        onChange={(e) =>
                          updateStep(step.id, {
                            variables: step.variables.map((item) =>
                              item.id === v.id ? { ...item, symbol: e.target.value } : item
                            ),
                          })
                        }
                        placeholder="Sym"
                        className="col-span-2 px-2 py-1 text-xs font-mono border border-slate-300 rounded"
                      />
                      <input
                        type="text"
                        value={v.description}
                        onChange={(e) =>
                          updateStep(step.id, {
                            variables: step.variables.map((item) =>
                              item.id === v.id ? { ...item, description: e.target.value } : item
                            ),
                          })
                        }
                        placeholder="Description"
                        className="col-span-4 px-2 py-1 text-xs border border-slate-300 rounded"
                      />
                      <input
                        type="text"
                        value={v.value}
                        onChange={(e) =>
                          updateStep(step.id, {
                            variables: step.variables.map((item) =>
                              item.id === v.id ? { ...item, value: e.target.value } : item
                            ),
                          })
                        }
                        placeholder="Value"
                        className="col-span-3 px-2 py-1 text-xs font-mono border border-slate-300 rounded"
                      />
                      <input
                        type="text"
                        value={v.unit}
                        onChange={(e) =>
                          updateStep(step.id, {
                            variables: step.variables.map((item) =>
                              item.id === v.id ? { ...item, unit: e.target.value } : item
                            ),
                          })
                        }
                        placeholder="Unit"
                        className="col-span-2 px-2 py-1 text-xs font-mono border border-slate-300 rounded"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateStep(step.id, {
                            variables: step.variables.filter((item) => item.id !== v.id),
                          })
                        }
                        className="col-span-1 p-1 text-slate-400 hover:text-red-600 justify-self-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Substitution */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Substitution Step (LaTeX)
              </label>
              <input
                type="text"
                value={step.substitutionLatex}
                onChange={(e) => updateStep(step.id, { substitutionLatex: e.target.value })}
                placeholder="e.g., \delta_{\text{mean}} = \frac{0.42 + 0.44}{2}"
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
              {step.substitutionLatex.trim() && (
                <div className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg">
                  <MathPreview latex={step.substitutionLatex} />
                </div>
              )}
            </div>

            {/* Final Calculated Value & Unit */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Final Calculated Value
                </label>
                <input
                  type="text"
                  value={step.resultValue}
                  onChange={(e) => updateStep(step.id, { resultValue: e.target.value })}
                  placeholder="e.g., 0.43"
                  className="w-full px-3 py-1.5 text-sm font-mono font-semibold text-navy-900 border border-slate-300 rounded-lg"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Unit</label>
                <input
                  type="text"
                  value={step.resultUnit}
                  onChange={(e) => updateStep(step.id, { resultUnit: e.target.value })}
                  placeholder="e.g., mm, kN"
                  className="w-full px-3 py-1.5 text-sm font-mono border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium text-slate-600">
                Working Notes (Optional)
              </label>
              <input
                type="text"
                value={step.notes}
                onChange={(e) => updateStep(step.id, { notes: e.target.value })}
                placeholder="e.g., Tension taken as positive; rounded to 3 significant figures."
                className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
              />
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={addStep}
        className="w-full py-2.5 border border-dashed border-slate-300 rounded-xl text-xs font-semibold text-navy-900 hover:bg-slate-100/80 transition-colors inline-flex items-center justify-center gap-1.5"
      >
        <Plus className="w-4 h-4" />
        {addButtonLabel}
      </button>
    </div>
  );
};
