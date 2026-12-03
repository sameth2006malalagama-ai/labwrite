import {
  getGlyphStrokes,
  getGlyphWidthRatio,
  Point2D,
  Polyline,
  polylinesToSvgPath,
} from './glyphs';

export const A4_WIDTH_MM = 210;
export const A4_HEIGHT_MM = 297;
export const MM_TO_PT = 72 / 25.4;

/** Front-page rectangular border margin: 12 mm on all 4 sides -> 186 x 273 mm inner border (Pages 15–17) */
export const COVER_BORDER_MARGIN_MM = 12;
/** Student details block offsets from inner border: 15 mm from bottom border, 10 mm from right border (Pages 7, 15–17) */
export const STUDENT_BLOCK_BOTTOM_OFFSET_MM = 15;
export const STUDENT_BLOCK_RIGHT_OFFSET_MM = 10;
/** Gap between underline of row i and cap-line of row i+1 in student details: 3 mm (total 4 mm with 1 mm underline, Pages 7 & 16) */
export const STUDENT_ROW_GAP_AFTER_UNDERLINE_MM = 3;

/** Inside page margins: 20 mm left binding margin, 15 mm top/right/bottom */
export const BINDING_MARGIN_MM = 20;
export const STANDARD_MARGIN_MM = 15;

export interface LetteringStyleSpec {
  letterHeightMm: number;
  letterWidthMm: number;
  letterSpacingMm: number;
  wordSpacingMm: number;
  lineSpacingMm: number; // baseline-to-next-capline distance (1 mm underline + gap)
  underlineOffsetMm: number; // 1 mm below baseline
  strokeWidthMm: number;
  underline: boolean;
}

/** Front-page title (Page 6): H = 10 mm, W = 8 mm, letter gap = 1 mm, word gap = 8 mm, line gap = 6 mm (1 + 5) */
export const FRONT_PAGE_TITLE_STYLE: LetteringStyleSpec = {
  letterHeightMm: 10,
  letterWidthMm: 8,
  letterSpacingMm: 1,
  wordSpacingMm: 8,
  lineSpacingMm: 6,
  underlineOffsetMm: 1,
  strokeWidthMm: 0.35,
  underline: true,
};

/** Student name (Page 7): H = 5 mm, W = 4 mm, letter gap = 1 mm, word gap = 4 mm, line gap = 4 mm (1 + 3) */
export const FRONT_PAGE_NAME_STYLE: LetteringStyleSpec = {
  letterHeightMm: 5,
  letterWidthMm: 4,
  letterSpacingMm: 1,
  wordSpacingMm: 4,
  lineSpacingMm: 4,
  underlineOffsetMm: 1,
  strokeWidthMm: 0.26,
  underline: true,
};

/** Other student details (Page 7 & 8): H = 4 mm, W = 3 mm, letter gap = 1 mm, word gap = 3 mm, line gap = 4 mm (1 + 3) */
export const FRONT_PAGE_DETAIL_STYLE: LetteringStyleSpec = {
  letterHeightMm: 4,
  letterWidthMm: 3,
  letterSpacingMm: 1,
  wordSpacingMm: 3,
  lineSpacingMm: 4,
  underlineOffsetMm: 1,
  strokeWidthMm: 0.24,
  underline: true,
};

/** Inside page subtopics (Page 19): H = 5 mm, W = 4 mm, underlined 1 mm below */
export const INSIDE_HEADING_STYLE: LetteringStyleSpec = {
  letterHeightMm: 5,
  letterWidthMm: 4,
  letterSpacingMm: 1,
  wordSpacingMm: 4,
  lineSpacingMm: 5,
  underlineOffsetMm: 1,
  strokeWidthMm: 0.28,
  underline: true,
};

export interface PositionedGlyph {
  char: string;
  xMm: number;
  yTopMm: number;
  baselineMm: number;
  widthMm: number;
  heightMm: number;
  polylines: Polyline[];
  svgPathD: string;
}

export interface PositionedLine {
  text: string;
  xMm: number;
  yTopMm: number;
  baselineMm: number;
  widthMm: number;
  heightMm: number;
  glyphs: PositionedGlyph[];
  polylines: Polyline[];
  svgPathD: string;
  underline?: { x1: number; y1: number; x2: number; y2: number };
}

export interface LetteringLayoutResult {
  lines: PositionedLine[];
  totalHeightMm: number;
  maxWidthMm: number;
  strokeWidthMm: number;
  style: LetteringStyleSpec;
}

export function measureWordMm(word: string, style: LetteringStyleSpec): number {
  const chars = Array.from(word);
  if (chars.length === 0) return 0;
  let width = 0;
  chars.forEach((ch, idx) => {
    width += style.letterWidthMm * getGlyphWidthRatio(ch);
    if (idx < chars.length - 1) {
      width += style.letterSpacingMm;
    }
  });
  return width;
}

export function measureLineMm(line: string, style: LetteringStyleSpec): number {
  const words = line.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 0;
  let width = 0;
  words.forEach((word, idx) => {
    width += measureWordMm(word, style);
    if (idx < words.length - 1) {
      width += style.wordSpacingMm;
    }
  });
  return width;
}

export function wrapTextToLines(
  text: string,
  maxWidthMm: number,
  style: LetteringStyleSpec
): string[] {
  const paragraphs = text.replace(/\r\n/g, '\n').split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;

    let currentLine = '';
    for (const word of words) {
      const candidate = currentLine ? `${currentLine} ${word}` : word;
      if (measureLineMm(candidate, style) <= maxWidthMm || !currentLine) {
        currentLine = candidate;
      } else {
        lines.push(currentLine);
        currentLine = word;
      }
    }
    if (currentLine) {
      lines.push(currentLine);
    }
  }

  return lines;
}

export function computeLetteringLayout(params: {
  text: string;
  xMm: number;
  yTopMm: number;
  maxWidthMm: number;
  align: 'left' | 'center' | 'right';
  style: LetteringStyleSpec;
}): LetteringLayoutResult {
  const { text, xMm, yTopMm, maxWidthMm, align, style } = params;
  const rawLines = wrapTextToLines(text, maxWidthMm, style);
  const positionedLines: PositionedLine[] = [];

  let cursorY = yTopMm;
  let widest = 0;

  for (const lineText of rawLines) {
    const lineWidth = measureLineMm(lineText, style);
    widest = Math.max(widest, lineWidth);

    let startX = xMm;
    if (align === 'center') {
      startX = xMm - lineWidth / 2;
    } else if (align === 'right') {
      startX = xMm - lineWidth;
    }

    const glyphs: PositionedGlyph[] = [];
    const polylines: Polyline[] = [];
    const words = lineText.split(/\s+/).filter(Boolean);
    let cursorX = startX;
    const baselineMm = cursorY + style.letterHeightMm;

    words.forEach((word, wordIdx) => {
      const chars = Array.from(word);
      chars.forEach((ch, charIdx) => {
        const ratio = getGlyphWidthRatio(ch);
        const charW = style.letterWidthMm * ratio;
        const strokes = getGlyphStrokes(ch);
        const glyphPolys: Polyline[] = [];

        if (strokes) {
          for (const poly of strokes) {
            const transformed: Polyline = poly.map(([nx, ny]): Point2D => [
              cursorX + nx * charW,
              cursorY + ny * style.letterHeightMm,
            ]);
            glyphPolys.push(transformed);
            polylines.push(transformed);
          }
        }

        glyphs.push({
          char: ch.toUpperCase(),
          xMm: cursorX,
          yTopMm: cursorY,
          baselineMm,
          widthMm: charW,
          heightMm: style.letterHeightMm,
          polylines: glyphPolys,
          svgPathD: polylinesToSvgPath(glyphPolys, 2),
        });

        cursorX += charW;
        if (charIdx < chars.length - 1) {
          cursorX += style.letterSpacingMm;
        }
      });

      if (wordIdx < words.length - 1) {
        cursorX += style.wordSpacingMm;
      }
    });

    const underline = style.underline
      ? {
          x1: startX,
          y1: baselineMm + style.underlineOffsetMm,
          x2: startX + lineWidth,
          y2: baselineMm + style.underlineOffsetMm,
        }
      : undefined;

    positionedLines.push({
      text: lineText,
      xMm: startX,
      yTopMm: cursorY,
      baselineMm,
      widthMm: lineWidth,
      heightMm: style.letterHeightMm,
      glyphs,
      polylines,
      svgPathD: polylinesToSvgPath(polylines, 2),
      underline,
    });

    cursorY = baselineMm + style.lineSpacingMm;
  }

  const totalHeightMm =
    positionedLines.length > 0
      ? positionedLines[positionedLines.length - 1].baselineMm +
        (style.underline ? style.underlineOffsetMm : 0) -
        yTopMm
      : 0;

  return {
    lines: positionedLines,
    totalHeightMm,
    maxWidthMm: widest,
    strokeWidthMm: style.strokeWidthMm,
    style,
  };
}

/**
 * Computes a lettering layout inside a bounded box (originX, originY, boxWidth, boxHeight),
 * supporting per-line height & width variations (`lineStyles`), horizontal alignment
 * ('left' | 'center' | 'right'), and vertical alignment ('top' | 'middle' | 'bottom').
 */
export function computeVariedLetteringBoxLayout(params: {
  text: string;
  originXMm: number;
  originYMm: number;
  boxWidthMm: number;
  boxHeightMm: number;
  padMm: number;
  align: 'left' | 'center' | 'right';
  verticalAlign?: 'top' | 'middle' | 'bottom';
  baseStyle: LetteringStyleSpec;
  lineStyles?: { heightMm: number; widthMm: number; underline?: boolean }[];
}): LetteringLayoutResult {
  const {
    text,
    originXMm,
    originYMm,
    boxWidthMm,
    boxHeightMm,
    padMm,
    align,
    verticalAlign = 'middle',
    baseStyle,
    lineStyles,
  } = params;

  const innerWMm = Math.max(10, boxWidthMm - padMm * 2);
  const anchorXMm =
    align === 'center'
      ? originXMm + boxWidthMm / 2
      : align === 'right'
        ? originXMm + boxWidthMm - padMm
        : originXMm + padMm;

  const hasOverrides = Boolean(lineStyles && lineStyles.length > 0);
  if (!hasOverrides) {
    const prelim = computeLetteringLayout({
      text,
      xMm: anchorXMm,
      yTopMm: 0,
      maxWidthMm: innerWMm,
      align,
      style: baseStyle,
    });
    const startYMm =
      verticalAlign === 'bottom'
        ? originYMm + Math.max(padMm, boxHeightMm - padMm - prelim.totalHeightMm)
        : verticalAlign === 'middle'
          ? originYMm + Math.max(padMm, (boxHeightMm - prelim.totalHeightMm) / 2)
          : originYMm + padMm;
    return computeLetteringLayout({
      text,
      xMm: anchorXMm,
      yTopMm: startYMm,
      maxWidthMm: innerWMm,
      align,
      style: baseStyle,
    });
  }

  // Split by explicit user newlines so each line can carry its own height/width override
  const rawParagraphs = (text || 'TEXT').split(/\r?\n/);
  const subLayouts: LetteringLayoutResult[] = [];
  let stackedH = 0;

  rawParagraphs.forEach((para, idx) => {
    const ov = lineStyles?.[idx];
    const lineH = ov ? Math.max(2, Math.min(30, ov.heightMm)) : baseStyle.letterHeightMm;
    const lineW = ov ? Math.max(1.5, Math.min(25, ov.widthMm)) : baseStyle.letterWidthMm;
    const lineStyle: LetteringStyleSpec = {
      ...baseStyle,
      letterHeightMm: lineH,
      letterWidthMm: lineW,
      underline: ov?.underline ?? baseStyle.underline,
      strokeWidthMm: Math.max(0.22, lineH * 0.04),
    };
    const sub = computeLetteringLayout({
      text: para.trim() || ' ',
      xMm: anchorXMm,
      yTopMm: stackedH,
      maxWidthMm: innerWMm,
      align,
      style: lineStyle,
    });
    subLayouts.push(sub);
    stackedH += Math.max(lineH, sub.totalHeightMm) + baseStyle.lineSpacingMm;
  });

  const contentH = Math.max(0, stackedH - baseStyle.lineSpacingMm);
  const yOffset =
    verticalAlign === 'bottom'
      ? originYMm + Math.max(padMm, boxHeightMm - padMm - contentH)
      : verticalAlign === 'middle'
        ? originYMm + Math.max(padMm, (boxHeightMm - contentH) / 2)
        : originYMm + padMm;

  const allLines: PositionedLine[] = [];
  let maxW = 0;

  for (const sub of subLayouts) {
    maxW = Math.max(maxW, sub.maxWidthMm);
    for (const line of sub.lines) {
      const shiftedGlyphs: PositionedGlyph[] = line.glyphs.map((g) => {
        const polys = g.polylines.map((poly) =>
          poly.map(([px, py]): Point2D => [px, py + yOffset])
        );
        return {
          ...g,
          yTopMm: g.yTopMm + yOffset,
          baselineMm: g.baselineMm + yOffset,
          polylines: polys,
          svgPathD: polylinesToSvgPath(polys, 2),
        };
      });
      const shiftedPolys = line.polylines.map((poly) =>
        poly.map(([px, py]): Point2D => [px, py + yOffset])
      );
      allLines.push({
        ...line,
        yTopMm: line.yTopMm + yOffset,
        baselineMm: line.baselineMm + yOffset,
        glyphs: shiftedGlyphs,
        polylines: shiftedPolys,
        svgPathD: polylinesToSvgPath(shiftedPolys, 2),
        underline: line.underline
          ? {
              x1: line.underline.x1,
              y1: line.underline.y1 + yOffset,
              x2: line.underline.x2,
              y2: line.underline.y2 + yOffset,
            }
          : undefined,
      });
    }
  }

  return {
    lines: allLines,
    totalHeightMm: contentH,
    maxWidthMm: maxW,
    strokeWidthMm: baseStyle.strokeWidthMm,
    style: baseStyle,
  };
}

export interface FrontPageGeometry {
  border: { x: number; y: number; width: number; height: number };
  titleLayout: LetteringLayoutResult;
  studentBlocks: LetteringLayoutResult[];
  studentBlockTopMm: number;
  studentBlockLeftMm: number;
  studentBlockHeightMm: number;
  upperZoneHeightMm: number;
}

export function formatLabDate(isoDate: string): string {
  if (!isoDate) return '';
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return isoDate;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

/**
 * Computes exact Front Page A4 geometry using the formulas on Pages 6, 7, 15, 16, and 17
 * of "Guidance for Laboratory Report Writing":
 * - Default cover border: 12 mm on all 4 sides -> 186 mm x 273 mm inner border.
 * - Student block (5 single-line rows): 38 mm total height, 15 mm above bottom border,
 *   10 mm left of right border -> 53 mm from bottom border to top of Student Name,
 *   leaving 220 mm upper zone from top border to Student Name.
 * - Title positioning (Page 17):
 *     top offset from upper border: x = (upperZoneHeight - h) / 2  (= (220 - h) / 2)
 *     left offset from left border: y = (borderWidth - w) / 2      (= (186 - w) / 2)
 */
export function computeFrontPageGeometry(params: {
  experimentTitle: string;
  studentName: string;
  registrationNumber: string;
  groupNumber: string;
  semester: string;
  labDate: string;
  courseCode?: string;
  showOptionalCourseCode?: boolean;
  borderLeftMm?: number;
  borderTopMm?: number;
  borderRightMm?: number;
  borderBottomMm?: number;
}): FrontPageGeometry {
  const bLeft = params.borderLeftMm ?? COVER_BORDER_MARGIN_MM;
  const bTop = params.borderTopMm ?? COVER_BORDER_MARGIN_MM;
  const bRight = params.borderRightMm ?? COVER_BORDER_MARGIN_MM;
  const bBottom = params.borderBottomMm ?? COVER_BORDER_MARGIN_MM;

  const border = {
    x: bLeft,
    y: bTop,
    width: A4_WIDTH_MM - bLeft - bRight,
    height: A4_HEIGHT_MM - bTop - bBottom,
  };

  const studentRows: { text: string; style: LetteringStyleSpec }[] = [
    { text: params.studentName.trim() || 'STUDENT NAME', style: FRONT_PAGE_NAME_STYLE },
    { text: params.registrationNumber.trim() || 'REG. NUMBER', style: FRONT_PAGE_DETAIL_STYLE },
    { text: params.groupNumber.trim() || 'GROUP', style: FRONT_PAGE_DETAIL_STYLE },
    { text: params.semester.trim() || 'SEMESTER', style: FRONT_PAGE_DETAIL_STYLE },
    { text: formatLabDate(params.labDate) || 'DD/MM/YYYY', style: FRONT_PAGE_DETAIL_STYLE },
  ];

  const maxStudentWidthAllowed = border.width - STUDENT_BLOCK_RIGHT_OFFSET_MM - 10;
  const measuredWidths = studentRows.map((r) =>
    Math.min(measureLineMm(r.text, r.style), maxStudentWidthAllowed)
  );
  // Pages 16–17 show minimum 66 mm width (or wider such as 91 mm on Page 8/15 for longer names),
  // always anchored 10 mm from the right border.
  const blockWidth = Math.max(...measuredWidths, 66);
  const studentBlockLeftMm = Math.max(
    border.x + 10,
    border.x + border.width - STUDENT_BLOCK_RIGHT_OFFSET_MM - blockWidth
  );
  const studentMaxRightWidth =
    border.x + border.width - STUDENT_BLOCK_RIGHT_OFFSET_MM - studentBlockLeftMm;

  const tempLayouts = studentRows.map((r) =>
    computeLetteringLayout({
      text: r.text,
      xMm: studentBlockLeftMm,
      yTopMm: 0,
      maxWidthMm: studentMaxRightWidth,
      align: 'left',
      style: r.style,
    })
  );

  // Total student block height = sum of (text + 1mm underline) + 3mm gaps between rows (= 38 mm for 5 single-line rows)
  const studentBlockHeightMm =
    tempLayouts.reduce((sum, l) => sum + l.totalHeightMm, 0) +
    STUDENT_ROW_GAP_AFTER_UNDERLINE_MM * Math.max(0, tempLayouts.length - 1);

  const studentBlockTopMm =
    border.y + border.height - STUDENT_BLOCK_BOTTOM_OFFSET_MM - studentBlockHeightMm;

  const studentBlocks: LetteringLayoutResult[] = [];
  let cursorY = studentBlockTopMm;
  studentRows.forEach((r) => {
    const layout = computeLetteringLayout({
      text: r.text,
      xMm: studentBlockLeftMm,
      yTopMm: cursorY,
      maxWidthMm: studentMaxRightWidth,
      align: 'left',
      style: r.style,
    });
    studentBlocks.push(layout);
    cursorY += layout.totalHeightMm + STUDENT_ROW_GAP_AFTER_UNDERLINE_MM;
  });

  // Upper zone between top border and top of Student Name (= 220 mm when 12 mm borders & 5-row 38 mm block)
  const upperZoneHeightMm = studentBlockTopMm - border.y;

  const fullTitle =
    params.showOptionalCourseCode && params.courseCode?.trim()
      ? `${params.courseCode.trim()} - ${params.experimentTitle.trim()}`
      : params.experimentTitle.trim() || 'EXPERIMENT TITLE';

  const titleMaxWidth = border.width - 16;
  const titleCenterX = border.x + border.width / 2;

  const probeTitle = computeLetteringLayout({
    text: fullTitle,
    xMm: titleCenterX,
    yTopMm: 0,
    maxWidthMm: titleMaxWidth,
    align: 'center',
    style: FRONT_PAGE_TITLE_STYLE,
  });

  // Page 17 exact centering formula: x = (220 - h) / 2 from upper border
  const titleTopMm = Math.max(
    border.y + 10,
    border.y + (upperZoneHeightMm - probeTitle.totalHeightMm) / 2
  );

  const titleLayout = computeLetteringLayout({
    text: fullTitle,
    xMm: titleCenterX,
    yTopMm: titleTopMm,
    maxWidthMm: titleMaxWidth,
    align: 'center',
    style: FRONT_PAGE_TITLE_STYLE,
  });

  return {
    border,
    titleLayout,
    studentBlocks,
    studentBlockTopMm,
    studentBlockLeftMm,
    studentBlockHeightMm,
    upperZoneHeightMm,
  };
}
