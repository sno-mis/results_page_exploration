import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { VisualizationProps } from '../../types';
import { calculateKDE } from '../../data/mockData';
import { UserPositionMarker } from '../markers/UserPositionMarker';
import { ActualOutcomeMarker } from '../markers/ActualOutcomeMarker';

interface DensityPlotProps extends VisualizationProps {
  bandwidth?: number;
}

export function DensityPlot({
  data,
  width = 400,
  height = 200,
  showUserMarker = true,
  showActualMarker = true,
  animated = true,
  bandwidth = 5,
}: DensityPlotProps) {
  const kdeData = useMemo(
    () => calculateKDE(data.predictions, bandwidth),
    [data.predictions, bandwidth]
  );

  const padding = { top: 20, right: 20, bottom: 40, left: 40 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  // Create path for the area
  const areaPath = useMemo(() => {
    const points = kdeData.map((d) => ({
      x: (d.x / 100) * chartWidth,
      y: chartHeight - d.density * chartHeight * 0.9,
    }));

    let path = `M ${points[0].x} ${chartHeight}`;
    path += ` L ${points[0].x} ${points[0].y}`;

    // Smooth curve through points
    for (let i = 1; i < points.length; i++) {
      path += ` L ${points[i].x} ${points[i].y}`;
    }

    path += ` L ${points[points.length - 1].x} ${chartHeight}`;
    path += ' Z';

    return path;
  }, [kdeData, chartWidth, chartHeight]);

  // Create path for the line
  const linePath = useMemo(() => {
    const points = kdeData.map((d) => ({
      x: (d.x / 100) * chartWidth,
      y: chartHeight - d.density * chartHeight * 0.9,
    }));

    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      path += ` L ${points[i].x} ${points[i].y}`;
    }

    return path;
  }, [kdeData, chartWidth, chartHeight]);

  return (
    <div className="visualization-card">
      <h3 className="visualization-title">Density Plot</h3>
      <svg width={width} height={height}>
        <defs>
          <linearGradient id="density-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.6} />
            <stop offset="100%" stopColor="#6366f1" stopOpacity={0.1} />
          </linearGradient>
        </defs>

        <g transform={`translate(${padding.left}, ${padding.top})`}>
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

          {/* Area */}
          <motion.path
            d={areaPath}
            fill="url(#density-gradient)"
            initial={animated ? { opacity: 0 } : { opacity: 1 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
          />

          {/* Line */}
          <motion.path
            d={linePath}
            fill="none"
            stroke="#8b5cf6"
            strokeWidth={2}
            initial={animated ? { pathLength: 0 } : { pathLength: 1 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1, ease: 'easeInOut' }}
          />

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
