import { LabReport, ReferenceEntry, ReportSection } from '../types/report';

export interface SectionCompletionInfo {
  completed: boolean;
  percent: number;
  summary: string;
}

export function getSectionCompletion(
  section: ReportSection,
  report: LabReport
): SectionCompletionInfo {
  switch (section.type) {
    case 'front-page': {
      const fields = [
        report.experimentTitle,
        report.studentInfo.fullName,
        report.studentInfo.registrationNumber,
        report.studentInfo.groupNumber,
        report.studentInfo.semester,
        report.labDate,
      ];
      const filled = fields.filter((f) => f && f.trim().length > 0).length;
      const pct = Math.round((filled / fields.length) * 100);
      return {
        completed: filled === fields.length,
        percent: pct,
        summary: `${filled}/${fields.length} required fields`,
      };
    }

    case 'observation-sheet': {
      const filledCells = section.data.tables.reduce(
        (acc, t) =>
          acc +
          t.rows.reduce(
            (rAcc, r) => rAcc + r.filter((c) => c.trim().length > 0).length,
            0
          ),
        0
      );
      const hasData = filledCells > 0;
      const confirmed = section.data.sessionConfirmed;
      const pct = hasData ? (confirmed ? 100 : 75) : confirmed ? 25 : 0;
      return {
        completed: hasData && confirmed,
        percent: pct,
        summary: hasData
          ? `${filledCells} recorded reading${filledCells === 1 ? '' : 's'}`
          : 'No readings entered',
      };
    }

    case 'specimen-calculation': {
      const steps = section.data.steps;
      const completeSteps = steps.filter(
        (s) => s.formulaLatex.trim() && s.resultValue.trim()
      ).length;
      const pct = steps.length > 0 ? Math.round((completeSteps / steps.length) * 100) : 0;
      return {
        completed: completeSteps > 0 && completeSteps === steps.length,
        percent: pct,
        summary: `${completeSteps}/${steps.length} step${steps.length === 1 ? '' : 's'} complete`,
      };
    }

    case 'tabulation': {
      const tables = section.data.tables;
      const nonEmptyTables = tables.filter((t) =>
        t.rows.some((r) => r.some((c) => c.trim().length > 0))
      ).length;
      const pct = tables.length > 0 ? Math.round((nonEmptyTables / tables.length) * 100) : 0;
      return {
        completed: nonEmptyTables > 0 && nonEmptyTables === tables.length,
        percent: pct,
        summary: `${nonEmptyTables}/${tables.length} table${tables.length === 1 ? '' : 's'} populated`,
      };
    }

    case 'graphs': {
      const graphs = section.data.graphs;
      const populated = graphs.filter((g) =>
        g.series.some((s) => s.points.some((p) => p.x.trim() !== '' && p.y.trim() !== ''))
      ).length;
      const pct = graphs.length > 0 ? Math.round((populated / graphs.length) * 100) : 0;
      return {
        completed: populated > 0 && populated === graphs.length,
        percent: pct,
        summary: `${populated}/${graphs.length} graph${graphs.length === 1 ? '' : 's'} with data`,
      };
    }

    case 'calculations': {
      const steps = section.data.steps;
      const completeSteps = steps.filter(
        (s) => s.formulaLatex.trim() && s.resultValue.trim()
      ).length;
      const pct = steps.length > 0 ? Math.round((completeSteps / steps.length) * 100) : 0;
      return {
        completed: completeSteps > 0 && completeSteps === steps.length,
        percent: pct,
        summary: `${completeSteps}/${steps.length} calculation${steps.length === 1 ? '' : 's'}`,
      };
    }

    case 'results': {
      const hasComp = section.data.comparisonRows.some(
        (r) => r.experimental.trim() || r.theoretical.trim()
      );
      const hasStmt = section.data.summaryStatements.some((s) => s.trim().length > 0);
      const hasTable = section.data.tables.some((t) =>
        t.rows.some((r) => r.some((c) => c.trim().length > 0))
      );
      const score = (hasComp ? 50 : 0) + (hasStmt ? 50 : 0) + (hasTable ? 25 : 0);
      const pct = Math.min(100, score);
      return {
        completed: pct >= 50,
        percent: pct,
        summary: hasComp || hasStmt || hasTable ? 'Results entered' : 'No results yet',
      };
    }

    case 'discussion': {
      const answered = section.data.items.filter((i) => i.answer.trim().length > 0).length;
      const total = Math.max(1, section.data.items.length);
      const pct = Math.round((answered / total) * 100);
      return {
        completed: answered > 0 && answered === section.data.items.length,
        percent: pct,
        summary: `${answered}/${section.data.items.length} question${section.data.items.length === 1 ? '' : 's'} answered`,
      };
    }

    case 'references': {
      const count = section.data.entries.filter((e) => e.title.trim().length > 0).length;
      return {
        completed: count > 0,
        percent: count > 0 ? 100 : 0,
        summary: `${count} reference${count === 1 ? '' : 's'}`,
      };
    }

    case 'scratch': {
      const hasNotes = section.data.notes.trim().length > 0;
      return {
        completed: true,
        percent: 100,
        summary: hasNotes ? 'Scratch sheet (notes added)' : 'Custom scratch sheet',
      };
    }

    default: {
      const hasContent =
        section.data.notes.trim().length > 0 ||
        section.data.checklist.some((c) => c.checked);
      return {
        completed: hasContent,
        percent: hasContent ? 100 : 0,
        summary: hasContent ? 'Updated' : 'Optional section',
      };
    }
  }
}

export function getReportOverallCompletion(report: LabReport): {
  percent: number;
  completedSections: number;
  totalSections: number;
} {
  if (report.sections.length === 0) {
    return { percent: 0, completedSections: 0, totalSections: 0 };
  }
  const infos = report.sections.map((s) => getSectionCompletion(s, report));
  const avg = Math.round(infos.reduce((a, b) => a + b.percent, 0) / infos.length);
  const completedSections = infos.filter((i) => i.completed).length;
  return {
    percent: avg,
    completedSections,
    totalSections: report.sections.length,
  };
}

export function formatReferenceEntry(
  entry: ReferenceEntry,
  index: number,
  style: 'ieee' | 'harvard'
): string {
  const authors = entry.authors.trim() || 'Author Unknown';
  const year = entry.year.trim() || 'n.d.';
  const title = entry.title.trim() || 'Untitled Source';
  const source = entry.source.trim();
  const pages = entry.pages?.trim() ? `, pp. ${entry.pages.trim()}` : '';
  const url = entry.url?.trim() ? ` Available: ${entry.url.trim()}` : '';
  const accessed = entry.accessDate?.trim() ? ` (Accessed: ${entry.accessDate.trim()})` : '';

  if (style === 'harvard') {
    return `${authors} (${year}) '${title}'${source ? `, ${source}` : ''}${pages}.${url}${accessed}`;
  }

  return `[${index + 1}] ${authors}, "${title},"${source ? ` ${source},` : ''} ${year}${pages}.${url}${accessed}`;
}

export function buildPdfFilename(
  report: LabReport,
  scope: 'full' | 'front-page' | 'selected' | 'graphs-only'
): string {
  const cleanTitle = (report.experimentTitle || 'Lab_Report')
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);
  const cleanReg = (report.studentInfo.registrationNumber || 'Student')
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const suffix =
    scope === 'front-page'
      ? '_FrontPage_Guide'
      : scope === 'selected'
        ? '_Selected_Guides'
        : scope === 'graphs-only'
          ? '_Graph_Sheets'
          : '_Handwriting_Guide';
  return `${cleanTitle}_${cleanReg}${suffix}.pdf`;
}

export function calculatePercentDifference(expStr: string, theoStr: string): string | null {
  const exp = Number(expStr);
  const theo = Number(theoStr);
  if (
    expStr.trim() === '' ||
    theoStr.trim() === '' ||
    isNaN(exp) ||
    isNaN(theo) ||
    theo === 0
  ) {
    return null;
  }
  const diff = (Math.abs(exp - theo) / Math.abs(theo)) * 100;
  return `${diff.toFixed(2)}%`;
}
