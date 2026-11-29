import React from 'react';
import { GraphConfig, MarkerShape } from '../../types/report';
import { computeChartGeometry } from './chartGeometry';

interface SvgChartProps {
  graph: GraphConfig;
  widthMm?: number;
  heightMm?: number;
  className?: string;
}

function renderMarker(shape: MarkerShape, x: number, y: number, color: string, key: string) {
  const r = 1.1;
  switch (shape) {
    case 'square':
      return (
        <rect
          key={key}
          x={x - r}
          y={y - r}
          width={r * 2}
          height={r * 2}
          fill="#ffffff"
          stroke={color}
          strokeWidth={0.45}
        />
      );
    case 'triangle':
      return (
        <polygon
          key={key}
          points={`${x},${y - r * 1.25} ${x - r * 1.15},${y + r} ${x + r * 1.15},${y + r}`}
          fill="#ffffff"
          stroke={color}
          strokeWidth={0.45}
        />
      );
    case 'diamond':
      return (
        <polygon
          key={key}
          points={`${x},${y - r * 1.3} ${x + r * 1.3},${y} ${x},${y + r * 1.3} ${x - r * 1.3},${y}`}
          fill="#ffffff"
          stroke={color}
          strokeWidth={0.45}
        />
      );
    default:
      return (
        <circle
          key={key}
          cx={x}
          cy={y}
          r={r}
          fill="#ffffff"
          stroke={color}
          strokeWidth={0.45}
        />
      );
  }
}

export const SvgChart: React.FC<SvgChartProps> = ({
  graph,
  widthMm = 170,
  heightMm = 105,
  className = 'w-full h-auto',
}) => {
  const c = computeChartGeometry(graph, widthMm, heightMm);
  const plotBottom = c.plotTopMm + c.plotHeightMm;
  const plotRight = c.plotLeftMm + c.plotWidthMm;

  return (
    <svg
      viewBox={`0 0 ${c.widthMm} ${c.heightMm}`}
      className={className}
      role="img"
      aria-label={graph.title || 'Engineering Graph'}
    >
      <rect x={0} y={0} width={c.widthMm} height={c.heightMm} fill="#ffffff" />

      {/* Title */}
      <text
        x={c.plotLeftMm + c.plotWidthMm / 2}
        y={6.5}
        textAnchor="middle"
        fontSize={3.8}
        fontWeight={600}
        fill="#0f172a"
        fontFamily="Inter, sans-serif"
      >
        {graph.title || 'Untitled Graph'}
      </text>

      {/* Grid lines */}
      {graph.showGrid && (
        <g stroke="#e2e8f0" strokeWidth={0.25}>
          {c.xTicks.map((t, i) => (
            <line key={`xg-${i}`} x1={t.posMm} y1={c.plotTopMm} x2={t.posMm} y2={plotBottom} />
          ))}
          {c.yTicks.map((t, i) => (
            <line key={`yg-${i}`} x1={c.plotLeftMm} y1={t.posMm} x2={plotRight} y2={t.posMm} />
          ))}
        </g>
      )}

      {/* Plot border & axes */}
      <rect
        x={c.plotLeftMm}
        y={c.plotTopMm}
        width={c.plotWidthMm}
        height={c.plotHeightMm}
        fill="none"
        stroke="#334155"
        strokeWidth={0.4}
      />

      {/* X ticks & labels */}
      {c.xTicks.map((t, i) => (
        <g key={`xt-${i}`}>
          <line x1={t.posMm} y1={plotBottom} x2={t.posMm} y2={plotBottom + 1.5} stroke="#334155" strokeWidth={0.35} />
          <text
            x={t.posMm}
            y={plotBottom + 4.8}
            textAnchor="middle"
            fontSize={2.8}
            fill="#334155"
            fontFamily="Inter, sans-serif"
          >
            {t.label}
          </text>
        </g>
      ))}

      {/* Y ticks & labels */}
      {c.yTicks.map((t, i) => (
        <g key={`yt-${i}`}>
          <line x1={c.plotLeftMm - 1.5} y1={t.posMm} x2={c.plotLeftMm} y2={t.posMm} stroke="#334155" strokeWidth={0.35} />
          <text
            x={c.plotLeftMm - 2.6}
            y={t.posMm + 1}
            textAnchor="end"
            fontSize={2.8}
            fill="#334155"
            fontFamily="Inter, sans-serif"
          >
            {t.label}
          </text>
        </g>
      ))}

      {/* Axis labels */}
      <text
        x={c.plotLeftMm + c.plotWidthMm / 2}
        y={plotBottom + 10.5}
        textAnchor="middle"
        fontSize={3.2}
        fontWeight={500}
        fill="#0f172a"
        fontFamily="Inter, sans-serif"
      >
        {c.xAxisFullLabel}
      </text>

      <text
        x={5.5}
        y={c.plotTopMm + c.plotHeightMm / 2}
        textAnchor="middle"
        fontSize={3.2}
        fontWeight={500}
        fill="#0f172a"
        fontFamily="Inter, sans-serif"
        transform={`rotate(-90 5.5 ${c.plotTopMm + c.plotHeightMm / 2})`}
      >
        {c.yAxisFullLabel}
      </text>

      {/* Series lines and markers */}
      {!c.hasData ? (
        <text
          x={c.plotLeftMm + c.plotWidthMm / 2}
          y={c.plotTopMm + c.plotHeightMm / 2}
          textAnchor="middle"
          fontSize={3.4}
          fill="#94a3b8"
          fontFamily="Inter, sans-serif"
        >
          No experimental data points entered yet
        </text>
      ) : (
        c.series.map((s) => (
          <g key={s.id}>
            {s.showLine && s.points.length >= 2 && (
              <polyline
                fill="none"
                stroke={s.color}
                strokeWidth={0.55}
                strokeDasharray={s.dashed ? '2,1.2' : undefined}
                points={s.points.map((p) => `${p.px.toFixed(2)},${p.py.toFixed(2)}`).join(' ')}
              />
            )}
            {graph.chartType !== 'line' &&
              s.points.map((p, idx) =>
                renderMarker(s.marker, p.px, p.py, s.color, `${s.id}-m-${idx}`)
              )}
          </g>
        ))
      )}

      {/* Legend */}
      {graph.showLegend && c.series.length > 0 && (
        <g transform={`translate(${c.plotLeftMm}, ${plotBottom + 15.5})`}>
          {c.series.map((s, idx) => {
            const offsetX = idx * 42;
            return (
              <g key={s.id} transform={`translate(${offsetX}, 0)`}>
                <line
                  x1={0}
                  y1={0}
                  x2={7}
                  y2={0}
                  stroke={s.color}
                  strokeWidth={0.6}
                  strokeDasharray={s.dashed ? '1.8,1' : undefined}
                />
                {renderMarker(s.marker, 3.5, 0, s.color, `leg-${s.id}`)}
                <text
                  x={9}
                  y={1}
                  fontSize={2.8}
                  fill="#1e293b"
                  fontFamily="Inter, sans-serif"
                >
                  {s.name}
                </text>
              </g>
            );
          })}
        </g>
      )}
    </svg>
  );
};
