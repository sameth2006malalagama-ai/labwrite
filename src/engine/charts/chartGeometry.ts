import { GraphConfig, MarkerShape } from '../../types/report';

export interface PlotPoint {
  x: number;
  y: number;
  px: number; // physical mm within chart box
  py: number;
}

export interface ComputedSeries {
  id: string;
  name: string;
  color: string;
  marker: MarkerShape;
  dashed: boolean;
  showLine: boolean;
  points: PlotPoint[];
}

export interface AxisTick {
  value: number;
  label: string;
  posMm: number;
}

export interface ComputedChart {
  widthMm: number;
  heightMm: number;
  plotLeftMm: number;
  plotTopMm: number;
  plotWidthMm: number;
  plotHeightMm: number;
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  xTicks: AxisTick[];
  yTicks: AxisTick[];
  series: ComputedSeries[];
  hasData: boolean;
  xAxisFullLabel: string;
  yAxisFullLabel: string;
}

function niceStep(range: number, targetTicks: number): number {
  if (range <= 0 || !isFinite(range)) return 1;
  const rough = range / Math.max(1, targetTicks);
  const exp = Math.floor(Math.log10(rough));
  const frac = rough / Math.pow(10, exp);
  let niceFrac = 1;
  if (frac <= 1.5) niceFrac = 1;
  else if (frac <= 3) niceFrac = 2;
  else if (frac <= 7) niceFrac = 5;
  else niceFrac = 10;
  return niceFrac * Math.pow(10, exp);
}

function formatTickValue(val: number): string {
  if (Math.abs(val) < 1e-10) return '0';
  if (Math.abs(val) >= 10000 || Math.abs(val) < 0.001) {
    return val.toExponential(1);
  }
  return Number(val.toPrecision(4)).toString();
}

export function computeChartGeometry(
  graph: GraphConfig,
  widthMm = 170,
  heightMm = 105
): ComputedChart {
  const plotLeftMm = 20;
  const plotRightPadMm = 8;
  const plotTopMm = 12;
  const plotBottomPadMm = graph.showLegend ? 24 : 16;

  const plotWidthMm = Math.max(40, widthMm - plotLeftMm - plotRightPadMm);
  const plotHeightMm = Math.max(30, heightMm - plotTopMm - plotBottomPadMm);

  const numericSeries = graph.series.map((s) => {
    const validPts = s.points
      .map((p) => ({ x: Number(p.x), y: Number(p.y) }))
      .filter((p) => p.x !== undefined && p.y !== undefined && !isNaN(p.x) && !isNaN(p.y));
    return { ...s, validPts };
  });

  const allPts = numericSeries.flatMap((s) => s.validPts);
  const hasData = allPts.length > 0;

  let rawXMin = hasData ? Math.min(...allPts.map((p) => p.x)) : 0;
  let rawXMax = hasData ? Math.max(...allPts.map((p) => p.x)) : 10;
  let rawYMin = hasData ? Math.min(...allPts.map((p) => p.y)) : 0;
  let rawYMax = hasData ? Math.max(...allPts.map((p) => p.y)) : 10;

  // Include 0 if close and non-negative for cleaner engineering plots
  if (rawXMin > 0 && rawXMin < rawXMax * 0.25) rawXMin = 0;
  if (rawYMin > 0 && rawYMin < rawYMax * 0.25) rawYMin = 0;

  if (rawXMin === rawXMax) {
    rawXMin -= 1;
    rawXMax += 1;
  }
  if (rawYMin === rawYMax) {
    rawYMin -= 1;
    rawYMax += 1;
  }

  const xStep = niceStep(rawXMax - rawXMin, 6);
  const yStep = niceStep(rawYMax - rawYMin, 5);

  const xMin = Math.floor(rawXMin / xStep) * xStep;
  const xMax = Math.ceil(rawXMax / xStep) * xStep;
  const yMin = Math.floor(rawYMin / yStep) * yStep;
  const yMax = Math.ceil(rawYMax / yStep) * yStep;

  const mapX = (x: number) =>
    plotLeftMm + ((x - xMin) / Math.max(1e-9, xMax - xMin)) * plotWidthMm;
  const mapY = (y: number) =>
    plotTopMm + plotHeightMm - ((y - yMin) / Math.max(1e-9, yMax - yMin)) * plotHeightMm;

  const xTicks: AxisTick[] = [];
  for (let v = xMin; v <= xMax + xStep * 0.001; v += xStep) {
    if (xTicks.length > 15) break;
    xTicks.push({ value: v, label: formatTickValue(v), posMm: mapX(v) });
  }

  const yTicks: AxisTick[] = [];
  for (let v = yMin; v <= yMax + yStep * 0.001; v += yStep) {
    if (yTicks.length > 15) break;
    yTicks.push({ value: v, label: formatTickValue(v), posMm: mapY(v) });
  }

  const series: ComputedSeries[] = numericSeries.map((s) => ({
    id: s.id,
    name: s.name,
    color: s.color,
    marker: s.marker,
    dashed: s.dashed,
    showLine: graph.chartType !== 'scatter' && s.showLine,
    points: s.validPts.map((p) => ({
      x: p.x,
      y: p.y,
      px: mapX(p.x),
      py: mapY(p.y),
    })),
  }));

  const xAxisFullLabel = graph.xAxisUnit.trim()
    ? `${graph.xAxisLabel.trim() || 'X Axis'} (${graph.xAxisUnit.trim()})`
    : graph.xAxisLabel.trim() || 'X Axis';

  const yAxisFullLabel = graph.yAxisUnit.trim()
    ? `${graph.yAxisLabel.trim() || 'Y Axis'} (${graph.yAxisUnit.trim()})`
    : graph.yAxisLabel.trim() || 'Y Axis';

  return {
    widthMm,
    heightMm,
    plotLeftMm,
    plotTopMm,
    plotWidthMm,
    plotHeightMm,
    xMin,
    xMax,
    yMin,
    yMax,
    xTicks,
    yTicks,
    series,
    hasData,
    xAxisFullLabel,
    yAxisFullLabel,
  };
}
