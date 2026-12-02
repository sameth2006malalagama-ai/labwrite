import React, { useEffect, useRef, useState } from 'react';
import { LabReport, ReportTemplate, StudentInfo, StudentProfile } from './types/report';
import { storage } from './storage/db';
import {
  BUILT_IN_TEMPLATES,
  createReportFromTemplate,
} from './templates/builtInTemplates';
import { generateLabReportPdf } from './engine/pdf/pdfGenerator';
import { buildPdfFilename } from './utils/reportHelpers';
import { Dashboard } from './components/dashboard/Dashboard';
import { NewReportWizard } from './components/wizard/NewReportWizard';
import { ReportWorkspace } from './components/editor/ReportWorkspace';
import { FormattingGuideModal } from './components/guide/FormattingGuideModal';
import { TechnicalLetteringStudio } from './components/lettering/TechnicalLetteringStudio';
import { FeedbackModal } from './components/feedback/FeedbackModal';

type AppView = 'dashboard' | 'wizard' | 'editor';

export function App() {
  const [view, setView] = useState<AppView>('dashboard');
  const [reports, setReports] = useState<LabReport[]>([]);
  const [customTemplates, setCustomTemplates] = useState<ReportTemplate[]>([]);
  const [studentProfile, setStudentProfile] = useState<StudentProfile | undefined>();
  const [titleLibrary, setTitleLibrary] = useState<string[]>([]);
  const [activeReportId, setActiveReportId] = useState<string | null>(null);
  const [wizardTemplateId, setWizardTemplateId] = useState<string | undefined>();
  const [showGuide, setShowGuide] = useState<boolean>(false);
  const [showLetteringStudio, setShowLetteringStudio] = useState<boolean>(false);
  const [showFeedback, setShowFeedback] = useState<boolean>(false);
  const [saveState, setSaveState] = useState<'saved' | 'saving'>('saved');
  const [toast, setToast] = useState<string | null>(null);

  const saveTimerRef = useRef<number | null>(null);

  const allTemplates = [...BUILT_IN_TEMPLATES, ...customTemplates];

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    const loadAll = async () => {
      try {
        const [reps, tpls, prof, titles] = await Promise.all([
          storage.listReports(),
          storage.listCustomTemplates(),
          storage.getStudentProfile(),
          storage.listExperimentTitles(),
        ]);
        setReports(reps);
        setCustomTemplates(tpls);
        setStudentProfile(prof);
        setTitleLibrary(titles.map((t) => t.title));
      } catch (err) {
        console.error('Failed to load IndexedDB state:', err);
      }
    };
    loadAll();
  }, []);

  const activeReport = reports.find((r) => r.id === activeReportId) ?? null;

  const handleStartNewReport = (preselectedTemplateId?: string) => {
    setWizardTemplateId(preselectedTemplateId);
    setView('wizard');
  };

  const handleCreateReport = async (params: {
    experimentTitle: string;
    labDate: string;
    studentInfo: StudentInfo;
    template: ReportTemplate;
    saveProfile: boolean;
  }) => {
    const newReport = createReportFromTemplate({
      experimentTitle: params.experimentTitle,
      labDate: params.labDate,
      studentInfo: params.studentInfo,
      template: params.template,
    });

    await storage.saveReport(newReport);
    await storage.rememberExperimentTitle(params.experimentTitle);

    if (params.saveProfile) {
      const savedProf = await storage.saveStudentProfile(params.studentInfo);
      setStudentProfile(savedProf);
    }

    setReports((prev) => [newReport, ...prev]);
    setTitleLibrary((prev) =>
      Array.from(new Set([params.experimentTitle, ...prev]))
    );
    setActiveReportId(newReport.id);
    setView('editor');
  };

  const handleUpdateReport = (updated: LabReport) => {
    setReports((prev) =>
      prev.map((r) => (r.id === updated.id ? updated : r))
    );
    setSaveState('saving');
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(async () => {
      try {
        await storage.saveReport(updated);
      } finally {
        setSaveState('saved');
      }
    }, 350);
  };

  const handleDeleteReport = async (reportId: string) => {
    await storage.deleteReport(reportId);
    setReports((prev) => prev.filter((r) => r.id !== reportId));
    if (activeReportId === reportId) {
      setActiveReportId(null);
      setView('dashboard');
    }
    notify('Report deleted.');
  };

  const handleQuickDownloadPdf = async (report: LabReport) => {
    try {
      const bytes = await generateLabReportPdf(report, { scope: 'full' });
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = buildPdfFilename(report, 'full');
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      notify('A4 PDF downloaded.');
    } catch (err) {
      console.error(err);
      notify('Could not generate PDF.');
    }
  };

  const handleImportJson = async (jsonText: string) => {
    try {
      const imported = storage.parseImportedReportJson(jsonText);
      await storage.saveReport(imported);
      setReports((prev) => [imported, ...prev]);
      notify(`Imported "${imported.experimentTitle}".`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Invalid JSON backup file.');
    }
  };

  const handleSaveCustomTemplate = async (tpl: ReportTemplate) => {
    await storage.saveCustomTemplate(tpl);
    setCustomTemplates((prev) => [tpl, ...prev]);
  };

  const handleDeleteCustomTemplate = async (tplId: string) => {
    await storage.deleteCustomTemplate(tplId);
    setCustomTemplates((prev) => prev.filter((t) => t.id !== tplId));
    notify('Custom template removed.');
  };

  return (
    <>
      {view === 'dashboard' && (
        <Dashboard
          reports={reports}
          templates={allTemplates}
          studentProfile={studentProfile}
          onNewReport={handleStartNewReport}
          onEditReport={(id) => {
            setActiveReportId(id);
            setView('editor');
          }}
          onDownloadPdf={handleQuickDownloadPdf}
          onDeleteReport={handleDeleteReport}
          onImportJson={handleImportJson}
          onOpenGuide={() => setShowGuide(true)}
          onOpenLetteringStudio={() => setShowLetteringStudio(true)}
          onOpenFeedback={() => setShowFeedback(true)}
          onDeleteCustomTemplate={handleDeleteCustomTemplate}
        />
      )}

      {view === 'wizard' && (
        <NewReportWizard
          templates={allTemplates}
          savedProfile={studentProfile}
          titleLibrary={titleLibrary}
          initialTemplateId={wizardTemplateId}
          onCancel={() => setView('dashboard')}
          onCreate={handleCreateReport}
        />
      )}

      {view === 'editor' && activeReport && (
        <ReportWorkspace
          report={activeReport}
          template={allTemplates.find((t) => t.id === activeReport.templateId)}
          saveState={saveState}
          onUpdateReport={handleUpdateReport}
          onBackToDashboard={() => setView('dashboard')}
          onSaveAsTemplate={handleSaveCustomTemplate}
          onOpenGuide={() => setShowGuide(true)}
          onOpenLetteringStudio={() => setShowLetteringStudio(true)}
          onOpenFeedback={() => setShowFeedback(true)}
        />
      )}

      {showGuide && <FormattingGuideModal onClose={() => setShowGuide(false)} />}
      {showLetteringStudio && (
        <TechnicalLetteringStudio onClose={() => setShowLetteringStudio(false)} />
      )}
      {showFeedback && (
        <FeedbackModal
          contextLabel={view === 'editor' ? 'Report Editor' : 'Dashboard'}
          onClose={() => setShowFeedback(false)}
        />
      )}

      {toast && (
        <div className="fixed bottom-4 right-4 z-50 px-4 py-2.5 rounded-lg bg-navy-900 text-white text-xs font-medium shadow-lg">
          {toast}
        </div>
      )}
    </>
  );
}

export default App;
