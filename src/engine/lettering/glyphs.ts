/**
 * Custom Vector Technical Lettering Alphabet reconstructed directly from Page 9 & Page 11
 * of "Guidance for Laboratory Report Writing".
 *
 * Normalized [0..1] x [0..1] geometric cell:
 *   x = 0.0 (left boundary)  ->  x = 1.0 (right boundary)
 *   y = 0.0 (top cap-line)   ->  y = 1.0 (bottom baseline)
 *
 * Verified Page 9 & Page 11 reference rules:
 * - A: apex at x = 1/2, crossbar at y = 2/3 (1/3 up from bottom).
 * - B, H, P, R: midlines and lobes meet strictly at y = 1/2.
 * - C, S: open smooth ends with NO inward-curling hooks (Page 11 red-X warning).
 * - E, F: middle horizontal bar at y = 1/2 with length = 2/3 width.
 * - G: inward horizontal bar at y = 1/2 with length = 1/2 width (x = 0.5..1.0), no lower spur.
 * - I, 1: pure single vertical stroke at x = 1/2 (zero serifs, zero top flag on '1').
 * - J: right vertical straight to y = 2/3, semicircular bottom arc from y = 2/3 to 1.0.
 * - K: upper diagonal from (1, 0) meets left stem at y = 2/3 (1/3 from bottom); leg to (1, 1).
 * - M: outer verticals at x = 0 and x = 1; inner V vertex touches baseline at (1/2, 1).
 * - W: exact vertical mirror of M on Page 9 — outer verticals at x = 0 and x = 1 with center peak at (1/2, 0).
 * - 4: vertical stem at x = 2/3; full-width horizontal crossbar at y = 2/3 (1/3 from bottom).
 * - 5: left vertical drop to y = 1/3; circular belly from y = 1/3 to 1.0.
 * - 6, 8, 9: loops meet strictly at y = 1/2.
 * - 7: top bar (0, 0)->(1, 0) with diagonal ending at bottom midpoint (1/2, 1).
 * - 0: full cell-spanning smooth oval matching O.
 */

export type Point2D = [number, number];
export type Polyline = Point2D[];
export type GlyphStrokes = Polyline[];

function arc(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  startDeg: number,
  endDeg: number,
  segments = 20
): Polyline {
  const pts: Polyline = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const rad = ((startDeg + (endDeg - startDeg) * t) * Math.PI) / 180;
    pts.push([cx + rx * Math.cos(rad), cy + ry * Math.sin(rad)]);
  }
  return pts;
}

const ONE_THIRD = 1 / 3;
const TWO_THIRDS = 2 / 3;

export const TECHNICAL_GLYPHS: Record<string, GlyphStrokes> = {
  // Uppercase English Alphabet A–Z (Page 9 exact fractions)
  A: [
    [
      [0, 1],
      [0.5, 0],
      [1, 1],
    ],
    [
      [1 / 6, TWO_THIRDS],
      [5 / 6, TWO_THIRDS],
    ],
  ],
  B: [
    [
      [0, 1],
      [0, 0],
      [0.55, 0],
      ...arc(0.55, 0.25, 0.45, 0.25, -90, 90, 16),
      [0, 0.5],
    ],
    [
      [0.55, 0.5],
      ...arc(0.55, 0.75, 0.45, 0.25, -90, 90, 16),
      [0, 1],
    ],
  ],
  // Open smooth C without inward hooks (Page 11 warning)
  C: [[...arc(0.55, 0.5, 0.55, 0.5, -42, -318, 28)]],
  D: [
    [
      [0, 1],
      [0, 0],
      [0.45, 0],
      ...arc(0.45, 0.5, 0.55, 0.5, -90, 90, 20),
      [0, 1],
    ],
  ],
  E: [
    [
      [1, 0],
      [0, 0],
      [0, 1],
      [1, 1],
    ],
    [
      [0, 0.5],
      [TWO_THIRDS, 0.5],
    ],
  ],
  F: [
    [
      [1, 0],
      [0, 0],
      [0, 1],
    ],
    [
      [0, 0.5],
      [TWO_THIRDS, 0.5],
    ],
  ],
  G: [
    [
      ...arc(0.52, 0.5, 0.52, 0.5, -42, -360, 28),
      [0.5, 0.5],
    ],
  ],
  H: [
    [
      [0, 0],
      [0, 1],
    ],
    [
      [1, 0],
      [1, 1],
    ],
    [
      [0, 0.5],
      [1, 0.5],
    ],
  ],
  I: [
    [
      [0.5, 0],
      [0.5, 1],
    ],
  ],
  J: [
    [
      [1, 0],
      [1, TWO_THIRDS],
      ...arc(0.5, TWO_THIRDS, 0.5, ONE_THIRD, 0, 180, 18),
    ],
  ],
  K: [
    [
      [0, 0],
      [0, 1],
    ],
    [
      [1, 0],
      [0, TWO_THIRDS],
    ],
    [
      [0.32, TWO_THIRDS * (1 - 0.32)],
      [1, 1],
    ],
  ],
  L: [
    [
      [0, 0],
      [0, 1],
      [1, 1],
    ],
  ],
  M: [
    [
      [0, 1],
      [0, 0],
      [0.5, 1],
      [1, 0],
      [1, 1],
    ],
  ],
  N: [
    [
      [0, 1],
      [0, 0],
      [1, 1],
      [1, 0],
    ],
  ],
  O: [[...arc(0.5, 0.5, 0.5, 0.5, 0, 360, 28)]],
  P: [
    [
      [0, 1],
      [0, 0],
      [0.55, 0],
      ...arc(0.55, 0.25, 0.45, 0.25, -90, 90, 16),
      [0, 0.5],
    ],
  ],
  Q: [
    [...arc(0.5, 0.5, 0.5, 0.5, 0, 360, 28)],
    [
      [0.52, 0.58],
      [1, 1],
    ],
  ],
  R: [
    [
      [0, 1],
      [0, 0],
      [0.55, 0],
      ...arc(0.55, 0.25, 0.45, 0.25, -90, 90, 16),
      [0, 0.5],
    ],
    [
      [0.55, 0.5],
      [1, 1],
    ],
  ],
  // Open smooth S without inward-curling hooks (Page 11 warning)
  S: [
    [
      ...arc(0.5, 0.25, 0.46, 0.25, -35, -270, 16),
      ...arc(0.5, 0.75, 0.48, 0.25, -90, 145, 16),
    ],
  ],
  T: [
    [
      [0, 0],
      [1, 0],
    ],
    [
      [0.5, 0],
      [0.5, 1],
    ],
  ],
  U: [
    [
      [0, 0],
      [0, 0.64],
      ...arc(0.5, 0.64, 0.5, 0.36, 180, 0, 18),
      [1, 0],
    ],
  ],
  V: [
    [
      [0, 0],
      [0.5, 1],
      [1, 0],
    ],
  ],
  // Exact Page 9 W construction: vertical outer sides with center peak at (0.5, 0)
  W: [
    [
      [0, 0],
      [0, 1],
      [0.5, 0],
      [1, 1],
      [1, 0],
    ],
  ],
  X: [
    [
      [0, 0],
      [1, 1],
    ],
    [
      [1, 0],
      [0, 1],
    ],
  ],
  Y: [
    [
      [0, 0],
      [0.5, 0.5],
      [1, 0],
    ],
    [
      [0.5, 0.5],
      [0.5, 1],
    ],
  ],
  Z: [
    [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ],
  ],

  // Numerals 0–9 (Page 9 exact fractions)
  '0': [[...arc(0.5, 0.5, 0.5, 0.5, 0, 360, 28)]],
  // Pure single vertical stroke on Page 9 (and Pages 5, 8, 12)
  '1': [
    [
      [0.5, 0],
      [0.5, 1],
    ],
  ],
  '2': [
    [
      ...arc(0.5, 0.26, 0.48, 0.26, 200, 398, 16),
      [0, 1],
      [1, 1],
    ],
  ],
  '3': [
    [
      ...arc(0.48, 0.25, 0.48, 0.25, -145, 90, 16),
      [0.42, 0.5],
    ],
    [
      [0.48, 0.5],
      ...arc(0.48, 0.75, 0.52, 0.25, -90, 148, 16),
    ],
  ],
  // Exact Page 9 '4': stem at x = 2/3, horizontal bar at y = 2/3 across full width
  '4': [
    [
      [TWO_THIRDS, 1],
      [TWO_THIRDS, 0],
      [0, TWO_THIRDS],
      [1, TWO_THIRDS],
    ],
  ],
  // Exact Page 9 '5': vertical drop to y = 1/3, circular belly from y = 1/3 to 1.0
  '5': [
    [
      [0.98, 0],
      [0, 0],
      [0, ONE_THIRD],
      ...arc(0.48, TWO_THIRDS, 0.52, ONE_THIRD, -95, 150, 18),
    ],
  ],
  // Exact Page 9 '6': lower loop rises to y = 1/2
  '6': [
    [
      ...arc(0.52, 0.5, 0.52, 0.5, -45, -180, 12),
      ...arc(0.5, 0.75, 0.5, 0.25, 180, 540, 24),
    ],
  ],
  // Exact Page 9 '7': diagonal ends at bottom midpoint (0.5, 1)
  '7': [
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
  ],
  // Exact Page 9 '8': upper & lower loops meet at y = 1/2
  '8': [
    [...arc(0.5, 0.25, 0.45, 0.25, 0, 360, 20)],
    [...arc(0.5, 0.75, 0.5, 0.25, 0, 360, 20)],
  ],
  // Exact Page 9 '9': upper loop occupies y = 0..1/2, smooth curved right stem to bottom
  '9': [
    [...arc(0.5, 0.25, 0.48, 0.25, 0, 360, 20)],
    [
      [0.98, 0.25],
      [0.98, 0.55],
      ...arc(0.48, 0.55, 0.5, 0.45, 0, 145, 16),
    ],
  ],

  // Punctuation & Symbols (Pages 8 & 12)
  '-': [
    [
      [0.14, 0.5],
      [0.86, 0.5],
    ],
  ],
  '–': [
    [
      [0.1, 0.5],
      [0.9, 0.5],
    ],
  ],
  // Full-width forward slash matching 20/09/2018 on Page 8 (3 mm wide with 1 mm gaps)
  '/': [
    [
      [0, 1],
      [1, 0],
    ],
  ],
  // Compact initial dot so K.G.D.I.H. has ~2 mm total gap (1 mm + dot + 1 mm) per Page 8
  '.': [[...arc(0.5, 0.95, 0.25, 0.04, 0, 360, 8)]],
  ',': [
    [
      [0.54, 0.88],
      [0.4, 1.06],
    ],
  ],
  ':': [
    [...arc(0.5, 0.34, 0.2, 0.04, 0, 360, 8)],
    [...arc(0.5, 0.88, 0.2, 0.04, 0, 360, 8)],
  ],
  ';': [
    [...arc(0.5, 0.34, 0.2, 0.04, 0, 360, 8)],
    [
      [0.54, 0.86],
      [0.4, 1.04],
    ],
  ],
  '(': [[...arc(0.76, 0.5, 0.44, 0.54, 120, 240, 12)]],
  ')': [[...arc(0.24, 0.5, 0.44, 0.54, -60, 60, 12)]],
  '&': [
    [
      [0.94, 1],
      [0.2, 0.3],
      ...arc(0.45, 0.18, 0.26, 0.18, 165, 390, 12),
      [0.12, 0.72],
      ...arc(0.45, 0.76, 0.34, 0.24, 160, -10, 12),
      [0.94, 0.56],
    ],
  ],
  '+': [
    [
      [0.1, 0.5],
      [0.9, 0.5],
    ],
    [
      [0.5, 0.16],
      [0.5, 0.84],
    ],
  ],
  '=': [
    [
      [0.1, 0.38],
      [0.9, 0.38],
    ],
    [
      [0.1, 0.64],
      [0.9, 0.64],
    ],
  ],
  '%': [
    [...arc(0.24, 0.22, 0.18, 0.18, 0, 360, 12)],
    [
      [0.12, 1],
      [0.88, 0],
    ],
    [...arc(0.76, 0.78, 0.18, 0.18, 0, 360, 12)],
  ],
  '_': [
    [
      [0, 1],
      [1, 1],
    ],
  ],
  "'": [
    [
      [0.5, 0],
      [0.44, 0.24],
    ],
  ],
  '"': [
    [
      [0.34, 0],
      [0.3, 0.24],
    ],
    [
      [0.66, 0],
      [0.62, 0.24],
    ],
  ],
  '#': [
    [
      [0.3, 0.08],
      [0.22, 0.92],
    ],
    [
      [0.74, 0.08],
      [0.66, 0.92],
    ],
    [
      [0.06, 0.36],
      [0.94, 0.36],
    ],
    [
      [0.06, 0.66],
      [0.94, 0.66],
    ],
  ],
  '?': [
    [
      ...arc(0.5, 0.24, 0.4, 0.24, 180, 360, 10),
      ...arc(0.5, 0.24, 0.4, 0.24, 0, 65, 5),
      [0.5, 0.56],
      [0.5, 0.72],
    ],
    [...arc(0.5, 0.92, 0.12, 0.04, 0, 360, 8)],
  ],
  '!': [
    [
      [0.5, 0],
      [0.5, 0.7],
    ],
    [...arc(0.5, 0.92, 0.12, 0.04, 0, 360, 8)],
  ],
  '°': [[...arc(0.5, 0.18, 0.16, 0.16, 0, 360, 12)]],
};

export function polylinesToSvgPath(
  polylines: Polyline[],
  precision = 2
): string {
  const cmds: string[] = [];
  for (const poly of polylines) {
    if (poly.length === 0) continue;
    cmds.push(
      poly
        .map(
          ([x, y], idx) =>
            `${idx === 0 ? 'M' : 'L'}${x.toFixed(precision)} ${y.toFixed(precision)}`
        )
        .join(' ')
    );
  }
  return cmds.join(' ');
}

export function getScaledGlyphSvgPath(
  char: string,
  widthMm: number,
  heightMm: number,
  originXMm = 0,
  originYMm = 0,
  precision = 2
): string {
  const strokes = getGlyphStrokes(char);
  if (!strokes) return '';
  const scaled: Polyline[] = strokes.map((poly) =>
    poly.map(([nx, ny]): Point2D => [originXMm + nx * widthMm, originYMm + ny * heightMm])
  );
  return polylinesToSvgPath(scaled, precision);
}

/**
 * Width ratio relative to nominal letterWidthMm (maximum/nominal width, e.g. 8 mm, 4 mm, 3 mm).
 * - Narrow single-stroke glyphs ('I', '1') use proportional widths so words like "ANALYSIS"
 *   maintain a clean ~1 mm visual gap instead of an oversized empty box around 'I'.
 * - '.' uses 0.08 so initials like K.G.D.I.H. have 1 mm + dot + 1 mm (~2 mm total) per Page 8.
 */
export function getGlyphWidthRatio(char: string): number {
  const upper = char.toUpperCase();
  if (upper === '.') {
    return 0.08;
  }
  if (upper === 'I') {
    return 0.15;
  }
  if (upper === '1') {
    return 0.55;
  }
  if (upper === ',' || upper === ':' || upper === ';' || upper === '!' || upper === "'") {
    return 0.25;
  }
  if (upper === '(' || upper === ')' || upper === '"') {
    return 0.55;
  }
  return 1.0;
}

export function getGlyphStrokes(char: string): GlyphStrokes | null {
  const upper = char.toUpperCase();
  return TECHNICAL_GLYPHS[upper] ?? null;
}
