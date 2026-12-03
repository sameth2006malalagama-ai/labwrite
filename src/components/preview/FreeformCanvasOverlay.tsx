import React, { useRef, useState } from 'react';
import { Move, RotateCw, Trash2 } from 'lucide-react';
import { FreeformElement } from '../../types/report';
import {
  A4_HEIGHT_MM,
  A4_WIDTH_MM,
  computeVariedLetteringBoxLayout,
  LetteringStyleSpec,
} from '../../engine/lettering/layout';
import { SvgLettering } from '../../engine/lettering/svgRenderer';
import { GreyGuidePalette } from '../../engine/pdf/greyPalette';
import { getMergeAt } from '../../utils/tableMerges';
import { renderSvgDrawingStroke } from '../editor/sections/DrawingPadEditor';

interface FreeformCanvasOverlayProps {
  elements: FreeformElement[];
  selectedElementId: string | null;
  onSelectElement: (id: string | null) => void;
  onChange: (elements: FreeformElement[]) => void;
  css: GreyGuidePalette['css'];
  isReferenceView: boolean;
  showAnnotations: boolean;
  snapMm?: number;
}

export const FreeformCanvasOverlay: React.FC<FreeformCanvasOverlayProps> = ({
  elements,
  selectedElementId,
  onSelectElement,
  onChange,
  css,
  isReferenceView,
  showAnnotations,
  snapMm = 1,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dragState, setDragState] = useState<{
    id: string;
    mode: 'move' | 'resize' | 'rotate';
    startClientX: number;
    startClientY: number;
    origXMm: number;
    origYMm: number;
    origWMm: number;
    origHMm: number;
    centerClientX: number;
    centerClientY: number;
  } | null>(null);

  const snap = (val: number) => (snapMm > 0 ? Math.round(val / snapMm) * snapMm : val);

  const handlePointerDown = (
    e: React.PointerEvent,
    el: FreeformElement,
    mode: 'move' | 'resize' | 'rotate'
  ) => {
    e.stopPropagation();
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    onSelectElement(el.id);

    let centerClientX = 0;
    let centerClientY = 0;
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      centerClientX = rect.left + ((el.xMm + el.widthMm / 2) / A4_WIDTH_MM) * rect.width;
      centerClientY = rect.top + ((el.yMm + el.heightMm / 2) / A4_HEIGHT_MM) * rect.height;
    }

    setDragState({
      id: el.id,
      mode,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origXMm: el.xMm,
      origYMm: el.yMm,
      origWMm: el.widthMm,
      origHMm: el.heightMm,
      centerClientX,
      centerClientY,
    });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragState || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const dxMm = ((e.clientX - dragState.startClientX) / rect.width) * A4_WIDTH_MM;
    const dyMm = ((e.clientY - dragState.startClientY) / rect.height) * A4_HEIGHT_MM;

    onChange(
      elements.map((el) => {
        if (el.id !== dragState.id) return el;
        if (dragState.mode === 'rotate') {
          const rawDeg =
            (Math.atan2(e.clientY - dragState.centerClientY, e.clientX - dragState.centerClientX) *
              180) /
              Math.PI +
            90;
          const normDeg = ((rawDeg % 360) + 360) % 360;
          const stepDeg = e.shiftKey ? 15 : snapMm >= 5 ? 5 : 1;
          const snappedDeg = (Math.round(normDeg / stepDeg) * stepDeg) % 360;
          return { ...el, rotationDeg: snappedDeg };
        }
        if (dragState.mode === 'move') {
          const nextX = Math.max(0, Math.min(A4_WIDTH_MM - el.widthMm, snap(dragState.origXMm + dxMm)));
          const nextY = Math.max(0, Math.min(A4_HEIGHT_MM - el.heightMm, snap(dragState.origYMm + dyMm)));
          return { ...el, xMm: nextX, yMm: nextY };
        }
        // resize (project delta onto element's local rotated axes)
        const rad = ((el.rotationDeg ?? 0) * Math.PI) / 180;
        const localDx = dxMm * Math.cos(rad) + dyMm * Math.sin(rad);
        const localDy = -dxMm * Math.sin(rad) + dyMm * Math.cos(rad);
        const nextW = Math.max(12, Math.min(A4_WIDTH_MM - el.xMm, snap(dragState.origWMm + localDx)));
        const nextH = Math.max(8, Math.min(A4_HEIGHT_MM - el.yMm, snap(dragState.origHMm + localDy)));
        if (el.kind === 'square-grid') {
          const cols = Math.max(2, Math.round(nextW / el.squareSizeMm));
          const rows = Math.max(2, Math.round(nextH / el.squareSizeMm));
          return {
            ...el,
            cols,
            rows,
            widthMm: cols * el.squareSizeMm,
            heightMm: rows * el.squareSizeMm,
          };
        }
        if (el.kind === 'graph') {
          const sq = el.gridConfig.squareSizeMm;
          const squaresX = Math.max(2, Math.round(nextW / sq));
          const squaresY = Math.max(2, Math.round(nextH / sq));
          return {
            ...el,
            gridConfig: { ...el.gridConfig, squaresX, squaresY },
            widthMm: squaresX * sq,
            heightMm: squaresY * sq,
          };
        }
        return { ...el, widthMm: nextW, heightMm: nextH };
      })
    );
  };

  const handlePointerUp = () => {
    setDragState(null);
  };

  const strokePrimary = isReferenceView ? '#1e293b' : css.primaryGuide;
  const strokeSecondary = isReferenceView ? '#64748b' : css.secondaryGuide;
  const strokeMinor = isReferenceView ? '#cbd5e1' : css.minorGrid;
  const strokeBorder = isReferenceView ? '#0f172a' : css.border;
  const textColor = isReferenceView ? '#0f172a' : css.annotation;

  return (
    <div
      ref={containerRef}
      onClick={() => onSelectElement(null)}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className="absolute inset-0 z-10 select-none"
      style={{ pointerEvents: elements.length > 0 ? 'auto' : 'none' }}
    >
      {elements.map((el) => {
        const isSelected = selectedElementId === el.id;
        const rotDeg = el.rotationDeg ?? 0;
        return (
          <div
            key={el.id}
            onPointerDown={(e) => handlePointerDown(e, el, 'move')}
            onClick={(e) => {
              e.stopPropagation();
              onSelectElement(el.id);
            }}
            style={{
              left: `${(el.xMm / A4_WIDTH_MM) * 100}%`,
              top: `${(el.yMm / A4_HEIGHT_MM) * 100}%`,
              width: `${(el.widthMm / A4_WIDTH_MM) * 100}%`,
              height: `${(el.heightMm / A4_HEIGHT_MM) * 100}%`,
              transform: rotDeg ? `rotate(${rotDeg}deg)` : undefined,
              transformOrigin: 'center center',
            }}
            className={`absolute group cursor-move transition-shadow ${
              isSelected
                ? 'ring-2 ring-sky-500 bg-sky-50/10 z-20'
                : 'hover:ring-1 hover:ring-sky-400/70'
            }`}
          >
            {/* Interactive Top-Center Rotate Handle */}
            {isSelected && (
              <div
                onPointerDown={(e) => handlePointerDown(e, el, 'rotate')}
                title="Drag to rotate (hold Shift for 15° steps)"
                className="absolute -top-7 left-1/2 -translate-x-1/2 flex flex-col items-center cursor-grab active:cursor-grabbing z-30"
              >
                <div className="w-4.5 h-4.5 rounded-full bg-sky-600 text-white border border-white shadow-sm flex items-center justify-center hover:bg-sky-700">
                  <RotateCw className="w-2.5 h-2.5" />
                </div>
                <div className="w-px h-2.5 bg-sky-500" />
              </div>
            )}

            {/* Floating Mini Toolbar when selected */}
            {isSelected && (
              <div
                onPointerDown={(e) => e.stopPropagation()}
                className="absolute -bottom-6 left-0 flex items-center gap-1 bg-navy-950 text-white text-[9px] font-mono px-1.5 py-0.5 rounded shadow-md whitespace-nowrap z-30"
              >
                <Move className="w-2.5 h-2.5 text-sky-400" />
                <span>
                  {Math.round(el.xMm)},{Math.round(el.yMm)}mm · {Math.round(el.widthMm)}×
                  {Math.round(el.heightMm)}mm{rotDeg ? ` · ${Math.round(rotDeg)}°` : ''}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onChange(elements.filter((item) => item.id !== el.id));
                    onSelectElement(null);
                  }}
                  className="ml-1 text-red-300 hover:text-red-100"
                  title="Delete"
                >
                  <Trash2 className="w-2.5 h-2.5" />
                </button>
              </div>
            )}

            {/* Element Visual Content in exact mm SVG coordinates */}
            <svg
              viewBox={`0 0 ${el.widthMm} ${el.heightMm}`}
              className="w-full h-full block overflow-visible"
              preserveAspectRatio="none"
            >
              {el.kind === 'lettering-box' && (() => {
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
                const padMm = el.showOuterBox ? 2.5 : 0;
                const layout = computeVariedLetteringBoxLayout({
                  text: (el.text || 'TEXT').toUpperCase(),
                  originXMm: 0,
                  originYMm: 0,
                  boxWidthMm: el.widthMm,
                  boxHeightMm: el.heightMm,
                  padMm,
                  align: el.align,
                  verticalAlign: el.verticalAlign ?? 'middle',
                  baseStyle: style,
                  lineStyles: el.lineStyles,
                });
                const renderLetters = isReferenceView || el.showTextInPdf;
                return (
                  <g>
                    {el.showOuterBox && (
                      <rect
                        x={0}
                        y={0}
                        width={el.widthMm}
                        height={el.heightMm}
                        fill="none"
                        stroke={strokeBorder}
                        strokeWidth={0.35}
                      />
                    )}
                    {layout.lines.map((line, li) => (
                      <g key={li}>
                        {el.showLetterBoxes && (
                          <>
                            <line
                              x1={line.xMm}
                              y1={line.yTopMm}
                              x2={line.xMm + Math.max(line.widthMm, 8)}
                              y2={line.yTopMm}
                              stroke={strokeSecondary}
                              strokeWidth={0.18}
                              strokeDasharray="1.5,1"
                            />
                            <line
                              x1={line.xMm}
                              y1={line.baselineMm}
                              x2={line.xMm + Math.max(line.widthMm, 8)}
                              y2={line.baselineMm}
                              stroke={strokePrimary}
                              strokeWidth={0.22}
                            />
                            {line.glyphs.map((g, gi) => (
                              <rect
                                key={gi}
                                x={g.xMm}
                                y={g.yTopMm}
                                width={g.widthMm}
                                height={g.heightMm}
                                fill="none"
                                stroke={strokeMinor}
                                strokeWidth={0.18}
                              />
                            ))}
                          </>
                        )}
                        {el.underline && (
                          <line
                            x1={line.xMm}
                            y1={line.baselineMm + 1}
                            x2={line.xMm + Math.max(line.widthMm, 8)}
                            y2={line.baselineMm + 1}
                            stroke={renderLetters ? strokeBorder : strokeSecondary}
                            strokeWidth={0.25}
                          />
                        )}
                      </g>
                    ))}
                    {renderLetters && (
                      <SvgLettering
                        layout={layout}
                        color={isReferenceView ? '#0f172a' : css.primaryGuide}
                        showGlyphBoxes={false}
                      />
                    )}
                  </g>
                );
              })()}

              {el.kind === 'square-grid' && (() => {
                const w = el.cols * el.squareSizeMm;
                const h = el.rows * el.squareSizeMm;
                return (
                  <g>
                    {Array.from({ length: el.cols + 1 }).map((_, c) => {
                      const isMajor = el.majorEvery > 0 && c % el.majorEvery === 0;
                      return (
                        <line
                          key={`vc-${c}`}
                          x1={c * el.squareSizeMm}
                          y1={0}
                          x2={c * el.squareSizeMm}
                          y2={h}
                          stroke={isMajor ? strokePrimary : strokeMinor}
                          strokeWidth={isMajor ? 0.3 : 0.16}
                        />
                      );
                    })}
                    {Array.from({ length: el.rows + 1 }).map((_, r) => {
                      const isMajor = el.majorEvery > 0 && r % el.majorEvery === 0;
                      return (
                        <line
                          key={`hr-${r}`}
                          x1={0}
                          y1={r * el.squareSizeMm}
                          x2={w}
                          y2={r * el.squareSizeMm}
                          stroke={isMajor ? strokePrimary : strokeMinor}
                          strokeWidth={isMajor ? 0.3 : 0.16}
                        />
                      );
                    })}
                  </g>
                );
              })()}

              {el.kind === 'graph' && (() => {
                const gc = el.gridConfig;
                const w = gc.squaresX * gc.squareSizeMm;
                const h = gc.squaresY * gc.squareSizeMm;
                const sub = Math.max(1, gc.subdivisions);
                const subStep = gc.squareSizeMm / sub;
                return (
                  <g>
                    {sub > 1 &&
                      Array.from({ length: gc.squaresX * sub + 1 }).map((_, i) =>
                        i % sub === 0 ? null : (
                          <line
                            key={`sx-${i}`}
                            x1={i * subStep}
                            y1={0}
                            x2={i * subStep}
                            y2={h}
                            stroke={strokeMinor}
                            strokeWidth={0.12}
                          />
                        )
                      )}
                    {sub > 1 &&
                      Array.from({ length: gc.squaresY * sub + 1 }).map((_, i) =>
                        i % sub === 0 ? null : (
                          <line
                            key={`sy-${i}`}
                            x1={0}
                            y1={i * subStep}
                            x2={w}
                            y2={i * subStep}
                            stroke={strokeMinor}
                            strokeWidth={0.12}
                          />
                        )
                      )}
                    {Array.from({ length: gc.squaresX + 1 }).map((_, c) => (
                      <line
                        key={`gx-${c}`}
                        x1={c * gc.squareSizeMm}
                        y1={0}
                        x2={c * gc.squareSizeMm}
                        y2={h}
                        stroke={strokeSecondary}
                        strokeWidth={0.28}
                      />
                    ))}
                    {Array.from({ length: gc.squaresY + 1 }).map((_, r) => (
                      <line
                        key={`gy-${r}`}
                        x1={0}
                        y1={r * gc.squareSizeMm}
                        x2={w}
                        y2={r * gc.squareSizeMm}
                        stroke={strokeSecondary}
                        strokeWidth={0.28}
                      />
                    ))}
                    <rect
                      x={0}
                      y={0}
                      width={w}
                      height={h}
                      fill="none"
                      stroke={strokeBorder}
                      strokeWidth={0.35}
                    />
                    {gc.showAxes && (
                      <>
                        <line
                          x1={0}
                          y1={h}
                          x2={w}
                          y2={h}
                          stroke={strokeBorder}
                          strokeWidth={0.55}
                        />
                        <line
                          x1={0}
                          y1={0}
                          x2={0}
                          y2={h}
                          stroke={strokeBorder}
                          strokeWidth={0.55}
                        />
                      </>
                    )}
                    {gc.showScaleBox && w >= 45 && h >= 25 && (
                      <g>
                        <rect
                          x={w - 40}
                          y={3}
                          width={37}
                          height={14}
                          fill="#ffffff"
                          fillOpacity={0.85}
                          stroke={strokePrimary}
                          strokeWidth={0.25}
                        />
                        <text
                          x={w - 38}
                          y={7.5}
                          fontSize={2.4}
                          fill={textColor}
                          fontFamily="Inter, sans-serif"
                        >
                          SCALE:
                        </text>
                        <text
                          x={w - 38}
                          y={11.5}
                          fontSize={2.1}
                          fill={textColor}
                          fontFamily="Inter, sans-serif"
                        >
                          X: 1 sq = ___
                        </text>
                        <text
                          x={w - 38}
                          y={15}
                          fontSize={2.1}
                          fill={textColor}
                          fontFamily="Inter, sans-serif"
                        >
                          Y: 1 sq = ___
                        </text>
                      </g>
                    )}
                    {(showAnnotations || isReferenceView) && el.title && (
                      <text
                        x={w / 2}
                        y={-2}
                        textAnchor="middle"
                        fontSize={3}
                        fontWeight={600}
                        fill={textColor}
                        fontFamily="Inter, sans-serif"
                      >
                        {el.title}
                      </text>
                    )}
                    {(showAnnotations || isReferenceView) && el.xAxisLabel && (
                      <text
                        x={w / 2}
                        y={h + 4.5}
                        textAnchor="middle"
                        fontSize={2.6}
                        fill={textColor}
                        fontFamily="Inter, sans-serif"
                      >
                        {el.xAxisLabel}
                      </text>
                    )}
                    {(showAnnotations || isReferenceView) && el.yAxisLabel && (
                      <text
                        x={-3.5}
                        y={h / 2}
                        textAnchor="middle"
                        fontSize={2.6}
                        fill={textColor}
                        fontFamily="Inter, sans-serif"
                        transform={`rotate(-90 -3.5 ${h / 2})`}
                      >
                        {el.yAxisLabel}
                      </text>
                    )}
                  </g>
                );
              })()}

              {el.kind === 'table' && (() => {
                const cols = Math.max(1, el.headers.length);
                const totalRows = el.rows + 1;
                const colW = el.widthMm / cols;
                const rowH = el.heightMm / totalRows;
                const merges = el.merges ?? [];
                return (
                  <g>
                    {(showAnnotations || isReferenceView) && el.title && (
                      <text
                        x={0}
                        y={-1.8}
                        fontSize={2.8}
                        fontWeight={600}
                        fill={textColor}
                        fontFamily="Inter, sans-serif"
                      >
                        {el.title}
                      </text>
                    )}
                    {Array.from({ length: totalRows }).map((_, ri) =>
                      Array.from({ length: cols }).map((__, ci) => {
                        const st = getMergeAt(merges, ri, ci);
                        if (st.type === 'covered') return null;
                        const cSpan = st.type === 'anchor' ? st.merge.colSpan : 1;
                        const rSpan = st.type === 'anchor' ? st.merge.rowSpan : 1;
                        const x = ci * colW;
                        const y = ri * rowH;
                        const w = cSpan * colW;
                        const h = rSpan * rowH;
                        return (
                          <g key={`cell-${ri}-${ci}`}>
                            <rect
                              x={x}
                              y={y}
                              width={w}
                              height={h}
                              fill="none"
                              stroke={ri === 0 ? strokeBorder : strokePrimary}
                              strokeWidth={ri === 0 ? 0.35 : 0.22}
                            />
                            {ri === 0 && (isReferenceView || showAnnotations) && (
                              <text
                                x={x + w / 2}
                                y={y + h * 0.65}
                                textAnchor="middle"
                                fontSize={2.5}
                                fontWeight={600}
                                fill={textColor}
                                fontFamily="Inter, sans-serif"
                              >
                                {el.headers[ci]}
                              </text>
                            )}
                          </g>
                        );
                      })
                    )}
                    <rect
                      x={0}
                      y={0}
                      width={el.widthMm}
                      height={el.heightMm}
                      fill="none"
                      stroke={strokeBorder}
                      strokeWidth={0.35}
                    />
                  </g>
                );
              })()}

              {el.kind === 'ruled-lines' && (() => {
                const rows = Math.max(1, el.rows);
                const startY = el.title ? 5 : 2;
                return (
                  <g>
                    {(showAnnotations || isReferenceView) && el.title && (
                      <text
                        x={0}
                        y={3.2}
                        fontSize={2.8}
                        fontWeight={600}
                        fill={textColor}
                        fontFamily="Inter, sans-serif"
                      >
                        {el.title}
                      </text>
                    )}
                    {Array.from({ length: rows }).map((_, ri) => {
                      const y = startY + (ri + 1) * el.lineSpacingMm;
                      if (y > el.heightMm + 1) return null;
                      return (
                        <line
                          key={`rl-${ri}`}
                          x1={0}
                          y1={y}
                          x2={el.widthMm}
                          y2={y}
                          stroke={strokePrimary}
                          strokeWidth={0.22}
                        />
                      );
                    })}
                    {isReferenceView && el.notes.trim() && (
                      <text
                        x={1}
                        y={startY + el.lineSpacingMm - 1.2}
                        fontSize={2.8}
                        fill="#0f172a"
                        fontFamily="Inter, sans-serif"
                      >
                        {el.notes.slice(0, 90)}
                      </text>
                    )}
                  </g>
                );
              })()}

              {el.kind === 'drawing' && (
                <g>
                  {(showAnnotations || isReferenceView) && el.title && (
                    <text
                      x={0}
                      y={-1.8}
                      fontSize={2.8}
                      fontWeight={600}
                      fill={textColor}
                      fontFamily="Inter, sans-serif"
                    >
                      {el.title}
                    </text>
                  )}
                  {el.showGrid && (
                    <g>
                      {Array.from({ length: Math.floor(el.widthMm / 5) + 1 }).map((_, i) => (
                        <line
                          key={`dv-${i}`}
                          x1={i * 5}
                          y1={0}
                          x2={i * 5}
                          y2={el.heightMm}
                          stroke={strokeMinor}
                          strokeWidth={i % 5 === 0 ? 0.25 : 0.12}
                        />
                      ))}
                      {Array.from({ length: Math.floor(el.heightMm / 5) + 1 }).map((_, j) => (
                        <line
                          key={`dh-${j}`}
                          x1={0}
                          y1={j * 5}
                          x2={el.widthMm}
                          y2={j * 5}
                          stroke={strokeMinor}
                          strokeWidth={j % 5 === 0 ? 0.25 : 0.12}
                        />
                      ))}
                    </g>
                  )}
                  {el.showBorder && (
                    <rect
                      x={0}
                      y={0}
                      width={el.widthMm}
                      height={el.heightMm}
                      fill="none"
                      stroke={strokeBorder}
                      strokeWidth={0.35}
                    />
                  )}
                  {el.strokes.map((s) =>
                    renderSvgDrawingStroke(
                      s,
                      el.widthMm,
                      el.heightMm,
                      isReferenceView ? '#0f172a' : strokeBorder
                    )
                  )}
                </g>
              )}
            </svg>

            {/* Bottom-right Resize Handle */}
            <div
              onPointerDown={(e) => handlePointerDown(e, el, 'resize')}
              title="Drag to resize"
              className={`absolute -right-1.5 -bottom-1.5 w-3 h-3 rounded-sm border border-white bg-sky-600 cursor-nwse-resize shadow-xs transition-opacity ${
                isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-80'
              }`}
            />
          </div>
        );
      })}
    </div>
  );
};
