import { describe, expect, it } from 'vitest';
import {
  createReportFromTemplate,
  PLANE_TRUSS_TEMPLATE,
} from '../../templates/builtInTemplates';
import { runAcademicQualityCheck } from '../checker/qualityChecker';

describe('Academic Quality Checker', () => {
  it('flags missing content on a fresh template report', () => {
    const report = createReportFromTemplate({
      experimentTitle: 'ANALYSIS OF A PLANE TRUSS',
      labDate: '2026-10-04',
      studentInfo: {
        fullName: 'PERERA K.A.S.',
        registrationNumber: 'E/22/012',
        groupNumber: 'GROUP A1.1',
        semester: 'SEMESTER 03',
      },
      template: PLANE_TRUSS_TEMPLATE,
    });

    const results = runAcademicQualityCheck(report, PLANE_TRUSS_TEMPLATE);
    expect(results).toHaveLength(13);

    const byId = Object.fromEntries(results.map((r) => [r.id, r]));
    expect(byId['student-info'].status).toBe('passed');
    expect(byId['experiment-title'].status).toBe('passed');
    expect(byId['section-order'].status).toBe('passed');
    expect(byId['mandatory-sections'].status).toBe('passed');
    expect(byId['page-size'].status).toBe('passed');
    expect(byId['binding-margin'].status).toBe('passed');
    expect(byId['references'].status).toBe('needs-attention');
    expect(byId['discussion'].status).toBe('needs-attention');
    expect(byId['incomplete-tables'].status).toBe('needs-attention');
  });

  it('passes discussion and references checks once populated', () => {
    const report = createReportFromTemplate({
      experimentTitle: 'ANALYSIS OF A PLANE TRUSS',
      labDate: '2026-10-04',
      studentInfo: {
        fullName: 'PERERA K.A.S.',
        registrationNumber: 'E/22/012',
        groupNumber: 'GROUP A1.1',
        semester: 'SEMESTER 03',
      },
      template: PLANE_TRUSS_TEMPLATE,
    });

    const disc = report.sections.find((s) => s.type === 'discussion');
    if (disc && disc.type === 'discussion') {
      disc.data.items[0].answer = 'Experimental deflections agreed within 3.2% of theory.';
    }

    const refs = report.sections.find((s) => s.type === 'references');
    if (refs && refs.type === 'references') {
      refs.data.entries.push({
        id: 'r1',
        type: 'book',
        authors: 'R. C. Hibbeler',
        year: '2022',
        title: 'Structural Analysis',
        source: 'Pearson',
      });
    }

    const results = runAcademicQualityCheck(report, PLANE_TRUSS_TEMPLATE);
    const byId = Object.fromEntries(results.map((r) => [r.id, r]));
    expect(byId['discussion'].status).toBe('passed');
    expect(byId['references'].status).toBe('passed');
  });
});
