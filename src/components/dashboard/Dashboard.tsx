import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Compass,
  Download,
  FileText,
  FolderOpen,
  Grid3X3,
  PenTool,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { LabReport, ReportTemplate, StudentProfile } from '../../types/report';
import { getReportOverallCompletion } from '../../utils/reportHelpers';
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
  onOpenLetteringStudio: () => void;
  onOpenBlueprintBuilder: () => void;
  onDeleteCustomTemplate: (templateId: string) => void;
}

function formatRelativeTime(iso: string): string {
  try {
    const diffMs = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return 'Edited just now';
    if (mins < 60) return `Edited ${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `Edited ${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days === 1) return 'Edited yesterday';
    if (days < 7) return `Edited ${days}d ago`;
    return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch {
    return iso;
  }
}

function getMonogram(title: string, idx: number): { text: string; tone: string } {
  const words = (title || 'LR').replace(/[^A-Za-z0-9\s]/g, '').trim().split(/\s+/);
  const text =
    words.length >= 2
      ? `${words[0][0] ?? 'L'}${words[1][0] ?? 'R'}`.toUpperCase()
      : (words[0]?.slice(0, 2) || 'LR').toUpperCase();
  const tones = [
    'bg-[#131b2e] text-white',
    'bg-[#006398] text-white',
    'bg-[#e6e8ea] text-[#191c1e]',
  ];
  return { text, tone: tones[idx % tones.length] };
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
  onOpenLetteringStudio,
  onOpenBlueprintBuilder,
  onDeleteCustomTemplate,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const totalCalibratedSheets = reports.reduce((sum, r) => sum + r.sections.length, 0);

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
    <div className="flex flex-col w-full flex-1">
      {/* Dark Blueprint Hero Banner */}
      <section className="relative w-full bg-blueprint text-white overflow-hidden">
        <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-[#006398]/25 blur-3xl pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-10 pt-10 pb-20 lg:pt-14 lg:pb-24 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl flex flex-col gap-4">
            <div className="inline-flex items-center gap-2 self-start px-2.5 py-1 rounded bg-white/10 backdrop-blur-sm border border-white/10">
              <span className="w-2 h-2 rounded-full bg-[#5bb8fe] animate-pulse" />
              <span className="font-mono text-[11px] font-medium tracking-[0.04em] text-[#cce5ff] uppercase">
                ISO 5457 · A4 DRAFTING WORKSPACE
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-[40px] font-semibold leading-[1.18] tracking-[-0.02em] text-white">
              A4 Technical Lettering &amp; Blueprint Studio
            </h1>
            <p className="text-sm sm:text-base text-[#bec6e0] max-w-xl leading-relaxed">
              Calibrated millimetre gridlines, standardized engineering lettering guides, and
              structured A4 templates built for university lab reports and technical briefs.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onOpenBlueprintBuilder}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#006398] text-white text-sm font-medium shadow-md hover:bg-[#5bb8fe] hover:text-[#001d31] transition-all"
              >
                <Compass className="w-4 h-4" />
                <span>Open Blueprint Builder</span>
              </button>
              <button
                type="button"
                onClick={onOpenLetteringStudio}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white/10 text-white text-sm font-medium hover:bg-white/20 transition-all backdrop-blur-sm"
              >
                <PenTool className="w-4 h-4" />
                <span>Practice Lettering</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-lg border border-white/15 bg-white/5 text-xs sm:text-sm font-medium text-[#dae2fd] hover:bg-white/15 transition-all"
                title="Import LabWrite JSON backup"
              >
                <Upload className="w-4 h-4" />
                <span>Import Backup</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>

          {/* Calibration Spec Card */}
          <div className="hidden lg:flex items-center gap-6 bg-white/5 backdrop-blur-md p-4 rounded-xl border border-white/10 shadow-lg">
            <div className="flex flex-col gap-1">
              <span className="font-mono text-[10px] font-medium tracking-[0.05em] text-[#cce5ff] uppercase">
                Calibration
              </span>
              <span className="font-display text-[22px] font-semibold leading-tight text-white">
                210 × 297 mm
              </span>
              <span className="font-mono text-[11px] text-[#bec6e0]">Scale 1:1 · 300 DPI</span>
              {studentProfile?.registrationNumber && (
                <span className="font-mono text-[10px] text-[#5bb8fe] pt-1">
                  PROFILE · {studentProfile.registrationNumber}
                </span>
              )}
            </div>
            <svg
              aria-hidden="true"
              className="w-20 h-24 text-[#5bb8fe]"
              fill="none"
              viewBox="0 0 80 96"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect
                height="84"
                rx="2"
                stroke="currentColor"
                strokeOpacity="0.7"
                strokeWidth="1.5"
                width="64"
                x="8"
                y="6"
              />
              <line stroke="currentColor" strokeWidth="1.5" x1="16" x2="64" y1="20" y2="20" />
              <line
                stroke="currentColor"
                strokeOpacity="0.5"
                strokeWidth="1"
                x1="16"
                x2="48"
                y1="30"
                y2="30"
              />
              <line
                stroke="currentColor"
                strokeDasharray="3 3"
                strokeOpacity="0.35"
                strokeWidth="1"
                x1="16"
                x2="64"
                y1="42"
                y2="42"
              />
              <line
                stroke="currentColor"
                strokeDasharray="3 3"
                strokeOpacity="0.35"
                strokeWidth="1"
                x1="16"
                x2="64"
                y1="54"
                y2="54"
              />
              <line
                stroke="currentColor"
                strokeDasharray="3 3"
                strokeOpacity="0.35"
                strokeWidth="1"
                x1="16"
                x2="54"
                y1="66"
                y2="66"
              />
              <rect
                height="12"
                stroke="currentColor"
                strokeOpacity="0.7"
                strokeWidth="1"
                width="20"
                x="44"
                y="72"
              />
            </svg>
          </div>
        </div>
      </section>

      {/* 3 Overlapping Metric Cards */}
      <section className="max-w-7xl w-full mx-auto px-6 lg:px-10 -mt-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl p-5 border border-[#c6c6cd]/40 shadow-md flex items-center justify-between gap-4">
            <div className="flex flex-col gap-1 min-w-0">
              <span className="font-mono text-[11px] font-medium tracking-[0.04em] text-[#45464d] uppercase">
                Saved Reports
              </span>
              <span className="font-display text-[28px] font-semibold leading-9 text-[#191c1e]">
                {reports.length}
              </span>
              <span className="text-xs text-[#006398]">Local storage synced</span>
            </div>
            <div className="w-12 h-12 rounded-lg bg-[#cce5ff]/60 text-[#006398] flex items-center justify-center shrink-0">
              <FolderOpen className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-[#c6c6cd]/40 shadow-md flex items-center justify-between gap-4">
            <div className="flex flex-col gap-1 min-w-0">
              <span className="font-mono text-[11px] font-medium tracking-[0.04em] text-[#45464d] uppercase">
                Calibrated Sheets
              </span>
              <span className="font-display text-[28px] font-semibold leading-9 text-[#191c1e]">
                {totalCalibratedSheets}
              </span>
              <span className="text-xs text-[#45464d]">A4 · 300 DPI ready</span>
            </div>
            <div className="w-12 h-12 rounded-lg bg-[#f2f4f6] text-[#131b2e] flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 border border-[#c6c6cd]/40 shadow-md flex items-center justify-between gap-4">
            <div className="flex flex-col gap-1 min-w-0">
              <span className="font-mono text-[11px] font-medium tracking-[0.04em] text-[#45464d] uppercase">
                Active Grid
              </span>
              <span className="font-display text-[28px] font-semibold leading-9 text-[#191c1e]">
                5×4 mm
              </span>
              <span className="text-xs text-[#45464d]">Major / minor pitch</span>
            </div>
            <div className="w-12 h-12 rounded-lg bg-[#f2f4f6] text-[#006398] flex items-center justify-center shrink-0">
              <Grid3X3 className="w-5 h-5" />
            </div>
          </div>
        </div>
      </section>

      {/* Main 12-Col Split: Recent Reports (7) + Academic Report Templates (5) */}
      <section className="max-w-7xl w-full mx-auto px-6 lg:px-10 py-8 mt-2">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: 01 / Recent Reports & Drafts */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-medium tracking-[0.04em] text-[#006398] uppercase">
                  01 /
                </span>
                <h2 className="font-display text-[22px] font-semibold tracking-[-0.01em] text-[#191c1e]">
                  Recent Reports &amp; Drafts
                </h2>
              </div>
              <span className="font-mono text-[11px] font-medium text-[#45464d] bg-[#f2f4f6] border border-[#c6c6cd]/50 px-2.5 py-1 rounded uppercase">
                {reports.length} ACTIVE
              </span>
            </div>

            {reports.length === 0 ? (
              <div className="bg-white rounded-xl border border-dashed border-[#c6c6cd] p-8 text-center space-y-3">
                <p className="text-sm font-semibold text-[#191c1e]">No A4 reports saved yet</p>
                <p className="text-xs text-[#45464d] max-w-sm mx-auto">
                  Start a new calibrated A4 engineering lab report or pick an ISO A4 template on the
                  right.
                </p>
                <button
                  type="button"
                  onClick={() => onNewReport()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#000000] text-white text-xs font-medium hover:bg-[#131b2e] transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Create First Report
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {reports.map((rep, idx) => {
                  const comp = getReportOverallCompletion(rep);
                  const mono = getMonogram(rep.experimentTitle, idx);
                  return (
                    <article
                      key={rep.id}
                      className="bg-white rounded-xl p-5 border border-[#c6c6cd]/45 shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-4 min-w-0">
                        <div
                          className={`w-11 h-11 rounded-lg flex items-center justify-center shrink-0 font-mono text-[13px] font-medium ${mono.tone}`}
                        >
                          {mono.text}
                        </div>
                        <div className="flex flex-col gap-1 min-w-0">
                          <h3 className="text-[15px] font-semibold text-[#191c1e] truncate">
                            {rep.experimentTitle || 'Untitled Lab Report'}
                          </h3>
                          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#45464d]">
                            <span>{formatRelativeTime(rep.updatedAt)}</span>
                            <span>·</span>
                            <span className="text-[#006398]">
                              {comp.completedSections} / {comp.totalSections} sections
                            </span>
                            {rep.studentInfo.registrationNumber && (
                              <>
                                <span>·</span>
                                <span>{rep.studentInfo.registrationNumber}</span>
                              </>
                            )}
                          </div>
                          <div className="w-40 h-1.5 bg-[#f2f4f6] rounded-full overflow-hidden mt-1">
                            <div
                              className="h-full bg-[#006398] rounded-full transition-all"
                              style={{ width: `${Math.max(8, comp.percent)}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onDownloadPdf(rep)}
                          title="Quick download A4 PDF guide"
                          className="p-2 rounded-lg border border-[#c6c6cd]/60 text-[#45464d] hover:text-[#006398] hover:border-[#006398]/50 hover:bg-[#f7f9fb] transition-colors"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        {confirmDeleteId === rep.id ? (
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteReport(rep.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2.5 py-2 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
                          >
                            Confirm
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(rep.id)}
                            title="Delete report"
                            className="p-2 rounded-lg border border-[#c6c6cd]/60 text-[#45464d] hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onEditReport(rep.id)}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#000000] text-white text-sm font-medium hover:bg-[#131b2e] transition-colors"
                        >
                          <span>Resume</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: 02 / Academic Report Templates */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-medium tracking-[0.04em] text-[#006398] uppercase">
                  02 /
                </span>
                <h2 className="font-display text-[22px] font-semibold tracking-[-0.01em] text-[#191c1e]">
                  Academic Report Templates
                </h2>
              </div>
              <span className="font-mono text-[11px] font-medium text-[#45464d] bg-[#f2f4f6] border border-[#c6c6cd]/50 px-2.5 py-1 rounded uppercase">
                ISO A4
              </span>
            </div>

            <div className="flex flex-col gap-3">
              {templates.map((tpl) => (
                <div
                  key={tpl.id}
                  className="bg-white rounded-xl p-4 border border-[#c6c6cd]/45 shadow-sm hover:shadow-md transition-shadow flex items-center gap-4"
                >
                  <div className="w-16 rounded bg-[#f2f4f6] border border-[#c6c6cd]/40 overflow-hidden shrink-0">
                    <CoverThumbnail
                      title={tpl.name.toUpperCase()}
                      name={studentProfile?.fullName || 'STUDENT NAME'}
                      registrationNumber={studentProfile?.registrationNumber || 'E/22/001'}
                      className="w-full"
                    />
                  </div>
                  <div className="flex flex-col gap-1 min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-[15px] font-semibold text-[#191c1e] truncate">
                        {tpl.name}
                      </h3>
                      {!tpl.isBuiltIn && (
                        <button
                          type="button"
                          onClick={() => onDeleteCustomTemplate(tpl.id)}
                          title="Delete custom template"
                          className="p-1 text-slate-400 hover:text-red-600 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-[#45464d] line-clamp-2 leading-relaxed">
                      {tpl.description}
                    </p>
                    <div className="pt-1.5 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onNewReport(tpl.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#cce5ff]/60 text-[#004b73] font-mono text-[11px] font-medium hover:bg-[#006398] hover:text-white transition-colors"
                      >
                        <span>Use Template</span>
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-mono text-[10px] text-[#76777d]">
                        {tpl.sections.length} SHEETS
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
