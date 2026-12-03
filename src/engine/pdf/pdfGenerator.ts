import {
  degrees,
  LineCapStyle,
  PDFDocument,
  PDFFont,
  PDFPage,
  StandardFonts,
} from 'pdf-lib';
import {
  DataTable,
  ExportScope,
  FreeformElement,
  GraphConfig,
  GuideExportOptions,
  GuideVisibilityMode,
  LabReport,
  PageBorderEdges,
  PageBorderStyle,
  PageLayoutConfig,
  ReportSection,
} from '../../types/report';
import {
  getDefaultGraphGridConfig,
  getDefaultPageLayout,
} from '../../templates/builtInTemplates';
import { getMergeAt } from '../../utils/tableMerges';
import {
  A4_HEIGHT_MM,
  A4_WIDTH_MM,
  BINDING_MARGIN_MM,
  computeFrontPageGeometry,
  computeLetteringLayout,
  computeVariedLetteringBoxLayout,
  FRONT_PAGE_DETAIL_STYLE,
  FRONT_PAGE_NAME_STYLE,
  FRONT_PAGE_TITLE_STYLE,
  INSIDE_HEADING_STYLE,
  LetteringLayoutResult,
  LetteringStyleSpec,
  MM_TO_PT,
  STANDARD_MARGIN_MM,
} from '../lettering/layout';
import {
  GREY_GUIDE_PALETTES,
  GreyGuidePalette,
  LECTURER_PREPRINTED_WARNING,
  pdfGrey,
} from './greyPalette';

const A4_WIDTH_PT = A4_WIDTH_MM * MM_TO_PT;
const A4_HEIGHT_PT = A4_HEIGHT_MM * MM_TO_PT;

const CONTENT_LEFT_MM = BINDING_MARGIN_MM; // 20 mm binding margin
const CONTENT_RIGHT_MM = STANDARD_MARGIN_MM; // 15 mm
const CONTENT_TOP_MM = STANDARD_MARGIN_MM; // 15 mm
const CONTENT_BOTTOM_MM = STANDARD_MARGIN_MM; // 15 mm
const CONTENT_WIDTH_MM = A4_WIDTH_MM - CONTENT_LEFT_MM - CONTENT_RIGHT_MM; // 175 mm
const MAX_Y_MM = A4_HEIGHT_MM - CONTENT_BOTTOM_MM - 6;

export const PREPARATION_GUIDE_DISCLAIMER =
  'Light-Grey Handwriting Guide: Write directly over guides in pen (if lecturer permits preprinted templates) or use as a tracing aid. Print at 100% scale on A4.';

export { LECTURER_PREPRINTED_WARNING };

function mmX(xMm: number): number {
  return xMm * MM_TO_PT;
}

function mmY(yMm: number): number {
  return (A4_HEIGHT_MM - yMm) * MM_TO_PT;
}

export function sanitizePdfText(input: string): string {
  if (!input) return '';
  const replacements: [RegExp, string][] = [
    [/[–—]/g, '-'],
    [/[‘’]/g, "'"],
    [/[“”]/g, '"'],
    [/×/g, 'x'],
    [/÷/g, '/'],
    [/±/g, '+/-'],
    [/°/g, ' deg'],
    [/²/g, '^2'],
    [/³/g, '^3'],
    [/δ/g, 'delta'],
    [/Δ/g, 'Delta'],
    [/σ/g, 'sigma'],
    [/ε/g, 'epsilon'],
    [/θ/g, 'theta'],
    [/α/g, 'alpha'],
    [/β/g, 'beta'],
    [/π/g, 'pi'],
    [/μ/g, 'u'],
    [/Σ/g, 'Sum'],
    [/→/g, '->'],
  ];
  let out = input;
  for (const [re, rep] of replacements) {
    out = out.replace(re, rep);
  }
  return out.replace(/[^\x20-\x7E\xA0-\xFF\n]/g, '?');
}

function drawVectorLettering(
  page: PDFPage,
  layout: LetteringLayoutResult,
  lum: number
) {
  const color = pdfGrey(lum);
  const strokePt = layout.strokeWidthMm * MM_TO_PT;
  for (const line of layout.lines) {
    for (const poly of line.polylines) {
      for (let i = 0; i < poly.length - 1; i++) {
        const [x1, y1] = poly[i];
        const [x2, y2] = poly[i + 1];
        page.drawLine({
          start: { x: mmX(x1), y: mmY(y1) },
          end: { x: mmX(x2), y: mmY(y2) },
          thickness: strokePt,
          color,
          lineCap: LineCapStyle.Round,
        });
      }
    }
    if (line.underline) {
      page.drawLine({
        start: { x: mmX(line.underline.x1), y: mmY(line.underline.y1) },
        end: { x: mmX(line.underline.x2), y: mmY(line.underline.y2) },
        thickness: Math.max(0.45, strokePt * 0.8),
        color,
        lineCap: LineCapStyle.Round,
      });
    }
  }
}

/**
 * Draws a zero-fill light-grey technical lettering construction band:
 * - Essential guides (always drawn): cap-line, baseline, and 1 mm underline guide.
 * - Optional construction ticks (drawn when showAnnotations = true): vertical char-width ticks.
 * Zero background fill is used to minimize ink/toner consumption.
 */
function drawLetteringGuideBand(
  page: PDFPage,
  palette: GreyGuidePalette,
  params: {
    xMm: number;
    yTopMm: number;
    widthMm: number;
    heightMm: number;
    charWidthMm: number;
    charGapMm: number;
    underlineOffsetMm?: number;
    showTicks: boolean;
  }
) {
  const {
    xMm,
    yTopMm,
    widthMm,
    heightMm,
    charWidthMm,
    charGapMm,
    underlineOffsetMm = 1,
    showTicks,
  } = params;
  const baselineMm = yTopMm + heightMm;
  const underlineMm = baselineMm + underlineOffsetMm;

  // Cap-line (secondary light grey, dashed)
  page.drawLine({
    start: { x: mmX(xMm), y: mmY(yTopMm) },
    end: { x: mmX(xMm + widthMm), y: mmY(yTopMm) },
    thickness: 0.4,
    color: pdfGrey(palette.secondaryGuideLum),
    dashArray: [2.2, 1.8],
  });

  // Baseline (primary light grey, solid crisp vector line)
  page.drawLine({
    start: { x: mmX(xMm), y: mmY(baselineMm) },
    end: { x: mmX(xMm + widthMm), y: mmY(baselineMm) },
    thickness: 0.55,
    color: pdfGrey(palette.primaryGuideLum),
  });

  // 1 mm underline guide below baseline (secondary light grey, dashed)
  page.drawLine({
    start: { x: mmX(xMm), y: mmY(underlineMm) },
    end: { x: mmX(xMm + widthMm), y: mmY(underlineMm) },
    thickness: 0.4,
    color: pdfGrey(palette.secondaryGuideLum),
    dashArray: [1.5, 1.5],
  });

  // Left & right end-caps of the writing band
  page.drawLine({
    start: { x: mmX(xMm), y: mmY(yTopMm) },
    end: { x: mmX(xMm), y: mmY(baselineMm) },
    thickness: 0.35,
    color: pdfGrey(palette.secondaryGuideLum),
  });
  page.drawLine({
    start: { x: mmX(xMm + widthMm), y: mmY(yTopMm) },
    end: { x: mmX(xMm + widthMm), y: mmY(baselineMm) },
    thickness: 0.35,
    color: pdfGrey(palette.secondaryGuideLum),
  });

  // Optional character-width ticks
  if (showTicks && charWidthMm > 0) {
    let cx = xMm;
    const step = charWidthMm + charGapMm;
    const tickColor = pdfGrey(palette.minorGridLum);
    while (cx + charWidthMm <= xMm + widthMm + 0.1) {
      page.drawLine({
        start: { x: mmX(cx), y: mmY(yTopMm) },
        end: { x: mmX(cx), y: mmY(baselineMm) },
        thickness: 0.22,
        color: tickColor,
      });
      page.drawLine({
        start: { x: mmX(cx + charWidthMm), y: mmY(yTopMm) },
        end: { x: mmX(cx + charWidthMm), y: mmY(baselineMm) },
        thickness: 0.22,
        color: tickColor,
      });
      cx += step;
    }
  }
}

function drawFooterMeta(
  page: PDFPage,
  font: PDFFont,
  palette: GreyGuidePalette,
  showAnnotations: boolean,
  pageNumber?: number
) {
  const annotColor = pdfGrey(palette.annotationLum);
  if (showAnnotations) {
    page.drawText(sanitizePdfText(PREPARATION_GUIDE_DISCLAIMER), {
      x: mmX(CONTENT_LEFT_MM),
      y: mmY(A4_HEIGHT_MM - 6.5),
      size: 6.2,
      font,
      color: annotColor,
    });
  }

  if (pageNumber !== undefined) {
    const label = `${pageNumber}`;
    const w = font.widthOfTextAtSize(label, 7.5);
    page.drawText(label, {
      x: mmX(A4_WIDTH_MM - CONTENT_RIGHT_MM) - w,
      y: mmY(A4_HEIGHT_MM - 6.5),
      size: 7.5,
      font,
      color: annotColor,
    });
  }
}

function drawPageBorderEdges(
  page: PDFPage,
  bounds: { x: number; y: number; width: number; height: number },
  edges: PageBorderEdges,
  color: ReturnType<typeof pdfGrey>,
  thickness = 0.75,
  style: PageBorderStyle = 'solid'
) {
  const drawFrame = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    t: number,
    dashArray?: number[]
  ) => {
    if (edges.top) {
      page.drawLine({
        start: { x: mmX(x1), y: mmY(y1) },
        end: { x: mmX(x2), y: mmY(y1) },
        thickness: t,
        color,
        dashArray,
      });
    }
    if (edges.right) {
      page.drawLine({
        start: { x: mmX(x2), y: mmY(y1) },
        end: { x: mmX(x2), y: mmY(y2) },
        thickness: t,
        color,
        dashArray,
      });
    }
    if (edges.bottom) {
      page.drawLine({
        start: { x: mmX(x1), y: mmY(y2) },
        end: { x: mmX(x2), y: mmY(y2) },
        thickness: t,
        color,
        dashArray,
      });
    }
    if (edges.left) {
      page.drawLine({
        start: { x: mmX(x1), y: mmY(y1) },
        end: { x: mmX(x1), y: mmY(y2) },
        thickness: t,
        color,
        dashArray,
      });
    }
  };

  const x1 = bounds.x;
  const x2 = bounds.x + bounds.width;
  const y1 = bounds.y;
  const y2 = bounds.y + bounds.height;
  const dash = style === 'dashed' ? [4, 2.5] : undefined;
  drawFrame(x1, y1, x2, y2, thickness, dash);

  if (style === 'double') {
    const gap = 1.4;
    drawFrame(x1 + gap, y1 + gap, x2 - gap, y2 - gap, Math.max(0.35, thickness * 0.65));
  }
}

/**
 * Generates a BLANK A4 Front-Page Light-Grey Handwriting Guide.
 * Never prints actual student information or dark black text.
 */
function renderFrontPageHandwritingGuide(
  doc: PDFDocument,
  report: LabReport,
  fonts: { regular: PDFFont; bold: PDFFont; italic: PDFFont },
  palette: GreyGuidePalette,
  showAnnotations: boolean,
  includeTypedTopics: boolean,
  section?: ReportSection
) {
  const page = doc.addPage([A4_WIDTH_PT, A4_HEIGHT_PT]);
  const fpData = section && section.type === 'front-page' ? section.data : undefined;

  const geom = computeFrontPageGeometry({
    experimentTitle: report.experimentTitle || 'EXPERIMENT TITLE',
    studentName: report.studentInfo.fullName || 'STUDENT FULL NAME',
    registrationNumber: report.studentInfo.registrationNumber || 'E/XX/XXX',
    groupNumber: report.studentInfo.groupNumber || 'GROUP XX',
    semester: report.studentInfo.semester || 'SEMESTER XX',
    labDate: report.labDate || '2026-01-01',
    courseCode: report.studentInfo.courseCode,
    showOptionalCourseCode: fpData?.showOptionalCourseCode ?? false,
    borderLeftMm: fpData?.borderLeftMm ?? BINDING_MARGIN_MM,
    borderTopMm: fpData?.borderTopMm ?? STANDARD_MARGIN_MM,
    borderRightMm: fpData?.borderRightMm ?? STANDARD_MARGIN_MM,
    borderBottomMm: fpData?.borderBottomMm ?? STANDARD_MARGIN_MM,
  });

  const borderColor = pdfGrey(palette.borderLum);
  const annotColor = pdfGrey(palette.annotationLum);
  const secondaryColor = pdfGrey(palette.secondaryGuideLum);

  // 1. Individual front-page border edges (custom margins, width & style)
  const fpLayout = section?.pageLayout;
  const fpBorders: PageBorderEdges = fpLayout?.borders ?? {
    top: true,
    right: true,
    bottom: true,
    left: true,
  };
  const bLeft = fpLayout?.borderLeftMm ?? geom.border.x;
  const bTop = fpLayout?.borderTopMm ?? geom.border.y;
  const bRight = fpLayout?.borderRightMm ?? (A4_WIDTH_MM - (geom.border.x + geom.border.width));
  const bBottom = fpLayout?.borderBottomMm ?? (A4_HEIGHT_MM - (geom.border.y + geom.border.height));
  const bThicknessPt = (fpLayout?.borderWidthMm ?? 0.4) * MM_TO_PT;
  drawPageBorderEdges(
    page,
    {
      x: bLeft,
      y: bTop,
      width: Math.max(20, A4_WIDTH_MM - bLeft - bRight),
      height: Math.max(20, A4_HEIGHT_MM - bTop - bBottom),
    },
    fpBorders,
    borderColor,
    Math.max(0.4, bThicknessPt),
    fpLayout?.borderStyle ?? 'solid'
  );

  // 2. Optional margin & center-axis construction annotations
  if (showAnnotations) {
    const midY = geom.border.y + geom.border.height / 2;
    page.drawLine({
      start: { x: mmX(0), y: mmY(midY) },
      end: { x: mmX(geom.border.x), y: mmY(midY) },
      thickness: 0.35,
      color: secondaryColor,
      dashArray: [2, 2],
    });
    page.drawText(`${geom.border.x}mm`, {
      x: mmX(3.5),
      y: mmY(midY - 2),
      size: 6.5,
      font: fonts.regular,
      color: annotColor,
    });

    const midX = geom.border.x + geom.border.width / 2;
    page.drawLine({
      start: { x: mmX(midX), y: mmY(geom.border.y + 4) },
      end: { x: mmX(midX), y: mmY(geom.studentBlockTopMm - 6) },
      thickness: 0.3,
      color: pdfGrey(palette.minorGridLum),
      dashArray: [3, 3],
    });

    page.drawText(
      `Top: ${geom.border.y}mm | Left: ${geom.border.x}mm | Light-Grey Guide (${palette.blackPercent}% Black)`,
      {
        x: mmX(geom.border.x),
        y: mmY(geom.border.y - 4),
        size: 6.5,
        font: fonts.regular,
        color: annotColor,
      }
    );
  }

  // 3. Essential Experiment Title Placement Guides (10x8 mm bands, 6 mm line gap, 1 mm underline)
  const titleLines = geom.titleLayout.lines;
  const titleTop = titleLines[0]?.yTopMm ?? 100;

  if (showAnnotations) {
    page.drawText(
      'TITLE GUIDE: H=10mm, W=8mm, Letter gap=1mm, Word gap=8mm, Line gap=6mm (1mm underline)',
      {
        x: mmX(geom.border.x + 6),
        y: mmY(titleTop - 4.5),
        size: 6.2,
        font: fonts.regular,
        color: annotColor,
      }
    );
  }

  titleLines.forEach((line) => {
    const bandW = Math.max(40, line.widthMm);
    const bandX = geom.border.x + (geom.border.width - bandW) / 2;
    if (!includeTypedTopics || showAnnotations) {
      drawLetteringGuideBand(page, palette, {
        xMm: bandX,
        yTopMm: line.yTopMm,
        widthMm: bandW,
        heightMm: FRONT_PAGE_TITLE_STYLE.letterHeightMm,
        charWidthMm: FRONT_PAGE_TITLE_STYLE.letterWidthMm,
        charGapMm: FRONT_PAGE_TITLE_STYLE.letterSpacingMm,
        underlineOffsetMm: FRONT_PAGE_TITLE_STYLE.underlineOffsetMm,
        showTicks: showAnnotations,
      });
    }

    if (showAnnotations) {
      page.drawText('10mm', {
        x: mmX(bandX + bandW + 2),
        y: mmY(line.yTopMm + 6.5),
        size: 6,
        font: fonts.regular,
        color: annotColor,
      });
    }
  });

  if (includeTypedTopics) {
    drawVectorLettering(page, geom.titleLayout, palette.borderLum);
  }

  // 4. Student Information Area (blank guides by default, or typed lettering when includeTypedTopics is enabled)
  const studentSlotLabels = [
    'Name (5x4mm)',
    'Reg. No (4x3mm)',
    'Group (4x3mm)',
    'Semester (4x3mm)',
    'Date (4x3mm)',
  ];

  geom.studentBlocks.forEach((block, idx) => {
    const first = block.lines[0];
    if (!first) return;
    const style = idx === 0 ? FRONT_PAGE_NAME_STYLE : FRONT_PAGE_DETAIL_STYLE;
    const bandW = Math.max(
      52,
      Math.min(geom.border.x + geom.border.width - 8 - first.xMm, first.widthMm + 6)
    );

    if (!includeTypedTopics || showAnnotations) {
      drawLetteringGuideBand(page, palette, {
        xMm: first.xMm,
        yTopMm: first.yTopMm,
        widthMm: bandW,
        heightMm: style.letterHeightMm,
        charWidthMm: style.letterWidthMm,
        charGapMm: style.letterSpacingMm,
        underlineOffsetMm: style.underlineOffsetMm,
        showTicks: showAnnotations,
      });
    }

    if (includeTypedTopics) {
      drawVectorLettering(page, block, palette.borderLum);
    }

    if (showAnnotations) {
      const lbl = studentSlotLabels[idx] ?? '';
      const lw = fonts.regular.widthOfTextAtSize(lbl, 6);
      page.drawText(lbl, {
        x: mmX(first.xMm - 2.5) - lw,
        y: mmY(first.baselineMm - 0.8),
        size: 6,
        font: fonts.regular,
        color: annotColor,
      });
    }
  });

  drawFooterMeta(page, fonts.regular, palette, showAnnotations);
}

class LightGreySheetBuilder {
  doc: PDFDocument;
  page!: PDFPage;
  cursorYMm = CONTENT_TOP_MM;
  fonts: { regular: PDFFont; bold: PDFFont; italic: PDFFont };
  palette: GreyGuidePalette;
  showAnnotations: boolean;
  showPrompts: boolean;
  includeTypedTopics: boolean;
  pageNumber = 0;

  constructor(
    doc: PDFDocument,
    fonts: { regular: PDFFont; bold: PDFFont; italic: PDFFont },
    palette: GreyGuidePalette,
    showAnnotations: boolean,
    showPrompts: boolean,
    includeTypedTopics: boolean
  ) {
    this.doc = doc;
    this.fonts = fonts;
    this.palette = palette;
    this.showAnnotations = showAnnotations;
    this.showPrompts = showPrompts;
    this.includeTypedTopics = includeTypedTopics;
  }

  currentLayout?: PageLayoutConfig;

  newSheet(sectionHeading?: string, layout?: PageLayoutConfig): PDFPage {
    this.page = this.doc.addPage([A4_WIDTH_PT, A4_HEIGHT_PT]);
    this.pageNumber += 1;
    this.cursorYMm = CONTENT_TOP_MM;
    this.currentLayout = layout;

    // Optional per-edge page border (custom margins, width & style)
    if (layout?.borders) {
      const bLeft = layout.borderLeftMm ?? CONTENT_LEFT_MM;
      const bTop = layout.borderTopMm ?? CONTENT_TOP_MM - 3;
      const bRight = layout.borderRightMm ?? CONTENT_RIGHT_MM;
      const bBottom = layout.borderBottomMm ?? CONTENT_BOTTOM_MM;
      const bThicknessPt = (layout.borderWidthMm ?? 0.4) * MM_TO_PT;
      drawPageBorderEdges(
        this.page,
        {
          x: bLeft,
          y: bTop,
          width: Math.max(20, A4_WIDTH_MM - bLeft - bRight),
          height: Math.max(20, A4_HEIGHT_MM - bTop - bBottom),
        },
        layout.borders,
        pdfGrey(this.palette.borderLum),
        Math.max(0.4, bThicknessPt),
        layout.borderStyle ?? 'solid'
      );
    }

    // Essential 20 mm left binding margin indicator (dashed hairline in light grey)
    if (!layout?.borders?.left) {
      this.page.drawLine({
        start: { x: mmX(CONTENT_LEFT_MM), y: mmY(CONTENT_TOP_MM) },
        end: { x: mmX(CONTENT_LEFT_MM), y: mmY(A4_HEIGHT_MM - CONTENT_BOTTOM_MM) },
        thickness: 0.35,
        color: pdfGrey(this.palette.minorGridLum),
        dashArray: [3, 3],
      });
    }

    if (this.showAnnotations) {
      this.page.drawText('20mm binding margin', {
        x: mmX(5.5),
        y: mmY(50),
        size: 6,
        font: this.fonts.regular,
        color: pdfGrey(this.palette.annotationLum),
        rotate: degrees(90),
      });
    }

    drawFooterMeta(
      this.page,
      this.fonts.regular,
      this.palette,
      this.showAnnotations,
      this.pageNumber
    );

    const showHeading = layout?.showHeading ?? true;
    if (sectionHeading && showHeading) {
      this.drawBlankSectionHeadingGuide(sectionHeading);
    } else if (!showHeading) {
      this.cursorYMm = CONTENT_TOP_MM + 2;
    }
    return this.page;
  }

  ensureSpace(neededMm: number) {
    if (this.cursorYMm + neededMm > MAX_Y_MM) {
      this.newSheet(undefined, this.currentLayout);
    }
  }

  /**
   * Renders customizable sheet patterns (squares with custom rows/cols, normal ruled lines,
   * dot grid, or blank sheet with topic).
   */
  drawCustomSheetPattern(layout: PageLayoutConfig) {
    const topY = this.cursorYMm;
    const availH = Math.max(20, MAX_Y_MM - topY);

    if (layout.sheetPattern === 'blank') {
      // Intentionally blank writing sheet (retains heading/borders if enabled)
      return;
    }

    if (layout.sheetPattern === 'ruled') {
      const spacing = Math.max(4, Math.min(20, layout.ruleSpacingMm || 8.5));
      const maxFit = Math.floor(availH / spacing);
      const count = layout.ruledRows > 0 ? Math.min(layout.ruledRows, maxFit) : maxFit;
      this.drawRuledWritingLines(Math.max(1, count), spacing);
      return;
    }

    if (layout.sheetPattern === 'squares' || layout.sheetPattern === 'dots') {
      const sq = Math.max(2, Math.min(25, layout.squareSizeMm || 5));
      const maxCols = Math.floor(CONTENT_WIDTH_MM / sq);
      const maxRows = Math.floor(availH / sq);
      const cols = layout.gridCols > 0 ? Math.min(layout.gridCols, maxCols) : maxCols;
      const rows = layout.gridRows > 0 ? Math.min(layout.gridRows, maxRows) : maxRows;
      const gridW = cols * sq;
      const gridH = rows * sq;
      const majorCol = pdfGrey(this.palette.primaryGuideLum);
      const minorCol = pdfGrey(this.palette.minorGridLum);

      if (layout.sheetPattern === 'dots') {
        for (let r = 0; r <= rows; r++) {
          for (let c = 0; c <= cols; c++) {
            this.page.drawCircle({
              x: mmX(CONTENT_LEFT_MM + c * sq),
              y: mmY(topY + r * sq),
              size: 0.45,
              color: majorCol,
            });
          }
        }
      } else {
        for (let c = 0; c <= cols; c++) {
          const isMajor = c === 0 || c === cols || c % 5 === 0;
          this.page.drawLine({
            start: { x: mmX(CONTENT_LEFT_MM + c * sq), y: mmY(topY) },
            end: { x: mmX(CONTENT_LEFT_MM + c * sq), y: mmY(topY + gridH) },
            thickness: isMajor ? 0.35 : 0.18,
            color: isMajor ? majorCol : minorCol,
          });
        }
        for (let r = 0; r <= rows; r++) {
          const isMajor = r === 0 || r === rows || r % 5 === 0;
          this.page.drawLine({
            start: { x: mmX(CONTENT_LEFT_MM), y: mmY(topY + r * sq) },
            end: { x: mmX(CONTENT_LEFT_MM + gridW), y: mmY(topY + r * sq) },
            thickness: isMajor ? 0.38 : 0.18,
            color: isMajor ? majorCol : minorCol,
          });
        }
      }
      this.cursorYMm = topY + gridH + 4;
    }
  }

  drawBlankSectionHeadingGuide(headingTitle: string) {
    const clean = sanitizePdfText(headingTitle.toUpperCase());
    const layout = computeLetteringLayout({
      text: clean,
      xMm: CONTENT_LEFT_MM,
      yTopMm: CONTENT_TOP_MM,
      maxWidthMm: CONTENT_WIDTH_MM,
      align: 'left',
      style: INSIDE_HEADING_STYLE,
    });

    const bandW = Math.min(CONTENT_WIDTH_MM, Math.max(60, layout.maxWidthMm + 4));
    if (!this.includeTypedTopics || this.showAnnotations) {
      drawLetteringGuideBand(this.page, this.palette, {
        xMm: CONTENT_LEFT_MM,
        yTopMm: CONTENT_TOP_MM,
        widthMm: bandW,
        heightMm: INSIDE_HEADING_STYLE.letterHeightMm,
        charWidthMm: INSIDE_HEADING_STYLE.letterWidthMm,
        charGapMm: INSIDE_HEADING_STYLE.letterSpacingMm,
        underlineOffsetMm: INSIDE_HEADING_STYLE.underlineOffsetMm,
        showTicks: this.showAnnotations,
      });
    }

    if (this.includeTypedTopics) {
      drawVectorLettering(this.page, layout, this.palette.borderLum);
    }

    if (this.showAnnotations) {
      this.page.drawText(
        `HEADING GUIDE: "${clean}" (20mm left, 15mm top | 5x4mm | 1mm underline)`,
        {
          x: mmX(CONTENT_LEFT_MM),
          y: mmY(CONTENT_TOP_MM - 3),
          size: 6.2,
          font: this.fonts.regular,
          color: pdfGrey(this.palette.annotationLum),
        }
      );
    }

    this.cursorYMm = CONTENT_TOP_MM + INSIDE_HEADING_STYLE.letterHeightMm + 9;
  }

  drawFaintAnnotation(text: string) {
    if (!this.showAnnotations) return;
    this.ensureSpace(5.5);
    this.page.drawText(sanitizePdfText(text), {
      x: mmX(CONTENT_LEFT_MM),
      y: mmY(this.cursorYMm + 3),
      size: 7,
      font: this.fonts.italic,
      color: pdfGrey(this.palette.annotationLum),
    });
    this.cursorYMm += 5.5;
  }

  drawFaintSectionLabel(text: string) {
    if (!this.showPrompts && !this.showAnnotations) {
      // Draw only a clean vector writing line instead of text
      this.drawRuledWritingLines(1, 7);
      return;
    }
    this.ensureSpace(7.5);
    this.page.drawText(sanitizePdfText(text), {
      x: mmX(CONTENT_LEFT_MM),
      y: mmY(this.cursorYMm + 3.5),
      size: 7.5,
      font: this.fonts.regular,
      color: pdfGrey(this.palette.annotationLum),
    });
    this.cursorYMm += 6.5;
  }

  drawLabeledWritingLine(label: string, labelWidthMm = 36) {
    this.ensureSpace(8.5);
    const y = this.cursorYMm + 6.5;
    if (this.showPrompts || this.showAnnotations) {
      this.page.drawText(sanitizePdfText(label), {
        x: mmX(CONTENT_LEFT_MM),
        y: mmY(y - 0.5),
        size: 7.2,
        font: this.fonts.regular,
        color: pdfGrey(this.palette.annotationLum),
      });
    }
    const lineStart = this.showPrompts || this.showAnnotations ? CONTENT_LEFT_MM + labelWidthMm : CONTENT_LEFT_MM;
    this.page.drawLine({
      start: { x: mmX(lineStart), y: mmY(y) },
      end: { x: mmX(CONTENT_LEFT_MM + CONTENT_WIDTH_MM), y: mmY(y) },
      thickness: 0.45,
      color: pdfGrey(this.palette.primaryGuideLum),
    });
    this.cursorYMm += 8.5;
  }

  drawRuledWritingLines(count: number, lineSpacingMm = 8.5, indentMm = 0) {
    const ruleColor = pdfGrey(this.palette.primaryGuideLum);
    for (let i = 0; i < count; i++) {
      this.ensureSpace(lineSpacingMm);
      const y = this.cursorYMm + lineSpacingMm - 1.5;
      this.page.drawLine({
        start: { x: mmX(CONTENT_LEFT_MM + indentMm), y: mmY(y) },
        end: { x: mmX(CONTENT_LEFT_MM + CONTENT_WIDTH_MM), y: mmY(y) },
        thickness: 0.4,
        color: ruleColor,
      });
      this.cursorYMm += lineSpacingMm;
    }
    this.cursorYMm += 3;
  }

  /**
   * Zero-fill light-grey vector table template (no shaded header backgrounds to save toner/ink).
   */
  drawBlankTableTemplate(table: DataTable, minRows = 6) {
    if (table.columns.length === 0) return;

    const rowCount = Math.max(minRows, table.rows.length);
    const totalWeight = table.columns.reduce((s, c) => s + Math.max(0.5, c.widthWeight || 1), 0);
    const colWidthsMm = table.columns.map(
      (c) => (Math.max(0.5, c.widthWeight || 1) / totalWeight) * CONTENT_WIDTH_MM
    );
    const hasGroups = table.columns.some((c) => c.group && c.group !== 'none');

    if (this.showPrompts && table.title.trim()) {
      this.drawFaintSectionLabel(table.title);
    } else {
      this.drawLabeledWritingLine('Table:', 16);
    }

    const borderColor = pdfGrey(this.palette.borderLum);
    const cellColor = pdfGrey(this.palette.primaryGuideLum);
    const annotColor = pdfGrey(this.palette.annotationLum);

    const drawHeader = () => {
      const groupH = hasGroups ? 6 : 0;
      const headH = 11;
      this.ensureSpace(groupH + headH + 10);

      let x = CONTENT_LEFT_MM;
      if (hasGroups) {
        table.columns.forEach((col, i) => {
          const w = colWidthsMm[i];
          this.page.drawRectangle({
            x: mmX(x),
            y: mmY(this.cursorYMm + groupH),
            width: w * MM_TO_PT,
            height: groupH * MM_TO_PT,
            borderColor,
            borderWidth: 0.5,
          });
          if (this.showPrompts && col.group && col.group !== 'none') {
            const lbl = col.group === 'loading' ? 'Loading' : 'Unloading';
            const tw = this.fonts.regular.widthOfTextAtSize(lbl, 7);
            this.page.drawText(lbl, {
              x: mmX(x) + (w * MM_TO_PT - tw) / 2,
              y: mmY(this.cursorYMm + 4.2),
              size: 7,
              font: this.fonts.regular,
              color: annotColor,
            });
          }
          x += w;
        });
        this.cursorYMm += groupH;
      }

      const merges = table.merges ?? [];
      const rowH = 9;
      x = CONTENT_LEFT_MM;
      table.columns.forEach((col, i) => {
        const wSingle = colWidthsMm[i];
        const st = getMergeAt(merges, 0, i);
        if (st.type === 'covered') {
          x += wSingle;
          return;
        }
        const cSpan = st.type === 'anchor' ? st.merge.colSpan : 1;
        const rSpan = st.type === 'anchor' ? Math.min(st.merge.rowSpan, rowCount + 1) : 1;
        const w = colWidthsMm.slice(i, i + cSpan).reduce((acc, cw) => acc + cw, 0);
        const cellH = headH + (rSpan - 1) * rowH;
        this.page.drawRectangle({
          x: mmX(x),
          y: mmY(this.cursorYMm + cellH),
          width: w * MM_TO_PT,
          height: cellH * MM_TO_PT,
          borderColor,
          borderWidth: 0.6,
        });

        if (this.showPrompts) {
          const lbl = sanitizePdfText(col.label || `Col ${i + 1}`);
          const tw = this.fonts.regular.widthOfTextAtSize(lbl, 7.2);
          const centerY = this.cursorYMm + cellH / 2;
          this.page.drawText(lbl, {
            x: mmX(x) + Math.max(2, (w * MM_TO_PT - tw) / 2),
            y: mmY(col.unit.trim() ? centerY - 0.8 : centerY + 1.2),
            size: 7.2,
            font: this.fonts.regular,
            color: annotColor,
          });
          if (col.unit.trim()) {
            const u = sanitizePdfText(`(${col.unit.trim()})`);
            const uw = this.fonts.regular.widthOfTextAtSize(u, 6.8);
            this.page.drawText(u, {
              x: mmX(x) + Math.max(2, (w * MM_TO_PT - uw) / 2),
              y: mmY(centerY + 3.6),
              size: 6.8,
              font: this.fonts.regular,
              color: annotColor,
            });
          }
        }
        x += wSingle;
      });
      this.cursorYMm += headH;
    };

    drawHeader();

    const rowH = 9;
    const merges = table.merges ?? [];
    for (let r = 0; r < rowCount; r++) {
      let maxRowSpanStartingHere = 1;
      for (let i = 0; i < table.columns.length; i++) {
        const st = getMergeAt(merges, r + 1, i);
        if (st.type === 'anchor' && st.merge.rowSpan > maxRowSpanStartingHere) {
          maxRowSpanStartingHere = st.merge.rowSpan;
        }
      }
      if (this.cursorYMm + rowH * maxRowSpanStartingHere > MAX_Y_MM) {
        this.newSheet();
        drawHeader();
      }
      let x = CONTENT_LEFT_MM;
      table.columns.forEach((_, i) => {
        const wSingle = colWidthsMm[i];
        const st = getMergeAt(merges, r + 1, i);
        if (st.type === 'covered') {
          x += wSingle;
          return;
        }
        const cSpan = st.type === 'anchor' ? st.merge.colSpan : 1;
        const rSpan = st.type === 'anchor' ? Math.min(st.merge.rowSpan, rowCount - r) : 1;
        const w = colWidthsMm.slice(i, i + cSpan).reduce((acc, cw) => acc + cw, 0);
        this.page.drawRectangle({
          x: mmX(x),
          y: mmY(this.cursorYMm + rowH * rSpan),
          width: w * MM_TO_PT,
          height: rowH * rSpan * MM_TO_PT,
          borderColor: cellColor,
          borderWidth: 0.45,
        });
        x += wSingle;
      });
      this.cursorYMm += rowH;
    }
    this.cursorYMm += 6;
  }

  drawSpecimenCalculationBox(title: string, index: number) {
    const boxH = 88;
    this.ensureSpace(boxH + 6);

    const startY = this.cursorYMm;
    const borderCol = pdfGrey(this.palette.borderLum);
    const guideCol = pdfGrey(this.palette.secondaryGuideLum);
    const ruleCol = pdfGrey(this.palette.primaryGuideLum);
    const annotCol = pdfGrey(this.palette.annotationLum);

    // Outer frame (zero fill)
    this.page.drawRectangle({
      x: mmX(CONTENT_LEFT_MM),
      y: mmY(startY + boxH),
      width: CONTENT_WIDTH_MM * MM_TO_PT,
      height: boxH * MM_TO_PT,
      borderColor: borderCol,
      borderWidth: 0.55,
    });

    const headerH = 7;
    this.page.drawLine({
      start: { x: mmX(CONTENT_LEFT_MM), y: mmY(startY + headerH) },
      end: { x: mmX(CONTENT_LEFT_MM + CONTENT_WIDTH_MM), y: mmY(startY + headerH) },
      thickness: 0.45,
      color: borderCol,
    });

    if (this.showPrompts || this.showAnnotations) {
      this.page.drawText(
        sanitizePdfText(`${index + 1}. ${title || `Specimen Calculation ${index + 1}`}`),
        {
          x: mmX(CONTENT_LEFT_MM + 3),
          y: mmY(startY + 4.8),
          size: 7.5,
          font: this.fonts.regular,
          color: annotCol,
        }
      );
    }

    const slots: [string, number][] = [
      ['Formula', 13],
      ['Given / Variables & Units', 16],
      ['Substitution', 15],
      ['Step-by-Step Working', 23],
      ['Final Answer & Units', 14],
    ];

    let y = startY + headerH;
    slots.forEach(([label, h], sIdx) => {
      if (sIdx > 0) {
        this.page.drawLine({
          start: { x: mmX(CONTENT_LEFT_MM), y: mmY(y) },
          end: { x: mmX(CONTENT_LEFT_MM + CONTENT_WIDTH_MM), y: mmY(y) },
          thickness: 0.35,
          color: guideCol,
          dashArray: [2, 2],
        });
      }
      if (this.showAnnotations || this.showPrompts) {
        this.page.drawText(label, {
          x: mmX(CONTENT_LEFT_MM + 3),
          y: mmY(y + 4),
          size: 6.5,
          font: this.fonts.regular,
          color: annotCol,
        });
      }
      this.page.drawLine({
        start: { x: mmX(CONTENT_LEFT_MM + 3), y: mmY(y + h - 2.5) },
        end: { x: mmX(CONTENT_LEFT_MM + CONTENT_WIDTH_MM - 3), y: mmY(y + h - 2.5) },
        thickness: 0.35,
        color: ruleCol,
      });
      y += h;
    });

    this.cursorYMm = startY + boxH + 6;
  }

  /**
   * Printable Light-Grey A4 Millimetre Graph Sheet (customizable squares, size, subdivisions, scale/legend/axes).
   */
  drawPrintableGraphSheet(graph: GraphConfig, index: number, layout?: PageLayoutConfig) {
    this.newSheet(index === 0 ? 'GRAPHS' : `GRAPH ${index + 1}`, layout);

    const gridCfg = graph.gridConfig ?? getDefaultGraphGridConfig();
    const borderCol = pdfGrey(this.palette.borderLum);
    const primaryCol = pdfGrey(this.palette.primaryGuideLum);
    const minorCol = pdfGrey(this.palette.minorGridLum);
    const annotCol = pdfGrey(this.palette.annotationLum);

    // Graph Title writing baseline
    const titleHint =
      this.showPrompts && graph.title.trim() ? `Graph Title (${graph.title}):` : 'Graph Title:';
    this.drawLabeledWritingLine(titleHint, this.showPrompts && graph.title.trim() ? 65 : 24);
    this.cursorYMm += 2;

    // Optional Scale Selection & Legend boxes
    if (gridCfg.showScaleBox || gridCfg.showLegendBox) {
      const infoH = 20;
      const scaleW = gridCfg.showLegendBox ? 105 : CONTENT_WIDTH_MM;
      const legendW = gridCfg.showScaleBox ? CONTENT_WIDTH_MM - scaleW - 4 : CONTENT_WIDTH_MM;
      const infoY = this.cursorYMm;

      if (gridCfg.showScaleBox) {
        this.page.drawRectangle({
          x: mmX(CONTENT_LEFT_MM),
          y: mmY(infoY + infoH),
          width: scaleW * MM_TO_PT,
          height: infoH * MM_TO_PT,
          borderColor: borderCol,
          borderWidth: 0.5,
        });
        if (this.showAnnotations || this.showPrompts) {
          this.page.drawText(`SCALE (1 sq = ${gridCfg.squareSizeMm} mm)`, {
            x: mmX(CONTENT_LEFT_MM + 3),
            y: mmY(infoY + 4.2),
            size: 6.5,
            font: this.fonts.regular,
            color: annotCol,
          });
          this.page.drawText('X-Axis:', {
            x: mmX(CONTENT_LEFT_MM + 3),
            y: mmY(infoY + 10.2),
            size: 6.8,
            font: this.fonts.regular,
            color: annotCol,
          });
          this.page.drawText('Y-Axis:', {
            x: mmX(CONTENT_LEFT_MM + 3),
            y: mmY(infoY + 16.2),
            size: 6.8,
            font: this.fonts.regular,
            color: annotCol,
          });
        }
        this.page.drawLine({
          start: { x: mmX(CONTENT_LEFT_MM + 18), y: mmY(infoY + 10.8) },
          end: { x: mmX(CONTENT_LEFT_MM + scaleW - 4), y: mmY(infoY + 10.8) },
          thickness: 0.35,
          color: primaryCol,
        });
        this.page.drawLine({
          start: { x: mmX(CONTENT_LEFT_MM + 18), y: mmY(infoY + 16.8) },
          end: { x: mmX(CONTENT_LEFT_MM + scaleW - 4), y: mmY(infoY + 16.8) },
          thickness: 0.35,
          color: primaryCol,
        });
      }

      if (gridCfg.showLegendBox) {
        const legX = gridCfg.showScaleBox ? CONTENT_LEFT_MM + scaleW + 4 : CONTENT_LEFT_MM;
        this.page.drawRectangle({
          x: mmX(legX),
          y: mmY(infoY + infoH),
          width: legendW * MM_TO_PT,
          height: infoH * MM_TO_PT,
          borderColor: borderCol,
          borderWidth: 0.5,
        });
        if (this.showAnnotations || this.showPrompts) {
          this.page.drawText('LEGEND', {
            x: mmX(legX + 3),
            y: mmY(infoY + 4.2),
            size: 6.5,
            font: this.fonts.regular,
            color: annotCol,
          });
          const seriesHints =
            this.showPrompts && graph.series.length > 0
              ? graph.series.slice(0, 2).map((s) => s.name)
              : ['', ''];
          seriesHints.forEach((name, idx) => {
            const ly = infoY + 10.5 + idx * 5.8;
            this.page.drawRectangle({
              x: mmX(legX + 3),
              y: mmY(ly + 0.5),
              width: 2.5 * MM_TO_PT,
              height: 2.5 * MM_TO_PT,
              borderColor: primaryCol,
              borderWidth: 0.4,
            });
            if (name) {
              this.page.drawText(sanitizePdfText(name), {
                x: mmX(legX + 7.5),
                y: mmY(ly),
                size: 6.8,
                font: this.fonts.regular,
                color: annotCol,
              });
            } else {
              this.page.drawLine({
                start: { x: mmX(legX + 8), y: mmY(ly + 0.5) },
                end: { x: mmX(legX + legendW - 3), y: mmY(ly + 0.5) },
                thickness: 0.35,
                color: primaryCol,
              });
            }
          });
        }
      }

      this.cursorYMm = infoY + infoH + 7;
    }

    // Customizable Vector Engineering Graph Grid (clamped cleanly within A4 margins)
    const sq = Math.max(4, Math.min(25, gridCfg.squareSizeMm || 10));
    const gridLeft = CONTENT_LEFT_MM + (gridCfg.showAxes ? 14 : 2);
    const gridTop = this.cursorYMm;
    const maxAvailW = CONTENT_LEFT_MM + CONTENT_WIDTH_MM - gridLeft - 2;
    const maxAvailH = MAX_Y_MM - gridTop - (gridCfg.showAxes ? 14 : 4);

    const effSqX = Math.min(gridCfg.squaresX, Math.max(2, Math.floor(maxAvailW / sq)));
    const effSqY = Math.min(gridCfg.squaresY, Math.max(2, Math.floor(maxAvailH / sq)));
    const gridW = effSqX * sq;
    const gridH = effSqY * sq;
    const subs = Math.max(1, Math.min(10, gridCfg.subdivisions || 5));

    const totalSubX = effSqX * subs;
    for (let i = 0; i <= totalSubX; i++) {
      const xPos = gridLeft + (i * sq) / subs;
      const isMajor = i % subs === 0;
      this.page.drawLine({
        start: { x: mmX(xPos), y: mmY(gridTop) },
        end: { x: mmX(xPos), y: mmY(gridTop + gridH) },
        thickness: isMajor ? 0.48 : 0.2,
        color: isMajor ? primaryCol : minorCol,
      });
    }

    const totalSubY = effSqY * subs;
    for (let j = 0; j <= totalSubY; j++) {
      const yPos = gridTop + (j * sq) / subs;
      const isMajor = j % subs === 0;
      this.page.drawLine({
        start: { x: mmX(gridLeft), y: mmY(yPos) },
        end: { x: mmX(gridLeft + gridW), y: mmY(yPos) },
        thickness: isMajor ? 0.48 : 0.2,
        color: isMajor ? primaryCol : minorCol,
      });
    }

    if (gridCfg.showAxes) {
      this.page.drawLine({
        start: { x: mmX(gridLeft), y: mmY(gridTop + gridH) },
        end: { x: mmX(gridLeft + gridW + 3), y: mmY(gridTop + gridH) },
        thickness: 0.85,
        color: borderCol,
      });
      this.page.drawLine({
        start: { x: mmX(gridLeft), y: mmY(gridTop + gridH) },
        end: { x: mmX(gridLeft), y: mmY(gridTop - 3) },
        thickness: 0.85,
        color: borderCol,
      });

      if (this.showPrompts && graph.xAxisLabel.trim()) {
        const xStr = sanitizePdfText(
          `X-Axis: ${graph.xAxisLabel}${graph.xAxisUnit ? ` (${graph.xAxisUnit})` : ''}`
        );
        const xw = this.fonts.regular.widthOfTextAtSize(xStr, 7.5);
        this.page.drawText(xStr, {
          x: mmX(gridLeft + gridW / 2) - xw / 2,
          y: mmY(gridTop + gridH + 10.5),
          size: 7.5,
          font: this.fonts.regular,
          color: annotCol,
        });
      } else {
        this.page.drawLine({
          start: { x: mmX(gridLeft + Math.min(35, gridW * 0.25)), y: mmY(gridTop + gridH + 11) },
          end: { x: mmX(gridLeft + gridW - Math.min(35, gridW * 0.25)), y: mmY(gridTop + gridH + 11) },
          thickness: 0.4,
          color: primaryCol,
        });
      }

      if (this.showPrompts && graph.yAxisLabel.trim()) {
        const yStr = sanitizePdfText(
          `Y-Axis: ${graph.yAxisLabel}${graph.yAxisUnit ? ` (${graph.yAxisUnit})` : ''}`
        );
        const yw = this.fonts.regular.widthOfTextAtSize(yStr, 7.5);
        this.page.drawText(yStr, {
          x: mmX(CONTENT_LEFT_MM + 4.5),
          y: mmY(gridTop + gridH / 2) - yw / 2,
          size: 7.5,
          font: this.fonts.regular,
          color: annotCol,
          rotate: degrees(90),
        });
      }
    }
  }

  /**
   * Renders freely positioned custom & scratch canvas elements at exact A4 mm coordinates.
   */
  drawFreeformElements(elements?: FreeformElement[]) {
    if (!elements || elements.length === 0) return;

    const borderCol = pdfGrey(this.palette.borderLum);
    const primaryCol = pdfGrey(this.palette.primaryGuideLum);
    const secondaryCol = pdfGrey(this.palette.secondaryGuideLum);
    const minorCol = pdfGrey(this.palette.minorGridLum);
    const annotCol = pdfGrey(this.palette.annotationLum);

    for (const el of elements) {
      const rotDeg = el.rotationDeg ?? 0;
      const rad = (rotDeg * Math.PI) / 180;
      const cosR = Math.cos(rad);
      const sinR = Math.sin(rad);
      const cxMm = el.xMm + el.widthMm / 2;
      const cyMm = el.yMm + el.heightMm / 2;
      const pt = (x: number, y: number) => {
        if (!rotDeg) return { x: mmX(x), y: mmY(y) };
        const dx = x - cxMm;
        const dy = y - cyMm;
        const rx = cxMm + dx * cosR - dy * sinR;
        const ry = cyMm + dx * sinR + dy * cosR;
        return { x: mmX(rx), y: mmY(ry) };
      };
      const drawRotRect = (
        x: number,
        y: number,
        w: number,
        h: number,
        color: ReturnType<typeof pdfGrey>,
        thickness: number
      ) => {
        const p1 = pt(x, y);
        const p2 = pt(x + w, y);
        const p3 = pt(x + w, y + h);
        const p4 = pt(x, y + h);
        this.page.drawLine({ start: p1, end: p2, thickness, color });
        this.page.drawLine({ start: p2, end: p3, thickness, color });
        this.page.drawLine({ start: p3, end: p4, thickness, color });
        this.page.drawLine({ start: p4, end: p1, thickness, color });
      };

      switch (el.kind) {
        case 'lettering-box': {
          const padMm = el.showOuterBox ? 2.5 : 0;
          if (el.showOuterBox) {
            drawRotRect(el.xMm, el.yMm, el.widthMm, el.heightMm, borderCol, 0.7);
          }

          const style: LetteringStyleSpec = {
            letterHeightMm: el.letterHeightMm,
            letterWidthMm: el.letterWidthMm,
            letterSpacingMm: el.letterSpacingMm,
            wordSpacingMm: el.wordSpacingMm,
            lineSpacingMm: el.lineSpacingMm,
            underlineOffsetMm: 1,
            strokeWidthMm: Math.max(0.22, el.letterHeightMm * 0.04),
            underline: el.underline,
          };

          const layout = computeVariedLetteringBoxLayout({
            text: (el.text || 'TEXT').toUpperCase(),
            originXMm: el.xMm,
            originYMm: el.yMm,
            boxWidthMm: el.widthMm,
            boxHeightMm: el.heightMm,
            padMm,
            align: el.align,
            verticalAlign: el.verticalAlign ?? 'middle',
            baseStyle: style,
            lineStyles: el.lineStyles,
          });

          for (const line of layout.lines) {
            if (el.showLetterBoxes) {
              const bandW = Math.max(line.widthMm, 8);
              this.page.drawLine({
                start: pt(line.xMm, line.yTopMm),
                end: pt(line.xMm + bandW, line.yTopMm),
                thickness: 0.35,
                color: secondaryCol,
                dashArray: [2, 1.5],
              });
              this.page.drawLine({
                start: pt(line.xMm, line.baselineMm),
                end: pt(line.xMm + bandW, line.baselineMm),
                thickness: 0.45,
                color: primaryCol,
              });
              for (const g of line.glyphs) {
                drawRotRect(g.xMm, g.yTopMm, g.widthMm, g.heightMm, minorCol, 0.3);
              }
            }
            if (el.underline && !el.showTextInPdf && !this.includeTypedTopics) {
              const bandW = Math.max(line.widthMm, 8);
              this.page.drawLine({
                start: pt(line.xMm, line.baselineMm + 1),
                end: pt(line.xMm + bandW, line.baselineMm + 1),
                thickness: 0.45,
                color: secondaryCol,
              });
            }
          }

          if (el.showTextInPdf || this.includeTypedTopics) {
            const strokePt = layout.strokeWidthMm * MM_TO_PT;
            for (const line of layout.lines) {
              for (const poly of line.polylines) {
                for (let i = 0; i < poly.length - 1; i++) {
                  const [x1, y1] = poly[i];
                  const [x2, y2] = poly[i + 1];
                  this.page.drawLine({
                    start: pt(x1, y1),
                    end: pt(x2, y2),
                    thickness: strokePt,
                    color: primaryCol,
                    lineCap: LineCapStyle.Round,
                  });
                }
              }
              if (line.underline) {
                this.page.drawLine({
                  start: pt(line.underline.x1, line.underline.y1),
                  end: pt(line.underline.x2, line.underline.y2),
                  thickness: Math.max(0.45, strokePt * 0.8),
                  color: primaryCol,
                  lineCap: LineCapStyle.Round,
                });
              }
            }
          }
          break;
        }

        case 'square-grid': {
          const sq = Math.max(2, el.squareSizeMm);
          const w = el.cols * sq;
          const h = el.rows * sq;
          for (let c = 0; c <= el.cols; c++) {
            const isMajor = el.majorEvery > 0 && c % el.majorEvery === 0;
            this.page.drawLine({
              start: pt(el.xMm + c * sq, el.yMm),
              end: pt(el.xMm + c * sq, el.yMm + h),
              thickness: isMajor ? 0.5 : 0.25,
              color: isMajor ? primaryCol : minorCol,
            });
          }
          for (let r = 0; r <= el.rows; r++) {
            const isMajor = el.majorEvery > 0 && r % el.majorEvery === 0;
            this.page.drawLine({
              start: pt(el.xMm, el.yMm + r * sq),
              end: pt(el.xMm + w, el.yMm + r * sq),
              thickness: isMajor ? 0.5 : 0.25,
              color: isMajor ? primaryCol : minorCol,
            });
          }
          break;
        }

        case 'graph': {
          const gc = el.gridConfig;
          const sq = Math.max(2, gc.squareSizeMm);
          const w = gc.squaresX * sq;
          const h = gc.squaresY * sq;
          const subs = Math.max(1, Math.min(10, gc.subdivisions || 1));

          for (let i = 0; i <= gc.squaresX * subs; i++) {
            const isMajor = i % subs === 0;
            const xPos = el.xMm + (i * sq) / subs;
            this.page.drawLine({
              start: pt(xPos, el.yMm),
              end: pt(xPos, el.yMm + h),
              thickness: isMajor ? 0.48 : 0.2,
              color: isMajor ? primaryCol : minorCol,
            });
          }
          for (let j = 0; j <= gc.squaresY * subs; j++) {
            const isMajor = j % subs === 0;
            const yPos = el.yMm + (j * sq) / subs;
            this.page.drawLine({
              start: pt(el.xMm, yPos),
              end: pt(el.xMm + w, yPos),
              thickness: isMajor ? 0.48 : 0.2,
              color: isMajor ? primaryCol : minorCol,
            });
          }

          if (gc.showAxes) {
            this.page.drawLine({
              start: pt(el.xMm, el.yMm + h),
              end: pt(el.xMm + w, el.yMm + h),
              thickness: 0.85,
              color: borderCol,
            });
            this.page.drawLine({
              start: pt(el.xMm, el.yMm),
              end: pt(el.xMm, el.yMm + h),
              thickness: 0.85,
              color: borderCol,
            });
          }

          if (gc.showScaleBox && w >= 45 && h >= 25) {
            drawRotRect(el.xMm + w - 40, el.yMm + 3, 37, 14, primaryCol, 0.5);
            if (this.showAnnotations) {
              const sp = pt(el.xMm + w - 38, el.yMm + 7.5);
              this.page.drawText('SCALE:', {
                x: sp.x,
                y: sp.y,
                size: 6.5,
                font: this.fonts.regular,
                color: annotCol,
                rotate: rotDeg ? degrees(-rotDeg) : undefined,
              });
            }
          }

          if (this.showPrompts && el.title.trim()) {
            const tStr = sanitizePdfText(el.title);
            const twMm = this.fonts.regular.widthOfTextAtSize(tStr, 7.5) / MM_TO_PT;
            const tp = pt(el.xMm + w / 2 - twMm / 2, el.yMm - 2.5);
            this.page.drawText(tStr, {
              x: tp.x,
              y: tp.y,
              size: 7.5,
              font: this.fonts.regular,
              color: annotCol,
              rotate: rotDeg ? degrees(-rotDeg) : undefined,
            });
          }
          if (this.showPrompts && el.xAxisLabel.trim()) {
            const xStr = sanitizePdfText(el.xAxisLabel);
            const xwMm = this.fonts.regular.widthOfTextAtSize(xStr, 7) / MM_TO_PT;
            const xp = pt(el.xMm + w / 2 - xwMm / 2, el.yMm + h + 5.5);
            this.page.drawText(xStr, {
              x: xp.x,
              y: xp.y,
              size: 7,
              font: this.fonts.regular,
              color: annotCol,
              rotate: rotDeg ? degrees(-rotDeg) : undefined,
            });
          }
          break;
        }

        case 'table': {
          const cols = Math.max(1, el.headers.length);
          const totalRows = Math.max(1, el.rows) + 1;
          const colW = el.widthMm / cols;
          const rowH = el.heightMm / totalRows;
          const merges = el.merges ?? [];

          if (this.showPrompts && el.title.trim()) {
            const tp = pt(el.xMm, el.yMm - 2);
            this.page.drawText(sanitizePdfText(el.title), {
              x: tp.x,
              y: tp.y,
              size: 7.5,
              font: this.fonts.regular,
              color: annotCol,
              rotate: rotDeg ? degrees(-rotDeg) : undefined,
            });
          }

          for (let ri = 0; ri < totalRows; ri++) {
            for (let ci = 0; ci < cols; ci++) {
              const st = getMergeAt(merges, ri, ci);
              if (st.type === 'covered') continue;
              const cSpan = st.type === 'anchor' ? st.merge.colSpan : 1;
              const rSpan = st.type === 'anchor' ? st.merge.rowSpan : 1;
              const cellX = el.xMm + ci * colW;
              const cellY = el.yMm + ri * rowH;
              const cellW = cSpan * colW;
              const cellH = rSpan * rowH;

              drawRotRect(
                cellX,
                cellY,
                cellW,
                cellH,
                ri === 0 ? borderCol : primaryCol,
                ri === 0 ? 0.6 : 0.4
              );

              if (ri === 0 && this.showPrompts) {
                const txt = sanitizePdfText(el.headers[ci] ?? '');
                if (txt) {
                  const twMm = this.fonts.regular.widthOfTextAtSize(txt, 7) / MM_TO_PT;
                  const hp = pt(cellX + cellW / 2 - twMm / 2, cellY + cellH * 0.68);
                  this.page.drawText(txt, {
                    x: hp.x,
                    y: hp.y,
                    size: 7,
                    font: this.fonts.regular,
                    color: annotCol,
                    rotate: rotDeg ? degrees(-rotDeg) : undefined,
                  });
                }
              }
            }
          }

          drawRotRect(el.xMm, el.yMm, el.widthMm, el.heightMm, borderCol, 0.7);
          break;
        }

        case 'ruled-lines': {
          const startY = el.title.trim() ? el.yMm + 5 : el.yMm + 2;
          if (this.showPrompts && el.title.trim()) {
            const tp = pt(el.xMm, el.yMm + 3.2);
            this.page.drawText(sanitizePdfText(el.title), {
              x: tp.x,
              y: tp.y,
              size: 7.5,
              font: this.fonts.regular,
              color: annotCol,
              rotate: rotDeg ? degrees(-rotDeg) : undefined,
            });
          }
          for (let ri = 0; ri < el.rows; ri++) {
            const yPos = startY + (ri + 1) * el.lineSpacingMm;
            if (yPos > el.yMm + el.heightMm + 1) break;
            this.page.drawLine({
              start: pt(el.xMm, yPos),
              end: pt(el.xMm + el.widthMm, yPos),
              thickness: 0.45,
              color: primaryCol,
            });
          }
          break;
        }

        case 'drawing': {
          if (this.showPrompts && el.title.trim()) {
            const tp = pt(el.xMm, el.yMm - 2);
            this.page.drawText(sanitizePdfText(el.title), {
              x: tp.x,
              y: tp.y,
              size: 7.5,
              font: this.fonts.regular,
              color: annotCol,
              rotate: rotDeg ? degrees(-rotDeg) : undefined,
            });
          }

          if (el.showGrid) {
            for (let gx = 0; gx <= el.widthMm; gx += 5) {
              const isMajor = gx % 25 === 0;
              this.page.drawLine({
                start: pt(el.xMm + gx, el.yMm),
                end: pt(el.xMm + gx, el.yMm + el.heightMm),
                thickness: isMajor ? 0.35 : 0.16,
                color: isMajor ? secondaryCol : minorCol,
              });
            }
            for (let gy = 0; gy <= el.heightMm; gy += 5) {
              const isMajor = gy % 25 === 0;
              this.page.drawLine({
                start: pt(el.xMm, el.yMm + gy),
                end: pt(el.xMm + el.widthMm, el.yMm + gy),
                thickness: isMajor ? 0.35 : 0.16,
                color: isMajor ? secondaryCol : minorCol,
              });
            }
          }

          if (el.showBorder) {
            drawRotRect(el.xMm, el.yMm, el.widthMm, el.heightMm, borderCol, 0.7);
          }

          for (const s of el.strokes) {
            if (s.points.length < 2) continue;
            const swPt = Math.max(0.4, s.strokeWidthMm * MM_TO_PT);
            const dash = s.dashed ? [3, 2] : undefined;
            const p0 = s.points[0];
            const pLast = s.points[s.points.length - 1];
            const x1 = el.xMm + p0[0] * el.widthMm;
            const y1 = el.yMm + p0[1] * el.heightMm;
            const x2 = el.xMm + pLast[0] * el.widthMm;
            const y2 = el.yMm + pLast[1] * el.heightMm;

            if (s.tool === 'pen') {
              for (let i = 0; i < s.points.length - 1; i++) {
                const a = s.points[i];
                const b = s.points[i + 1];
                this.page.drawLine({
                  start: pt(el.xMm + a[0] * el.widthMm, el.yMm + a[1] * el.heightMm),
                  end: pt(el.xMm + b[0] * el.widthMm, el.yMm + b[1] * el.heightMm),
                  thickness: swPt,
                  color: borderCol,
                  dashArray: dash,
                  lineCap: LineCapStyle.Round,
                });
              }
            } else if (s.tool === 'line') {
              this.page.drawLine({
                start: pt(x1, y1),
                end: pt(x2, y2),
                thickness: swPt,
                color: borderCol,
                dashArray: dash,
                lineCap: LineCapStyle.Round,
              });
            } else if (s.tool === 'arrow') {
              this.page.drawLine({
                start: pt(x1, y1),
                end: pt(x2, y2),
                thickness: swPt,
                color: borderCol,
                dashArray: dash,
                lineCap: LineCapStyle.Round,
              });
              const angle = Math.atan2(y2 - y1, x2 - x1);
              const headLen = Math.max(2.5, s.strokeWidthMm * 5.5);
              const ax1 = x2 - headLen * Math.cos(angle - Math.PI / 6);
              const ay1 = y2 - headLen * Math.sin(angle - Math.PI / 6);
              const ax2 = x2 - headLen * Math.cos(angle + Math.PI / 6);
              const ay2 = y2 - headLen * Math.sin(angle + Math.PI / 6);
              this.page.drawLine({
                start: pt(ax1, ay1),
                end: pt(x2, y2),
                thickness: swPt,
                color: borderCol,
                lineCap: LineCapStyle.Round,
              });
              this.page.drawLine({
                start: pt(ax2, ay2),
                end: pt(x2, y2),
                thickness: swPt,
                color: borderCol,
                lineCap: LineCapStyle.Round,
              });
            } else if (s.tool === 'rect') {
              drawRotRect(
                Math.min(x1, x2),
                Math.min(y1, y2),
                Math.abs(x2 - x1),
                Math.abs(y2 - y1),
                borderCol,
                swPt
              );
            } else if (s.tool === 'ellipse') {
              const ecx = (x1 + x2) / 2;
              const ecy = (y1 + y2) / 2;
              const erx = Math.abs(x2 - x1) / 2;
              const ery = Math.abs(y2 - y1) / 2;
              const steps = 36;
              for (let i = 0; i < steps; i++) {
                const a1 = (i / steps) * Math.PI * 2;
                const a2 = ((i + 1) / steps) * Math.PI * 2;
                this.page.drawLine({
                  start: pt(ecx + erx * Math.cos(a1), ecy + ery * Math.sin(a1)),
                  end: pt(ecx + erx * Math.cos(a2), ecy + ery * Math.sin(a2)),
                  thickness: swPt,
                  color: borderCol,
                  dashArray: dash,
                  lineCap: LineCapStyle.Round,
                });
              }
            }
          }
          break;
        }
      }
    }
  }
}

/**
 * Generates an A4 Light-Grey Handwritten Report Preparation Guide PDF.
 */
export async function generateLabReportPdf(
  report: LabReport,
  options?: Partial<GuideExportOptions>
): Promise<Uint8Array> {
  const scope: ExportScope = options?.scope ?? 'full';
  const visibilityMode: GuideVisibilityMode = options?.visibilityMode ?? 'normal';
  const palette = GREY_GUIDE_PALETTES[visibilityMode];
  const showAnnotations = options?.showAnnotations ?? true;
  const showPrompts = options?.showReferencePrompts ?? true;
  const includeTypedTopics = options?.includeTypedTopics ?? false;

  const doc = await PDFDocument.create();
  doc.setTitle(
    sanitizePdfText(
      `${report.experimentTitle || 'Engineering Lab'} — Light-Grey Handwriting Guide (${palette.blackPercent}% Black)`
    )
  );
  doc.setCreator('LabWrite — Handwritten Engineering Lab Report Assistant');

  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontItalic = await doc.embedFont(StandardFonts.HelveticaOblique);
  const fonts = { regular: fontRegular, bold: fontBold, italic: fontItalic };

  if (scope === 'front-page') {
    const fp = report.sections.find((s) => s.type === 'front-page');
    renderFrontPageHandwritingGuide(
      doc,
      report,
      fonts,
      palette,
      showAnnotations,
      includeTypedTopics,
      fp
    );
    return doc.save();
  }

  const builder = new LightGreySheetBuilder(
    doc,
    fonts,
    palette,
    showAnnotations,
    showPrompts,
    includeTypedTopics
  );

  if (scope === 'graphs-only') {
    const graphSec = report.sections.find((s) => s.type === 'graphs');
    const graphs =
      graphSec && graphSec.type === 'graphs' && graphSec.data.graphs.length > 0
        ? graphSec.data.graphs
        : [
            {
              id: 'default-graph',
              title: '',
              chartType: 'line-scatter' as const,
              xAxisLabel: '',
              xAxisUnit: '',
              yAxisLabel: '',
              yAxisUnit: '',
              showGrid: true,
              showLegend: true,
              series: [],
              caption: '',
            },
          ];
    graphs.forEach((g, idx) => builder.drawPrintableGraphSheet(g, idx));
    return doc.save();
  }

  let sectionsToExport = report.sections;
  if (scope === 'selected' && options?.selectedSectionIds) {
    const allowed = new Set(options.selectedSectionIds);
    sectionsToExport = report.sections.filter((s) => allowed.has(s.id));
  }

  if (sectionsToExport.length === 0) {
    renderFrontPageHandwritingGuide(
      doc,
      report,
      fonts,
      palette,
      showAnnotations,
      includeTypedTopics
    );
    return doc.save();
  }

  for (const section of sectionsToExport) {
    switch (section.type) {
      case 'front-page':
        renderFrontPageHandwritingGuide(
          doc,
          report,
          fonts,
          palette,
          showAnnotations,
          includeTypedTopics,
          section
        );
        break;

      case 'observation-sheet': {
        builder.newSheet(section.title, section.pageLayout);
        builder.drawFaintAnnotation(
          'Record actual laboratory date and genuine measurements by hand during the session.'
        );
        builder.drawLabeledWritingLine('Laboratory Date:', 28);
        const condCount = Math.max(3, section.data.conditions.length);
        for (let i = 0; i < condCount; i++) {
          const cond = section.data.conditions[i];
          const lbl =
            showPrompts && cond?.label.trim()
              ? `${cond.label}${cond.unit ? ` (${cond.unit})` : ''}:`
              : `Condition ${i + 1}:`;
          builder.drawLabeledWritingLine(lbl, 52);
        }
        builder.cursorYMm += 3;

        for (const tbl of section.data.tables) {
          builder.drawBlankTableTemplate(tbl, 6);
        }

        builder.drawFaintSectionLabel('Observations & Notes:');
        builder.drawRuledWritingLines(5, 8.5);
        break;
      }

      case 'specimen-calculation': {
        const layout = section.pageLayout ?? getDefaultPageLayout('specimen-calculation');
        builder.newSheet(section.title, layout);
        if (layout.sheetPattern !== 'boxes' && layout.sheetPattern !== 'default') {
          builder.drawCustomSheetPattern(layout);
        } else {
          builder.drawFaintAnnotation(
            'Handwrite one complete sample calculation (Formula, Variables, Substitution, Working, Final Answer & Units).'
          );
          const count = Math.max(2, section.data.steps.length);
          for (let i = 0; i < count; i++) {
            const step = section.data.steps[i];
            builder.drawSpecimenCalculationBox(
              showPrompts && step?.title ? step.title : `Specimen Calculation ${i + 1}`,
              i
            );
          }
        }
        break;
      }

      case 'tabulation': {
        builder.newSheet(section.title, section.pageLayout);
        builder.drawFaintAnnotation(
          'Handwrite processed data and ensure units are written in every column header.'
        );
        for (const tbl of section.data.tables) {
          builder.drawBlankTableTemplate(tbl, 8);
        }
        break;
      }

      case 'graphs': {
        const graphs =
          section.data.graphs.length > 0
            ? section.data.graphs
            : [
                {
                  id: 'g-empty',
                  title: '',
                  chartType: 'line-scatter' as const,
                  xAxisLabel: '',
                  xAxisUnit: '',
                  yAxisLabel: '',
                  yAxisUnit: '',
                  showGrid: true,
                  showLegend: true,
                  series: [],
                  caption: '',
                },
              ];
        graphs.forEach((g, idx) =>
          builder.drawPrintableGraphSheet(g, idx, section.pageLayout)
        );
        break;
      }

      case 'calculations': {
        const layout = section.pageLayout ?? getDefaultPageLayout('calculations');
        builder.newSheet(section.title, layout);
        if (layout.sheetPattern === 'blank') {
          builder.drawFaintAnnotation('Blank sheet with topic for handwritten calculations.');
        } else if (layout.sheetPattern === 'ruled') {
          builder.drawFaintAnnotation(
            `Ruled calculation sheet (${layout.ruledRows} rows, ${layout.ruleSpacingMm} mm spacing).`
          );
        } else {
          builder.drawFaintAnnotation(
            `Aligned ${layout.squareSizeMm} mm light-grey working grid for handwritten equations and derivations.`
          );
        }
        builder.drawCustomSheetPattern({
          ...layout,
          sheetPattern:
            layout.sheetPattern === 'default' ? 'squares' : layout.sheetPattern,
        });
        break;
      }

      case 'results': {
        const layout = section.pageLayout ?? getDefaultPageLayout('results');
        builder.newSheet(section.title, layout);
        if (layout.sheetPattern !== 'default') {
          builder.drawCustomSheetPattern(layout);
        } else {
          builder.drawFaintAnnotation(
            'Handwrite final experimental and theoretical values, units, and concise findings.'
          );
          builder.drawBlankTableTemplate(
            {
              id: 'res-blank',
              title: 'Experimental vs. Theoretical Results',
              columns: [
                { id: 'c1', label: 'Parameter', unit: '', group: 'none', widthWeight: 2.2 },
                { id: 'c2', label: 'Experimental', unit: '', group: 'none', widthWeight: 1.2 },
                { id: 'c3', label: 'Theoretical', unit: '', group: 'none', widthWeight: 1.2 },
                { id: 'c4', label: 'Unit', unit: '', group: 'none', widthWeight: 0.8 },
                { id: 'c5', label: '% Diff', unit: '%', group: 'none', widthWeight: 1.0 },
              ],
              rows: Array.from(
                { length: Math.max(5, section.data.comparisonRows.length) },
                () => ['', '', '', '', '']
              ),
            },
            5
          );
          builder.drawFaintSectionLabel('Result Statements:');
          builder.drawRuledWritingLines(10, 8.5);
        }
        break;
      }

      case 'discussion': {
        const layout = section.pageLayout ?? getDefaultPageLayout('discussion');
        builder.newSheet(section.title, layout);
        if (layout.sheetPattern !== 'default') {
          builder.drawCustomSheetPattern(layout);
        } else {
          builder.drawFaintAnnotation(
            'Handwrite answers to the questions from your laboratory instruction sheet.'
          );
          const qCount = Math.max(3, section.data.items.length);
          for (let i = 0; i < qCount; i++) {
            const item = section.data.items[i];
            const heading =
              showPrompts && item?.question.trim()
                ? item.question
                : `Question ${i + 1}:`;
            builder.drawFaintSectionLabel(heading);
            builder.drawRuledWritingLines(7, 8.5);
          }
        }
        break;
      }

      case 'references': {
        builder.newSheet(section.title, section.pageLayout);
        builder.drawFaintAnnotation(
          `Handwrite academic sources (${section.data.style.toUpperCase()} format).`
        );
        const annotCol = pdfGrey(palette.annotationLum);
        for (let i = 0; i < 6; i++) {
          builder.ensureSpace(26);
          if (showAnnotations || showPrompts) {
            builder.page.drawText(`[${i + 1}]`, {
              x: mmX(CONTENT_LEFT_MM),
              y: mmY(builder.cursorYMm + 6.5),
              size: 7.5,
              font: fonts.regular,
              color: annotCol,
            });
          }
          builder.drawRuledWritingLines(3, 8.5, 9);
        }
        break;
      }

      case 'scratch': {
        const layout = section.pageLayout ?? getDefaultPageLayout('scratch');
        builder.newSheet(section.title, layout);
        if (showPrompts && section.data.subtitle.trim()) {
          builder.drawFaintSectionLabel(section.data.subtitle);
        }
        if (section.data.showNotesOnPdf && section.data.notes.trim()) {
          builder.drawFaintAnnotation(section.data.notes.trim());
        }
        builder.drawCustomSheetPattern(
          layout.sheetPattern === 'default'
            ? { ...layout, sheetPattern: 'ruled' }
            : layout
        );
        builder.drawFreeformElements(section.data.canvasElements);
        break;
      }

      default: {
        const layout = section.pageLayout ?? getDefaultPageLayout(section.type);
        builder.newSheet(section.title, layout);
        if (showPrompts && section.data.subtitle.trim()) {
          builder.drawFaintSectionLabel(section.data.subtitle);
        }
        if (layout.sheetPattern !== 'default') {
          builder.drawCustomSheetPattern(layout);
        } else {
          builder.drawRuledWritingLines(22, 8.5);
        }
        if (section.type === 'custom') {
          builder.drawFreeformElements(section.data.canvasElements);
        }
        break;
      }
    }
  }

  return doc.save();
}

/**
 * Generates a printable A4 Light-Grey Technical Lettering Practice Sheet (A–Z, 0–9).
 * When `includeCharacterOutlines` is false, omits faint starter glyphs while retaining
 * all placement boxes, baseline/height indicators, and 1 mm spacing ticks.
 */
export async function generateLetteringPracticePdf(
  visibilityMode: GuideVisibilityMode = 'normal',
  includeCharacterOutlines = true
): Promise<Uint8Array> {
  const palette = GREY_GUIDE_PALETTES[visibilityMode];
  const doc = await PDFDocument.create();
  doc.setTitle(
    `LabWrite — Light-Grey Technical Lettering Practice Sheet (${palette.blackPercent}% Black)`
  );
  doc.setCreator('LabWrite — Engineering Lab Report Assistant');

  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const annotCol = pdfGrey(palette.annotationLum);

  const page1 = doc.addPage([A4_WIDTH_PT, A4_HEIGHT_PT]);
  page1.drawText(
    `TECHNICAL LETTERING PRACTICE SHEET — TITLE SCALE (10x8 mm, 1mm gap) | ${palette.label}`,
    {
      x: mmX(CONTENT_LEFT_MM),
      y: mmY(11),
      size: 8,
      font: fontRegular,
      color: annotCol,
    }
  );
  page1.drawText(
    includeCharacterOutlines
      ? 'Trace the light-grey reference outlines, then practise freehand in the blank guide bands. Print at 100% scale on A4.'
      : 'Blank layout guides only (character outlines disabled). Hand-letter inside the placement cells. Print at 100% scale on A4.',
    {
      x: mmX(CONTENT_LEFT_MM),
      y: mmY(15.5),
      size: 6.5,
      font: fontRegular,
      color: annotCol,
    }
  );

  const rowGroups10mm = [
    'A B C D E F G H I',
    'J K L M N O P Q R',
    'S T U V W X Y Z',
    '0 1 2 3 4 5 6 7 8 9',
    'PLANE TRUSS',
  ];

  let cursorY = 23;
  rowGroups10mm.forEach((sample) => {
    drawLetteringGuideBand(page1, palette, {
      xMm: CONTENT_LEFT_MM,
      yTopMm: cursorY,
      widthMm: CONTENT_WIDTH_MM,
      heightMm: 10,
      charWidthMm: 8,
      charGapMm: 1,
      underlineOffsetMm: 1,
      showTicks: true,
    });
    page1.drawText('10mm', {
      x: mmX(CONTENT_LEFT_MM + CONTENT_WIDTH_MM + 1.5),
      y: mmY(cursorY + 6.5),
      size: 5.8,
      font: fontRegular,
      color: annotCol,
    });
    if (includeCharacterOutlines) {
      const layout = computeLetteringLayout({
        text: sample,
        xMm: CONTENT_LEFT_MM,
        yTopMm: cursorY,
        maxWidthMm: CONTENT_WIDTH_MM,
        align: 'left',
        style: { ...FRONT_PAGE_TITLE_STYLE, wordSpacingMm: 8, underline: false },
      });
      drawVectorLettering(page1, layout, palette.primaryGuideLum);
    }
    cursorY += 16;

    drawLetteringGuideBand(page1, palette, {
      xMm: CONTENT_LEFT_MM,
      yTopMm: cursorY,
      widthMm: CONTENT_WIDTH_MM,
      heightMm: 10,
      charWidthMm: 8,
      charGapMm: 1,
      underlineOffsetMm: 1,
      showTicks: true,
    });
    cursorY += 20;
  });

  page1.drawText(
    'STUDENT NAME SCALE (5x4 mm, word gap 4mm) & DETAIL SCALE (4x3 mm, word gap 3mm)',
    {
      x: mmX(CONTENT_LEFT_MM),
      y: mmY(cursorY + 3),
      size: 7.2,
      font: fontRegular,
      color: annotCol,
    }
  );
  cursorY += 7;

  // 5x4 mm Student Name / Subtopic row
  drawLetteringGuideBand(page1, palette, {
    xMm: CONTENT_LEFT_MM,
    yTopMm: cursorY,
    widthMm: CONTENT_WIDTH_MM,
    heightMm: 5,
    charWidthMm: 4,
    charGapMm: 1,
    underlineOffsetMm: 1,
    showTicks: true,
  });
  page1.drawText('5x4mm', {
    x: mmX(CONTENT_LEFT_MM + CONTENT_WIDTH_MM + 1.5),
    y: mmY(cursorY + 3.8),
    size: 5.5,
    font: fontRegular,
    color: annotCol,
  });
  if (includeCharacterOutlines) {
    const layout5 = computeLetteringLayout({
      text: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ 012345',
      xMm: CONTENT_LEFT_MM,
      yTopMm: cursorY,
      maxWidthMm: CONTENT_WIDTH_MM,
      align: 'left',
      style: { ...FRONT_PAGE_NAME_STYLE, underline: false },
    });
    drawVectorLettering(page1, layout5, palette.primaryGuideLum);
  }
  cursorY += 11;

  // Blank 5x4 mm row
  drawLetteringGuideBand(page1, palette, {
    xMm: CONTENT_LEFT_MM,
    yTopMm: cursorY,
    widthMm: CONTENT_WIDTH_MM,
    heightMm: 5,
    charWidthMm: 4,
    charGapMm: 1,
    underlineOffsetMm: 1,
    showTicks: true,
  });
  cursorY += 11;

  // 4x3 mm Student Detail scale row + blank row
  drawLetteringGuideBand(page1, palette, {
    xMm: CONTENT_LEFT_MM,
    yTopMm: cursorY,
    widthMm: CONTENT_WIDTH_MM,
    heightMm: 4,
    charWidthMm: 3,
    charGapMm: 1,
    underlineOffsetMm: 1,
    showTicks: true,
  });
  page1.drawText('4x3mm', {
    x: mmX(CONTENT_LEFT_MM + CONTENT_WIDTH_MM + 1.5),
    y: mmY(cursorY + 3.2),
    size: 5.5,
    font: fontRegular,
    color: annotCol,
  });
  if (includeCharacterOutlines) {
    const layout4x3 = computeLetteringLayout({
      text: 'E/22/012 GROUP A1.1 SEMESTER 03 04/10/2026',
      xMm: CONTENT_LEFT_MM,
      yTopMm: cursorY,
      maxWidthMm: CONTENT_WIDTH_MM,
      align: 'left',
      style: { ...FRONT_PAGE_DETAIL_STYLE, underline: false },
    });
    drawVectorLettering(page1, layout4x3, palette.primaryGuideLum);
  }
  cursorY += 10;

  drawLetteringGuideBand(page1, palette, {
    xMm: CONTENT_LEFT_MM,
    yTopMm: cursorY,
    widthMm: CONTENT_WIDTH_MM,
    heightMm: 4,
    charWidthMm: 3,
    charGapMm: 1,
    underlineOffsetMm: 1,
    showTicks: true,
  });

  drawFooterMeta(page1, fontRegular, palette, true, 1);
  return doc.save();
}
