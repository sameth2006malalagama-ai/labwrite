import React from 'react';
import { Ruler } from 'lucide-react';
import { FrontPageData, LabReport } from '../../../types/report';

interface FrontPageEditorProps {
  report: LabReport;
  data: FrontPageData;
  onUpdateReport: (patch: Partial<LabReport>) => void;
  onUpdateSectionData: (data: FrontPageData) => void;
}

export const FrontPageEditor: React.FC<FrontPageEditorProps> = ({
  report,
  data,
  onUpdateReport,
  onUpdateSectionData,
}) => {
  const updateStudent = (patch: Partial<LabReport['studentInfo']>) => {
    onUpdateReport({ studentInfo: { ...report.studentInfo, ...patch } });
  };

  return (
    <div className="space-y-5">
      <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200/80 flex items-start gap-2.5 text-xs text-navy-900">
        <Ruler className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <div className="font-semibold">A4 Technical Lettering Standard Active</div>
          <p className="text-slate-600">
            Title: <strong>10×8 mm</strong> (1 mm letter gap, 8 mm word gap, 6 mm line gap). Student
            Name: <strong>5×4 mm</strong> (4 mm word gap). Reg. No, Group, Semester & Date:{' '}
            <strong>4×3 mm</strong> (1 mm letter gap, 3 mm word gap). All lines underlined{' '}
            <strong>1 mm</strong> below baseline.
          </p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Experiment Title <span className="text-red-500">*</span>
          </label>
          <textarea
            rows={2}
            value={report.experimentTitle}
            onChange={(e) => onUpdateReport({ experimentTitle: e.target.value })}
            placeholder="e.g., ANALYSIS OF A PLANE TRUSS"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Student Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={report.studentInfo.fullName}
              onChange={(e) => updateStudent({ fullName: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Registration Number <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={report.studentInfo.registrationNumber}
              onChange={(e) => updateStudent({ registrationNumber: e.target.value })}
              className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Group Number <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={report.studentInfo.groupNumber}
              onChange={(e) => updateStudent({ groupNumber: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Semester <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={report.studentInfo.semester}
              onChange={(e) => updateStudent({ semester: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Laboratory Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={report.labDate}
              onChange={(e) => onUpdateReport({ labDate: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Course / Module Code (Optional)
            </label>
            <input
              type="text"
              value={report.studentInfo.courseCode ?? ''}
              onChange={(e) => updateStudent({ courseCode: e.target.value })}
              placeholder="e.g., CE2010"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={data.showOptionalCourseCode}
            onChange={(e) =>
              onUpdateSectionData({ ...data, showOptionalCourseCode: e.target.checked })
            }
            className="w-4 h-4 rounded border-slate-300 text-navy-900"
          />
          Prefix experiment title with Course/Module Code on cover page
        </label>
      </div>

      {/* Border Margin Calibration */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Cover Border Margins (mm)
          </h3>
          <button
            type="button"
            onClick={() =>
              onUpdateSectionData({
                ...data,
                borderLeftMm: 12,
                borderTopMm: 12,
                borderRightMm: 12,
                borderBottomMm: 12,
              })
            }
            className="text-[11px] font-medium text-blue-600 hover:underline"
          >
            Reset to Standard (12/12/12/12 mm → 186×273 mm)
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {(
            [
              ['Left (Binding)', 'borderLeftMm'],
              ['Top', 'borderTopMm'],
              ['Right', 'borderRightMm'],
              ['Bottom', 'borderBottomMm'],
            ] as const
          ).map(([label, key]) => (
            <div key={key} className="space-y-1">
              <label className="block text-[11px] font-medium text-slate-600">{label}</label>
              <input
                type="number"
                min={10}
                max={35}
                value={data[key]}
                onChange={(e) =>
                  onUpdateSectionData({
                    ...data,
                    [key]: Math.max(10, Math.min(35, Number(e.target.value) || 15)),
                  })
                }
                className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-lg"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
