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
import {
  FreeformElement,
  GuideVisibilityMode,
  LabReport,
  PageLayoutConfig,
  ReportSection,
} from '../../types/report';
import { FreeformCanvasOverlay } from './FreeformCanvasOverlay';
import { ReferenceSectionPreview } from './ReferenceSectionPreview';
import { getMergeAt } from '../../utils/tableMerges';
import {
  getDefaultGraphGridConfig,
  getDefaultPageLayout,
} from '../../templates/builtInTemplates';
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
  selectedElementId?: string | null;
  onSelectElement?: (id: string | null) => void;
  onUpdateCanvasElements?: (sectionId: string, elements: FreeformElement[]) => void;
}

export const LiveA4Preview: React.FC<LiveA4PreviewProps> = ({
  report,
  activeSectionId,
  onSelectSection,
  visibilityMode: controlledMode,
  onVisibilityModeChange,
  showAnnotations: controlledAnnotations,
  onShowAnnotationsChange,
  selectedElementId = null,
  onSelectElement,
  onUpdateCanvasElements,
}) => {
  const [zoom, setZoom] = useState<number>(85);
  const [localMode, setLocalMode] = useState<GuideVisibilityMode>('normal');
  const [localAnnotations, setLocalAnnotations] = useState<boolean>(true);
  const [previewMode, setPreviewMode] = useState<'guide' | 'reference'>('guide');
  const [snapMm, setSnapMm] = useState<number>(1);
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
  const pxPerMm = pageWidthPx / A4_WIDTH_MM;

  const studentSlotLabels = [
    'Name (5×4mm)',
    'Reg. No (4×3mm)',
    'Group (4×3mm)',
    'Semester (4×3mm)',
    'Date (4×3mm)',
  ];

  const isGuideView = previewMode === 'guide';
  const isReferenceView = previewMode === 'reference';
  const frontPageMode = previewMode;
  const isFreeformSection =
    currentSection?.type === 'custom' || currentSection?.type === 'scratch';
  const currentCanvasElements: FreeformElement[] =
    currentSection && (currentSection.type === 'custom' || currentSection.type === 'scratch')
      ? currentSection.data.canvasElements ?? []
      : [];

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

        {/* Dual View Toggle (All Pages: Printable Light-Grey Guide vs Reference Placement View) */}
        <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
          <div className="inline-flex bg-slate-100 rounded-lg p-0.5 w-full">
            <button
              type="button"
              onClick={() => setPreviewMode('guide')}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors ${
                previewMode === 'guide'
                  ? 'bg-navy-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              <PenTool className="w-3.5 h-3.5" />
              Printable Light-Grey Guide
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode('reference')}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors ${
                previewMode === 'reference'
                  ? 'bg-slate-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Reference Placement View
            </button>
          </div>
        </div>

        {/* Snap-to-Grid Control for Custom & Scratch Freeform Canvas */}
        {isFreeformSection && (
          <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Drag Snap:
            </span>
            <div className="inline-flex bg-slate-100 rounded-lg p-0.5">
              {[
                { label: 'Free', value: 0 },
                { label: '1 mm', value: 1 },
                { label: '5 mm', value: 5 },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setSnapMm(opt.value)}
                  className={`px-2 py-0.5 text-[10px] font-semibold rounded-md transition-colors ${
                    snapMm === opt.value
                      ? 'bg-white text-navy-900 shadow-xs'
                      : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Lecturer Acceptance Warning Banner */}
      <div className="px-3 py-1.5 text-[10.5px] bg-amber-50/90 text-amber-950 border-b border-amber-200 flex items-center gap-1.5">
        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
        <span className="leading-tight">
          {isReferenceView
            ? 'On-Screen Reference Placement View — Preview of how your completed content fits on this A4 sheet (exported PDF stays a printable light-grey guide).'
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

                {/* Individual Cover Border Edges (Top / Right / Bottom / Left) with Custom Margin, Width & Style */}
                {(() => {
                  const fpLayout = currentSection.pageLayout;
                  const fpBorders = fpLayout?.borders ?? {
                    top: true,
                    right: true,
                    bottom: true,
                    left: true,
                  };
                  const bStroke = frontPageMode === 'reference' ? '#0f172a' : css.border;
                  const bLeft = fpLayout?.borderLeftMm ?? frontGeom.border.x;
                  const bTop = fpLayout?.borderTopMm ?? frontGeom.border.y;
                  const bRight = fpLayout?.borderRightMm ?? (A4_WIDTH_MM - (frontGeom.border.x + frontGeom.border.width));
                  const bBottom = fpLayout?.borderBottomMm ?? (A4_HEIGHT_MM - (frontGeom.border.y + frontGeom.border.height));
                  const bx1 = bLeft;
                  const bx2 = A4_WIDTH_MM - bRight;
                  const by1 = bTop;
                  const by2 = A4_HEIGHT_MM - bBottom;
                  const bWidth = fpLayout?.borderWidthMm ?? 0.4;
                  const bStyle = fpLayout?.borderStyle ?? 'solid';
                  const dash = bStyle === 'dashed' ? '3,2' : undefined;
                  const innerGap = 1.4;
                  return (
                    <g stroke={bStroke} strokeWidth={bWidth} strokeDasharray={dash}>
                      {fpBorders.top && <line x1={bx1} y1={by1} x2={bx2} y2={by1} />}
                      {fpBorders.right && <line x1={bx2} y1={by1} x2={bx2} y2={by2} />}
                      {fpBorders.bottom && <line x1={bx1} y1={by2} x2={bx2} y2={by2} />}
                      {fpBorders.left && <line x1={bx1} y1={by1} x2={bx1} y2={by2} />}
                      {bStyle === 'double' && (
                        <g strokeWidth={Math.max(0.2, bWidth * 0.65)}>
                          {fpBorders.top && <line x1={bx1 + innerGap} y1={by1 + innerGap} x2={bx2 - innerGap} y2={by1 + innerGap} />}
                          {fpBorders.right && <line x1={bx2 - innerGap} y1={by1 + innerGap} x2={bx2 - innerGap} y2={by2 - innerGap} />}
                          {fpBorders.bottom && <line x1={bx1 + innerGap} y1={by2 - innerGap} x2={bx2 - innerGap} y2={by2 - innerGap} />}
                          {fpBorders.left && <line x1={bx1 + innerGap} y1={by1 + innerGap} x2={bx1 + innerGap} y2={by2 - innerGap} />}
                        </g>
                      )}
                    </g>
                  );
                })()}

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
              (() => {
                const insideLayout =
                  currentSection.pageLayout ?? getDefaultPageLayout(currentSection.type);
                const borders = insideLayout.borders;
                return (
              <div
                className="relative w-full pb-8 bg-white"
                style={{
                  minHeight: `${pageHeightPx}px`,
                  height: isFreeformSection ? `${pageHeightPx}px` : undefined,
                }}
              >
                {/* Optional Per-Edge Inside Page Borders (Custom Margin, Thickness & Style) */}
                {(borders.top || borders.right || borders.bottom || borders.left) && (() => {
                  const bTop = insideLayout.borderTopMm ?? STANDARD_MARGIN_MM - 3;
                  const bRight = insideLayout.borderRightMm ?? STANDARD_MARGIN_MM;
                  const bBottom = insideLayout.borderBottomMm ?? STANDARD_MARGIN_MM;
                  const bLeft = insideLayout.borderLeftMm ?? BINDING_MARGIN_MM;
                  const bWidthPx = Math.max(1, (insideLayout.borderWidthMm ?? 0.4) * pxPerMm);
                  const bStyle = insideLayout.borderStyle ?? 'solid';
                  const cssStyle = bStyle === 'double' ? 'double' : bStyle;
                  const effWidthPx = bStyle === 'double' ? Math.max(3, bWidthPx * 2.5) : bWidthPx;
                  const bColor = isReferenceView ? '#0f172a' : css.border;
                  return (
                    <div
                      className="pointer-events-none absolute"
                      style={{
                        left: `${(bLeft / A4_WIDTH_MM) * 100}%`,
                        right: `${(bRight / A4_WIDTH_MM) * 100}%`,
                        top: `${(bTop / A4_HEIGHT_MM) * 100}%`,
                        bottom: `${(bBottom / A4_HEIGHT_MM) * 100}%`,
                        borderTop: borders.top ? `${effWidthPx}px ${cssStyle} ${bColor}` : 'none',
                        borderRight: borders.right ? `${effWidthPx}px ${cssStyle} ${bColor}` : 'none',
                        borderBottom: borders.bottom ? `${effWidthPx}px ${cssStyle} ${bColor}` : 'none',
                        borderLeft: borders.left ? `${effWidthPx}px ${cssStyle} ${bColor}` : 'none',
                      }}
                    />
                  );
                })()}

                {/* Essential 20 mm Left Binding Margin Dashed Line */}
                {!borders.left && (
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
                )}

                {/* Blank 5x4 mm Section Heading Guide Band at (20 mm, 15 mm) */}
                {insideLayout.showHeading && headingLayout ? (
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
                      stroke={isReferenceView ? '#0f172a' : css.secondaryGuide}
                      strokeWidth={isReferenceView ? 0.35 : 0.25}
                      strokeDasharray={isReferenceView ? undefined : '1.2,1.2'}
                    />
                    {isReferenceView && (
                      <SvgLettering
                        layout={headingLayout}
                        color="#0f172a"
                        showGlyphBoxes={false}
                      />
                    )}
                  </svg>
                ) : (
                  <div className="h-6" />
                )}

                {/* Section-Specific Content (Reference Placement View vs Light-Grey Blank Zones) */}
                <div
                  className="text-[10px] space-y-3"
                  style={{
                    paddingLeft: `${(BINDING_MARGIN_MM / A4_WIDTH_MM) * 100}%`,
                    paddingRight: `${(STANDARD_MARGIN_MM / A4_WIDTH_MM) * 100}%`,
                    color: isReferenceView ? '#0f172a' : css.annotation,
                  }}
                >
                  {isReferenceView ? (
                    <ReferenceSectionPreview
                      section={currentSection}
                      labDate={report.labDate}
                    />
                  ) : (
                    <>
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

                  {currentSection.type === 'specimen-calculation' &&
                    (insideLayout.sheetPattern !== 'boxes' &&
                    insideLayout.sheetPattern !== 'default' ? (
                      <CustomSheetPatternPreview
                        layout={insideLayout}
                        css={css}
                        showAnnotations={showAnnotations}
                      />
                    ) : (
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
                    ))}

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

                  {currentSection.type === 'graphs' &&
                    (() => {
                      const g0 = currentSection.data.graphs[0];
                      const gCfg = g0?.gridConfig ?? getDefaultGraphGridConfig();
                      const sq = Math.max(4, Math.min(25, gCfg.squareSizeMm || 10));
                      const gLeft = gCfg.showAxes ? 14 : 2;
                      const effX = Math.min(gCfg.squaresX, Math.floor((173 - gLeft) / sq));
                      const effY = Math.min(gCfg.squaresY, Math.floor(175 / sq));
                      const gW = effX * sq;
                      const gH = effY * sq;
                      const subs = Math.max(1, Math.min(10, gCfg.subdivisions || 5));
                      const vbW = gLeft + gW + 6;
                      const vbH = gH + (gCfg.showAxes ? 18 : 6);
                      return (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            {showAnnotations && (
                              <span className="text-[8.5px]">
                                Graph Title {g0?.title ? `(${g0.title})` : ''}:
                              </span>
                            )}
                            <div className="flex-1 border-b" style={{ borderColor: css.primaryGuide }} />
                          </div>
                          {(gCfg.showScaleBox || gCfg.showLegendBox) && (
                            <div className="grid grid-cols-12 gap-2 text-[8px]">
                              {gCfg.showScaleBox && (
                                <div
                                  className={`${
                                    gCfg.showLegendBox ? 'col-span-7' : 'col-span-12'
                                  } border p-1.5 rounded space-y-1.5`}
                                  style={{ borderColor: css.border }}
                                >
                                  {showAnnotations && (
                                    <div>SCALE (1 sq = {gCfg.squareSizeMm} mm)</div>
                                  )}
                                  <div className="border-b" style={{ borderColor: css.primaryGuide }} />
                                  <div className="border-b" style={{ borderColor: css.primaryGuide }} />
                                </div>
                              )}
                              {gCfg.showLegendBox && (
                                <div
                                  className={`${
                                    gCfg.showScaleBox ? 'col-span-5' : 'col-span-12'
                                  } border p-1.5 rounded space-y-1.5`}
                                  style={{ borderColor: css.border }}
                                >
                                  {showAnnotations && <div>LEGEND</div>}
                                  <div className="border-b" style={{ borderColor: css.primaryGuide }} />
                                  <div className="border-b" style={{ borderColor: css.primaryGuide }} />
                                </div>
                              )}
                            </div>
                          )}
                          <svg viewBox={`0 0 ${vbW} ${vbH}`} className="w-full h-auto bg-white">
                            {Array.from({ length: effX * subs + 1 }).map((_, i) => {
                              const x = gLeft + (i * sq) / subs;
                              const isMajor = i % subs === 0;
                              return (
                                <line
                                  key={`vx-${i}`}
                                  x1={x}
                                  y1={3}
                                  x2={x}
                                  y2={3 + gH}
                                  stroke={isMajor ? css.primaryGuide : css.minorGrid}
                                  strokeWidth={isMajor ? 0.35 : 0.16}
                                />
                              );
                            })}
                            {Array.from({ length: effY * subs + 1 }).map((_, j) => {
                              const y = 3 + (j * sq) / subs;
                              const isMajor = j % subs === 0;
                              return (
                                <line
                                  key={`hy-${j}`}
                                  x1={gLeft}
                                  y1={y}
                                  x2={gLeft + gW}
                                  y2={y}
                                  stroke={isMajor ? css.primaryGuide : css.minorGrid}
                                  strokeWidth={isMajor ? 0.35 : 0.16}
                                />
                              );
                            })}
                            {gCfg.showAxes && (
                              <>
                                <line
                                  x1={gLeft}
                                  y1={3 + gH}
                                  x2={gLeft + gW + 2}
                                  y2={3 + gH}
                                  stroke={css.border}
                                  strokeWidth={0.65}
                                />
                                <line
                                  x1={gLeft}
                                  y1={3 + gH}
                                  x2={gLeft}
                                  y2={1}
                                  stroke={css.border}
                                  strokeWidth={0.65}
                                />
                                {showAnnotations && (
                                  <>
                                    <text
                                      x={gLeft + gW / 2}
                                      y={3 + gH + 9}
                                      textAnchor="middle"
                                      fontSize={3.4}
                                      fill={css.annotation}
                                    >
                                      X-Axis: {g0?.xAxisLabel || 'Label'}{' '}
                                      {g0?.xAxisUnit ? `(${g0.xAxisUnit})` : ''}
                                    </text>
                                    <text
                                      x={5}
                                      y={3 + gH / 2}
                                      textAnchor="middle"
                                      fontSize={3.4}
                                      fill={css.annotation}
                                      transform={`rotate(-90 5 ${3 + gH / 2})`}
                                    >
                                      Y-Axis: {g0?.yAxisLabel || 'Label'}{' '}
                                      {g0?.yAxisUnit ? `(${g0.yAxisUnit})` : ''}
                                    </text>
                                  </>
                                )}
                              </>
                            )}
                          </svg>
                        </div>
                      );
                    })()}

                  {currentSection.type === 'calculations' && (
                    <CustomSheetPatternPreview
                      layout={{
                        ...insideLayout,
                        sheetPattern:
                          insideLayout.sheetPattern === 'default'
                            ? 'squares'
                            : insideLayout.sheetPattern,
                      }}
                      css={css}
                      showAnnotations={showAnnotations}
                    />
                  )}

                  {currentSection.type === 'results' &&
                    (insideLayout.sheetPattern !== 'default' ? (
                      <CustomSheetPatternPreview
                        layout={insideLayout}
                        css={css}
                        showAnnotations={showAnnotations}
                      />
                    ) : (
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
                    ))}

                  {currentSection.type === 'discussion' &&
                    (insideLayout.sheetPattern !== 'default' ? (
                      <CustomSheetPatternPreview
                        layout={insideLayout}
                        css={css}
                        showAnnotations={showAnnotations}
                      />
                    ) : (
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
                    ))}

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

                  {currentSection.type === 'scratch' && (
                    <CustomSheetPatternPreview
                      pattern={
                        insideLayout.sheetPattern === 'default'
                          ? 'ruled'
                          : insideLayout.sheetPattern
                      }
                      layout={insideLayout}
                      css={css}
                      showAnnotations={showAnnotations}
                      pxPerMm={pxPerMm}
                      label={currentSection.data.notes || currentSection.title || 'Scratch / Rough Work'}
                    />
                  )}

                  {(currentSection.type === 'lab-sheets' ||
                    currentSection.type === 'coursework-submission' ||
                    currentSection.type === 'custom') &&
                    (insideLayout.sheetPattern !== 'default' ? (
                      <CustomSheetPatternPreview
                        pattern={insideLayout.sheetPattern}
                        layout={insideLayout}
                        css={css}
                        showAnnotations={showAnnotations}
                        pxPerMm={pxPerMm}
                        label={currentSection.data.subtitle || currentSection.title}
                      />
                    ) : (
                      <LightGreyRuledLines
                        count={26}
                        label={currentSection.data.subtitle || 'Writing Guide:'}
                        css={css}
                        showAnnotations={showAnnotations}
                        pxPerMm={pxPerMm}
                      />
                    ))}
                    </>
                  )}
                </div>

                {/* Interactive Movable Freeform Elements Overlay (Custom & Scratch Sections) */}
                {isFreeformSection && currentCanvasElements.length > 0 && (
                  <FreeformCanvasOverlay
                    elements={currentCanvasElements}
                    selectedElementId={selectedElementId}
                    onSelectElement={(id) => onSelectElement?.(id)}
                    onChange={(next) => onUpdateCanvasElements?.(currentSection.id, next)}
                    css={css}
                    isReferenceView={isReferenceView}
                    showAnnotations={showAnnotations}
                    snapMm={snapMm}
                  />
                )}
              </div>
              );
              })()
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
  const merges = table.merges ?? [];
  const totalWeight = table.columns.reduce((sum, c) => sum + Math.max(0.5, c.widthWeight || 1), 0);
  return (
    <div className="space-y-1">
      {showAnnotations && table.title && (
        <div className="text-[8.5px]" style={{ color: css.annotation }}>
          {table.title}
        </div>
      )}
      <table
        className="w-full table-fixed text-[8px] border-collapse border bg-white"
        style={{ borderColor: css.border }}
      >
        <colgroup>
          {table.columns.map((c) => (
            <col
              key={c.id}
              style={{
                width: `${(Math.max(0.5, c.widthWeight || 1) / (totalWeight || 1)) * 100}%`,
              }}
            />
          ))}
        </colgroup>
        <tbody>
          <tr>
            {table.columns.map((c, ci) => {
              const st = getMergeAt(merges, 0, ci);
              if (st.type === 'covered') return null;
              const colSpan = st.type === 'anchor' ? st.merge.colSpan : 1;
              const rowSpan = st.type === 'anchor' ? st.merge.rowSpan : 1;
              return (
              <th
                key={c.id}
                colSpan={colSpan}
                rowSpan={rowSpan}
                className="border px-1 py-1 text-center font-normal align-middle"
                style={{ borderColor: css.border, color: css.annotation }}
              >
                {showAnnotations && (
                  <>
                    <div>{c.label}</div>
                    {c.unit && <div className="text-[7px]">({c.unit})</div>}
                  </>
                )}
              </th>
              );
            })}
          </tr>
          {Array.from({ length: rowCount }).map((_, rIdx) => (
            <tr key={rIdx}>
              {table.columns.map((c, ci) => {
                const st = getMergeAt(merges, rIdx + 1, ci);
                if (st.type === 'covered') return null;
                const colSpan = st.type === 'anchor' ? st.merge.colSpan : 1;
                const rowSpan = st.type === 'anchor' ? st.merge.rowSpan : 1;
                return (
                <td
                  key={c.id}
                  colSpan={colSpan}
                  rowSpan={rowSpan}
                  className="border h-5"
                  style={{ borderColor: css.primaryGuide }}
                />
                );
              })}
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
  pxPerMm?: number;
}> = ({ count, label, css, showAnnotations, pxPerMm = 2.26 }) => {
  const rowHeightPx = Math.max(10, 8.5 * pxPerMm);
  return (
    <div className="space-y-1">
      {showAnnotations && (
        <div className="text-[8.5px]" style={{ color: css.annotation }}>
          {label}
        </div>
      )}
      <div className="pt-0.5">
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            className="border-b"
            style={{ borderColor: css.primaryGuide, height: `${rowHeightPx}px` }}
          />
        ))}
      </div>
    </div>
  );
};

const CustomSheetPatternPreview: React.FC<{
  pattern?: import('../../types/report').SheetPattern;
  layout: import('../../types/report').PageLayoutConfig;
  css: import('../../engine/pdf/greyPalette').GreyGuidePalette['css'];
  showAnnotations: boolean;
  pxPerMm?: number;
  label?: string;
}> = ({ pattern: patternProp, layout, css, showAnnotations, pxPerMm = 2.26, label }) => {
  const pattern = patternProp ?? layout.sheetPattern;
  const availWidthMm = A4_WIDTH_MM - BINDING_MARGIN_MM - STANDARD_MARGIN_MM; // 175 mm
  const availHeightMm = A4_HEIGHT_MM - (layout.showHeading ? 28 : 16) - STANDARD_MARGIN_MM; // ~254 mm

  if (pattern === 'blank') {
    return (
      <div className="flex flex-col justify-between" style={{ minHeight: `${availHeightMm * pxPerMm}px` }}>
        {showAnnotations && (
          <div className="text-[8.5px]" style={{ color: css.annotation }}>
            {label || 'Blank Sheet (no ruling lines)'}
          </div>
        )}
      </div>
    );
  }

  if (pattern === 'ruled') {
    const spacingMm = Math.max(4, layout.ruleSpacingMm || 8.5);
    const maxFittingRows = Math.max(4, Math.floor((availHeightMm - 6) / spacingMm));
    const rows =
      layout.ruledRows && layout.ruledRows > 0
        ? Math.min(45, layout.ruledRows)
        : maxFittingRows;
    const spacingPx = spacingMm * pxPerMm;
    return (
      <div className="space-y-1">
        {showAnnotations && label && (
          <div className="text-[8.5px]" style={{ color: css.annotation }}>
            {label} · {rows} ruled rows ({spacingMm} mm)
          </div>
        )}
        <div className="pt-0.5">
          {Array.from({ length: rows }).map((_, i) => (
            <div
              key={i}
              className="border-b"
              style={{ borderColor: css.primaryGuide, height: `${spacingPx}px` }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (pattern === 'squares') {
    const sqMm = Math.max(2, layout.squareSizeMm || 5);
    const autoCols = Math.max(4, Math.floor(availWidthMm / sqMm));
    const autoRows = Math.max(4, Math.floor((availHeightMm - 6) / sqMm));
    const cols =
      layout.gridCols && layout.gridCols > 0 ? Math.min(autoCols, layout.gridCols) : autoCols;
    const rows =
      layout.gridRows && layout.gridRows > 0 ? Math.min(autoRows, layout.gridRows) : autoRows;
    const totalWMm = cols * sqMm;
    const totalHMm = rows * sqMm;
    return (
      <div className="space-y-1">
        {showAnnotations && (
          <div className="text-[8.5px]" style={{ color: css.annotation }}>
            {label ? `${label} · ` : ''}
            {cols}×{rows} squares ({sqMm} mm)
          </div>
        )}
        <div className="overflow-hidden">
          <svg
            viewBox={`0 0 ${totalWMm} ${totalHMm}`}
            style={{ width: `${totalWMm * pxPerMm}px`, height: `${totalHMm * pxPerMm}px` }}
            className="max-w-full block"
          >
            {Array.from({ length: cols + 1 }).map((_, c) => (
              <line
                key={`v-${c}`}
                x1={c * sqMm}
                y1={0}
                x2={c * sqMm}
                y2={totalHMm}
                stroke={c % 5 === 0 ? css.secondaryGuide : css.minorGrid}
                strokeWidth={c % 5 === 0 ? 0.35 : 0.18}
              />
            ))}
            {Array.from({ length: rows + 1 }).map((_, r) => (
              <line
                key={`h-${r}`}
                x1={0}
                y1={r * sqMm}
                x2={totalWMm}
                y2={r * sqMm}
                stroke={r % 5 === 0 ? css.secondaryGuide : css.minorGrid}
                strokeWidth={r % 5 === 0 ? 0.35 : 0.18}
              />
            ))}
          </svg>
        </div>
      </div>
    );
  }

  if (pattern === 'dots') {
    const sqMm = Math.max(2, layout.squareSizeMm || 5);
    const autoCols = Math.max(4, Math.floor(availWidthMm / sqMm));
    const autoRows = Math.max(4, Math.floor((availHeightMm - 6) / sqMm));
    const cols =
      layout.gridCols && layout.gridCols > 0 ? Math.min(autoCols, layout.gridCols) : autoCols;
    const rows =
      layout.gridRows && layout.gridRows > 0 ? Math.min(autoRows, layout.gridRows) : autoRows;
    const totalWMm = cols * sqMm;
    const totalHMm = rows * sqMm;
    return (
      <div className="space-y-1">
        {showAnnotations && (
          <div className="text-[8.5px]" style={{ color: css.annotation }}>
            {label ? `${label} · ` : ''}
            {cols}×{rows} dot grid ({sqMm} mm)
          </div>
        )}
        <div className="overflow-hidden">
          <svg
            viewBox={`0 0 ${totalWMm} ${totalHMm}`}
            style={{ width: `${totalWMm * pxPerMm}px`, height: `${totalHMm * pxPerMm}px` }}
            className="max-w-full block"
          >
            {Array.from({ length: rows + 1 }).map((_, r) =>
              Array.from({ length: cols + 1 }).map((__, c) => (
                <circle
                  key={`d-${r}-${c}`}
                  cx={c * sqMm}
                  cy={r * sqMm}
                  r={0.38}
                  fill={css.primaryGuide}
                />
              )),
            )}
          </svg>
        </div>
      </div>
    );
  }

  return (
    <LightGreyRuledLines
      count={26}
      label={label || 'Writing Guide:'}
      css={css}
      showAnnotations={showAnnotations}
      pxPerMm={pxPerMm}
    />
  );
};
