import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  Check,
  ChevronDown,
  ChevronUp,
  FilePlus2,
  Library,
  Ruler,
  User,
} from 'lucide-react';
import { ReportTemplate, StudentInfo, StudentProfile } from '../../types/report';
import { DEFAULT_EXPERIMENT_TITLES } from '../../templates/builtInTemplates';
import { BrandLogo } from '../common/BrandLogo';
import { CoverThumbnail } from '../common/CoverThumbnail';

interface NewReportWizardProps {
  templates: ReportTemplate[];
  savedProfile?: StudentProfile;
  titleLibrary: string[];
  initialTemplateId?: string;
  onCancel: () => void;
  onCreate: (params: {
    experimentTitle: string;
    labDate: string;
    studentInfo: StudentInfo;
    template: ReportTemplate;
    saveProfile: boolean;
  }) => void;
}

export const NewReportWizard: React.FC<NewReportWizardProps> = ({
  templates,
  savedProfile,
  titleLibrary,
  initialTemplateId,
  onCancel,
  onCreate,
}) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [showOptional, setShowOptional] = useState(false);

  const [experimentTitle, setExperimentTitle] = useState('');
  const [fullName, setFullName] = useState(savedProfile?.fullName ?? '');
  const [registrationNumber, setRegistrationNumber] = useState(
    savedProfile?.registrationNumber ?? ''
  );
  const [groupNumber, setGroupNumber] = useState(savedProfile?.groupNumber ?? '');
  const [semester, setSemester] = useState(savedProfile?.semester ?? '');
  const [labDate, setLabDate] = useState(() => new Date().toISOString().slice(0, 10));

  const [courseCode, setCourseCode] = useState(savedProfile?.courseCode ?? '');
  const [moduleName, setModuleName] = useState(savedProfile?.moduleName ?? '');
  const [lecturer, setLecturer] = useState(savedProfile?.lecturer ?? '');
  const [institution, setInstitution] = useState(savedProfile?.institution ?? '');
  const [academicYear, setAcademicYear] = useState(savedProfile?.academicYear ?? '');

  const [saveProfile, setSaveProfile] = useState(true);
  const [selectedTemplateId, setSelectedTemplateId] = useState(
    initialTemplateId ?? templates[0]?.id ?? 'template-plane-truss'
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const mergedTitles = Array.from(
    new Set([...titleLibrary, ...DEFAULT_EXPERIMENT_TITLES])
  );

  const validateStep1 = (): boolean => {
    const next: Record<string, string> = {};
    if (!experimentTitle.trim()) next.experimentTitle = 'Experiment title is required.';
    if (!fullName.trim()) next.fullName = 'Student full name is required.';
    if (!registrationNumber.trim()) next.registrationNumber = 'Registration number is required.';
    if (!groupNumber.trim()) next.groupNumber = 'Group number is required.';
    if (!semester.trim()) next.semester = 'Semester is required.';
    if (!labDate.trim()) next.labDate = 'Laboratory date is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleNext = () => {
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handleFinish = () => {
    const template =
      templates.find((t) => t.id === selectedTemplateId) ?? templates[0];
    if (!template) return;

    onCreate({
      experimentTitle: experimentTitle.trim(),
      labDate,
      studentInfo: {
        fullName: fullName.trim(),
        registrationNumber: registrationNumber.trim(),
        groupNumber: groupNumber.trim(),
        semester: semester.trim(),
        courseCode: courseCode.trim() || undefined,
        moduleName: moduleName.trim() || undefined,
        lecturer: lecturer.trim() || undefined,
        institution: institution.trim() || undefined,
        academicYear: academicYear.trim() || undefined,
      },
      template,
      saveProfile,
    });
  };

  return (
    <div className="min-h-screen bg-paper-grid flex flex-col">
      {/* Top Wizard Header */}
      <header className="bg-white/90 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="p-2 -ml-2 text-slate-500 hover:text-navy-900 hover:bg-slate-100 rounded-xl transition-colors"
              aria-label="Back to dashboard"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <BrandLogo compact />
            <div className="hidden sm:block h-5 w-px bg-slate-200" />
            <span className="font-display text-sm sm:text-base font-bold text-navy-950">
              New Laboratory Report
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full transition-colors ${
                step === 1
                  ? 'bg-navy-900 text-white shadow-xs'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}
            >
              {step > 1 ? <Check className="w-3.5 h-3.5" /> : <span className="font-mono">01</span>}
              <span className="hidden sm:inline">Student & Practical</span>
            </span>
            <span className="text-slate-300">—</span>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full transition-colors ${
                step === 2
                  ? 'bg-navy-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-500'
              }`}
            >
              <span className="font-mono">02</span>
              <span className="hidden sm:inline">Report Structure</span>
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Column: Multi-Step Form */}
          <div className="lg:col-span-7 animate-fade-up">
            {step === 1 ? (
              <div className="surface-card p-5 sm:p-7 space-y-6">
                <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-sky-600">
                      Step 01 of 02
                    </span>
                    <h1 className="font-display text-xl sm:text-2xl font-bold text-navy-950 mt-0.5">
                      Student & Practical Information
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">
                      Calibrates your A4 cover placement bands and reference preview in real time.
                    </p>
                  </div>
                  {savedProfile && (
                    <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg shrink-0">
                      <User className="w-3.5 h-3.5" />
                      Profile Auto-Filled
                    </span>
                  )}
                </div>

                {/* Experiment Title + Library */}
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    Experiment Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={experimentTitle}
                    onChange={(e) => {
                      setExperimentTitle(e.target.value);
                      setErrors((prev) => ({ ...prev, experimentTitle: '' }));
                    }}
                    placeholder="e.g., ANALYSIS OF A PLANE TRUSS"
                    className={`w-full px-3.5 py-2.5 text-sm border rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 ${
                      errors.experimentTitle ? 'border-red-400 bg-red-50/30' : 'border-slate-300'
                    }`}
                  />
                  {errors.experimentTitle && (
                    <p className="text-xs text-red-600">{errors.experimentTitle}</p>
                  )}

                  <div className="pt-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 mb-1.5">
                      <Library className="w-3.5 h-3.5 text-sky-600" />
                      Quick-select from practical library:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {mergedTitles.slice(0, 6).map((t) => {
                        const isSelected = experimentTitle === t;
                        return (
                          <button
                            key={t}
                            type="button"
                            onClick={() => {
                              setExperimentTitle(t);
                              setErrors((prev) => ({ ...prev, experimentTitle: '' }));
                            }}
                            className={`text-[11px] px-2.5 py-1 rounded-lg border font-medium transition-all ${
                              isSelected
                                ? 'bg-navy-900 text-white border-navy-900'
                                : 'bg-slate-50 text-slate-700 hover:bg-sky-50 hover:text-sky-800 hover:border-sky-200 border-slate-200'
                            }`}
                          >
                            {t}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Required Student Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Student Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        setErrors((prev) => ({ ...prev, fullName: '' }));
                      }}
                      placeholder="e.g., PERERA K.A.S."
                      className={`w-full px-3.5 py-2.5 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 ${
                        errors.fullName ? 'border-red-400 bg-red-50/30' : 'border-slate-300'
                      }`}
                    />
                    {errors.fullName && <p className="text-xs text-red-600">{errors.fullName}</p>}
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Registration Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={registrationNumber}
                      onChange={(e) => {
                        setRegistrationNumber(e.target.value);
                        setErrors((prev) => ({ ...prev, registrationNumber: '' }));
                      }}
                      placeholder="e.g., E/22/012"
                      className={`w-full px-3.5 py-2.5 text-sm font-mono border rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 ${
                        errors.registrationNumber
                          ? 'border-red-400 bg-red-50/30'
                          : 'border-slate-300'
                      }`}
                    />
                    {errors.registrationNumber && (
                      <p className="text-xs text-red-600">{errors.registrationNumber}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Group Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={groupNumber}
                      onChange={(e) => {
                        setGroupNumber(e.target.value);
                        setErrors((prev) => ({ ...prev, groupNumber: '' }));
                      }}
                      placeholder="e.g., GROUP A1.1"
                      className={`w-full px-3.5 py-2.5 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 ${
                        errors.groupNumber ? 'border-red-400 bg-red-50/30' : 'border-slate-300'
                      }`}
                    />
                    {errors.groupNumber && (
                      <p className="text-xs text-red-600">{errors.groupNumber}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Semester <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={semester}
                      onChange={(e) => {
                        setSemester(e.target.value);
                        setErrors((prev) => ({ ...prev, semester: '' }));
                      }}
                      placeholder="e.g., SEMESTER 03"
                      className={`w-full px-3.5 py-2.5 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 ${
                        errors.semester ? 'border-red-400 bg-red-50/30' : 'border-slate-300'
                      }`}
                    />
                    {errors.semester && <p className="text-xs text-red-600">{errors.semester}</p>}
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700">
                      Laboratory Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={labDate}
                      onChange={(e) => {
                        setLabDate(e.target.value);
                        setErrors((prev) => ({ ...prev, labDate: '' }));
                      }}
                      className={`w-full sm:w-64 px-3.5 py-2.5 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 ${
                        errors.labDate ? 'border-red-400 bg-red-50/30' : 'border-slate-300'
                      }`}
                    />
                    <p className="text-[11px] text-slate-500">
                      Record the actual date the practical session was conducted in the laboratory.
                    </p>
                    {errors.labDate && <p className="text-xs text-red-600">{errors.labDate}</p>}
                  </div>
                </div>

                {/* Optional Academic Metadata */}
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowOptional(!showOptional)}
                    className="w-full px-4 py-3 bg-slate-50/80 flex items-center justify-between text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                  >
                    <span>Optional Course & Institution Details</span>
                    {showOptional ? (
                      <ChevronUp className="w-4 h-4 text-slate-500" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-500" />
                    )}
                  </button>
                  {showOptional && (
                    <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-white border-t border-slate-200">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Course / Module Code
                        </label>
                        <input
                          type="text"
                          value={courseCode}
                          onChange={(e) => setCourseCode(e.target.value)}
                          placeholder="e.g., CE2010"
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Module Name
                        </label>
                        <input
                          type="text"
                          value={moduleName}
                          onChange={(e) => setModuleName(e.target.value)}
                          placeholder="e.g., Structural Mechanics"
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Lecturer / Instructor
                        </label>
                        <input
                          type="text"
                          value={lecturer}
                          onChange={(e) => setLecturer(e.target.value)}
                          placeholder="e.g., Dr. A. Silva"
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Institution Name
                        </label>
                        <input
                          type="text"
                          value={institution}
                          onChange={(e) => setInstitution(e.target.value)}
                          placeholder="e.g., Faculty of Engineering"
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Academic Year
                        </label>
                        <input
                          type="text"
                          value={academicYear}
                          onChange={(e) => setAcademicYear(e.target.value)}
                          placeholder="e.g., 2026/2027"
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Save Profile Toggle */}
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={saveProfile}
                    onChange={(e) => setSaveProfile(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-navy-900 focus:ring-navy-900"
                  />
                  <span className="text-xs sm:text-sm text-slate-700 inline-flex items-center gap-1.5">
                    <BookmarkCheck className="w-4 h-4 text-sky-600" />
                    Save my student details as a reusable profile for future reports
                  </span>
                </label>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={onCancel}
                    className="px-4 py-2 text-xs sm:text-sm font-medium text-slate-600 hover:text-navy-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="btn-primary rounded-xl"
                  >
                    Continue to Report Structure
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="surface-card p-5 sm:p-7 space-y-6">
                <div className="border-b border-slate-100 pb-4">
                  <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-sky-600">
                    Step 02 of 02
                  </span>
                  <h1 className="font-display text-xl sm:text-2xl font-bold text-navy-950 mt-0.5">
                    Choose Practical & Report Preparation Template
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">
                    Select a base structure for{' '}
                    <strong className="text-slate-800">{experimentTitle}</strong>. LabWrite never
                    invents observations, measurements, or lab-sheet questions.
                  </p>
                </div>

                {!experimentTitle.toLowerCase().includes('truss') && (
                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1">
                    <div className="font-bold">
                      Custom Practical Detected — Configure From Your Lab Sheet
                    </div>
                    <p className="text-amber-900/90 leading-relaxed">
                      LabWrite does not assume the specific requirements of{' '}
                      <strong>"{experimentTitle}"</strong>. Select a base structure below, then
                      customize table columns, graph axes, and discussion slots directly from your
                      university laboratory instruction sheet.
                    </p>
                  </div>
                )}

                <div className="space-y-3.5">
                  {templates.map((tpl) => {
                    const selected = tpl.id === selectedTemplateId;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => setSelectedTemplateId(tpl.id)}
                        className={`w-full text-left p-4 sm:p-5 rounded-2xl border-2 transition-all ${
                          selected
                            ? 'border-navy-900 bg-navy-50/40 shadow-xs'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-display text-base font-bold text-navy-950">
                                {tpl.name}
                              </span>
                              {tpl.id === 'template-plane-truss' && (
                                <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-sky-100 text-sky-800">
                                  Recommended Default
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-600 leading-relaxed">
                              {tpl.description}
                            </p>
                          </div>
                          <div
                            className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                              selected
                                ? 'bg-navy-900 border-navy-900 text-white'
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            {selected && <Check className="w-3 h-3" />}
                          </div>
                        </div>

                        <div className="mt-3.5 flex flex-wrap gap-1.5">
                          {tpl.sections.map((s, idx) => (
                            <span
                              key={`${tpl.id}-sec-${idx}`}
                              className={`text-[11px] px-2 py-0.5 rounded-md border ${
                                s.mandatory
                                  ? 'bg-white border-slate-200 text-slate-700 font-medium'
                                  : 'bg-slate-50 border-dashed border-slate-300 text-slate-500'
                              }`}
                            >
                              <span className="font-mono text-slate-400 mr-1">{idx + 1}.</span>
                              {s.title}
                              {!s.mandatory && ' (Optional)'}
                            </span>
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:text-navy-900"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleFinish}
                    className="btn-primary rounded-xl"
                  >
                    <FilePlus2 className="w-4 h-4" />
                    Create & Open Studio
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Live Real-Time A4 Cover Sheet Preview */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
            <div className="rounded-3xl bg-blueprint p-5 sm:p-6 text-white shadow-lift border border-navy-800 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-blueprint-400">
                  <Ruler className="w-4 h-4" />
                  <span>Live A4 Cover Placement Preview</span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-slate-200">
                  210 × 297 mm
                </span>
              </div>

              <div className="max-w-[260px] mx-auto rounded-xl bg-white p-2 shadow-sheet">
                <CoverThumbnail
                  title={experimentTitle || 'EXPERIMENT TITLE'}
                  name={fullName || 'STUDENT NAME'}
                  registrationNumber={registrationNumber || 'E/XX/XXX'}
                  groupNumber={groupNumber || 'GROUP XX'}
                  semester={semester || 'SEMESTER XX'}
                  labDate={labDate}
                  strokeScale={2.6}
                  showGlyphBoxes
                  showDimensions
                />
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-[10.5px] pt-1">
                <div className="rounded-lg bg-white/8 border border-white/10 p-2">
                  <div className="font-mono font-bold text-white">10 × 8 mm</div>
                  <div className="text-slate-400">Cover Title</div>
                </div>
                <div className="rounded-lg bg-white/8 border border-white/10 p-2">
                  <div className="font-mono font-bold text-white">5 × 4 mm</div>
                  <div className="text-slate-400">Student Name</div>
                </div>
                <div className="rounded-lg bg-white/8 border border-white/10 p-2">
                  <div className="font-mono font-bold text-white">4 × 3 mm</div>
                  <div className="text-slate-400">Other Details</div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
};
