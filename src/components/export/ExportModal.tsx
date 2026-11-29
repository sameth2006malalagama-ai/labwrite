import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  FileCheck2,
  Loader2,
  PenTool,
  X,
} from 'lucide-react';
import {
  ExportScope,
  GuideVisibilityMode,
  LabReport,
  ReportTemplate,
} from '../../types/report';
import {
  ACADEMIC_REMINDERS,
  runAcademicQualityCheck,
} from '../../engine/checker/qualityChecker';
import {
  generateLabReportPdf,
  generateLetteringPracticePdf,
  LECTURER_PREPRINTED_WARNING,
} from '../../engine/pdf/pdfGenerator';
import { GREY_GUIDE_PALETTES } from '../../engine/pdf/greyPalette';
import { buildPdfFilename } from '../../utils/reportHelpers';

interface ExportModalProps {
  report: LabReport;
  template?: ReportTemplate;
  visibilityMode: GuideVisibilityMode;
  onVisibilityModeChange: (mode: GuideVisibilityMode) => void;
  showAnnotations: boolean;
  onShowAnnotationsChange: (show: boolean) => void;
  onClose: () => void;
  onJumpToSection: (sectionId: string) => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  report,
  template,
  visibilityMode,
  onVisibilityModeChange,
  showAnnotations,
  onShowAnnotationsChange,
  onClose,
  onJumpToSection,
}) => {
  const [activeTab, setActiveTab] = useState<'checker' | 'export'>('export');
  const [scope, setScope] = useState<ExportScope>('full');
  const [showReferencePrompts, setShowReferencePrompts] = useState<boolean>(true);
  const [includeTypedTopics, setIncludeTypedTopics] = useState<boolean>(false);
  const [practiceOutlines, setPracticeOutlines] = useState<boolean>(true);
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    report.sections.map((s) => s.id)
  );
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const checks = useMemo(
    () => runAcademicQualityCheck(report, template),
    [report, template]
  );

  const passedCount = checks.filter((c) => c.status === 'passed').length;
  const warningCount = checks.filter((c) => c.status === 'warning').length;
  const attentionCount = checks.filter((c) => c.status === 'needs-attention').length;

  useEffect(() => {
    if (activeTab !== 'export') return;
    let cancelled = false;
    let createdUrl: string | null = null;

    const build = async () => {
      setGenerating(true);
      setErrorMsg(null);
      try {
        const bytes = await generateLabReportPdf(report, {
          scope,
          visibilityMode,
          selectedSectionIds: selectedIds,
          showAnnotations,
          showReferencePrompts,
          includeTypedTopics,
        });
        if (cancelled) return;
        const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
        createdUrl = URL.createObjectURL(blob);
        setPdfBytes(bytes);
        setPdfUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return createdUrl;
        });
      } catch (err) {
        if (!cancelled) {
          setErrorMsg(err instanceof Error ? err.message : 'Failed to generate PDF.');
        }
      } finally {
        if (!cancelled) setGenerating(false);
      }
    };

    build();
    return () => {
      cancelled = true;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [
    activeTab,
    report,
    scope,
    visibilityMode,
    selectedIds,
    showAnnotations,
    showReferencePrompts,
    includeTypedTopics,
  ]);

  const triggerDownload = (bytes: Uint8Array, filename: string) => {
    const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownload = async () => {
    let bytes = pdfBytes;
    if (!bytes) {
      setGenerating(true);
      try {
        bytes = await generateLabReportPdf(report, {
          scope,
          visibilityMode,
          selectedSectionIds: selectedIds,
          showAnnotations,
          showReferencePrompts,
          includeTypedTopics,
        });
      } finally {
        setGenerating(false);
      }
    }
    if (!bytes) return;
    triggerDownload(bytes, buildPdfFilename(report, scope));
  };

  const handleDownloadPracticeSheet = async () => {
    const bytes = await generateLetteringPracticePdf(visibilityMode, practiceOutlines);
    const outlineTag = practiceOutlines ? 'WithOutlines' : 'GuidesOnly';
    triggerDownload(
      bytes,
      `LabWrite_Lettering_Practice_${GREY_GUIDE_PALETTES[visibilityMode].blackPercent}pct_${outlineTag}_A4.pdf`
    );
  };

  const toggleSection = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white border border-slate-200 rounded-xl shadow-2xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FileCheck2 className="w-5 h-5 text-navy-900" />
            <div>
              <h2 className="text-sm sm:text-base font-bold text-navy-900">
                Light-Grey Printable Handwriting Guide Export (A4 PDF)
              </h2>
              <p className="text-[11px] text-slate-500">
                {buildPdfFilename(report, scope)} •{' '}
                {GREY_GUIDE_PALETTES[visibilityMode].label}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-navy-900 hover:bg-slate-200/70 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Bar */}
        <div className="px-5 pt-3 border-b border-slate-200 flex items-center gap-4 bg-white">
          <button
            type="button"
            onClick={() => setActiveTab('export')}
            className={`pb-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors ${
              activeTab === 'export'
                ? 'border-navy-900 text-navy-900'
                : 'border-transparent text-slate-500 hover:text-navy-900'
            }`}
          >
            1. Light-Grey Guide Preview & Download
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('checker')}
            className={`pb-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors ${
              activeTab === 'checker'
                ? 'border-navy-900 text-navy-900'
                : 'border-transparent text-slate-500 hover:text-navy-900'
            }`}
          >
            2. Academic Formatting Checklist ({passedCount}/{checks.length} Passed)
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto lg:overflow-hidden p-4 sm:p-6 flex flex-col">
          {activeTab === 'export' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:flex-1 lg:min-h-0">
              {/* Left Controls */}
              <div className="lg:col-span-5 space-y-3.5 lg:overflow-y-auto lg:pr-1.5">
                {/* Lecturer Preprinted Template Warning */}
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2 text-[11px] text-amber-950">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <div className="font-bold">Lecturer Acceptance Warning</div>
                    <p className="leading-relaxed">{LECTURER_PREPRINTED_WARNING}</p>
                  </div>
                </div>

                {/* Light Grey Print Visibility Selector */}
                <div className="p-3 rounded-lg border border-slate-200 bg-white space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                      Light-Grey Print Visibility
                    </h3>
                    <span className="text-[10px] font-mono text-slate-500">
                      Zero-Fill Vector
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {(['faint', 'normal', 'dark', 'solid'] as GuideVisibilityMode[]).map((mode) => {
                      const p = GREY_GUIDE_PALETTES[mode];
                      const active = visibilityMode === mode;
                      return (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => onVisibilityModeChange(mode)}
                          className={`p-2 rounded-lg border text-left transition-all ${
                            active
                              ? 'border-navy-900 bg-navy-50/40 ring-1 ring-navy-900'
                              : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-1.5">
                            <span
                              className="w-3 h-3 rounded-full border border-slate-400/70 shrink-0"
                              style={{ backgroundColor: p.css.primaryGuide }}
                            />
                            <span className="text-xs font-bold capitalize text-navy-900">
                              {mode}
                            </span>
                          </div>
                          <div className="text-[10px] font-mono text-slate-500 mt-0.5">
                            {p.blackPercent}% black
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {GREY_GUIDE_PALETTES[visibilityMode].description}
                  </p>
                </div>

                {/* Download Scope */}
                <div className="space-y-1.5">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Download Scope
                  </h3>
                  {(
                    [
                      [
                        'full',
                        'Complete Preparation Guide',
                        'Blank front-page guide + all section templates',
                      ],
                      [
                        'front-page',
                        'Front-Page Guide Only',
                        'Blank A4 cover guide (no student text printed)',
                      ],
                      [
                        'selected',
                        'Individual Section Templates',
                        'Choose specific section sheets to print',
                      ],
                      [
                        'graphs-only',
                        'Graph Sheets Only',
                        'Light-grey 10mm/2mm vector grid, axes & scale box',
                      ],
                    ] as const
                  ).map(([val, title, desc]) => (
                    <label
                      key={val}
                      className={`block p-2.5 rounded-lg border cursor-pointer transition-colors ${
                        scope === val
                          ? 'border-navy-900 bg-navy-50/40'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="exportScope"
                          checked={scope === val}
                          onChange={() => setScope(val)}
                          className="text-navy-900"
                        />
                        <span className="text-xs font-bold text-navy-900">{title}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 pl-5 mt-0.5">{desc}</p>
                    </label>
                  ))}
                </div>

                {scope === 'selected' && (
                  <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-1.5 max-h-36 overflow-y-auto">
                    <div className="text-[11px] font-semibold text-slate-600 mb-1">
                      Select Section Sheets:
                    </div>
                    {report.sections.map((s) => (
                      <label
                        key={s.id}
                        className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(s.id)}
                          onChange={() => toggleSection(s.id)}
                          className="rounded border-slate-300 text-navy-900"
                        />
                        <span>{s.title}</span>
                      </label>
                    ))}
                  </div>
                )}

                {/* Construction Annotation & Typed Topics Options */}
                <div className="p-3 rounded-lg border border-slate-200 bg-white space-y-2.5 text-xs">
                  <div className="font-bold text-slate-700 text-[11px] uppercase tracking-wider">
                    Guide Detail Options
                  </div>
                  <label className="flex items-start gap-2 cursor-pointer text-navy-900 font-medium">
                    <input
                      type="checkbox"
                      checked={includeTypedTopics}
                      onChange={(e) => setIncludeTypedTopics(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300 text-navy-900"
                    />
                    <span>
                      Include typed topics & headings in PDF{' '}
                      <span className="block text-[10.5px] font-normal text-slate-500">
                        Prints your front-page title, student details & section headings in custom
                        SVG technical lettering using the selected Print Visibility colour above.
                      </span>
                    </span>
                  </label>
                  <label className="flex items-start gap-2 cursor-pointer text-slate-700">
                    <input
                      type="checkbox"
                      checked={showAnnotations}
                      onChange={(e) => onShowAnnotationsChange(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300 text-navy-900"
                    />
                    <span>
                      Show optional construction annotations & dimension ticks{' '}
                      <span className="block text-[10.5px] text-slate-500">
                        Uncheck for clean direct-pen writing (retains essential borders, baselines,
                        tables & grids).
                      </span>
                    </span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                    <input
                      type="checkbox"
                      checked={showReferencePrompts}
                      onChange={(e) => setShowReferencePrompts(e.target.checked)}
                      className="rounded border-slate-300 text-navy-900"
                    />
                    Show faint column & axis reference labels
                  </label>
                </div>

                <div className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-700">
                    <input
                      type="checkbox"
                      checked={practiceOutlines}
                      onChange={(e) => setPracticeOutlines(e.target.checked)}
                      className="rounded border-slate-300 text-navy-900"
                    />
                    Include faint character outlines on practice sheet
                  </label>
                  <button
                    type="button"
                    onClick={handleDownloadPracticeSheet}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-navy-900 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    <PenTool className="w-3.5 h-3.5" />
                    Download A–Z / 0–9 Practice Sheet ({GREY_GUIDE_PALETTES[visibilityMode].blackPercent}% Grey)
                  </button>
                </div>
              </div>

              {/* Embedded Real PDF Preview */}
              <div className="lg:col-span-7 border border-slate-200 rounded-xl bg-slate-100 overflow-hidden h-[420px] lg:h-full flex flex-col">
                {generating ? (
                  <div className="flex-1 flex flex-col items-center justify-center gap-2 text-xs text-slate-600">
                    <Loader2 className="w-6 h-6 animate-spin text-navy-900" />
                    Generating Light-Grey Vector PDF ({GREY_GUIDE_PALETTES[visibilityMode].label})...
                  </div>
                ) : errorMsg ? (
                  <div className="flex-1 flex items-center justify-center p-6 text-xs text-red-600">
                    {errorMsg}
                  </div>
                ) : pdfUrl ? (
                  <iframe
                    src={pdfUrl}
                    title="Final A4 Light-Grey Handwriting Guide PDF Preview"
                    className="w-full h-full bg-white"
                  />
                ) : null}
              </div>
            </div>
          ) : (
            <div className="space-y-5 lg:flex-1 lg:overflow-y-auto lg:pr-1.5">
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-center">
                  <div className="text-lg font-bold text-emerald-700">{passedCount}</div>
                  <div className="text-[11px] font-medium text-emerald-800">Passed</div>
                </div>
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-center">
                  <div className="text-lg font-bold text-amber-700">{warningCount}</div>
                  <div className="text-[11px] font-medium text-amber-800">Warnings</div>
                </div>
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-center">
                  <div className="text-lg font-bold text-red-700">{attentionCount}</div>
                  <div className="text-[11px] font-medium text-red-800">Needs Attention</div>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">
                <strong>Important:</strong> Passing this automated checker verifies formatting,
                physical A4 layout, and structural setup—it does <strong>not</strong> guarantee full
                marks. Complete your handwritten report carefully using genuine experimental data.
              </div>

              <div className="space-y-2">
                {checks.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-lg border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-start justify-between gap-2"
                  >
                    <div className="flex items-start gap-2.5">
                      {item.status === 'passed' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : item.status === 'warning' ? (
                        <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-navy-900">{item.title}</span>
                          <span
                            className={`text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded ${
                              item.status === 'passed'
                                ? 'bg-emerald-50 text-emerald-700'
                                : item.status === 'warning'
                                  ? 'bg-amber-50 text-amber-700'
                                  : 'bg-red-50 text-red-700'
                            }`}
                          >
                            {item.status === 'needs-attention' ? 'Needs Attention' : item.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">{item.explanation}</p>
                        {item.status !== 'passed' && (
                          <p className="text-[11px] text-blue-700">Tip: {item.suggestion}</p>
                        )}
                      </div>
                    </div>

                    {item.sectionId && item.status !== 'passed' && (
                      <button
                        type="button"
                        onClick={() => {
                          onJumpToSection(item.sectionId!);
                          onClose();
                        }}
                        className="shrink-0 self-start inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-navy-900 bg-slate-100 hover:bg-slate-200 rounded-md"
                      >
                        Configure
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-navy-50/60 border border-navy-100 space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900">
                  Handwritten Presentation & Marking Reminders
                </h3>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-1.5 text-xs text-slate-700">
                  {ACADEMIC_REMINDERS.map((r, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-blue-600 font-bold">•</span>
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-navy-900"
          >
            Back to Workspace
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={generating || (scope === 'selected' && selectedIds.length === 0)}
            className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg shadow-sm disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Download Light-Grey A4 Guide ({GREY_GUIDE_PALETTES[visibilityMode].blackPercent}% Black)
          </button>
        </div>
      </div>
    </div>
  );
};
