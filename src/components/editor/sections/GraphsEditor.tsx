import React, { useState } from 'react';
import { DownloadCloud, Plus, Trash2 } from 'lucide-react';
import {
  DataTable,
  GraphConfig,
  GraphGridConfig,
  GraphsData,
  GraphSeries,
  MarkerShape,
} from '../../../types/report';
import { getDefaultGraphGridConfig, uid } from '../../../templates/builtInTemplates';
import { SvgChart } from '../../../engine/charts/SvgChart';

interface GraphsEditorProps {
  data: GraphsData;
  availableTables: DataTable[];
  onChange: (data: GraphsData) => void;
}

const SERIES_COLORS = ['#0f2942', '#2563eb', '#059669', '#d97706', '#dc2626'];
const MARKERS: MarkerShape[] = ['circle', 'triangle', 'square', 'diamond'];

export const GraphsEditor: React.FC<GraphsEditorProps> = ({
  data,
  availableTables,
  onChange,
}) => {
  const [importTargetGraphId, setImportTargetGraphId] = useState<string | null>(null);
  const [selectedTableId, setSelectedTableId] = useState<string>(availableTables[0]?.id ?? '');
  const [xColIdx, setXColIdx] = useState<number>(0);
  const [yColIdx, setYColIdx] = useState<number>(1);
  const [targetSeriesIdx, setTargetSeriesIdx] = useState<number>(0);

  const addGraph = () => {
    const g: GraphConfig = {
      id: uid('grp'),
      title: `Graph ${data.graphs.length + 1}`,
      chartType: 'line-scatter',
      xAxisLabel: 'Independent Variable',
      xAxisUnit: '',
      yAxisLabel: 'Dependent Variable',
      yAxisUnit: '',
      showGrid: true,
      showLegend: true,
      series: [
        {
          id: uid('ser'),
          name: 'Loading',
          color: '#0f2942',
          marker: 'circle',
          dashed: false,
          showLine: true,
          points: [],
        },
      ],
      caption: '',
    };
    onChange({ graphs: [...data.graphs, g] });
  };

  const updateGraph = (id: string, patch: Partial<GraphConfig>) => {
    onChange({
      graphs: data.graphs.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    });
  };

  const deleteGraph = (id: string) => {
    onChange({ graphs: data.graphs.filter((g) => g.id !== id) });
  };

  const addSeries = (graph: GraphConfig) => {
    const idx = graph.series.length;
    const next: GraphSeries = {
      id: uid('ser'),
      name: idx === 1 ? 'Unloading' : `Series ${idx + 1}`,
      color: SERIES_COLORS[idx % SERIES_COLORS.length],
      marker: MARKERS[idx % MARKERS.length],
      dashed: idx % 2 === 1,
      showLine: true,
      points: [],
    };
    updateGraph(graph.id, { series: [...graph.series, next] });
  };

  const updateSeries = (graph: GraphConfig, seriesId: string, patch: Partial<GraphSeries>) => {
    updateGraph(graph.id, {
      series: graph.series.map((s) => (s.id === seriesId ? { ...s, ...patch } : s)),
    });
  };

  const deleteSeries = (graph: GraphConfig, seriesId: string) => {
    updateGraph(graph.id, {
      series: graph.series.filter((s) => s.id !== seriesId),
    });
  };

  const handleImportFromTable = (graph: GraphConfig) => {
    const tbl = availableTables.find((t) => t.id === selectedTableId) ?? availableTables[0];
    if (!tbl || !graph.series[targetSeriesIdx]) return;

    const extracted = tbl.rows
      .map((r) => ({ x: (r[xColIdx] ?? '').trim(), y: (r[yColIdx] ?? '').trim() }))
      .filter((p) => p.x !== '' && p.y !== '');

    const xCol = tbl.columns[xColIdx];
    const yCol = tbl.columns[yColIdx];

    const updatedSeries = graph.series.map((s, idx) =>
      idx === targetSeriesIdx ? { ...s, points: extracted } : s
    );

    updateGraph(graph.id, {
      series: updatedSeries,
      xAxisLabel: graph.xAxisLabel || xCol?.label || 'X Axis',
      xAxisUnit: graph.xAxisUnit || xCol?.unit || '',
      yAxisLabel: graph.yAxisLabel || yCol?.label || 'Y Axis',
      yAxisUnit: graph.yAxisUnit || yCol?.unit || '',
    });
    setImportTargetGraphId(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-600">
          Create high-resolution vector graphs from manual points or import directly from your
          Tabulation tables. Curves export as crisp vector paths in the A4 PDF.
        </p>
        <button
          type="button"
          onClick={addGraph}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Graph
        </button>
      </div>

      {data.graphs.map((graph) => {
        const importOpen = importTargetGraphId === graph.id;
        const activeTable =
          availableTables.find((t) => t.id === selectedTableId) ?? availableTables[0];

        return (
          <div
            key={graph.id}
            className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4 shadow-xs"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <input
                type="text"
                value={graph.title}
                onChange={(e) => updateGraph(graph.id, { title: e.target.value })}
                placeholder="Graph Title (e.g., Applied Load vs. Joint Deflection)"
                className="flex-1 min-w-[200px] text-sm font-bold text-navy-900 px-2.5 py-1.5 border border-slate-300 rounded-lg"
              />
              <div className="flex items-center gap-2">
                {availableTables.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!selectedTableId && availableTables[0]) {
                        setSelectedTableId(availableTables[0].id);
                      }
                      setImportTargetGraphId(importOpen ? null : graph.id);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100"
                  >
                    <DownloadCloud className="w-3.5 h-3.5" />
                    Import from Table
                  </button>
                )}
                {data.graphs.length > 1 && (
                  <button
                    type="button"
                    onClick={() => deleteGraph(graph.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                    title="Delete graph"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Import from Table Panel */}
            {importOpen && activeTable && (
              <div className="p-3.5 rounded-lg bg-blue-50/70 border border-blue-200 space-y-3">
                <div className="text-xs font-semibold text-navy-900">
                  Import Experimental Points from Tabulation / Observation Table
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Source Table
                    </label>
                    <select
                      value={activeTable.id}
                      onChange={(e) => {
                        setSelectedTableId(e.target.value);
                        setXColIdx(0);
                        setYColIdx(1);
                      }}
                      className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-lg"
                    >
                      {availableTables.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.title || 'Untitled Table'}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      X-Axis Column
                    </label>
                    <select
                      value={xColIdx}
                      onChange={(e) => setXColIdx(Number(e.target.value))}
                      className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-lg"
                    >
                      {activeTable.columns.map((c, idx) => (
                        <option key={c.id} value={idx}>
                          {c.label} {c.unit ? `(${c.unit})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Y-Axis Column
                    </label>
                    <select
                      value={yColIdx}
                      onChange={(e) => setYColIdx(Number(e.target.value))}
                      className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-lg"
                    >
                      {activeTable.columns.map((c, idx) => (
                        <option key={c.id} value={idx}>
                          {c.label} {c.unit ? `(${c.unit})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Target Series
                    </label>
                    <select
                      value={targetSeriesIdx}
                      onChange={(e) => setTargetSeriesIdx(Number(e.target.value))}
                      className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-lg"
                    >
                      {graph.series.map((s, idx) => (
                        <option key={s.id} value={idx}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setImportTargetGraphId(null)}
                    className="px-3 py-1 text-xs text-slate-600 hover:text-navy-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => handleImportFromTable(graph)}
                    className="px-3 py-1 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                  >
                    Import Points
                  </button>
                </div>
              </div>
            )}

            {/* Printable Graph Grid Customization */}
            {(() => {
              const gridCfg: GraphGridConfig = graph.gridConfig ?? getDefaultGraphGridConfig();
              const updateGrid = (patch: Partial<GraphGridConfig>) =>
                updateGraph(graph.id, { gridConfig: { ...gridCfg, ...patch } });
              return (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold uppercase tracking-wider text-slate-600 text-[11px]">
                      Printable A4 Graph Grid Settings ({gridCfg.squaresX} × {gridCfg.squaresY} major
                      squares @ {gridCfg.squareSizeMm} mm)
                    </span>
                    <button
                      type="button"
                      onClick={() => updateGraph(graph.id, { gridConfig: getDefaultGraphGridConfig() })}
                      className="text-[11px] font-medium text-sky-700 hover:underline"
                    >
                      Reset Standard (15×17 @ 10mm)
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Squares Wide (X)
                      </label>
                      <input
                        type="number"
                        min={4}
                        max={30}
                        value={gridCfg.squaresX}
                        onChange={(e) =>
                          updateGrid({
                            squaresX: Math.max(4, Math.min(30, Number(e.target.value) || 15)),
                          })
                        }
                        className="w-full px-2.5 py-1 font-mono bg-white border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Squares Tall (Y)
                      </label>
                      <input
                        type="number"
                        min={4}
                        max={36}
                        value={gridCfg.squaresY}
                        onChange={(e) =>
                          updateGrid({
                            squaresY: Math.max(4, Math.min(36, Number(e.target.value) || 17)),
                          })
                        }
                        className="w-full px-2.5 py-1 font-mono bg-white border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Square Size (mm)
                      </label>
                      <select
                        value={gridCfg.squareSizeMm}
                        onChange={(e) => updateGrid({ squareSizeMm: Number(e.target.value) })}
                        className="w-full px-2 py-1 font-mono bg-white border border-slate-300 rounded-lg"
                      >
                        <option value={5}>5 mm</option>
                        <option value={10}>10 mm (1 cm)</option>
                        <option value={15}>15 mm</option>
                        <option value={20}>20 mm (2 cm)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Subdivisions / Square
                      </label>
                      <select
                        value={gridCfg.subdivisions}
                        onChange={(e) => updateGrid({ subdivisions: Number(e.target.value) })}
                        className="w-full px-2 py-1 font-mono bg-white border border-slate-300 rounded-lg"
                      >
                        <option value={1}>None (1×1)</option>
                        <option value={2}>2 (Half)</option>
                        <option value={5}>5 (2 mm @ 10 mm)</option>
                        <option value={10}>10 (1 mm @ 10 mm)</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-4 pt-1 text-slate-700">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={gridCfg.showScaleBox}
                        onChange={(e) => updateGrid({ showScaleBox: e.target.checked })}
                        className="rounded border-slate-300 text-navy-900"
                      />
                      Scale Selection Box
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={gridCfg.showLegendBox}
                        onChange={(e) => updateGrid({ showLegendBox: e.target.checked })}
                        className="rounded border-slate-300 text-navy-900"
                      />
                      Legend Box
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={gridCfg.showAxes}
                        onChange={(e) => updateGrid({ showAxes: e.target.checked })}
                        className="rounded border-slate-300 text-navy-900"
                      />
                      Draw X & Y Axes
                    </label>
                  </div>
                </div>
              );
            })()}

            {/* Live Vector Preview */}
            <div className="border border-slate-200 rounded-lg p-2 bg-white">
              <SvgChart graph={graph} />
            </div>

            {/* Axes & Display Settings */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">X-Axis Label</label>
                <input
                  type="text"
                  value={graph.xAxisLabel}
                  onChange={(e) => updateGraph(graph.id, { xAxisLabel: e.target.value })}
                  placeholder="e.g., Applied Load (W)"
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">X-Axis Unit</label>
                <input
                  type="text"
                  value={graph.xAxisUnit}
                  onChange={(e) => updateGraph(graph.id, { xAxisUnit: e.target.value })}
                  placeholder="e.g., N"
                  className="w-full px-2.5 py-1.5 font-mono border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Y-Axis Label</label>
                <input
                  type="text"
                  value={graph.yAxisLabel}
                  onChange={(e) => updateGraph(graph.id, { yAxisLabel: e.target.value })}
                  placeholder="e.g., Joint Deflection"
                  className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Y-Axis Unit</label>
                <input
                  type="text"
                  value={graph.yAxisUnit}
                  onChange={(e) => updateGraph(graph.id, { yAxisUnit: e.target.value })}
                  placeholder="e.g., mm"
                  className="w-full px-2.5 py-1.5 font-mono border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold">Chart Type:</span>
                <select
                  value={graph.chartType}
                  onChange={(e) =>
                    updateGraph(graph.id, {
                      chartType: e.target.value as GraphConfig['chartType'],
                    })
                  }
                  className="px-2 py-1 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="line-scatter">Line + Markers</option>
                  <option value="scatter">Scatter Plot</option>
                  <option value="line">Line Only</option>
                </select>
              </div>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={graph.showGrid}
                  onChange={(e) => updateGraph(graph.id, { showGrid: e.target.checked })}
                  className="rounded border-slate-300 text-navy-900"
                />
                Grid Lines
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={graph.showLegend}
                  onChange={(e) => updateGraph(graph.id, { showLegend: e.target.checked })}
                  className="rounded border-slate-300 text-navy-900"
                />
                Show Legend
              </label>
            </div>

            {/* Data Series Editor */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Data Series (Loading / Unloading Curves)
                </h4>
                <button
                  type="button"
                  onClick={() => addSeries(graph)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Series
                </button>
              </div>

              {graph.series.map((s) => (
                <div
                  key={s.id}
                  className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="color"
                      value={s.color}
                      onChange={(e) => updateSeries(graph, s.id, { color: e.target.value })}
                      className="w-7 h-7 rounded cursor-pointer border border-slate-300"
                    />
                    <input
                      type="text"
                      value={s.name}
                      onChange={(e) => updateSeries(graph, s.id, { name: e.target.value })}
                      placeholder="Series Name (e.g., Loading)"
                      className="flex-1 min-w-[140px] px-2.5 py-1 text-xs font-semibold bg-white border border-slate-300 rounded"
                    />
                    <select
                      value={s.marker}
                      onChange={(e) =>
                        updateSeries(graph, s.id, { marker: e.target.value as MarkerShape })
                      }
                      className="px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                    >
                      <option value="circle">Circle</option>
                      <option value="triangle">Triangle</option>
                      <option value="square">Square</option>
                      <option value="diamond">Diamond</option>
                    </select>
                    <label className="inline-flex items-center gap-1 text-xs text-slate-600">
                      <input
                        type="checkbox"
                        checked={s.dashed}
                        onChange={(e) => updateSeries(graph, s.id, { dashed: e.target.checked })}
                      />
                      Dashed
                    </label>
                    {graph.series.length > 1 && (
                      <button
                        type="button"
                        onClick={() => deleteSeries(graph, s.id)}
                        className="p-1 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Points Grid */}
                  <div className="space-y-1.5">
                    <div className="grid grid-cols-12 gap-1.5 text-[11px] font-semibold text-slate-500 px-1">
                      <span className="col-span-5">X ({graph.xAxisUnit || 'val'})</span>
                      <span className="col-span-5">Y ({graph.yAxisUnit || 'val'})</span>
                      <span className="col-span-2" />
                    </div>
                    {s.points.map((pt, pIdx) => (
                      <div key={pIdx} className="grid grid-cols-12 gap-1.5 items-center">
                        <input
                          type="number"
                          step="any"
                          value={pt.x}
                          onChange={(e) =>
                            updateSeries(graph, s.id, {
                              points: s.points.map((item, i) =>
                                i === pIdx ? { ...item, x: e.target.value } : item
                              ),
                            })
                          }
                          placeholder="0"
                          className="col-span-5 px-2 py-1 text-xs font-mono bg-white border border-slate-300 rounded"
                        />
                        <input
                          type="number"
                          step="any"
                          value={pt.y}
                          onChange={(e) =>
                            updateSeries(graph, s.id, {
                              points: s.points.map((item, i) =>
                                i === pIdx ? { ...item, y: e.target.value } : item
                              ),
                            })
                          }
                          placeholder="0"
                          className="col-span-5 px-2 py-1 text-xs font-mono bg-white border border-slate-300 rounded"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateSeries(graph, s.id, {
                              points: s.points.filter((_, i) => i !== pIdx),
                            })
                          }
                          className="col-span-2 p-1 text-slate-400 hover:text-red-600 justify-self-center"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        updateSeries(graph, s.id, {
                          points: [...s.points, { x: '', y: '' }],
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-navy-900 bg-white border border-slate-300 rounded hover:bg-slate-100"
                    >
                      <Plus className="w-3 h-3" />
                      Add Data Point
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Figure Caption (Optional)
              </label>
              <input
                type="text"
                value={graph.caption}
                onChange={(e) => updateGraph(graph.id, { caption: e.target.value })}
                placeholder="e.g., Figure 1: Variation of joint deflection with applied vertical load."
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
