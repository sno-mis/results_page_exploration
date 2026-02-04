import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { MultipleChoiceVisualizationProps } from '../../types';
import { calculateMCStats } from '../../data/multipleChoiceMockData';

export function MCRadarChart({
  data,
  width = 400,
  height = 400,
  animated = true,
}: MultipleChoiceVisualizationProps) {
  const stats = useMemo(() => calculateMCStats(data), [data]);
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(width, height) / 2 - 60;

  const numOptions = data.options.length;
  const angleStep = (2 * Math.PI) / numOptions;

  // Calculate point positions for a given set of values
  const getPoints = (values: number[]) => {
    return values.map((value, i) => {
      const angle = i * angleStep - Math.PI / 2; // Start from top
      const r = (value / 100) * radius;
      return {
        x: centerX + r * Math.cos(angle),
        y: centerY + r * Math.sin(angle),
      };
    });
  };

  // Get values for each dataset
  const crowdMeanValues = stats.optionStats.map((s) => s.mean);
  const userValues = data.options.map((opt) => data.userPrediction[opt.id]);
  const actualValues = data.options.map((opt) => data.actualOutcome[opt.id]);

  const crowdPoints = getPoints(crowdMeanValues);
  const userPoints = getPoints(userValues);
  const actualPoints = getPoints(actualValues);

  // Create path from points
  const pointsToPath = (points: { x: number; y: number }[]) => {
    return points.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`)).join(' ') + ' Z';
  };

  // Calculate axis endpoints
  const axisEndpoints = data.options.map((_, i) => {
    const angle = i * angleStep - Math.PI / 2;
    return {
      x: centerX + radius * Math.cos(angle),
      y: centerY + radius * Math.sin(angle),
    };
  });

  // Label positions (slightly outside the chart)
  const labelPositions = data.options.map((_, i) => {
    const angle = i * angleStep - Math.PI / 2;
    const labelRadius = radius + 30;
    return {
      x: centerX + labelRadius * Math.cos(angle),
      y: centerY + labelRadius * Math.sin(angle),
    };
  });

  return (
    <div className="visualization-card">
      <h3 className="visualization-title">Radar Comparison</h3>
      <p className="text-gray-500 text-sm mb-4">
        Compare your predictions against the crowd and actual results
      </p>

      <svg width={width} height={height}>
        {/* Background circles */}
        {[25, 50, 75, 100].map((percent) => (
          <circle
            key={percent}
            cx={centerX}
            cy={centerY}
            r={(percent / 100) * radius}
            fill="none"
            stroke="#374151"
            strokeWidth={1}
            strokeDasharray="2,2"
          />
        ))}

        {/* Percentage labels */}
        {[25, 50, 75].map((percent) => (
          <text
            key={percent}
            x={centerX + 5}
            y={centerY - (percent / 100) * radius - 2}
            className="text-[10px] fill-gray-500"
          >
            {percent}%
          </text>
        ))}

        {/* Axis lines */}
        {axisEndpoints.map((end, i) => (
          <line
            key={i}
            x1={centerX}
            y1={centerY}
            x2={end.x}
            y2={end.y}
            stroke="#4b5563"
            strokeWidth={1}
          />
        ))}

        {/* Option labels */}
        {data.options.map((opt, i) => (
          <text
            key={opt.id}
            x={labelPositions[i].x}
            y={labelPositions[i].y}
            textAnchor="middle"
            dominantBaseline="middle"
            className="text-xs fill-gray-300 font-medium"
            style={{ fill: opt.color }}
          >
            {opt.label}
          </text>
        ))}

        {/* Crowd mean area */}
        <motion.path
          d={pointsToPath(crowdPoints)}
          fill="#9ca3af"
          fillOpacity={0.15}
          stroke="#9ca3af"
          strokeWidth={2}
          strokeDasharray="4,4"
          initial={animated ? { opacity: 0, scale: 0.5 } : {}}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          style={{ transformOrigin: `${centerX}px ${centerY}px` }}
        />

        {/* User prediction area */}
        <motion.path
          d={pointsToPath(userPoints)}
          fill="#6366f1"
          fillOpacity={0.2}
          stroke="#6366f1"
          strokeWidth={2}
          initial={animated ? { opacity: 0, scale: 0.5 } : {}}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          style={{ transformOrigin: `${centerX}px ${centerY}px` }}
        />

        {/* Actual outcome area */}
        <motion.path
          d={pointsToPath(actualPoints)}
          fill="#10b981"
          fillOpacity={0.2}
          stroke="#10b981"
          strokeWidth={3}
          initial={animated ? { opacity: 0, scale: 0.5 } : {}}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          style={{ transformOrigin: `${centerX}px ${centerY}px` }}
        />

        {/* Data points */}
        {userPoints.map((point, i) => (
          <motion.circle
            key={`user-${i}`}
            cx={point.x}
            cy={point.y}
            r={5}
            fill="#6366f1"
            stroke="white"
            strokeWidth={2}
            initial={animated ? { scale: 0 } : {}}
            animate={{ scale: 1 }}
            transition={{ duration: 0.3, delay: 0.6 + i * 0.05 }}
          />
        ))}

        {actualPoints.map((point, i) => (
          <motion.circle
            key={`actual-${i}`}
            cx={point.x}
            cy={point.y}
            r={5}
            fill="#10b981"
            stroke="white"
            strokeWidth={2}
            initial={animated ? { scale: 0 } : {}}
            animate={{ scale: 1 }}
            transition={{ duration: 0.3, delay: 0.8 + i * 0.05 }}
          />
        ))}
      </svg>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mt-2 text-sm justify-center">
        <div className="flex items-center gap-2">
          <div className="w-4 h-1 bg-gray-400 border-dashed border-b-2 border-gray-400" />
          <span className="text-gray-400">Crowd Mean</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-indigo-500/30 border-2 border-indigo-500" />
          <span className="text-gray-400">Your Prediction</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-emerald-500/30 border-2 border-emerald-500" />
          <span className="text-gray-400">Actual Result</span>
        </div>
      </div>
    </div>
  );
}
