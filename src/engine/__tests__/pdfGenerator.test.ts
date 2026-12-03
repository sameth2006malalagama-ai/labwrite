import { describe, expect, it } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import {
  createEmptySection,
  createFreeformElement,
  createReportFromTemplate,
  getDefaultGraphGridConfig,
  getDefaultPageLayout,
  PLANE_TRUSS_TEMPLATE,
} from '../../templates/builtInTemplates';
import {
  generateLabReportPdf,
  generateLetteringPracticePdf,
} from '../pdf/pdfGenerator';
import { GREY_GUIDE_PALETTES } from '../pdf/greyPalette';
import { A4_HEIGHT_MM, A4_WIDTH_MM, MM_TO_PT } from '../lettering/layout';

describe('Light-Grey Handwritten A4 Guide PDF Generator (pdf-lib)', () => {
  const buildReport = () =>
    createReportFromTemplate({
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

  it('calibrates Faint (~10%), Normal (~20%), and Dark (~30%) black grayscale palettes accurately', () => {
    expect(1 - GREY_GUIDE_PALETTES.faint.primaryGuideLum).toBeCloseTo(0.1, 5);
    expect(1 - GREY_GUIDE_PALETTES.normal.primaryGuideLum).toBeCloseTo(0.2, 5);
    expect(1 - GREY_GUIDE_PALETTES.dark.primaryGuideLum).toBeCloseTo(0.3, 5);
    // Never dark black: even the darkest border stays <= 35% black (lum >= 0.65)
    expect(GREY_GUIDE_PALETTES.dark.borderLum).toBeGreaterThanOrEqual(0.65);
  });

  it('generates exact A4 blank Front-Page Construction Guides across all 3 visibility modes', async () => {
    const report = buildReport();
    for (const mode of ['faint', 'normal', 'dark'] as const) {
      const bytes = await generateLabReportPdf(report, {
        scope: 'front-page',
        visibilityMode: mode,
      });
      const loaded = await PDFDocument.load(bytes);
      expect(loaded.getPageCount()).toBe(1);
      const { width, height } = loaded.getPage(0).getSize();
      expect(width).toBeCloseTo(A4_WIDTH_MM * MM_TO_PT, 1);
      expect(height).toBeCloseTo(A4_HEIGHT_MM * MM_TO_PT, 1);
    }
  });

  it('supports stripping optional construction annotations while retaining essential layout guides', async () => {
    const report = buildReport();
    const withAnnot = await generateLabReportPdf(report, {
      scope: 'full',
      visibilityMode: 'faint',
      showAnnotations: true,
    });
    const cleanEssential = await generateLabReportPdf(report, {
      scope: 'full',
      visibilityMode: 'faint',
      showAnnotations: false,
      showReferencePrompts: false,
    });

    const docWith = await PDFDocument.load(withAnnot);
    const docClean = await PDFDocument.load(cleanEssential);
    expect(docClean.getPageCount()).toBe(docWith.getPageCount());
    // Stripping optional text annotations produces a lighter, smaller vector stream
    expect(cleanEssential.byteLength).toBeLessThan(withAnnot.byteLength);
  });

  it('exports printable light-grey engineering Graph Sheets Only with exact A4 dimensions', async () => {
    const report = buildReport();
    const bytes = await generateLabReportPdf(report, {
      scope: 'graphs-only',
      visibilityMode: 'normal',
    });
    const loaded = await PDFDocument.load(bytes);
    expect(loaded.getPageCount()).toBe(1);
    const { width, height } = loaded.getPage(0).getSize();
    expect(width).toBeCloseTo(A4_WIDTH_MM * MM_TO_PT, 1);
    expect(height).toBeCloseTo(A4_HEIGHT_MM * MM_TO_PT, 1);
  });

  it('generates printable A4 Light-Grey Technical Lettering Practice Sheets with and without character outlines', async () => {
    for (const mode of ['faint', 'normal', 'dark'] as const) {
      const withOutlines = await generateLetteringPracticePdf(mode, true);
      const guidesOnly = await generateLetteringPracticePdf(mode, false);

      const loadedWith = await PDFDocument.load(withOutlines);
      const loadedGuides = await PDFDocument.load(guidesOnly);

      expect(loadedWith.getPageCount()).toBe(1);
      expect(loadedGuides.getPageCount()).toBe(1);
      const { width, height } = loadedWith.getPage(0).getSize();
      expect(width).toBeCloseTo(A4_WIDTH_MM * MM_TO_PT, 1);
      expect(height).toBeCloseTo(A4_HEIGHT_MM * MM_TO_PT, 1);

      // Disabling character outlines retains layout guides while omitting glyph vector strokes
      expect(guidesOnly.byteLength).toBeLessThan(withOutlines.byteLength);
    }
  });

  it('prints typed topics & headings in the selected colour when includeTypedTopics is true', async () => {
    const report = buildReport();
    const blankGuide = await generateLabReportPdf(report, {
      scope: 'full',
      visibilityMode: 'normal',
      includeTypedTopics: false,
    });
    for (const mode of ['faint', 'normal', 'dark', 'solid'] as const) {
      const withTopics = await generateLabReportPdf(report, {
        scope: 'full',
        visibilityMode: mode,
        includeTypedTopics: true,
      });
      const loaded = await PDFDocument.load(withTopics);
      expect(loaded.getPageCount()).toBeGreaterThanOrEqual(9);
      // Typed vector lettering strokes increase the PDF stream size over blank-only guides
      expect(withTopics.byteLength).toBeGreaterThan(blankGuide.byteLength);
    }
  });

  it('supports per-edge border toggles on front page and inside pages', async () => {
    const withBorders = buildReport();
    const withoutBorders = buildReport();

    for (const section of withoutBorders.sections) {
      section.pageLayout = {
        ...getDefaultPageLayout(section.type),
        borders: { top: false, right: false, bottom: false, left: false },
      };
    }

    const pdfWithBorders = await generateLabReportPdf(withBorders, {
      scope: 'full',
      visibilityMode: 'normal',
    });
    const pdfWithoutBorders = await generateLabReportPdf(withoutBorders, {
      scope: 'full',
      visibilityMode: 'normal',
    });

    const loaded = await PDFDocument.load(pdfWithoutBorders);
    expect(loaded.getPageCount()).toBeGreaterThanOrEqual(9);
    // Omitting all four border edges reduces the PDF stream size
    expect(pdfWithoutBorders.byteLength).toBeLessThan(pdfWithBorders.byteLength);
  });

  it('exports custom graph grid dimensions and custom calculation sheet patterns', async () => {
    const report = buildReport();
    const graphsSection = report.sections.find((s) => s.type === 'graphs');
    if (graphsSection && graphsSection.type === 'graphs' && graphsSection.data.graphs[0]) {
      graphsSection.data.graphs[0].gridConfig = {
        ...getDefaultGraphGridConfig(),
        squaresX: 10,
        squaresY: 12,
        squareSizeMm: 10,
        subdivisions: 2,
        showScaleBox: false,
        showLegendBox: false,
        showAxes: true,
      };
    }

    const calcSection = report.sections.find((s) => s.type === 'calculations');
    if (calcSection && calcSection.type === 'calculations') {
      calcSection.pageLayout = {
        ...getDefaultPageLayout('calculations'),
        sheetPattern: 'squares',
        gridCols: 16,
        gridRows: 20,
        squareSizeMm: 5,
      };
    }

    const customPdf = await generateLabReportPdf(report, {
      scope: 'full',
      visibilityMode: 'normal',
    });
    const loadedCustom = await PDFDocument.load(customPdf);
    expect(loadedCustom.getPageCount()).toBeGreaterThanOrEqual(9);

    if (calcSection && calcSection.type === 'calculations') {
      calcSection.pageLayout = {
        ...getDefaultPageLayout('calculations'),
        sheetPattern: 'ruled',
        ruledRows: 20,
        ruleSpacingMm: 9,
      };
    }
    const ruledPdf = await generateLabReportPdf(report, {
      scope: 'full',
      visibilityMode: 'normal',
    });
    expect((await PDFDocument.load(ruledPdf)).getPageCount()).toBeGreaterThanOrEqual(9);

    if (calcSection && calcSection.type === 'calculations') {
      calcSection.pageLayout = {
        ...getDefaultPageLayout('calculations'),
        sheetPattern: 'blank',
        showHeading: false,
      };
    }
    const blankCalcPdf = await generateLabReportPdf(report, {
      scope: 'full',
      visibilityMode: 'normal',
    });
    expect(blankCalcPdf.byteLength).toBeLessThan(customPdf.byteLength);
  });

  it('exports a newly added scratch / rough work section', async () => {
    const baseReport = buildReport();
    const basePdf = await generateLabReportPdf(baseReport, {
      scope: 'full',
      visibilityMode: 'normal',
    });
    const basePages = (await PDFDocument.load(basePdf)).getPageCount();

    const withScratch = buildReport();
    const scratchSection = createEmptySection('scratch', 'Scratch Sheet', false);
    scratchSection.pageLayout = {
      ...getDefaultPageLayout('scratch'),
      sheetPattern: 'squares',
      gridCols: 15,
      gridRows: 20,
      squareSizeMm: 10,
      borders: { top: true, right: false, bottom: true, left: false },
    };
    withScratch.sections.push(scratchSection);

    const scratchPdf = await generateLabReportPdf(withScratch, {
      scope: 'full',
      visibilityMode: 'normal',
    });
    const scratchPages = (await PDFDocument.load(scratchPdf)).getPageCount();
    expect(scratchPages).toBe(basePages + 1);
  });

  it('exports movable freeform lettering boxes, graphs, square grids, tables, and ruled blocks on custom & scratch sheets', async () => {
    const baseReport = buildReport();
    const customBlank = createEmptySection('custom', 'Custom Freeform', false);
    if (customBlank.type === 'custom') {
      customBlank.pageLayout = {
        ...getDefaultPageLayout('custom'),
        sheetPattern: 'blank',
      };
    }
    baseReport.sections.push(customBlank);
    const pdfWithoutElements = await generateLabReportPdf(baseReport, {
      scope: 'selected',
      selectedSectionIds: [customBlank.id],
      visibilityMode: 'normal',
    });

    const withElementsReport = buildReport();
    const customWithEls = createEmptySection('custom', 'Custom Freeform', false);
    const letterBox = createFreeformElement('lettering-box', 0);
    if (letterBox.kind === 'lettering-box') {
      letterBox.text = 'CUSTOM BOX';
      letterBox.letterHeightMm = 8;
      letterBox.letterWidthMm = 6;
      letterBox.align = 'center';
      letterBox.verticalAlign = 'middle';
      letterBox.rotationDeg = 90;
      letterBox.showLetterBoxes = true;
      letterBox.showOuterBox = true;
      letterBox.showTextInPdf = true;
    }
    const graphEl = createFreeformElement('graph', 1);
    graphEl.rotationDeg = 15;
    const gridEl = createFreeformElement('square-grid', 2);
    const tableEl = createFreeformElement('table', 3);
    tableEl.rotationDeg = 45;
    if (tableEl.kind === 'table') {
      tableEl.merges = [
        { id: 'm1', row: 0, col: 0, rowSpan: 1, colSpan: 2 },
        { id: 'm2', row: 1, col: 2, rowSpan: 2, colSpan: 1 },
      ];
    }
    const ruledEl = createFreeformElement('ruled-lines', 4);

    if (customWithEls.type === 'custom') {
      customWithEls.pageLayout = {
        ...getDefaultPageLayout('custom'),
        sheetPattern: 'blank',
      };
      customWithEls.data.canvasElements = [letterBox, graphEl, gridEl, tableEl, ruledEl];
    }
    withElementsReport.sections.push(customWithEls);

    const pdfWithElements = await generateLabReportPdf(withElementsReport, {
      scope: 'selected',
      selectedSectionIds: [customWithEls.id],
      visibilityMode: 'normal',
    });

    const loaded = await PDFDocument.load(pdfWithElements);
    expect(loaded.getPageCount()).toBe(1);
    expect(pdfWithElements.byteLength).toBeGreaterThan(pdfWithoutElements.byteLength);
  });

  it('exports standard tables with merged columns and merged rows cleanly', async () => {
    const report = buildReport();
    const tabSec = report.sections.find((s) => s.type === 'tabulation');
    if (tabSec && tabSec.type === 'tabulation' && tabSec.data.tables[0]) {
      tabSec.data.tables[0].merges = [
        { id: 'hdr-row-merge', row: 0, col: 0, rowSpan: 2, colSpan: 1 },
        { id: 'hdr-col-merge', row: 0, col: 1, rowSpan: 1, colSpan: 2 },
        { id: 'row-merge', row: 2, col: 0, rowSpan: 2, colSpan: 1 },
      ];
    }
    const pdf = await generateLabReportPdf(report, {
      scope: 'selected',
      selectedSectionIds: tabSec ? [tabSec.id] : [],
      visibilityMode: 'normal',
    });
    const loaded = await PDFDocument.load(pdf);
    expect(loaded.getPageCount()).toBeGreaterThanOrEqual(1);
  });

  it('exports custom border styles/margins, freeform drawings, and per-line letter size variations', async () => {
    const report = buildReport();
    const scratchSec = createEmptySection('scratch', 'Drawing & Varied Text', false);
    const letterBox = createFreeformElement('lettering-box', 0);
    if (letterBox.kind === 'lettering-box') {
      letterBox.text = 'BIG TITLE\nSMALL SUBTITLE';
      letterBox.lineStyles = [
        { heightMm: 10, widthMm: 8, underline: true },
        { heightMm: 4, widthMm: 3, underline: false },
      ];
      letterBox.showTextInPdf = true;
    }
    const drawEl = createFreeformElement('drawing', 1);
    if (drawEl.kind === 'drawing') {
      drawEl.strokes = [
        { id: 's1', tool: 'arrow', points: [[0.1, 0.5], [0.8, 0.5]], strokeWidthMm: 0.5 },
        { id: 's2', tool: 'rect', points: [[0.2, 0.2], [0.5, 0.4]], strokeWidthMm: 0.4 },
        { id: 's3', tool: 'ellipse', points: [[0.6, 0.2], [0.9, 0.4]], strokeWidthMm: 0.4 },
      ];
    }
    if (scratchSec.type === 'scratch') {
      scratchSec.pageLayout = {
        ...getDefaultPageLayout('scratch'),
        borders: { top: true, right: true, bottom: true, left: true },
        borderTopMm: 10,
        borderRightMm: 10,
        borderBottomMm: 10,
        borderLeftMm: 22,
        borderWidthMm: 0.8,
        borderStyle: 'double',
        sheetPattern: 'blank',
      };
      scratchSec.data.canvasElements = [letterBox, drawEl];
    }
    report.sections.push(scratchSec);

    const pdf = await generateLabReportPdf(report, {
      scope: 'selected',
      selectedSectionIds: [scratchSec.id],
      visibilityMode: 'normal',
    });
    const loaded = await PDFDocument.load(pdf);
    expect(loaded.getPageCount()).toBe(1);
    expect(pdf.byteLength).toBeGreaterThan(2000);
  });
});
