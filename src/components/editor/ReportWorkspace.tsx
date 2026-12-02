import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BookmarkPlus,
  BookOpen,
  CheckCircle2,
  Circle,
  Download,
  Eye,
  FileCheck2,
  FileJson,
  List,
  MessageSquare,
  Pencil,
  PenTool,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import {
  DataTable,
  GuideVisibilityMode,
  LabReport,
  ReportSection,
  ReportTemplate,
  SectionType,
} from '../../types/report';
import { createEmptySection, uid } from '../../templates/builtInTemplates';
import {
  getReportOverallCompletion,
  getSectionCompletion,
} from '../../utils/reportHelpers';
import { storage } from '../../storage/db';
import { FrontPageEditor } from './sections/FrontPageEditor';
import { ObservationSheetEditor } from './sections/ObservationSheetEditor';
import { CalculationStepsEditor } from './sections/CalculationStepsEditor';
import { TabulationEditor } from './sections/TabulationEditor';
import { GraphsEditor } from './sections/GraphsEditor';
import { ResultsEditor } from './sections/ResultsEditor';
import { DiscussionEditor } from './sections/DiscussionEditor';
import { ReferencesEditor } from './sections/ReferencesEditor';
import { OptionalSectionEditor } from './sections/OptionalSectionEditor';
import { ScratchSheetEditor } from './sections/ScratchSheetEditor';
import { PageLayoutControls } from './PageLayoutControls';
import { LiveA4Preview } from '../preview/LiveA4Preview';
import { ExportModal } from '../export/ExportModal';
import { BrandLogo } from '../common/BrandLogo';

interface ReportWorkspaceProps {
  report: LabReport;
  template?: ReportTemplate;
  saveState: 'saved' | 'saving';
  onUpdateReport: (updated: LabReport) => void;
  onBackToDashboard: () => void;
  onSaveAsTemplate: (template: ReportTemplate) => void;
  onOpenGuide: () => void;
  onOpenLetteringStudio: () => void;
  onOpenFeedback: () => void;
}

const ADDABLE_SECTIONS: { type: SectionType; label: string }[] = [
  { type: 'coursework-submission', label: 'Coursework Submission Form' },
  { type: 'lab-sheets', label: 'Lab Sheets' },
  { type: 'observation-sheet', label: 'Observation Sheet' },
  { type: 'specimen-calculation', label: 'Specimen Calculation' },
  { type: 'tabulation', label: 'Tabulation' },
  { type: 'graphs', label: 'Graphs' },
  { type: 'calculations', label: 'Calculation' },
  { type: 'results', label: 'Results' },
  { type: 'discussion', label: 'Discussion' },
  { type: 'references', label: 'References' },
  { type: 'scratch', label: 'Scratch / Rough Work Page' },
  { type: 'custom', label: 'Custom Section' },
];

export const ReportWorkspace: React.FC<ReportWorkspaceProps> = ({
  report,
  template,
  saveState,
  onUpdateReport,
  onBackToDashboard,
  onSaveAsTemplate,
  onOpenGuide,
  onOpenLetteringStudio,
  onOpenFeedback,
}) => {
  const [activeSectionId, setActiveSectionId] = useState<string>(
    report.sections[0]?.id ?? ''
  );
  const [mobileTab, setMobileTab] = useState<'sections' | 'edit' | 'preview'>('edit');
  const [showPreviewDesktop, setShowPreviewDesktop] = useState<boolean>(true);
  const [visibilityMode, setVisibilityMode] = useState<GuideVisibilityMode>('normal');
  const [showAnnotations, setShowAnnotations] = useState<boolean>(true);
  const [showExportModal, setShowExportModal] = useState<boolean>(false);
  const [showAddMenu, setShowAddMenu] = useState<boolean>(false);
  const [mandatoryWarningSec, setMandatoryWarningSec] = useState<ReportSection | null>(null);
  const [saveTplModalOpen, setSaveTplModalOpen] = useState<boolean>(false);
  const [tplName, setTplName] = useState<string>('');
  const [tplSavedToast, setTplSavedToast] = useState<boolean>(false);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);

  const activeSection =
    report.sections.find((s) => s.id === activeSectionId) ?? report.sections[0];

  const overall = useMemo(() => getReportOverallCompletion(report), [report]);

  const availableTables: DataTable[] = useMemo(() => {
    const tables: DataTable[] = [];
    for (const s of report.sections) {
      if (s.type === 'tabulation' || s.type === 'observation-sheet') {
        tables.push(...s.data.tables);
      }
    }
    return tables;
  }, [report.sections]);

  const updateReportPatch = (patch: Partial<LabReport>) => {
    onUpdateReport({ ...report, ...patch, updatedAt: new Date().toISOString() });
  };

  const updateSection = (sectionId: string, updater: (sec: ReportSection) => ReportSection) => {
    onUpdateReport({
      ...report,
      sections: report.sections.map((s) => (s.id === sectionId ? updater(s) : s)),
      updatedAt: new Date().toISOString(),
    });
  };

  const moveSection = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= report.sections.length) return;
    const next = [...report.sections];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    updateReportPatch({ sections: next });
  };

  const requestRemoveSection = (sec: ReportSection) => {
    if (report.sections.length <= 1) return;
    if (sec.mandatory) {
      setMandatoryWarningSec(sec);
      return;
    }
    confirmRemoveSection(sec.id);
  };

  const confirmRemoveSection = (secId: string) => {
    const remaining = report.sections.filter((s) => s.id !== secId);
    updateReportPatch({ sections: remaining });
    if (activeSectionId === secId && remaining[0]) {
      setActiveSectionId(remaining[0].id);
    }
    setMandatoryWarningSec(null);
  };

  const handleAddSection = (type: SectionType, label: string) => {
    const sec = createEmptySection(type, label, false);
    updateReportPatch({ sections: [...report.sections, sec] });
    setActiveSectionId(sec.id);
    setShowAddMenu(false);
    setMobileTab('edit');
  };

  const handleExportJson = () => {
    const json = storage.exportReportJson(report);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(report.experimentTitle || 'labwrite_report').replace(/[^a-zA-Z0-9]+/g, '_')}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleSaveTemplate = () => {
    const name = tplName.trim();
    if (!name) return;
    const newTpl: ReportTemplate = {
      id: uid('tpl'),
      name,
      description: `Custom structure saved from "${report.experimentTitle || 'Lab Report'}" (${report.sections.length} sections).`,
      isBuiltIn: false,
      createdAt: new Date().toISOString(),
      sections: report.sections.map((s) => ({
        type: s.type,
        title: s.title,
        mandatory: s.mandatory,
      })),
    };
    onSaveAsTemplate(newTpl);
    setSaveTplModalOpen(false);
    setTplName('');
    setTplSavedToast(true);
    setTimeout(() => setTplSavedToast(false), 3000);
  };

  const renderSectionSidebar = () => (
    <div className="h-full flex flex-col bg-white border-r border-slate-200/90">
      <div className="p-4 border-b border-slate-200/80 bg-slate-50/70 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Report Blueprint
          </span>
          <span className="text-xs font-mono font-bold text-navy-950 bg-white border border-slate-200 px-2 py-0.5 rounded-md">
            {overall.percent}%
          </span>
        </div>
        <div className="w-full h-1.5 bg-slate-200/80 rounded-full overflow-hidden">
          <div
            className="h-full bg-sky-600 rounded-full transition-all duration-300"
            style={{ width: `${overall.percent}%` }}
          />
        </div>
        <div className="text-[11px] text-slate-500">
          {overall.completedSections} of {overall.totalSections} sections configured
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2.5 space-y-1">
        {report.sections.map((sec, idx) => {
          const info = getSectionCompletion(sec, report);
          const isActive = activeSection?.id === sec.id;
          return (
            <div
              key={sec.id}
              className={`group rounded-xl border transition-all ${
                isActive
                  ? 'bg-navy-900 text-white border-navy-900 shadow-sm'
                  : 'bg-white text-slate-700 border-transparent hover:bg-slate-50 hover:border-slate-200/90'
              }`}
            >
              <div className="flex items-center gap-2 px-3 py-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setActiveSectionId(sec.id);
                    setMobileTab('edit');
                  }}
                  className="flex-1 flex items-center gap-2.5 text-left min-w-0"
                >
                  {info.completed ? (
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-emerald-300' : 'text-emerald-600'
                      }`}
                    />
                  ) : (
                    <Circle
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-slate-400' : 'text-slate-300'
                      }`}
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold truncate">
                      <span
                        className={`font-mono mr-1 ${
                          isActive ? 'text-blueprint-400' : 'text-slate-400'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      {sec.title}
                    </div>
                    <div
                      className={`text-[10.5px] truncate ${
                        isActive ? 'text-slate-300' : 'text-slate-400'
                      }`}
                    >
                      {info.summary}
                    </div>
                  </div>
                </button>

                <div className="flex items-center gap-0.5 opacity-80 group-hover:opacity-100">
                  <button
                    type="button"
                    onClick={() => moveSection(idx, -1)}
                    disabled={idx === 0}
                    className={`p-1 rounded disabled:opacity-25 ${
                      isActive ? 'hover:bg-white/15' : 'hover:bg-slate-200'
                    }`}
                    title="Move up"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSection(idx, 1)}
                    disabled={idx === report.sections.length - 1}
                    className={`p-1 rounded disabled:opacity-25 ${
                      isActive ? 'hover:bg-white/15' : 'hover:bg-slate-200'
                    }`}
                    title="Move down"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                  {report.sections.length > 1 && (
                    <button
                      type="button"
                      onClick={() => requestRemoveSection(sec)}
                      className={`p-1 rounded ${
                        isActive
                          ? 'hover:bg-red-500/30 text-red-200'
                          : 'hover:bg-red-50 text-slate-400 hover:text-red-600'
                      }`}
                      title={sec.mandatory ? 'Mandatory section (warning)' : 'Remove section'}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Section & Save Template Controls */}
      <div className="p-3 border-t border-slate-200 space-y-2 relative">
        {showAddMenu && (
          <div className="absolute bottom-24 left-3 right-3 bg-white border border-slate-200 rounded-xl shadow-lg p-1.5 max-h-60 overflow-y-auto z-20">
            <div className="px-2 py-1 text-[10px] font-bold uppercase text-slate-400">
              Add Report Section
            </div>
            {ADDABLE_SECTIONS.map((item) => (
              <button
                key={item.type}
                type="button"
                onClick={() => handleAddSection(item.type, item.label)}
                className="w-full text-left px-2.5 py-1.5 text-xs text-slate-700 hover:bg-blue-50 hover:text-navy-900 rounded-lg"
              >
                + {item.label}
              </button>
            ))}
          </div>
        )}
        <button
          type="button"
          onClick={() => setShowAddMenu(!showAddMenu)}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-navy-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Section
        </button>
        <button
          type="button"
          onClick={() => setSaveTplModalOpen(true)}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[11px] font-medium text-slate-600 hover:text-navy-900 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
        >
          <BookmarkPlus className="w-3.5 h-3.5" />
          Save Structure as Template
        </button>
        {tplSavedToast && (
          <div className="text-[11px] text-center text-emerald-700 font-medium">
            Template saved to Dashboard!
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="h-screen flex flex-col bg-paper-grid overflow-hidden">
      {/* Studio Top Bar */}
      <header className="h-15 bg-navy-950 text-white border-b border-navy-800 px-3 sm:px-5 flex items-center justify-between gap-2 shrink-0 z-20">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 py-2">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="hidden sm:block">
            <BrandLogo compact tone="dark" />
          </div>
          <div className="hidden sm:block h-5 w-px bg-white/15" />
          <div className="min-w-0">
            <div className="font-display text-xs sm:text-sm font-bold text-white truncate">
              {report.experimentTitle || 'Untitled Report'}
            </div>
            <div className="text-[10.5px] text-slate-300 flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-emerald-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                {saveState === 'saving' ? 'Saving...' : 'Draft auto-saved'}
              </span>
              {report.studentInfo.registrationNumber && (
                <>
                  <span className="hidden sm:inline text-white/30">•</span>
                  <span className="hidden sm:inline font-mono text-slate-200">
                    {report.studentInfo.registrationNumber}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenLetteringStudio}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blueprint-400 bg-white/8 hover:bg-white/15 border border-white/15 rounded-xl transition-colors"
          >
            <PenTool className="w-3.5 h-3.5" />
            Lettering
          </button>
          <button
            type="button"
            onClick={onOpenGuide}
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:text-white bg-white/5 hover:bg-white/12 border border-white/12 rounded-xl transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5 text-blueprint-400" />
            Guide
          </button>
          <button
            type="button"
            onClick={onOpenFeedback}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:text-white bg-white/5 hover:bg-white/12 border border-white/12 rounded-xl transition-colors"
            title="Send feedback or report an issue"
          >
            <MessageSquare className="w-3.5 h-3.5 text-blueprint-400" />
            <span className="hidden lg:inline">Feedback</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:text-white bg-white/5 hover:bg-white/12 border border-white/12 rounded-xl transition-colors"
            title="Export JSON backup"
          >
            <FileJson className="w-3.5 h-3.5" />
            Backup
          </button>
          <button
            type="button"
            onClick={() => setShowPreviewDesktop(!showPreviewDesktop)}
            className={`hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl border transition-colors ${
              showPreviewDesktop
                ? 'bg-blueprint-500/20 text-blueprint-400 border-blueprint-400/40'
                : 'bg-white/5 text-slate-300 border-white/12 hover:bg-white/12'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Preview
          </button>
          <button
            type="button"
            onClick={() => setShowExportModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 text-xs font-semibold text-navy-950 bg-white hover:bg-sky-50 rounded-xl shadow-sm transition-all active:translate-y-px"
          >
            <FileCheck2 className="w-3.5 h-3.5 text-navy-900" />
            <span className="hidden sm:inline">Check & Export PDF</span>
            <span className="sm:hidden">Export</span>
          </button>
        </div>
      </header>

      {/* Mobile View Switcher */}
      <div className="lg:hidden bg-white border-b border-slate-200 grid grid-cols-3 text-xs font-semibold shrink-0">
        <button
          type="button"
          onClick={() => setMobileTab('sections')}
          className={`py-2.5 inline-flex items-center justify-center gap-1.5 border-b-2 ${
            mobileTab === 'sections'
              ? 'border-navy-900 text-navy-900'
              : 'border-transparent text-slate-500'
          }`}
        >
          <List className="w-3.5 h-3.5" />
          Sections
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('edit')}
          className={`py-2.5 inline-flex items-center justify-center gap-1.5 border-b-2 ${
            mobileTab === 'edit'
              ? 'border-navy-900 text-navy-900'
              : 'border-transparent text-slate-500'
          }`}
        >
          <Pencil className="w-3.5 h-3.5" />
          Edit
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('preview')}
          className={`py-2.5 inline-flex items-center justify-center gap-1.5 border-b-2 ${
            mobileTab === 'preview'
              ? 'border-navy-900 text-navy-900'
              : 'border-transparent text-slate-500'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          A4 Preview
        </button>
      </div>

      {/* Main 3-Pane Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: Sections */}
        <aside
          className={`${
            mobileTab === 'sections' ? 'block w-full' : 'hidden'
          } lg:block lg:w-64 xl:w-72 shrink-0 overflow-hidden`}
        >
          {renderSectionSidebar()}
        </aside>

        {/* Center: Active Section Editor */}
        <section
          className={`${
            mobileTab === 'edit' ? 'block w-full' : 'hidden'
          } lg:block flex-1 overflow-y-auto p-4 sm:p-6`}
        >
          {activeSection && (
            <div className="max-w-3xl mx-auto space-y-5 pb-16">
              {/* Editable Section Title Header Card */}
              <div className="surface-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex-1 min-w-[200px]">
                  <span className="text-[10.5px] font-mono font-semibold uppercase tracking-wider text-sky-600">
                    Section Heading • 5 × 4 mm Technical Lettering
                  </span>
                  <input
                    type="text"
                    value={activeSection.title}
                    onChange={(e) =>
                      updateSection(activeSection.id, (s) => ({
                        ...s,
                        title: e.target.value,
                      }))
                    }
                    className="w-full font-display text-xl sm:text-2xl font-bold text-navy-950 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-sky-600 focus:outline-none py-0.5 mt-0.5"
                  />
                </div>
                {activeSection.mandatory && (
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-navy-50 text-navy-800 border border-navy-100">
                    Mandatory
                  </span>
                )}
              </div>

              {/* Per-Page Layout, Border Lines & Sheet Style Controls */}
              <PageLayoutControls
                sectionType={activeSection.type}
                layout={activeSection.pageLayout}
                onChange={(pageLayout) =>
                  updateSection(activeSection.id, (s) => ({ ...s, pageLayout }))
                }
              />

              {/* Section-specific Editor */}
              {activeSection.type === 'front-page' && (
                <FrontPageEditor
                  report={report}
                  data={activeSection.data}
                  onUpdateReport={updateReportPatch}
                  onUpdateSectionData={(data) =>
                    updateSection(activeSection.id, (s) =>
                      s.type === 'front-page' ? { ...s, data } : s
                    )
                  }
                />
              )}

              {activeSection.type === 'observation-sheet' && (
                <ObservationSheetEditor
                  data={activeSection.data}
                  onChange={(data) =>
                    updateSection(activeSection.id, (s) =>
                      s.type === 'observation-sheet' ? { ...s, data } : s
                    )
                  }
                />
              )}

              {activeSection.type === 'specimen-calculation' && (
                <CalculationStepsEditor
                  introLabel="Specimen Calculation Description"
                  introValue={activeSection.data.description}
                  onIntroChange={(description) =>
                    updateSection(activeSection.id, (s) =>
                      s.type === 'specimen-calculation'
                        ? { ...s, data: { ...s.data, description } }
                        : s
                    )
                  }
                  steps={activeSection.data.steps}
                  onStepsChange={(steps) =>
                    updateSection(activeSection.id, (s) =>
                      s.type === 'specimen-calculation'
                        ? { ...s, data: { ...s.data, steps } }
                        : s
                    )
                  }
                  addButtonLabel="Add Specimen Calculation Step"
                />
              )}

              {activeSection.type === 'tabulation' && (
                <TabulationEditor
                  data={activeSection.data}
                  onChange={(data) =>
                    updateSection(activeSection.id, (s) =>
                      s.type === 'tabulation' ? { ...s, data } : s
                    )
                  }
                />
              )}

              {activeSection.type === 'graphs' && (
                <GraphsEditor
                  data={activeSection.data}
                  availableTables={availableTables}
                  onChange={(data) =>
                    updateSection(activeSection.id, (s) =>
                      s.type === 'graphs' ? { ...s, data } : s
                    )
                  }
                />
              )}

              {activeSection.type === 'calculations' && (
                <CalculationStepsEditor
                  introLabel="Calculation Methodology / Introduction"
                  introValue={activeSection.data.introduction}
                  onIntroChange={(introduction) =>
                    updateSection(activeSection.id, (s) =>
                      s.type === 'calculations'
                        ? { ...s, data: { ...s.data, introduction } }
                        : s
                    )
                  }
                  steps={activeSection.data.steps}
                  onStepsChange={(steps) =>
                    updateSection(activeSection.id, (s) =>
                      s.type === 'calculations'
                        ? { ...s, data: { ...s.data, steps } }
                        : s
                    )
                  }
                  addButtonLabel="Add Calculation Step"
                />
              )}

              {activeSection.type === 'results' && (
                <ResultsEditor
                  data={activeSection.data}
                  onChange={(data) =>
                    updateSection(activeSection.id, (s) =>
                      s.type === 'results' ? { ...s, data } : s
                    )
                  }
                />
              )}

              {activeSection.type === 'discussion' && (
                <DiscussionEditor
                  data={activeSection.data}
                  report={report}
                  onChange={(data) =>
                    updateSection(activeSection.id, (s) =>
                      s.type === 'discussion' ? { ...s, data } : s
                    )
                  }
                />
              )}

              {activeSection.type === 'references' && (
                <ReferencesEditor
                  data={activeSection.data}
                  onChange={(data) =>
                    updateSection(activeSection.id, (s) =>
                      s.type === 'references' ? { ...s, data } : s
                    )
                  }
                />
              )}

              {activeSection.type === 'scratch' && (
                <ScratchSheetEditor
                  data={activeSection.data}
                  layout={activeSection.pageLayout}
                  selectedElementId={selectedElementId}
                  onSelectElement={setSelectedElementId}
                  onChange={(data) =>
                    updateSection(activeSection.id, (s) =>
                      s.type === 'scratch' ? { ...s, data } : s
                    )
                  }
                  onLayoutChange={(pageLayout) =>
                    updateSection(activeSection.id, (s) => ({ ...s, pageLayout }))
                  }
                />
              )}

              {(activeSection.type === 'lab-sheets' ||
                activeSection.type === 'coursework-submission' ||
                activeSection.type === 'custom') && (
                <OptionalSectionEditor
                  data={activeSection.data}
                  enableFreeformCanvas={activeSection.type === 'custom'}
                  selectedElementId={selectedElementId}
                  onSelectElement={setSelectedElementId}
                  onChange={(data) =>
                    updateSection(activeSection.id, (s) =>
                      s.type === 'lab-sheets' ||
                      s.type === 'coursework-submission' ||
                      s.type === 'custom'
                        ? { ...s, data }
                        : s
                    )
                  }
                />
              )}
            </div>
          )}
        </section>

        {/* Right Pane: Live A4 Preview */}
        <aside
          className={`${
            mobileTab === 'preview' ? 'block w-full' : 'hidden'
          } ${showPreviewDesktop ? 'lg:block lg:w-[440px] xl:w-[540px]' : 'lg:hidden'} shrink-0 overflow-hidden`}
        >
          <LiveA4Preview
            report={report}
            activeSectionId={activeSection?.id ?? ''}
            onSelectSection={(id) => {
              setActiveSectionId(id);
              setSelectedElementId(null);
            }}
            visibilityMode={visibilityMode}
            onVisibilityModeChange={setVisibilityMode}
            showAnnotations={showAnnotations}
            onShowAnnotationsChange={setShowAnnotations}
            selectedElementId={selectedElementId}
            onSelectElement={setSelectedElementId}
            onUpdateCanvasElements={(sectionId, canvasElements) =>
              updateSection(sectionId, (s) => {
                if (s.type === 'scratch') {
                  return { ...s, data: { ...s.data, canvasElements } };
                }
                if (s.type === 'custom') {
                  return { ...s, data: { ...s.data, canvasElements } };
                }
                return s;
              })
            }
          />
        </aside>
      </div>

      {/* Mandatory Section Removal Warning Modal */}
      {mandatoryWarningSec && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl shadow-xl max-w-md w-full p-5 space-y-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-navy-900">
                  Remove Mandatory Section?
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  <strong>{mandatoryWarningSec.title}</strong> is marked as a mandatory section in
                  your selected template. Removing it may cause formatting deductions in your
                  university laboratory assessment.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setMandatoryWarningSec(null)}
                className="px-3.5 py-1.5 text-xs font-semibold text-navy-900 bg-slate-100 hover:bg-slate-200 rounded-lg"
              >
                Keep Section
              </button>
              <button
                type="button"
                onClick={() => confirmRemoveSection(mandatoryWarningSec.id)}
                className="px-3.5 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg"
              >
                Remove Anyway
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Save Template Modal */}
      {saveTplModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl shadow-xl max-w-md w-full p-5 space-y-4">
            <h3 className="text-sm font-bold text-navy-900">Save Report Structure as Template</h3>
            <p className="text-xs text-slate-600">
              Saves your current {report.sections.length}-section order and titles (without
              experimental readings) so you can reuse it for future practicals.
            </p>
            <input
              type="text"
              value={tplName}
              onChange={(e) => setTplName(e.target.value)}
              placeholder="e.g., Fluid Mechanics Standard Lab"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              autoFocus
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSaveTplModalOpen(false)}
                className="px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:text-navy-900"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveTemplate}
                disabled={!tplName.trim()}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg disabled:opacity-50"
              >
                Save Template
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quality Checker & Export Modal */}
      {showExportModal && (
        <ExportModal
          report={report}
          template={template}
          visibilityMode={visibilityMode}
          onVisibilityModeChange={setVisibilityMode}
          showAnnotations={showAnnotations}
          onShowAnnotationsChange={setShowAnnotations}
          onClose={() => setShowExportModal(false)}
          onJumpToSection={(id) => {
            setActiveSectionId(id);
            setMobileTab('edit');
          }}
        />
      )}
    </div>
  );
};
