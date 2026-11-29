import React from 'react';
import { AlertTriangle, BookOpen, CheckCircle2, Ruler, X } from 'lucide-react';
import { ACADEMIC_REMINDERS } from '../../engine/checker/qualityChecker';

interface FormattingGuideModalProps {
  onClose: () => void;
}

export const FormattingGuideModal: React.FC<FormattingGuideModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-xl shadow-xl max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-blue-600" />
            <div>
              <h2 className="text-base font-bold text-navy-900">
                Academic Laboratory Report Formatting Guide
              </h2>
              <p className="text-xs text-slate-500">
                Physical A4 standards, technical lettering dimensions, and presentation rules
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-navy-900 hover:bg-slate-200/70 rounded-lg transition-colors"
            aria-label="Close guide"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 text-sm text-slate-700">
          {/* Physical Dimensions Table */}
          <section className="space-y-2.5">
            <h3 className="text-sm font-bold text-navy-900 flex items-center gap-2">
              <Ruler className="w-4 h-4 text-blue-600" />
              Physical Technical Lettering Dimensions (A4: 210 mm × 297 mm)
            </h3>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Element</th>
                    <th className="px-3 py-2 font-semibold">Height</th>
                    <th className="px-3 py-2 font-semibold">Width</th>
                    <th className="px-3 py-2 font-semibold">Spacing & Placement</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="px-3 py-2 font-medium text-navy-900">Cover Page Border</td>
                    <td className="px-3 py-2 font-mono">273 mm</td>
                    <td className="px-3 py-2 font-mono">186 mm</td>
                    <td className="px-3 py-2">
                      12 mm margin on all 4 edges of A4 (210 × 297 mm). Mask corners with sticky
                      notes so lines do not overshoot (Pages 13 & 17).
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium text-navy-900">Front Page Title</td>
                    <td className="px-3 py-2 font-mono">10 mm</td>
                    <td className="px-3 py-2 font-mono">8 mm</td>
                    <td className="px-3 py-2">
                      1 mm letter gap, 8 mm word gap, 6 mm line gap (1 mm underline + 5 mm). Centered
                      via x = (220 − h)/2 from top border, y = (186 − w)/2 from left border (Pages 6 & 17).
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium text-navy-900">Student Name (Cover)</td>
                    <td className="px-3 py-2 font-mono">5 mm</td>
                    <td className="px-3 py-2 font-mono">4 mm</td>
                    <td className="px-3 py-2">
                      1 mm letter gap, 4 mm word gap, 1 mm underline + 3 mm gap below. Starts 53 mm
                      above bottom border and 10 mm from right border (Pages 7, 16 & 17).
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium text-navy-900">
                      Reg. No, Group, Semester, Date
                    </td>
                    <td className="px-3 py-2 font-mono">4 mm</td>
                    <td className="px-3 py-2 font-mono">3 mm</td>
                    <td className="px-3 py-2">
                      1 mm letter gap, 3 mm word gap, 4 mm line gap (1 mm underline + 3 mm). Total
                      5-line block height = 38 mm, ending 15 mm above bottom border (Pages 7 & 16).
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium text-navy-900">Inside Section Headings</td>
                    <td className="px-3 py-2 font-mono">5 mm</td>
                    <td className="px-3 py-2 font-mono">4 mm</td>
                    <td className="px-3 py-2">
                      No border. Starts at 20 mm left (binding margin), 15 mm top; underline 1 mm
                      below.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-slate-500">
              <strong>Note on Vector Rendering:</strong> LabWrite renders cover-page lettering and
              section headings using custom single-stroke geometric vector paths in physical
              millimetres so dimensions remain true when printed at <strong>100% / Actual Size</strong>.
            </p>
          </section>

          {/* Standard Section Order */}
          <section className="space-y-2">
            <h3 className="text-sm font-bold text-navy-900">
              Standard Plane Truss / Engineering Report Order
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              {[
                '1. Front Page',
                '2. Observation Sheet',
                '3. Specimen Calculation',
                '4. Tabulation',
                '5. Graphs',
                '6. Calculation',
                '7. Results',
                '8. Discussion',
                '9. References',
              ].map((item) => (
                <div
                  key={item}
                  className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-800"
                >
                  {item}
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-500">
              Optional sections such as <strong>Coursework Submission Form</strong> and{' '}
              <strong>Lab Sheets</strong> can be added or removed per module requirements.
            </p>
          </section>

          {/* Academic Reminders */}
          <section className="space-y-2.5">
            <h3 className="text-sm font-bold text-navy-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Presentation & Marking Reminders
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-700">
              {ACADEMIC_REMINDERS.map((r, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold mt-0.5">•</span>
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Disclaimer */}
          <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <div>
                <strong>Preprinted Light-Grey Template Notice:</strong> Confirm with your lecturer
                or laboratory coordinator whether writing directly over preprinted light-grey guide
                sheets is accepted for submission before handing in your report.
              </div>
              <div>
                <strong>Academic Integrity & Assessment Notice:</strong> LabWrite checks structural
                completeness and physical formatting compliance. Passing automated checks does not
                guarantee full marks—your lecturer evaluates technical accuracy, genuine
                experimental data, and engineering reasoning.
              </div>
            </div>
          </div>
        </div>

        <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-white bg-navy-900 rounded-lg hover:bg-navy-800"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};
