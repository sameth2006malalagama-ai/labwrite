import React from 'react';
import { LetteringLayoutResult } from './layout';

interface SvgLetteringProps {
  layout: LetteringLayoutResult;
  color?: string;
  showGlyphBoxes?: boolean;
  glyphBoxColor?: string;
}

/**
 * Renders independently scaled and positioned technical lettering glyphs using pure SVG `<path>` elements.
 */
export const SvgLettering: React.FC<SvgLetteringProps> = ({
  layout,
  color = '#0f172a',
  showGlyphBoxes = false,
  glyphBoxColor = '#e2e8f0',
}) => {
  return (
    <g
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {layout.lines.map((line, lineIdx) => (
        <g key={lineIdx}>
          {showGlyphBoxes &&
            line.glyphs.map((g, gIdx) => (
              <rect
                key={`box-${gIdx}`}
                x={g.xMm}
                y={g.yTopMm}
                width={g.widthMm}
                height={g.heightMm}
                stroke={glyphBoxColor}
                strokeWidth={0.15}
              />
            ))}
          {line.glyphs.map((g, gIdx) =>
            g.svgPathD ? (
              <path
                key={`glyph-${gIdx}`}
                d={g.svgPathD}
                stroke={color}
                strokeWidth={layout.strokeWidthMm}
              />
            ) : null
          )}
          {line.underline && (
            <path
              d={`M${line.underline.x1.toFixed(2)} ${line.underline.y1.toFixed(2)} L${line.underline.x2.toFixed(2)} ${line.underline.y2.toFixed(2)}`}
              stroke={color}
              strokeWidth={Math.max(0.22, layout.strokeWidthMm * 0.85)}
            />
          )}
        </g>
      ))}
    </g>
  );
};
