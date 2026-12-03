import {
  GraphGridConfig,
  LabReport,
  PageLayoutConfig,
  ReportSection,
  ReportTemplate,
  SectionType,
  StudentInfo,
} from '../types/report';

export function getDefaultGraphGridConfig(): GraphGridConfig {
  return {
    squaresX: 15,
    squaresY: 17,
    squareSizeMm: 10,
    subdivisions: 5,
    showScaleBox: true,
    showLegendBox: true,
    showAxes: true,
  };
}

export function getDefaultPageLayout(type: SectionType): PageLayoutConfig {
  const isFront = type === 'front-page';
  return {
    showHeading: !isFront,
    borders: {
      top: isFront,
      right: isFront,
      bottom: isFront,
      left: isFront,
    },
    borderTopMm: isFront ? 12 : 12,
    borderRightMm: isFront ? 12 : 15,
    borderBottomMm: isFront ? 12 : 15,
    borderLeftMm: isFront ? 12 : 20,
    borderWidthMm: 0.4,
    borderStyle: 'solid',
    sheetPattern:
      type === 'calculations'
        ? 'squares'
        : type === 'specimen-calculation'
          ? 'boxes'
          : type === 'scratch'
            ? 'ruled'
            : 'default',
    squareSizeMm: 5,
    gridRows: 0,
    gridCols: 0,
    ruledRows: 28,
    ruleSpacingMm: 8.5,
  };
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export const PLANE_TRUSS_TEMPLATE: ReportTemplate = {
  id: 'template-plane-truss',
  name: 'Plane Truss Practical (Standard)',
  description:
    'Default 9-section engineering laboratory structure modeled on the Plane Truss practical: Front Page through References with structured observation, specimen calculation, loading/unloading tabulation, and vector graphs.',
  isBuiltIn: true,
  createdAt: '2026-01-01T00:00:00.000Z',
  sections: [
    { type: 'front-page', title: 'Front Page', mandatory: true },
    { type: 'observation-sheet', title: 'Observation Sheet', mandatory: true },
    { type: 'specimen-calculation', title: 'Specimen Calculation', mandatory: true },
    { type: 'tabulation', title: 'Tabulation', mandatory: true },
    { type: 'graphs', title: 'Graphs', mandatory: true },
    { type: 'calculations', title: 'Calculation', mandatory: true },
    { type: 'results', title: 'Results', mandatory: true },
    { type: 'discussion', title: 'Discussion', mandatory: true },
    { type: 'references', title: 'References', mandatory: true },
  ],
};

export const GENERAL_LAB_TEMPLATE: ReportTemplate = {
  id: 'template-general-engineering',
  name: 'General Engineering Lab (Full Guidance)',
  description:
    'Exact 9-part order from Page 2 of Guidance for Laboratory Report Writing: Front Page, Lab Sheets, Specimen Calculation, Calculations, Tabulations with Graphs, Results, Discussion, References, Coursework Submission Form.',
  isBuiltIn: true,
  createdAt: '2026-01-01T00:00:00.000Z',
  sections: [
    { type: 'front-page', title: 'Front Page', mandatory: true },
    { type: 'lab-sheets', title: 'Lab Sheets', mandatory: false },
    { type: 'specimen-calculation', title: 'Specimen Calculation', mandatory: true },
    { type: 'calculations', title: 'Calculations', mandatory: true },
    { type: 'tabulation', title: 'Tabulation', mandatory: true },
    { type: 'graphs', title: 'Graphs', mandatory: true },
    { type: 'results', title: 'Results', mandatory: true },
    { type: 'discussion', title: 'Discussion', mandatory: true },
    { type: 'references', title: 'References', mandatory: true },
    { type: 'coursework-submission', title: 'Coursework Submission Form', mandatory: false },
  ],
};

export const BUILT_IN_TEMPLATES: ReportTemplate[] = [
  PLANE_TRUSS_TEMPLATE,
  GENERAL_LAB_TEMPLATE,
];

export const DEFAULT_EXPERIMENT_TITLES: string[] = [
  'ANALYSIS OF A PLANE TRUSS',
  'DEFLECTION OF SIMPLY SUPPORTED BEAMS',
  'TENSION TEST ON MILD STEEL SPECIMEN',
  'VERIFICATION OF BERNOULLI EQUATION',
  'DETERMINATION OF METACENTRIC HEIGHT',
  'TORSION TEST ON CIRCULAR SHAFTS',
];

export function createEmptySection(
  type: SectionType,
  title: string,
  mandatory: boolean,
  isPlaneTrussContext = false
): ReportSection {
  const id = uid('sec');

  switch (type) {
    case 'front-page':
      return {
        id,
        type: 'front-page',
        title,
        mandatory,
        data: {
          showOptionalCourseCode: false,
          borderLeftMm: 12,
          borderTopMm: 12,
          borderRightMm: 12,
          borderBottomMm: 12,
        },
      };

    case 'observation-sheet':
      return {
        id,
        type: 'observation-sheet',
        title,
        mandatory,
        data: {
          sessionConfirmed: false,
          conditions: isPlaneTrussContext
            ? [
                { id: uid('cond'), label: 'Member Material', value: '', unit: '' },
                { id: uid('cond'), label: 'Cross-sectional Area (A)', value: '', unit: 'mm²' },
                { id: uid('cond'), label: 'Young’s Modulus (E)', value: '', unit: 'GPa' },
                { id: uid('cond'), label: 'Span Length (L)', value: '', unit: 'mm' },
              ]
            : [
                { id: uid('cond'), label: 'Ambient Temperature', value: '', unit: '°C' },
                { id: uid('cond'), label: 'Apparatus Least Count', value: '', unit: 'mm' },
              ],
          tables: [
            {
              id: uid('tbl'),
              title: isPlaneTrussContext
                ? 'Table 1: Recorded Dial Gauge / Load Readings'
                : 'Table 1: Experimental Observations',
              columns: isPlaneTrussContext
                ? [
                    { id: uid('col'), label: 'Applied Load (W)', unit: 'N', group: 'none', widthWeight: 1.2 },
                    { id: uid('col'), label: 'Loading Reading', unit: 'mm', group: 'loading', widthWeight: 1.4 },
                    { id: uid('col'), label: 'Unloading Reading', unit: 'mm', group: 'unloading', widthWeight: 1.4 },
                  ]
                : [
                    { id: uid('col'), label: 'Trial', unit: '#', group: 'none', widthWeight: 0.8 },
                    { id: uid('col'), label: 'Reading 1', unit: '', group: 'none', widthWeight: 1.5 },
                    { id: uid('col'), label: 'Reading 2', unit: '', group: 'none', widthWeight: 1.5 },
                  ],
              rows: [
                ['', '', ''],
                ['', '', ''],
                ['', '', ''],
              ],
            },
          ],
          notes: '',
        },
      };

    case 'specimen-calculation':
      return {
        id,
        type: 'specimen-calculation',
        title,
        mandatory,
        data: {
          description:
            'Configure the blank specimen calculation working slots you need (Formula, Variables, Substitution, Working Steps, Final Answer & Units).',
          steps: [
            {
              id: uid('step'),
              title: isPlaneTrussContext
                ? 'Specimen Calculation 1 (e.g., Member Force / Mean Deflection)'
                : 'Specimen Calculation 1',
              formulaLatex: '',
              variables: [],
              substitutionLatex: '',
              resultValue: '',
              resultUnit: '',
              notes: '',
            },
          ],
        },
      };

    case 'tabulation':
      return {
        id,
        type: 'tabulation',
        title,
        mandatory,
        data: {
          tables: [
            {
              id: uid('tbl'),
              title: isPlaneTrussContext
                ? 'Table 2: Load vs. Joint Deflection (Loading & Unloading)'
                : 'Table 2: Processed Experimental Data',
              columns: isPlaneTrussContext
                ? [
                    { id: uid('col'), label: 'Load (W)', unit: 'N', group: 'none', widthWeight: 1 },
                    { id: uid('col'), label: 'Loading', unit: 'mm', group: 'loading', widthWeight: 1.2 },
                    { id: uid('col'), label: 'Unloading', unit: 'mm', group: 'unloading', widthWeight: 1.2 },
                    { id: uid('col'), label: 'Mean Deflection', unit: 'mm', group: 'none', widthWeight: 1.4 },
                  ]
                : [
                    { id: uid('col'), label: 'X Variable', unit: '', group: 'none', widthWeight: 1.2 },
                    { id: uid('col'), label: 'Y Variable', unit: '', group: 'none', widthWeight: 1.2 },
                    { id: uid('col'), label: 'Calculated Value', unit: '', group: 'none', widthWeight: 1.4 },
                  ],
              rows: [
                isPlaneTrussContext ? ['', '', '', ''] : ['', '', ''],
                isPlaneTrussContext ? ['', '', '', ''] : ['', '', ''],
                isPlaneTrussContext ? ['', '', '', ''] : ['', '', ''],
              ],
            },
          ],
        },
      };

    case 'graphs':
      return {
        id,
        type: 'graphs',
        title,
        mandatory,
        data: {
          graphs: [
            {
              id: uid('grp'),
              title: isPlaneTrussContext
                ? 'Applied Load vs. Joint Deflection'
                : 'Experimental Graph 1',
              chartType: 'line-scatter',
              xAxisLabel: isPlaneTrussContext ? 'Applied Load (W)' : 'Independent Variable',
              xAxisUnit: isPlaneTrussContext ? 'N' : '',
              yAxisLabel: isPlaneTrussContext ? 'Joint Deflection (δ)' : 'Dependent Variable',
              yAxisUnit: isPlaneTrussContext ? 'mm' : '',
              showGrid: true,
              showLegend: true,
              series: isPlaneTrussContext
                ? [
                    {
                      id: uid('ser'),
                      name: 'Loading',
                      color: '#0f2942',
                      marker: 'circle',
                      dashed: false,
                      showLine: true,
                      points: [],
                    },
                    {
                      id: uid('ser'),
                      name: 'Unloading',
                      color: '#2563eb',
                      marker: 'triangle',
                      dashed: true,
                      showLine: true,
                      points: [],
                    },
                  ]
                : [
                    {
                      id: uid('ser'),
                      name: 'Experimental Series',
                      color: '#0f2942',
                      marker: 'circle',
                      dashed: false,
                      showLine: true,
                      points: [],
                    },
                  ],
              caption: '',
            },
          ],
        },
      };

    case 'calculations':
      return {
        id,
        type: 'calculations',
        title,
        mandatory,
        data: {
          introduction: '',
          steps: [
            {
              id: uid('step'),
              title: 'Calculation Working Area 1',
              formulaLatex: '',
              variables: [],
              substitutionLatex: '',
              resultValue: '',
              resultUnit: '',
              notes: '',
            },
          ],
        },
      };

    case 'results':
      return {
        id,
        type: 'results',
        title,
        mandatory,
        data: {
          summaryStatements: [''],
          comparisonRows: [
            {
              id: uid('cmp'),
              parameter: '',
              experimental: '',
              theoretical: '',
              unit: '',
            },
            {
              id: uid('cmp'),
              parameter: '',
              experimental: '',
              theoretical: '',
              unit: '',
            },
            {
              id: uid('cmp'),
              parameter: '',
              experimental: '',
              theoretical: '',
              unit: '',
            },
          ],
          tables: [],
        },
      };

    case 'discussion':
      return {
        id,
        type: 'discussion',
        title,
        mandatory,
        data: {
          items: [
            {
              id: uid('disc'),
              question: '',
              answer: '',
              errorAnalysis: '',
            },
            {
              id: uid('disc'),
              question: '',
              answer: '',
              errorAnalysis: '',
            },
          ],
          conclusion: '',
        },
      };

    case 'references':
      return {
        id,
        type: 'references',
        title,
        mandatory,
        data: {
          style: 'ieee',
          entries: [],
        },
      };

    case 'lab-sheets':
      return {
        id,
        type: 'lab-sheets',
        title,
        mandatory,
        data: {
          subtitle: 'Attached Practical Instruction Sheet Reference',
          notes:
            'Include or attach the signed laboratory instruction sheet provided during the practical session.',
          checklist: [
            { id: uid('chk'), label: 'Original practical sheet attached when binding', checked: false },
            { id: uid('chk'), label: 'Instructor signature obtained during lab session', checked: false },
          ],
        },
      };

    case 'coursework-submission':
      return {
        id,
        type: 'coursework-submission',
        title,
        mandatory,
        data: {
          subtitle: 'University Coursework / Laboratory Submission Declaration',
          notes:
            'I certify that this laboratory report is my own original work based on genuine experimental observations recorded during the scheduled laboratory session.',
          checklist: [
            { id: uid('chk'), label: 'Student declaration reviewed', checked: false },
            { id: uid('chk'), label: 'All required sections checked for formatting', checked: false },
          ],
        },
      };

    case 'scratch':
      return {
        id,
        type: 'scratch',
        title,
        mandatory,
        pageLayout: getDefaultPageLayout('scratch'),
        data: {
          subtitle: '',
          notes: '',
          showNotesOnPdf: false,
          canvasElements: [],
        },
      };

    default:
      return {
        id,
        type: 'custom',
        title,
        mandatory,
        data: {
          subtitle: '',
          notes: '',
          checklist: [],
          canvasElements: [],
        },
      };
  }
}

export function createFreeformElement(
  kind: import('../types/report').FreeformElementKind,
  offsetIndex = 0
): import('../types/report').FreeformElement {
  const id = uid('el');
  const offsetMm = (offsetIndex % 6) * 6;
  const baseX = Math.min(40, 24 + offsetMm);
  const baseY = Math.min(200, 36 + offsetMm);

  switch (kind) {
    case 'lettering-box':
      return {
        id,
        kind: 'lettering-box',
        xMm: baseX,
        yMm: baseY,
        widthMm: 140,
        heightMm: 22,
        text: 'CUSTOM HEADING',
        letterHeightMm: 6,
        letterWidthMm: 5,
        letterSpacingMm: 1,
        wordSpacingMm: 5,
        lineSpacingMm: 5,
        underline: true,
        align: 'left',
        verticalAlign: 'middle',
        rotationDeg: 0,
        showLetterBoxes: true,
        showOuterBox: true,
        showTextInPdf: false,
      };
    case 'graph':
      return {
        id,
        kind: 'graph',
        xMm: baseX,
        yMm: baseY,
        widthMm: 120,
        heightMm: 100,
        title: 'Graph',
        xAxisLabel: 'X Axis',
        yAxisLabel: 'Y Axis',
        gridConfig: {
          ...getDefaultGraphGridConfig(),
          squaresX: 12,
          squaresY: 10,
          squareSizeMm: 10,
          subdivisions: 2,
          showScaleBox: true,
          showLegendBox: false,
          showAxes: true,
        },
      };
    case 'square-grid':
      return {
        id,
        kind: 'square-grid',
        xMm: baseX,
        yMm: baseY,
        widthMm: 100,
        heightMm: 80,
        cols: 20,
        rows: 16,
        squareSizeMm: 5,
        majorEvery: 5,
      };
    case 'table':
      return {
        id,
        kind: 'table',
        xMm: baseX,
        yMm: baseY,
        widthMm: 150,
        heightMm: 48,
        title: 'Data Table',
        headers: ['Column 1', 'Column 2', 'Column 3', 'Column 4'],
        rows: 5,
        rowHeightMm: 8,
        cells: Array.from({ length: 5 }, () => ['', '', '', '']),
      };
    case 'ruled-lines':
      return {
        id,
        kind: 'ruled-lines',
        xMm: baseX,
        yMm: baseY,
        widthMm: 150,
        heightMm: 55,
        title: 'Notes',
        rows: 6,
        lineSpacingMm: 8.5,
        notes: '',
      };
    case 'drawing':
      return {
        id,
        kind: 'drawing',
        xMm: baseX,
        yMm: baseY,
        widthMm: 130,
        heightMm: 80,
        title: 'Diagram / Sketch',
        strokes: [],
        showBorder: true,
        showGrid: true,
      };
  }
}

export function createReportFromTemplate(params: {
  experimentTitle: string;
  labDate: string;
  studentInfo: StudentInfo;
  template: ReportTemplate;
}): LabReport {
  const isPlaneTruss =
    params.template.id === 'template-plane-truss' ||
    params.experimentTitle.toLowerCase().includes('truss');

  const now = new Date().toISOString();
  return {
    id: uid('rep'),
    experimentTitle: params.experimentTitle.trim(),
    labDate: params.labDate,
    studentInfo: { ...params.studentInfo },
    templateId: params.template.id,
    sections: params.template.sections.map((s) =>
      createEmptySection(s.type, s.title, s.mandatory, isPlaneTruss)
    ),
    createdAt: now,
    updatedAt: now,
  };
}
