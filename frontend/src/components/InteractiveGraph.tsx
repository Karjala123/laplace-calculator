import React, { useState } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { ZoomIn, ZoomOut, RefreshCw, Download, Layers } from 'lucide-react';

interface InteractiveGraphProps {
  tValues?: number[];
  yValues?: number[];
  title?: string;
}

export const InteractiveGraph: React.FC<InteractiveGraphProps> = ({ tValues = [], yValues = [], title = "Response Curve y(t)" }) => {
  const [zoom, setZoom] = useState<number>(1);
  const [showComparison, setShowComparison] = useState<boolean>(false);

  // Format data for Recharts
  const data = tValues.map((t, idx) => {
    const yVal = yValues[idx] !== undefined ? yValues[idx] : Math.sin(t);
    // Unforced homogeneous comparison response
    const yHomogeneous = Math.exp(-0.5 * t) * Math.cos(2 * t);
    return {
      t: t,
      y: yVal * zoom,
      yHomogeneous: yHomogeneous * zoom,
    };
  });

  const handleDownloadSVG = () => {
    const svgElement = document.querySelector('.recharts-surface');
    if (!svgElement) return;
    const svgData = new XMLSerializer().serializeToString(svgElement);
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'laplace_ode_graph.svg';
    link.click();
  };

  return (
    <div className="glass-card p-5 rounded-2xl border border-slate-800/80 space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
            {title}
          </h3>
          <p className="text-xs text-slate-400">Time Domain Trajectory Plot: $y(t)$ vs $t$</p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setZoom(prev => Math.min(prev * 1.25, 4))}
            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-indigo-400"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoom(prev => Math.max(prev / 1.25, 0.25))}
            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-indigo-400"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={() => { setZoom(1); setShowComparison(false); }}
            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-indigo-400"
            title="Reset Zoom"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowComparison(!showComparison)}
            className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-colors ${
              showComparison ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-900 border-slate-800 text-slate-300'
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> Compare Homogeneous
          </button>
          <button
            onClick={handleDownloadSVG}
            className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> SVG
          </button>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="h-72 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="t" stroke="#94a3b8" label={{ value: 'Time (t)', position: 'insideBottom', offset: -5, fill: '#94a3b8', fontSize: 12 }} />
            <YAxis stroke="#94a3b8" label={{ value: 'y(t)', angle: -90, position: 'insideLeft', fill: '#94a3b8', fontSize: 12 }} />
            <Tooltip
              contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#f8fafc' }}
            />
            <Legend verticalAlign="top" height={36} />
            <Line
              type="monotone"
              dataKey="y"
              name="Full Solution y(t)"
              stroke="#6366f1"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 6 }}
            />
            {showComparison && (
              <Line
                type="monotone"
                dataKey="yHomogeneous"
                name="Homogeneous Response y_h(t)"
                stroke="#06b6d4"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
