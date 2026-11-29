import { describe, expect, it } from 'vitest';
import { getGlyphStrokes, getScaledGlyphSvgPath, TECHNICAL_GLYPHS } from '../lettering/glyphs';
import {
  computeFrontPageGeometry,
  computeLetteringLayout,
  COVER_BORDER_MARGIN_MM,
  FRONT_PAGE_DETAIL_STYLE,
  FRONT_PAGE_NAME_STYLE,
  FRONT_PAGE_TITLE_STYLE,
  INSIDE_HEADING_STYLE,
  measureLineMm,
  measureWordMm,
} from '../lettering/layout';

describe('Page 9 Technical Lettering & Page 16–17 Front-Page Geometry', () => {
  it('reconstructs A–Z and 0–9 with exact Page 9 grid fractions and serif-free strokes', () => {
    const requiredChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-/.:()&+%'.split('');
    for (const ch of requiredChars) {
      expect(TECHNICAL_GLYPHS[ch]).toBeDefined();
      const pathD = getScaledGlyphSvgPath(ch, 8, 10);
      expect(pathD.startsWith('M')).toBe(true);
    }

    // Page 9: I and 1 are pure single vertical strokes at x = 0.5
    expect(getGlyphStrokes('I')).toEqual([[[0.5, 0], [0.5, 1]]]);
    expect(getGlyphStrokes('1')).toEqual([[[0.5, 0], [0.5, 1]]]);

    // Page 9: E and F middle horizontal bars sit at y = 0.5 with exact 2/3 width
    expect(getGlyphStrokes('E')?.[1]).toEqual([[0, 0.5], [2 / 3, 0.5]]);
    expect(getGlyphStrokes('F')?.[1]).toEqual([[0, 0.5], [2 / 3, 0.5]]);

    // Page 9: A crossbar sits at y = 2/3 (1/3 from bottom)
    expect(getGlyphStrokes('A')?.[1][0][1]).toBeCloseTo(2 / 3, 5);

    // Page 9: M touches (0.5, 1) and W touches (0.5, 0) with vertical outer stems
    expect(getGlyphStrokes('M')?.[0]).toEqual([
      [0, 1],
      [0, 0],
      [0.5, 1],
      [1, 0],
      [1, 1],
    ]);
    expect(getGlyphStrokes('W')?.[0]).toEqual([
      [0, 0],
      [0, 1],
      [0.5, 0],
      [1, 1],
      [1, 0],
    ]);

    // Page 9: 4 has vertical stem at x = 2/3 and horizontal crossbar at y = 2/3
    expect(getGlyphStrokes('4')?.[0]).toEqual([
      [2 / 3, 1],
      [2 / 3, 0],
      [0, 2 / 3],
      [1, 2 / 3],
    ]);

    // Page 9: 7 ends at bottom midpoint (0.5, 1)
    expect(getGlyphStrokes('7')?.[0]).toEqual([
      [0, 0],
      [1, 0],
      [0.5, 1],
    ]);
  });

  it('enforces Front-Page Title dimensions: 10 mm H x 8 mm W, 1 mm letter gap, 8 mm word gap', () => {
    expect(measureWordMm('TRUSS', FRONT_PAGE_TITLE_STYLE)).toBeCloseTo(44, 5);

    const layout = computeLetteringLayout({
      text: 'PLANE TRUSS',
      xMm: 105,
      yTopMm: 100,
      maxWidthMm: 170,
      align: 'center',
      style: FRONT_PAGE_TITLE_STYLE,
    });

    expect(layout.lines).toHaveLength(1);
    expect(layout.lines[0].widthMm).toBeCloseTo(96, 5);
    expect(layout.lines[0].baselineMm).toBeCloseTo(110, 5);
    expect(layout.lines[0].underline?.y1).toBeCloseTo(111, 5);
  });

  it('uses proportional narrow width for "I" (up to 8 mm max) so ANALYSIS has clean ~1 mm letter spacing', () => {
    // 7 wide letters * 8 mm = 56 mm + 'I' (0.15 * 8 = 1.2 mm) + 7 gaps * 1 mm = 64.2 mm
    expect(measureWordMm('ANALYSIS', FRONT_PAGE_TITLE_STYLE)).toBeCloseTo(64.2, 5);
    const layout = computeLetteringLayout({
      text: 'ANALYSIS',
      xMm: 105,
      yTopMm: 100,
      maxWidthMm: 170,
      align: 'center',
      style: FRONT_PAGE_TITLE_STYLE,
    });
    const glyphI = layout.lines[0].glyphs[6];
    expect(glyphI.char).toBe('I');
    expect(glyphI.widthMm).toBeCloseTo(1.2, 5);
  });

  it('enforces Student Name (5x4 mm, 4 mm word gap) and Details (4x3 mm, 3 mm word gap, 4 mm line gap)', () => {
    expect(FRONT_PAGE_NAME_STYLE.letterHeightMm).toBe(5);
    expect(FRONT_PAGE_NAME_STYLE.letterWidthMm).toBe(4);
    expect(FRONT_PAGE_DETAIL_STYLE.letterHeightMm).toBe(4);
    expect(FRONT_PAGE_DETAIL_STYLE.letterWidthMm).toBe(3);
    expect(FRONT_PAGE_DETAIL_STYLE.wordSpacingMm).toBe(3);
    expect(measureLineMm('GROUP 03', FRONT_PAGE_DETAIL_STYLE)).toBeCloseTo(29, 5);
  });

  it('matches Page 16 & Page 17 exact front-page geometry (12mm border -> 186x273mm, 38mm block, 220mm upper zone, x=(220-h)/2)', () => {
    const geom = computeFrontPageGeometry({
      experimentTitle: 'IMPACT TESTING',
      studentName: 'SIRISENA A.B.',
      registrationNumber: 'E/19/666',
      groupNumber: 'GROUP B',
      semester: 'SEMESTER 1',
      labDate: '2021-07-17',
    });

    // 12 mm margins on 210 x 297 mm -> 186 x 273 mm inner border
    expect(geom.border.x).toBe(COVER_BORDER_MARGIN_MM);
    expect(geom.border.y).toBe(COVER_BORDER_MARGIN_MM);
    expect(geom.border.width).toBe(186);
    expect(geom.border.height).toBe(273);

    // 5-line student details block = 38 mm tall, 15 mm from bottom border -> 220 mm upper zone
    expect(geom.studentBlockHeightMm).toBeCloseTo(38, 5);
    expect(geom.upperZoneHeightMm).toBeCloseTo(220, 5);

    // Single-line title h = 11 mm (10 mm + 1 mm underline) -> x = (220 - 11)/2 = 104.5 mm below top border (12 + 104.5 = 116.5 mm)
    expect(geom.titleLayout.totalHeightMm).toBeCloseTo(11, 5);
    expect(geom.titleLayout.lines[0].yTopMm).toBeCloseTo(12 + (220 - 11) / 2, 5);
  });

  it('renders inside subtopics at (20 mm, 15 mm) with 5x4 mm dimensions and 1 mm underline (Page 19)', () => {
    const layout = computeLetteringLayout({
      text: 'OBSERVATION SHEET',
      xMm: 20,
      yTopMm: 15,
      maxWidthMm: 175,
      align: 'left',
      style: INSIDE_HEADING_STYLE,
    });

    expect(layout.lines[0].xMm).toBe(20);
    expect(layout.lines[0].yTopMm).toBe(15);
    expect(layout.lines[0].baselineMm).toBe(20);
    expect(layout.lines[0].underline?.y1).toBe(21);
  });
});
