import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { VisualizationProps } from '../../types';
import { createHistogramBins } from '../../data/mockData';
import { UserPositionMarker } from '../markers/UserPositionMarker';
import { ActualOutcomeMarker } from '../markers/ActualOutcomeMarker';

interface HistogramViewProps extends VisualizationProps {
  binCount?: number;
}

export function HistogramView({
  data,
  width = 400,
  height = 200,
  showUserMarker = true,
  showActualMarker = true,
  animated = true,
  binCount = 10,
}: HistogramViewProps) {
  const bins = useMemo(
    () => createHistogramBins(data.predictions, binCount),
    [data.predictions, binCount]
  );

  const maxCount = Math.max(...bins.map((b) => b.count));
  const padding = { top: 20, right: 20, bottom: 40, left: 40 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const barWidth = chartWidth / binCount - 2;

  return (
    <div className="visualization-card">
      <h3 className="visualization-title">Histogram</h3>
      <svg width={width} height={height}>
        <defs>
          <linearGradient id="bar-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
        </defs>

        <g transform={`translate(${padding.left}, ${padding.top})`}>
          {/* Y-axis */}
          <line
            x1={0}
            y1={0}
            x2={0}
            y2={chartHeight}
            stroke="#4b5563"
            strokeWidth={1}
          />

          {/* X-axis */}
          <line
            x1={0}
            y1={chartHeight}
            x2={chartWidth}
            y2={chartHeight}
            stroke="#4b5563"
            strokeWidth={1}
          />

          {/* X-axis labels */}
          {[0, 25, 50, 75, 100].map((tick) => (
            <text
              key={tick}
              x={(tick / 100) * chartWidth}
              y={chartHeight + 20}
              textAnchor="middle"
              className="text-xs fill-gray-500"
            >
              {tick}%
            </text>
          ))}

          {/* Bars */}
          {bins.map((bin, i) => {
            const barHeight = (bin.count / maxCount) * chartHeight;
            const x = (bin.bin / 100) * chartWidth - barWidth / 2;
            const y = chartHeight - barHeight;

            return (
              <motion.rect
                key={i}
                x={x}
                y={animated ? chartHeight : y}
                width={barWidth}
                height={animated ? 0 : barHeight}
                fill="url(#bar-gradient)"
                opacity={0.8}
                rx={2}
                animate={{ y, height: barHeight }}
                transition={{
                  duration: 0.5,
                  delay: animated ? i * 0.05 : 0,
                  ease: 'easeOut',
                }}
                className="hover:opacity-100 cursor-pointer"
              />
            );
          })}

          {/* Markers */}
          {showUserMarker && (
            <UserPositionMarker
              position={data.userPrediction}
              chartWidth={chartWidth}
              chartHeight={chartHeight}
              animated={animated}
            />
          )}
          {showActualMarker && (
            <ActualOutcomeMarker
              position={data.actualOutcome}
              chartWidth={chartWidth}
              chartHeight={chartHeight}
              animated={animated}
            />
          )}
        </g>
      </svg>

      {/* Legend */}
      <div className="flex gap-4 mt-4 text-sm">
        {showUserMarker && (
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-indigo-500" />
            <span className="text-gray-400">Your prediction ({data.userPrediction}%)</span>
          </div>
        )}
        {showActualMarker && (
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-500" />
            <span className="text-gray-400">Actual ({data.actualOutcome}%)</span>
          </div>
        )}
      </div>
    </div>
  );
}
