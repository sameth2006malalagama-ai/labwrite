import React, { useMemo } from 'react';
import {
  computeFrontPageGeometry,
  LetteringLayoutResult,
} from '../../engine/lettering/layout';
import { SvgLettering } from '../../engine/lettering/svgRenderer';
import { A4_HEIGHT_MM, A4_WIDTH_MM } from '../../engine/lettering/layout';

interface CoverThumbnailProps {
  title: string;
  name?: string;
  registrationNumber?: string;
  groupNumber?: string;
  semester?: string;
  labDate?: string;
  /** Multiplies physical stroke widths so lettering stays legible at small display sizes. */
  strokeScale?: number;
  inkColor?: string;
  showGlyphBoxes?: boolean;
  showDimensions?: boolean;
  className?: string;
}

function thicken(layout: LetteringLayoutResult, scale: number): LetteringLayoutResult {
  return { ...layout, strokeWidthMm: layout.strokeWidthMm * scale };
}

/**
 * Miniature A4 front page rendered with the real technical lettering engine (true mm geometry).
 */
export const CoverThumbnail: React.FC<CoverThumbnailProps> = ({
  title,
  name = '',
  registrationNumber = '',
  groupNumber = '',
  semester = '',
  labDate = '',
  strokeScale = 3,
  inkColor = '#0f2942',
  showGlyphBoxes = false,
  showDimensions = false,
  className = 'w-full h-auto',
}) => {
  const geom = useMemo(
    () =>
      computeFrontPageGeometry({
        experimentTitle: title || 'EXPERIMENT TITLE',
        studentName: name,
        registrationNumber,
        groupNumber,
        semester,
        labDate,
      }),
    [title, name, registrationNumber, groupNumber, semester, labDate]
  );

  const firstTitleLine = geom.titleLayout.lines[0];

  return (
    <svg
      viewBox={`0 0 ${A4_WIDTH_MM} ${A4_HEIGHT_MM}`}
      className={className}
      role="img"
      aria-label={`A4 cover preview: ${title || 'Experiment title'}`}
    >
      <rect x={0} y={0} width={A4_WIDTH_MM} height={A4_HEIGHT_MM} fill="#ffffff" />
      <rect
        x={geom.border.x}
        y={geom.border.y}
        width={geom.border.width}
        height={geom.border.height}
        fill="none"
        stroke={inkColor}
        strokeWidth={0.4 * Math.max(1, strokeScale * 0.7)}
      />

      {showDimensions && firstTitleLine && (
        <g stroke="#2b8cf0" fill="#2b8cf0" fontFamily="JetBrains Mono, monospace">
          {/* Binding margin dimension */}
          <line x1={0} y1={60} x2={geom.border.x} y2={60} strokeWidth={0.5} />
          <line x1={0} y1={56} x2={0} y2={64} strokeWidth={0.5} />
          <line x1={geom.border.x} y1={56} x2={geom.border.x} y2={64} strokeWidth={0.5} />
          <text x={2} y={54} fontSize={5} stroke="none">
            20
          </text>

          {/* Title letter-height dimension */}
          <line
            x1={firstTitleLine.xMm - 6}
            y1={firstTitleLine.yTopMm}
            x2={firstTitleLine.xMm - 6}
            y2={firstTitleLine.baselineMm}
            strokeWidth={0.5}
          />
          <line
            x1={firstTitleLine.xMm - 9}
            y1={firstTitleLine.yTopMm}
            x2={firstTitleLine.xMm - 3}
            y2={firstTitleLine.yTopMm}
            strokeWidth={0.5}
          />
          <line
            x1={firstTitleLine.xMm - 9}
            y1={firstTitleLine.baselineMm}
            x2={firstTitleLine.xMm - 3}
            y2={firstTitleLine.baselineMm}
            strokeWidth={0.5}
          />
          <text
            x={firstTitleLine.xMm - 8}
            y={firstTitleLine.baselineMm - 2}
            fontSize={4.5}
            textAnchor="end"
            stroke="none"
          >
            10
          </text>

          {/* Centre line */}
          <line
            x1={geom.border.x + geom.border.width / 2}
            y1={geom.border.y + 6}
            x2={geom.border.x + geom.border.width / 2}
            y2={geom.studentBlockTopMm - 8}
            strokeWidth={0.35}
            strokeDasharray="4,3"
            opacity={0.55}
          />
        </g>
      )}

      <SvgLettering
        layout={thicken(geom.titleLayout, strokeScale)}
        color={inkColor}
        showGlyphBoxes={showGlyphBoxes}
        glyphBoxColor="#cfe5ff"
      />
      {geom.studentBlocks.map((block, idx) => (
        <SvgLettering
          key={idx}
          layout={thicken(block, strokeScale)}
          color={inkColor}
          showGlyphBoxes={showGlyphBoxes}
          glyphBoxColor="#cfe5ff"
        />
      ))}
    </svg>
  );
};
