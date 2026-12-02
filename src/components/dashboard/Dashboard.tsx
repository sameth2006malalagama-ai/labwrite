import React, { useRef, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  FilePlus2,
  FileText,
  FolderOpen,
  Layers,
  LayoutTemplate,
  MessageSquare,
  Pencil,
  PenTool,
  Ruler,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
} from 'lucide-react';
import { LabReport, ReportTemplate, StudentProfile } from '../../types/report';
import { getReportOverallCompletion } from '../../utils/reportHelpers';
import { BrandLogo } from '../common/BrandLogo';
import { CoverThumbnail } from '../common/CoverThumbnail';

interface DashboardProps {
  reports: LabReport[];
  templates: ReportTemplate[];
  studentProfile?: StudentProfile;
  onNewReport: (preselectedTemplateId?: string) => void;
  onEditReport: (reportId: string) => void;
  onDownloadPdf: (report: LabReport) => void;
  onDeleteReport: (reportId: string) => void;
  onImportJson: (jsonText: string) => void;
  onOpenGuide: () => void;
  onOpenLetteringStudio: () => void;
  onOpenFeedback: () => void;
  onDeleteCustomTemplate: (templateId: string) => void;
}

function formatDateShort(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return iso;
  }
}

export const Dashboard: React.FC<DashboardProps> = ({
  reports,
  templates,
  studentProfile,
  onNewReport,
  onEditReport,
  onDownloadPdf,
  onDeleteReport,
  onImportJson,
  onOpenGuide,
  onOpenLetteringStudio,
  onOpenFeedback,
  onDeleteCustomTemplate,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | 'drafts' | 'ready'>('all');

  const draftReports = reports.filter((r) => getReportOverallCompletion(r).percent < 85);
  const readyReports = reports.filter((r) => getReportOverallCompletion(r).percent >= 85);
  const filteredReports =
    activeFilter === 'drafts'
      ? draftReports
      : activeFilter === 'ready'
        ? readyReports
        : reports;

  const showcaseReport = reports[0];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportJson(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="min-h-screen bg-paper-grid flex flex-col">
      {/* Translucent Sticky Studio Navigation */}
      <header className="bg-white/85 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <BrandLogo />
          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={onOpenLetteringStudio}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold text-navy-900 bg-sky-50/90 border border-sky-200/90 rounded-xl hover:bg-sky-100/80 transition-all"
            >
              <PenTool className="w-4 h-4 text-sky-600" />
              <span className="hidden sm:inline">Lettering Practice</span>
              <span className="sm:hidden">Practice</span>
            </button>
            <button
              type="button"
              onClick={onOpenGuide}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:text-navy-900 transition-all"
            >
              <BookOpen className="w-4 h-4 text-slate-500" />
              <span className="hidden sm:inline">Formatting Guide</span>
              <span className="sm:hidden">Guide</span>
            </button>
            <button
              type="button"
              onClick={onOpenFeedback}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:text-navy-900 transition-all"
              title="Send feedback or report an issue"
            >
              <MessageSquare className="w-4 h-4 text-slate-500" />
              <span className="hidden md:inline">Feedback</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all"
              title="Import LabWrite JSON backup"
            >
              <Upload className="w-4 h-4 text-slate-500" />
              <span className="hidden md:inline">Import Backup</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => onNewReport()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-navy-900 rounded-xl hover:bg-navy-800 shadow-sm hover:shadow-md transition-all active:translate-y-px"
            >
              <FilePlus2 className="w-4 h-4" />
              <span>New Report</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-9">
        {/* Architectural Blueprint Hero */}
        <section className="relative overflow-hidden rounded-3xl bg-blueprint text-white shadow-lift border border-navy-800 animate-fade-up">
          {/* Subtle ambient radial glow */}
          <div
            className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full opacity-25 blur-3xl"
            style={{
              background: 'radial-gradient(circle, #4aa8ff 0%, transparent 70%)',
            }}
            aria-hidden="true"
          />

          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-9 lg:p-11 items-center">
            {/* Hero Copy & CTAs */}
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-blueprint-400 text-[11px] font-semibold uppercase tracking-[0.14em]">
                <Ruler className="w-3.5 h-3.5" />
                A4 Technical Lettering & Handwriting Blueprint Studio
              </div>

              <h1 className="font-display text-2xl sm:text-4xl lg:text-[40px] font-bold tracking-tight leading-[1.12] text-white">
                {studentProfile?.fullName
                  ? `Ready for your next practical, ${studentProfile.fullName.split(' ')[0]}?`
                  : 'Precision blueprints for handwritten engineering lab reports.'}
              </h1>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                Prepare academically structured A4 blueprints with custom single-stroke SVG
                lettering (<span className="font-mono text-white">10×8 mm</span>,{' '}
                <span className="font-mono text-white">5×4 mm</span>,{' '}
                <span className="font-mono text-white">4×3 mm</span>), millimetre graph grids, and
                calibrated light-grey printable guides.
              </p>

              {studentProfile?.registrationNumber && (
                <div className="inline-flex flex-wrap items-center gap-2.5 px-3.5 py-1.5 rounded-xl bg-white/8 border border-white/12 text-xs text-slate-200">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
                    <UserCheck className="w-3.5 h-3.5" />
                    Saved Profile:
                  </span>
                  <span className="font-mono text-white">
                    {studentProfile.registrationNumber}
                  </span>
                  {studentProfile.groupNumber && (
                    <span className="text-slate-300">• {studentProfile.groupNumber}</span>
                  )}
                  {studentProfile.semester && (
                    <span className="text-slate-300">• {studentProfile.semester}</span>
                  )}
                </div>
              )}

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNewReport()}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-navy-950 bg-white rounded-xl hover:bg-sky-50 shadow-glow transition-all active:translate-y-px"
                >
                  <FilePlus2 className="w-4 h-4 text-navy-900" />
                  New Laboratory Report
                </button>
                <button
                  type="button"
                  onClick={onOpenLetteringStudio}
                  className="btn-ghost-dark rounded-xl"
                >
                  <PenTool className="w-4 h-4 text-blueprint-400" />
                  A–Z & 0–9 Lettering Studio
                </button>
                <button
                  type="button"
                  onClick={onOpenGuide}
                  className="btn-ghost-dark rounded-xl"
                >
                  <BookOpen className="w-4 h-4 text-blueprint-400" />
                  Academic Standards
                </button>
              </div>

              {/* 4-Step Workflow Strip */}
              <div className="pt-4 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                {[
                  ['01', 'Enter Details', 'Student & practical info'],
                  ['02', 'Customize Sheets', 'Tables, math & axes'],
                  ['03', 'Preview Grey', '10%, 20% or 30% ink'],
                  ['04', 'Print & Handwrite', '100% scale on A4'],
                ].map(([num, title, sub]) => (
                  <div key={num} className="space-y-0.5">
                    <div className="font-mono text-[10px] font-semibold text-blueprint-400">
                      STEP {num}
                    </div>
                    <div className="font-semibold text-white">{title}</div>
                    <div className="text-[11px] text-slate-400">{sub}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Floating Live Technical-Lettering A4 Specimen */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[270px] sm:max-w-[290px]">
                {/* Dimension callout badges */}
                <div className="hidden sm:flex items-center gap-1.5 absolute -left-8 top-6 z-10 px-2.5 py-1 rounded-lg bg-navy-950/90 border border-blueprint-400/40 text-[10px] font-mono text-blueprint-400 shadow-lg">
                  <span>A4 • 210 × 297 mm</span>
                </div>
                <div className="hidden sm:flex items-center gap-1.5 absolute -left-8 bottom-10 z-10 px-2.5 py-1 rounded-lg bg-navy-950/90 border border-emerald-400/40 text-[10px] font-mono text-emerald-300 shadow-lg">
                  <Sparkles className="w-3 h-3" />
                  <span>Vector SVG Paths</span>
                </div>

                <div className="rounded-xl bg-white p-2.5 shadow-sheet ring-1 ring-white/20 transition-transform duration-500 hover:-translate-y-1">
                  <CoverThumbnail
                    title={showcaseReport?.experimentTitle || 'ANALYSIS OF A PLANE TRUSS'}
                    name={
                      showcaseReport?.studentInfo.fullName ||
                      studentProfile?.fullName ||
                      'PERERA K.A.S.'
                    }
                    registrationNumber={
                      showcaseReport?.studentInfo.registrationNumber ||
                      studentProfile?.registrationNumber ||
                      'E/22/012'
                    }
                    groupNumber={
                      showcaseReport?.studentInfo.groupNumber ||
                      studentProfile?.groupNumber ||
                      'GROUP A1.1'
                    }
                    semester={
                      showcaseReport?.studentInfo.semester ||
                      studentProfile?.semester ||
                      'SEMESTER 03'
                    }
                    labDate={showcaseReport?.labDate || '2026-11-29'}
                    strokeScale={2.6}
                    showGlyphBoxes
                    showDimensions
                    className="w-full h-auto rounded border border-slate-100"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Metrics Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          <div className="surface-card p-4 sm:p-5 flex items-start justify-between">
            <div>
              <div className="text-xs font-medium text-slate-500">Total Practicals</div>
              <div className="mt-1 font-display text-2xl sm:text-3xl font-bold text-navy-950">
                {reports.length}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">Stored locally in browser</div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-navy-50 text-navy-900 flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
          </div>

          <div className="surface-card p-4 sm:p-5 flex items-start justify-between">
            <div>
              <div className="text-xs font-medium text-slate-500">Saved Drafts</div>
              <div className="mt-1 font-display text-2xl sm:text-3xl font-bold text-amber-600">
                {draftReports.length}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">In-progress blueprints</div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>

          <div className="surface-card p-4 sm:p-5 flex items-start justify-between">
            <div>
              <div className="text-xs font-medium text-slate-500">Print-Ready (85%+)</div>
              <div className="mt-1 font-display text-2xl sm:text-3xl font-bold text-emerald-600">
                {readyReports.length}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">Sections configured</div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>

          <div className="surface-card p-4 sm:p-5 flex items-start justify-between">
            <div>
              <div className="text-xs font-medium text-slate-500">Report Templates</div>
              <div className="mt-1 font-display text-2xl sm:text-3xl font-bold text-sky-600">
                {templates.length}
              </div>
              <div className="mt-0.5 text-[11px] text-slate-400">Built-in & custom</div>
            </div>
            <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <LayoutTemplate className="w-4 h-4" />
            </div>
          </div>
        </section>

        {/* Recent Reports & Saved Drafts */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-navy-900 text-white flex items-center justify-center">
                <FolderOpen className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-navy-950">
                  Recent Reports & Saved Drafts
                </h2>
                <p className="text-xs text-slate-500">
                  Reopen any report to refine sections or print light-grey A4 handwriting guides
                </p>
              </div>
            </div>

            <div className="inline-flex bg-white border border-slate-200/90 rounded-xl p-1 shadow-2xs self-start">
              {(['all', 'drafts', 'ready'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveFilter(tab)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                    activeFilter === tab
                      ? 'bg-navy-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  {tab === 'all'
                    ? `All (${reports.length})`
                    : tab === 'drafts'
                      ? `Drafts (${draftReports.length})`
                      : `Ready (${readyReports.length})`}
                </button>
              ))}
            </div>
          </div>

          {filteredReports.length === 0 ? (
            <div className="surface-card border-dashed border-slate-300 p-10 text-center space-y-3.5">
              <div className="w-12 h-12 rounded-2xl bg-navy-50 text-navy-800 flex items-center justify-center mx-auto">
                <FileText className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-base font-bold text-navy-950">
                  {reports.length === 0
                    ? 'Start your first laboratory report blueprint'
                    : 'No reports match this filter'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                  Select the Plane Truss practical template or configure a custom structure. Every
                  change auto-saves privately in your browser.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNewReport()}
                className="btn-primary rounded-xl text-xs"
              >
                <FilePlus2 className="w-4 h-4" />
                Create Laboratory Report
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredReports.map((report) => {
                const status = getReportOverallCompletion(report);
                const isComplete = status.percent >= 85;
                return (
                  <article
                    key={report.id}
                    className="group surface-card p-5 hover:border-slate-300 hover:shadow-md transition-all flex flex-col justify-between gap-4"
                  >
                    <div className="flex gap-4">
                      {/* Live Miniature A4 Cover Thumbnail */}
                      <button
                        type="button"
                        onClick={() => onEditReport(report.id)}
                        className="w-20 shrink-0 rounded-lg border border-slate-200 bg-slate-50 p-1 shadow-2xs group-hover:border-sky-300 transition-colors self-start"
                        title="Open report workspace"
                      >
                        <CoverThumbnail
                          title={report.experimentTitle}
                          name={report.studentInfo.fullName}
                          registrationNumber={report.studentInfo.registrationNumber}
                          groupNumber={report.studentInfo.groupNumber}
                          semester={report.studentInfo.semester}
                          labDate={report.labDate}
                          strokeScale={3.4}
                        />
                      </button>

                      <div className="flex-1 min-w-0 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-sm font-bold text-navy-950 leading-snug line-clamp-2">
                            {report.experimentTitle || 'Untitled Practical Report'}
                          </h3>
                          <span
                            className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${
                              isComplete
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}
                          >
                            {isComplete ? (
                              <CheckCircle2 className="w-3 h-3" />
                            ) : (
                              <Clock className="w-3 h-3" />
                            )}
                            {status.percent}%
                          </span>
                        </div>

                        <div className="text-xs text-slate-600 space-y-0.5">
                          <div className="font-medium text-slate-800 truncate">
                            {report.studentInfo.fullName || 'Unnamed Student'}
                          </div>
                          {report.studentInfo.registrationNumber && (
                            <div className="text-[11px] font-mono text-slate-500">
                              {report.studentInfo.registrationNumber}
                              {report.studentInfo.groupNumber
                                ? ` • ${report.studentInfo.groupNumber}`
                                : ''}
                            </div>
                          )}
                          <div className="text-[10.5px] text-slate-400 pt-0.5">
                            Updated {formatDateShort(report.updatedAt)}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isComplete ? 'bg-emerald-500' : 'bg-sky-600'
                          }`}
                          style={{ width: `${status.percent}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span>
                          {status.completedSections}/{status.totalSections} sections configured
                        </span>
                        <span>Created {formatDateShort(report.createdAt)}</span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onEditReport(report.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-navy-900 rounded-xl hover:bg-navy-800 transition-all"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Open Studio
                      </button>
                      <button
                        type="button"
                        onClick={() => onDownloadPdf(report)}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-navy-900 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors"
                        title="Download Light-Grey A4 Preparation Guide PDF"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Guide PDF
                      </button>
                      {confirmDeleteId === report.id ? (
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteReport(report.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2.5 py-2 text-xs font-semibold text-white bg-red-600 rounded-xl hover:bg-red-700 transition-colors"
                        >
                          Confirm
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(report.id)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                          title="Delete report"
                          aria-label="Delete report"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Report Templates Section */}
        <section className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-600 text-white flex items-center justify-center">
              <LayoutTemplate className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-navy-950">
                Laboratory Report Templates
              </h2>
              <p className="text-xs text-slate-500">
                Standard academic section structures ready for handwritten report preparation
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {templates.map((tpl) => (
              <div
                key={tpl.id}
                className="surface-card p-5 hover:border-slate-300 hover:shadow-md transition-all flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-navy-950">{tpl.name}</h3>
                    <span
                      className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md shrink-0 ${
                        tpl.isBuiltIn
                          ? 'bg-sky-50 text-sky-700 border border-sky-200/80'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {tpl.isBuiltIn ? 'Standard' : 'Custom'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{tpl.description}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {tpl.sections.map((s, idx) => (
                      <span
                        key={`${tpl.id}-${idx}`}
                        className="text-[10.5px] bg-slate-50 border border-slate-200/90 text-slate-700 px-2 py-0.5 rounded-md font-medium"
                      >
                        <span className="font-mono text-slate-400 mr-1">{idx + 1}.</span>
                        {s.title}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onNewReport(tpl.id)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-navy-900 bg-slate-100 rounded-xl hover:bg-navy-900 hover:text-white transition-all"
                  >
                    <span>Start With Template</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  {!tpl.isBuiltIn && (
                    <button
                      type="button"
                      onClick={() => onDeleteCustomTemplate(tpl.id)}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                      title="Delete custom template"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200/80 bg-white py-5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-navy-900">LabWrite</span>
            <span>•</span>
            <span>A4 Handwritten Engineering Lab Report Assistant</span>
          </div>
          <div>
            100% local IndexedDB storage — your academic profile and drafts stay private on your
            device.
          </div>
        </div>
      </footer>
    </div>
  );
};
