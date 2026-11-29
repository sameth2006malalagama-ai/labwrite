import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Eye,
  Grid,
  PenTool,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { GuideVisibilityMode, LabReport, ReportSection } from '../../types/report';
import {
  A4_HEIGHT_MM,
  A4_WIDTH_MM,
  BINDING_MARGIN_MM,
  computeFrontPageGeometry,
  computeLetteringLayout,
  FRONT_PAGE_DETAIL_STYLE,
  FRONT_PAGE_NAME_STYLE,
  FRONT_PAGE_TITLE_STYLE,
  INSIDE_HEADING_STYLE,
  STANDARD_MARGIN_MM,
} from '../../engine/lettering/layout';
import { SvgLettering } from '../../engine/lettering/svgRenderer';
import {
  GREY_GUIDE_PALETTES,
  LECTURER_PREPRINTED_WARNING,
} from '../../engine/pdf/greyPalette';

interface LiveA4PreviewProps {
  report: LabReport;
  activeSectionId: string;
  onSelectSection?: (sectionId: string) => void;
  visibilityMode?: GuideVisibilityMode;
  onVisibilityModeChange?: (mode: GuideVisibilityMode) => void;
  showAnnotations?: boolean;
  onShowAnnotationsChange?: (show: boolean) => void;
}

export const LiveA4Preview: React.FC<LiveA4PreviewProps> = ({
  report,
  activeSectionId,
  onSelectSection,
  visibilityMode: controlledMode,
  onVisibilityModeChange,
  showAnnotations: controlledAnnotations,
  onShowAnnotationsChange,
}) => {
  const [zoom, setZoom] = useState<number>(85);
  const [localMode, setLocalMode] = useState<GuideVisibilityMode>('normal');
  const [localAnnotations, setLocalAnnotations] = useState<boolean>(true);
  const [frontPageMode, setFrontPageMode] = useState<'guide' | 'reference'>('guide');
  const [manualPageIdx, setManualPageIdx] = useState<number | null>(null);

  const visibilityMode = controlledMode ?? localMode;
  const setVisibilityMode = onVisibilityModeChange ?? setLocalMode;
  const showAnnotations = controlledAnnotations ?? localAnnotations;
  const setShowAnnotations = onShowAnnotationsChange ?? setLocalAnnotations;

  const palette = GREY_GUIDE_PALETTES[visibilityMode];
  const css = palette.css;

  const activeIdx = Math.max(
    0,
    report.sections.findIndex((s) => s.id === activeSectionId)
  );
  const pageIdx =
    manualPageIdx !== null && manualPageIdx < report.sections.length
      ? manualPageIdx
      : activeIdx;

  const currentSection: ReportSection | undefined = report.sections[pageIdx];

  React.useEffect(() => {
    setManualPageIdx(null);
  }, [activeSectionId]);

  const frontGeom = useMemo(() => {
    const fpSec = report.sections.find((s) => s.type === 'front-page');
    const fpData = fpSec && fpSec.type === 'front-page' ? fpSec.data : undefined;
    return computeFrontPageGeometry({
      experimentTitle: report.experimentTitle,
      studentName: report.studentInfo.fullName,
      registrationNumber: report.studentInfo.registrationNumber,
      groupNumber: report.studentInfo.groupNumber,
      semester: report.studentInfo.semester,
      labDate: report.labDate,
      courseCode: report.studentInfo.courseCode,
      showOptionalCourseCode: fpData?.showOptionalCourseCode ?? false,
      borderLeftMm: fpData?.borderLeftMm ?? BINDING_MARGIN_MM,
      borderTopMm: fpData?.borderTopMm ?? STANDARD_MARGIN_MM,
      borderRightMm: fpData?.borderRightMm ?? STANDARD_MARGIN_MM,
      borderBottomMm: fpData?.borderBottomMm ?? STANDARD_MARGIN_MM,
    });
  }, [report]);

  const headingLayout = useMemo(() => {
    if (!currentSection || currentSection.type === 'front-page') return null;
    return computeLetteringLayout({
      text: currentSection.title.toUpperCase() || 'SECTION',
      xMm: BINDING_MARGIN_MM,
      yTopMm: STANDARD_MARGIN_MM,
      maxWidthMm: A4_WIDTH_MM - BINDING_MARGIN_MM - STANDARD_MARGIN_MM,
      align: 'left',
      style: INSIDE_HEADING_STYLE,
    });
  }, [currentSection]);

  const goToPage = (nextIdx: number) => {
    const bounded = Math.max(0, Math.min(report.sections.length - 1, nextIdx));
    setManualPageIdx(bounded);
    const sec = report.sections[bounded];
    if (sec && onSelectSection) {
      onSelectSection(sec.id);
    }
  };

  const pageWidthPx = Math.round((560 * zoom) / 100);
  const pageHeightPx = Math.round((pageWidthPx * A4_HEIGHT_MM) / A4_WIDTH_MM);

  const studentSlotLabels = [
    'Name (5×4mm)',
    'Reg. No (4×3mm)',
    'Group (4×3mm)',
    'Semester (4×3mm)',
    'Date (4×3mm)',
  ];

  const isGuideView = currentSection?.type !== 'front-page' || frontPageMode === 'guide';

  return (
    <div className="h-full flex flex-col bg-slate-100/90 border-l border-slate-200">
      {/* Preview Toolbar */}
      <div className="px-3 py-2 bg-white border-b border-slate-200 space-y-2 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => goToPage(pageIdx - 1)}
              disabled={pageIdx <= 0}
              className="p-1 rounded hover:bg-slate-100 disabled:opacity-40"
              title="Previous sheet"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-mono text-[11px] text-slate-700 px-1">
              Sheet {pageIdx + 1} / {Math.max(1, report.sections.length)}
            </span>
            <button
              type="button"
              onClick={() => goToPage(pageIdx + 1)}
              disabled={pageIdx >= report.sections.length - 1}
              className="p-1 rounded hover:bg-slate-100 disabled:opacity-40"
              title="Next sheet"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowAnnotations(!showAnnotations)}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium border transition-colors ${
                showAnnotations
                  ? 'bg-slate-800 text-white border-slate-800'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
              title="Toggle optional construction annotations while retaining essential layout guides"
            >
              <Grid className="w-3.5 h-3.5" />
              Annotations
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(50, z - 10))}
              className="p-1 rounded hover:bg-slate-100 text-slate-600"
              title="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="font-mono text-[11px] w-9 text-center text-slate-700">{zoom}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(140, z + 10))}
              className="p-1 rounded hover:bg-slate-100 text-slate-600"
              title="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Light-Grey Print Visibility Switcher (Faint 10% | Normal 20% | Dark 30%) */}
        {isGuideView && (
          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Print Grey:
            </span>
            <div className="inline-flex bg-slate-100 rounded-lg p-0.5 flex-1">
              {(['faint', 'normal', 'dark', 'solid'] as GuideVisibilityMode[]).map((mode) => {
                const p = GREY_GUIDE_PALETTES[mode];
                const active = visibilityMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setVisibilityMode(mode)}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2 py-1 text-[11px] font-semibold rounded-md transition-colors ${
                      active
                        ? 'bg-white text-navy-900 shadow-xs border border-slate-200/80'
                        : 'text-slate-600 hover:text-navy-900'
                    }`}
                    title={p.description}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-slate-400/60 shrink-0"
                      style={{ backgroundColor: p.css.primaryGuide }}
                    />
                    <span className="capitalize">{mode}</span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {p.blackPercent}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Dual Front-Page View Toggle */}
        {currentSection?.type === 'front-page' && (
          <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
            <div className="inline-flex bg-slate-100 rounded-lg p-0.5 w-full">
              <button
                type="button"
                onClick={() => setFrontPageMode('guide')}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors ${
                  frontPageMode === 'guide'
                    ? 'bg-navy-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                <PenTool className="w-3.5 h-3.5" />
                Printable Light-Grey Guide
              </button>
              <button
                type="button"
                onClick={() => setFrontPageMode('reference')}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors ${
                  frontPageMode === 'reference'
                    ? 'bg-slate-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                Reference Placement View
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Lecturer Acceptance Warning Banner */}
      <div className="px-3 py-1.5 text-[10.5px] bg-amber-50/90 text-amber-950 border-b border-amber-200 flex items-center gap-1.5">
        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
        <span className="leading-tight">
          {currentSection?.type === 'front-page' && frontPageMode === 'reference'
            ? 'On-Screen Reference Only — Exported PDF is a blank light-grey handwriting guide (never pre-filled).'
            : 'Confirm with your lecturer whether writing directly over preprinted light-grey guides is permitted before submitting.'}
        </span>
      </div>

      {/* Scrollable A4 Drafting Stage */}
      <div className="flex-1 overflow-auto p-4 sm:p-6 flex justify-center items-start bg-slate-200/65">
        {!currentSection ? (
          <div className="text-xs text-slate-500 mt-10">No section selected.</div>
        ) : (
          <div
            className="bg-white shadow-lift ring-1 ring-slate-300/90 relative shrink-0 overflow-hidden rounded-[2px]"
            style={{ width: `${pageWidthPx}px`, minHeight: `${pageHeightPx}px` }}
          >
            {currentSection.type === 'front-page' ? (
              <svg
                viewBox={`0 0 ${A4_WIDTH_MM} ${A4_HEIGHT_MM}`}
                className="w-full h-auto block"
                role="img"
                aria-label={
                  frontPageMode === 'reference'
                    ? 'Front Page Reference Placement Preview'
                    : `Blank Light-Grey Front Page Guide (${palette.blackPercent}% Black)`
                }
              >
                <rect x={0} y={0} width={A4_WIDTH_MM} height={A4_HEIGHT_MM} fill="#ffffff" />

                {/* Essential Rectangular Cover Border */}
                <rect
                  x={frontGeom.border.x}
                  y={frontGeom.border.y}
                  width={frontGeom.border.width}
                  height={frontGeom.border.height}
                  fill="none"
                  stroke={frontPageMode === 'reference' ? '#0f172a' : css.border}
                  strokeWidth={0.38}
                />

                {frontPageMode === 'reference' ? (
                  <>
                    {/* Reference Preview (on-screen demonstration of target handwriting placement) */}
                    <SvgLettering
                      layout={frontGeom.titleLayout}
                      color="#0f172a"
                      showGlyphBoxes={showAnnotations}
                      glyphBoxColor="#e2e8f0"
                    />
                    {frontGeom.studentBlocks.map((block, i) => (
                      <SvgLettering
                        key={i}
                        layout={block}
                        color="#0f172a"
                        showGlyphBoxes={showAnnotations}
                        glyphBoxColor="#e2e8f0"
                      />
                    ))}
                    {showAnnotations && frontGeom.titleLayout.lines[0] && (
                      <text
                        x={frontGeom.border.x + frontGeom.border.width / 2}
                        y={frontGeom.titleLayout.lines[0].yTopMm - 3.5}
                        textAnchor="middle"
                        fontSize={2.5}
                        fill="#64748b"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        Reference Only: Title 10×8mm | Name 5×4mm | Details 4×3mm
                      </text>
                    )}
                  </>
                ) : (
                  <>
                    {/* Light-Grey Printable Handwriting Guide (Zero pre-filled text, zero fills) */}
                    {showAnnotations && (
                      <g
                        fontFamily="JetBrains Mono, monospace"
                        fontSize={2.4}
                        fill={css.annotation}
                      >
                        <line
                          x1={0}
                          y1={148}
                          x2={frontGeom.border.x}
                          y2={148}
                          stroke={css.secondaryGuide}
                          strokeWidth={0.25}
                          strokeDasharray="1.5,1.5"
                        />
                        <text x={3} y={146}>{frontGeom.border.x}mm</text>

                        <line
                          x1={frontGeom.border.x + frontGeom.border.width / 2}
                          y1={frontGeom.border.y + 4}
                          x2={frontGeom.border.x + frontGeom.border.width / 2}
                          y2={frontGeom.studentBlockTopMm - 6}
                          stroke={css.minorGrid}
                          strokeWidth={0.22}
                          strokeDasharray="2.5,2.5"
                        />
                        <text x={frontGeom.border.x + 2} y={frontGeom.border.y - 3}>
                          Top: {frontGeom.border.y}mm | Left: {frontGeom.border.x}mm | Light-Grey Guide ({palette.blackPercent}% Black)
                        </text>
                      </g>
                    )}

                    {/* Blank Title Guide Bands (Zero fill, pure light-grey vector strokes) */}
                    {frontGeom.titleLayout.lines.map((ln, idx) => {
                      const bandW = Math.max(40, ln.widthMm);
                      const bandX = frontGeom.border.x + (frontGeom.border.width - bandW) / 2;
                      return (
                        <g key={`guide-t-${idx}`}>
                          <line
                            x1={bandX}
                            y1={ln.yTopMm}
                            x2={bandX + bandW}
                            y2={ln.yTopMm}
                            stroke={css.secondaryGuide}
                            strokeWidth={0.25}
                            strokeDasharray="2,1.5"
                          />
                          <line
                            x1={bandX}
                            y1={ln.baselineMm}
                            x2={bandX + bandW}
                            y2={ln.baselineMm}
                            stroke={css.primaryGuide}
                            strokeWidth={0.35}
                          />
                          <line
                            x1={bandX}
                            y1={ln.baselineMm + 1}
                            x2={bandX + bandW}
                            y2={ln.baselineMm + 1}
                            stroke={css.secondaryGuide}
                            strokeWidth={0.25}
                            strokeDasharray="1.2,1.2"
                          />
                          <line
                            x1={bandX}
                            y1={ln.yTopMm}
                            x2={bandX}
                            y2={ln.baselineMm}
                            stroke={css.secondaryGuide}
                            strokeWidth={0.22}
                          />
                          <line
                            x1={bandX + bandW}
                            y1={ln.yTopMm}
                            x2={bandX + bandW}
                            y2={ln.baselineMm}
                            stroke={css.secondaryGuide}
                            strokeWidth={0.22}
                          />
                          {showAnnotations &&
                            ln.glyphs.map((g, gIdx) => (
                              <rect
                                key={`tp-${gIdx}`}
                                x={g.xMm}
                                y={g.yTopMm}
                                width={g.widthMm}
                                height={g.heightMm}
                                fill="none"
                                stroke={css.minorGrid}
                                strokeWidth={0.18}
                              />
                            ))}
                          {showAnnotations && (
                            <text
                              x={bandX + bandW + 2}
                              y={ln.yTopMm + 6.5}
                              fontSize={2.3}
                              fill={css.annotation}
                              fontFamily="JetBrains Mono, monospace"
                            >
                              10mm
                            </text>
                          )}
                        </g>
                      );
                    })}
                    {showAnnotations && frontGeom.titleLayout.lines[0] && (
                      <text
                        x={frontGeom.border.x + frontGeom.border.width / 2}
                        y={frontGeom.titleLayout.lines[0].yTopMm - 4}
                        textAnchor="middle"
                        fontSize={2.4}
                        fill={css.annotation}
                        fontFamily="Inter, sans-serif"
                      >
                        TITLE GUIDE: H=10mm, W=8mm, Letter gap=1mm, Word gap=8mm, Line gap=6mm
                      </text>
                    )}

                    {/* Blank Student Info Placement Bands */}
                    {frontGeom.studentBlocks.map((block, idx) => {
                      const first = block.lines[0];
                      if (!first) return null;
                      const style = idx === 0 ? FRONT_PAGE_NAME_STYLE : FRONT_PAGE_DETAIL_STYLE;
                      const bandW = Math.max(
                        52,
                        Math.min(
                          frontGeom.border.x + frontGeom.border.width - 8 - first.xMm,
                          first.widthMm + 6
                        )
                      );
                      return (
                        <g key={`guide-s-${idx}`}>
                          <line
                            x1={first.xMm}
                            y1={first.yTopMm}
                            x2={first.xMm + bandW}
                            y2={first.yTopMm}
                            stroke={css.secondaryGuide}
                            strokeWidth={0.22}
                            strokeDasharray="1.8,1.5"
                          />
                          <line
                            x1={first.xMm}
                            y1={first.baselineMm}
                            x2={first.xMm + bandW}
                            y2={first.baselineMm}
                            stroke={css.primaryGuide}
                            strokeWidth={0.32}
                          />
                          <line
                            x1={first.xMm}
                            y1={first.baselineMm + 1}
                            x2={first.xMm + bandW}
                            y2={first.baselineMm + 1}
                            stroke={css.secondaryGuide}
                            strokeWidth={0.22}
                            strokeDasharray="1,1"
                          />
                          {showAnnotations &&
                            first.glyphs.map((g, gIdx) => (
                              <rect
                                key={`sp-${idx}-${gIdx}`}
                                x={g.xMm}
                                y={g.yTopMm}
                                width={g.widthMm}
                                height={g.heightMm}
                                fill="none"
                                stroke={css.minorGrid}
                                strokeWidth={0.16}
                              />
                            ))}
                          {showAnnotations && (
                            <text
                              x={first.xMm - 2}
                              y={first.baselineMm - 0.8}
                              textAnchor="end"
                              fontSize={2.3}
                              fill={css.annotation}
                              fontFamily="Inter, sans-serif"
                            >
                              {studentSlotLabels[idx]}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </>
                )}
              </svg>
            ) : (
              /* Inside Section: Zero-Fill Light-Grey Handwriting Guide Preview */
              <div className="relative w-full h-full pb-8 bg-white">
                {/* Essential 20 mm Left Binding Margin Dashed Line */}
                <div
                  className="pointer-events-none absolute top-3 bottom-3 left-0 border-r border-dashed"
                  style={{
                    width: `${(BINDING_MARGIN_MM / A4_WIDTH_MM) * 100}%`,
                    borderColor: css.minorGrid,
                  }}
                >
                  {showAnnotations && (
                    <span
                      className="absolute top-2 left-1 text-[8px] font-mono"
                      style={{ color: css.annotation }}
                    >
                      20mm
                    </span>
                  )}
                </div>

                {/* Blank 5x4 mm Section Heading Guide Band at (20 mm, 15 mm) */}
                {headingLayout && (
                  <svg viewBox={`0 0 ${A4_WIDTH_MM} 28`} className="w-full h-auto block">
                    {showAnnotations && (
                      <text
                        x={BINDING_MARGIN_MM}
                        y={11.5}
                        fontSize={2.3}
                        fill={css.annotation}
                        fontFamily="Inter, sans-serif"
                      >
                        HEADING GUIDE: "{currentSection.title.toUpperCase()}" (20mm, 15mm | 5×4mm | 1mm underline)
                      </text>
                    )}
                    <line
                      x1={BINDING_MARGIN_MM}
                      y1={STANDARD_MARGIN_MM}
                      x2={BINDING_MARGIN_MM + Math.min(175, Math.max(60, headingLayout.maxWidthMm + 4))}
                      y2={STANDARD_MARGIN_MM}
                      stroke={css.secondaryGuide}
                      strokeWidth={0.25}
                      strokeDasharray="2,1.5"
                    />
                    <line
                      x1={BINDING_MARGIN_MM}
                      y1={STANDARD_MARGIN_MM + 5}
                      x2={BINDING_MARGIN_MM + Math.min(175, Math.max(60, headingLayout.maxWidthMm + 4))}
                      y2={STANDARD_MARGIN_MM + 5}
                      stroke={css.primaryGuide}
                      strokeWidth={0.35}
                    />
                    <line
                      x1={BINDING_MARGIN_MM}
                      y1={STANDARD_MARGIN_MM + 6}
                      x2={BINDING_MARGIN_MM + Math.min(175, Math.max(60, headingLayout.maxWidthMm + 4))}
                      y2={STANDARD_MARGIN_MM + 6}
                      stroke={css.secondaryGuide}
                      strokeWidth={0.25}
                      strokeDasharray="1.2,1.2"
                    />
                  </svg>
                )}

                {/* Section-Specific Light-Grey Blank Zones */}
                <div
                  className="text-[10px] space-y-3"
                  style={{
                    paddingLeft: `${(BINDING_MARGIN_MM / A4_WIDTH_MM) * 100}%`,
                    paddingRight: `${(STANDARD_MARGIN_MM / A4_WIDTH_MM) * 100}%`,
                    color: css.annotation,
                  }}
                >
                  {currentSection.type === 'observation-sheet' && (
                    <>
                      <div className="flex items-center gap-2">
                        {showAnnotations && <span className="text-[8.5px]">Laboratory Date:</span>}
                        <div className="flex-1 border-b" style={{ borderColor: css.primaryGuide }} />
                      </div>
                      {currentSection.data.tables.map((tbl) => (
                        <LightGreyPreviewTable
                          key={tbl.id}
                          table={tbl}
                          minRows={5}
                          css={css}
                          showAnnotations={showAnnotations}
                        />
                      ))}
                      <LightGreyRuledLines
                        count={4}
                        label="Observations & Notes:"
                        css={css}
                        showAnnotations={showAnnotations}
                      />
                    </>
                  )}

                  {currentSection.type === 'specimen-calculation' && (
                    <div className="space-y-3">
                      {Array.from({ length: Math.max(2, currentSection.data.steps.length) }).map(
                        (_, i) => (
                          <div
                            key={i}
                            className="border rounded overflow-hidden"
                            style={{ borderColor: css.border }}
                          >
                            {showAnnotations && (
                              <div
                                className="px-2 py-1 text-[8.5px] border-b"
                                style={{ borderColor: css.border }}
                              >
                                {i + 1}.{' '}
                                {currentSection.data.steps[i]?.title ||
                                  `Specimen Calculation ${i + 1}`}
                              </div>
                            )}
                            <div className="text-[8px]">
                              {[
                                'Formula',
                                'Given / Variables & Units',
                                'Substitution',
                                'Step-by-Step Working',
                                'Final Answer & Units',
                              ].map((slot, sIdx) => (
                                <div
                                  key={slot}
                                  className="px-2 py-2.5"
                                  style={{
                                    borderTop:
                                      sIdx > 0 ? `1px dashed ${css.secondaryGuide}` : undefined,
                                  }}
                                >
                                  {showAnnotations && <div>{slot}</div>}
                                  <div
                                    className="mt-2 border-b"
                                    style={{ borderColor: css.primaryGuide }}
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  )}

                  {currentSection.type === 'tabulation' &&
                    currentSection.data.tables.map((tbl) => (
                      <LightGreyPreviewTable
                        key={tbl.id}
                        table={tbl}
                        minRows={7}
                        css={css}
                        showAnnotations={showAnnotations}
                      />
                    ))}

                  {currentSection.type === 'graphs' && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        {showAnnotations && (
                          <span className="text-[8.5px]">
                            Graph Title{' '}
                            {currentSection.data.graphs[0]?.title
                              ? `(${currentSection.data.graphs[0].title})`
                              : ''}
                            :
                          </span>
                        )}
                        <div className="flex-1 border-b" style={{ borderColor: css.primaryGuide }} />
                      </div>
                      <div className="grid grid-cols-12 gap-2 text-[8px]">
                        <div
                          className="col-span-7 border p-1.5 rounded space-y-1.5"
                          style={{ borderColor: css.border }}
                        >
                          {showAnnotations && <div>SCALE (1 cm = ...)</div>}
                          <div className="border-b" style={{ borderColor: css.primaryGuide }} />
                          <div className="border-b" style={{ borderColor: css.primaryGuide }} />
                        </div>
                        <div
                          className="col-span-5 border p-1.5 rounded space-y-1.5"
                          style={{ borderColor: css.border }}
                        >
                          {showAnnotations && <div>LEGEND</div>}
                          <div className="border-b" style={{ borderColor: css.primaryGuide }} />
                          <div className="border-b" style={{ borderColor: css.primaryGuide }} />
                        </div>
                      </div>
                      {/* Light-Grey Vector Engineering Graph Grid */}
                      <svg viewBox="0 0 165 165" className="w-full h-auto bg-white">
                        {Array.from({ length: 73 }).map((_, i) => {
                          const x = 15 + i * 2;
                          const isMajor = i % 5 === 0;
                          return (
                            <line
                              key={`vx-${i}`}
                              x1={x}
                              y1={5}
                              x2={x}
                              y2={145}
                              stroke={isMajor ? css.primaryGuide : css.minorGrid}
                              strokeWidth={isMajor ? 0.35 : 0.16}
                            />
                          );
                        })}
                        {Array.from({ length: 71 }).map((_, i) => {
                          const y = 5 + i * 2;
                          const isMajor = i % 5 === 0;
                          return (
                            <line
                              key={`hy-${i}`}
                              x1={15}
                              y1={y}
                              x2={159}
                              y2={y}
                              stroke={isMajor ? css.primaryGuide : css.minorGrid}
                              strokeWidth={isMajor ? 0.35 : 0.16}
                            />
                          );
                        })}
                        <line
                          x1={15}
                          y1={145}
                          x2={161}
                          y2={145}
                          stroke={css.border}
                          strokeWidth={0.65}
                        />
                        <line
                          x1={15}
                          y1={145}
                          x2={15}
                          y2={3}
                          stroke={css.border}
                          strokeWidth={0.65}
                        />
                        {showAnnotations && (
                          <>
                            <text
                              x={87}
                              y={157}
                              textAnchor="middle"
                              fontSize={3.6}
                              fill={css.annotation}
                            >
                              X-Axis: {currentSection.data.graphs[0]?.xAxisLabel || 'Label'}{' '}
                              {currentSection.data.graphs[0]?.xAxisUnit
                                ? `(${currentSection.data.graphs[0].xAxisUnit})`
                                : ''}
                            </text>
                            <text
                              x={6}
                              y={75}
                              textAnchor="middle"
                              fontSize={3.6}
                              fill={css.annotation}
                              transform="rotate(-90 6 75)"
                            >
                              Y-Axis: {currentSection.data.graphs[0]?.yAxisLabel || 'Label'}{' '}
                              {currentSection.data.graphs[0]?.yAxisUnit
                                ? `(${currentSection.data.graphs[0].yAxisUnit})`
                                : ''}
                            </text>
                          </>
                        )}
                      </svg>
                    </div>
                  )}

                  {currentSection.type === 'calculations' && (
                    <div className="space-y-1.5">
                      {showAnnotations && (
                        <div className="text-[8.5px]">
                          5 mm light-grey working grid ({palette.blackPercent}% black):
                        </div>
                      )}
                      <div
                        className="w-full h-[380px] border"
                        style={{
                          borderColor: css.primaryGuide,
                          backgroundImage: `linear-gradient(to right, ${css.minorGrid} 1px, transparent 1px), linear-gradient(to bottom, ${css.minorGrid} 1px, transparent 1px)`,
                          backgroundSize: '14px 14px',
                        }}
                      />
                    </div>
                  )}

                  {currentSection.type === 'results' && (
                    <div className="space-y-3">
                      <LightGreyPreviewTable
                        table={{
                          id: 'res-prev',
                          title: 'Experimental vs. Theoretical Results',
                          columns: [
                            { id: 'c1', label: 'Parameter', unit: '', group: 'none', widthWeight: 2 },
                            { id: 'c2', label: 'Exp.', unit: '', group: 'none', widthWeight: 1 },
                            { id: 'c3', label: 'Theo.', unit: '', group: 'none', widthWeight: 1 },
                            { id: 'c4', label: 'Unit', unit: '', group: 'none', widthWeight: 0.8 },
                            { id: 'c5', label: '% Diff', unit: '%', group: 'none', widthWeight: 1 },
                          ],
                          rows: Array.from({ length: 5 }, () => ['', '', '', '', '']),
                        }}
                        minRows={5}
                        css={css}
                        showAnnotations={showAnnotations}
                      />
                      <LightGreyRuledLines
                        count={6}
                        label="Result Statements:"
                        css={css}
                        showAnnotations={showAnnotations}
                      />
                    </div>
                  )}

                  {currentSection.type === 'discussion' && (
                    <div className="space-y-3">
                      {Array.from({ length: Math.max(3, currentSection.data.items.length) }).map(
                        (_, i) => (
                          <LightGreyRuledLines
                            key={i}
                            count={4}
                            label={
                              currentSection.data.items[i]?.question.trim() ||
                              `Question ${i + 1}:`
                            }
                            css={css}
                            showAnnotations={showAnnotations}
                          />
                        )
                      )}
                    </div>
                  )}

                  {currentSection.type === 'references' && (
                    <div className="space-y-2.5">
                      {[1, 2, 3, 4, 5].map((num) => (
                        <div key={num} className="flex items-start gap-2">
                          {showAnnotations && (
                            <span className="font-mono text-[8.5px] mt-1">[{num}]</span>
                          )}
                          <div className="flex-1 space-y-3 pt-2">
                            <div className="border-b" style={{ borderColor: css.primaryGuide }} />
                            <div className="border-b" style={{ borderColor: css.primaryGuide }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {(currentSection.type === 'lab-sheets' ||
                    currentSection.type === 'coursework-submission' ||
                    currentSection.type === 'custom') && (
                    <LightGreyRuledLines
                      count={14}
                      label={currentSection.data.subtitle || 'Writing Guide:'}
                      css={css}
                      showAnnotations={showAnnotations}
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const LightGreyPreviewTable: React.FC<{
  table: import('../../types/report').DataTable;
  minRows: number;
  css: import('../../engine/pdf/greyPalette').GreyGuidePalette['css'];
  showAnnotations: boolean;
}> = ({ table, minRows, css, showAnnotations }) => {
  const rowCount = Math.max(minRows, table.rows.length);
  return (
    <div className="space-y-1">
      {showAnnotations && table.title && (
        <div className="text-[8.5px]" style={{ color: css.annotation }}>
          {table.title}
        </div>
      )}
      <table
        className="w-full text-[8px] border-collapse border bg-white"
        style={{ borderColor: css.border }}
      >
        <thead>
          <tr>
            {table.columns.map((c) => (
              <th
                key={c.id}
                className="border px-1 py-1 text-center font-normal"
                style={{ borderColor: css.border, color: css.annotation }}
              >
                {showAnnotations && (
                  <>
                    <div>{c.label}</div>
                    {c.unit && <div className="text-[7px]">({c.unit})</div>}
                  </>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rowCount }).map((_, rIdx) => (
            <tr key={rIdx}>
              {table.columns.map((c) => (
                <td
                  key={c.id}
                  className="border h-5"
                  style={{ borderColor: css.primaryGuide }}
                />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const LightGreyRuledLines: React.FC<{
  count: number;
  label: string;
  css: import('../../engine/pdf/greyPalette').GreyGuidePalette['css'];
  showAnnotations: boolean;
}> = ({ count, label, css, showAnnotations }) => (
  <div className="space-y-1.5">
    {showAnnotations && (
      <div className="text-[8.5px]" style={{ color: css.annotation }}>
        {label}
      </div>
    )}
    <div className="space-y-3.5 pt-1">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="border-b" style={{ borderColor: css.primaryGuide }} />
      ))}
    </div>
  </div>
);
