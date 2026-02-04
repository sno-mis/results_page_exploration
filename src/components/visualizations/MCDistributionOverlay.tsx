import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { MultipleChoiceVisualizationProps } from '../../types';
import { getOptionPredictionDistribution } from '../../data/multipleChoiceMockData';

// Simple KDE calculation
function calculateKDE(values: number[], bandwidth: number = 5, points: number = 50) {
  const result: { x: number; density: number }[] = [];

  for (let i = 0; i <= points; i++) {
    const x = (i / points) * 100;
    let density = 0;

    values.forEach((v) => {
      const u = (x - v) / bandwidth;
      density += Math.exp(-0.5 * u * u) / (bandwidth * Math.sqrt(2 * Math.PI));
    });

    density /= values.length;
    result.push({ x, density });
  }

  return result;
}

export function MCDistributionOverlay({
  data,
  width = 500,
  height = 300,
  animated = true,
}: MultipleChoiceVisualizationProps) {
  const padding = { top: 30, right: 30, bottom: 50, left: 50 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  // Calculate KDE for each option
  const distributions = useMemo(() => {
    return data.options.map((opt) => {
      const values = getOptionPredictionDistribution(data, opt.id);
      const kde = calculateKDE(values, 6);
      return { option: opt, kde };
    });
  }, [data]);

  // Find max density for scaling
  const maxDensity = useMemo(() => {
    return Math.max(...distributions.flatMap((d) => d.kde.map((k) => k.density)));
  }, [distributions]);

  // Create path for each distribution
  const createPath = (kde: { x: number; density: number }[], filled: boolean) => {
    const points = kde.map((d) => ({
      x: (d.x / 100) * chartWidth,
      y: chartHeight - (d.density / maxDensity) * chartHeight * 0.9,
    }));

    let path = `M ${points[0].x} ${filled ? chartHeight : points[0].y}`;
    if (filled) path += ` L ${points[0].x} ${points[0].y}`;

    for (let i = 1; i < points.length; i++) {
      path += ` L ${points[i].x} ${points[i].y}`;
    }

    if (filled) {
      path += ` L ${points[points.length - 1].x} ${chartHeight} Z`;
    }

    return path;
  };

  return (
    <div className="visualization-card">
      <h3 className="visualization-title">Prediction Distributions</h3>
      <p className="text-gray-500 text-sm mb-4">
        How predictions were distributed for each answer
      </p>

      <svg width={width} height={height}>
        <defs>
          {data.options.map((opt) => (
            <linearGradient
              key={opt.id}
              id={`gradient-${opt.id}`}
              x1="0%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <stop offset="0%" stopColor={opt.color} stopOpacity={0.4} />
              <stop offset="100%" stopColor={opt.color} stopOpacity={0.05} />
            </linearGradient>
          ))}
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

          <text
            x={chartWidth / 2}
            y={chartHeight + 38}
            textAnchor="middle"
            className="text-xs fill-gray-400"
          >
            Predicted percentage for each answer
          </text>

          {/* Distribution curves */}
          {distributions.map(({ option, kde }, i) => (
            <g key={option.id}>
              {/* Filled area */}
              <motion.path
                d={createPath(kde, true)}
                fill={`url(#gradient-${option.id})`}
                initial={animated ? { opacity: 0 } : { opacity: 1 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
              />

              {/* Line */}
              <motion.path
                d={createPath(kde, false)}
                fill="none"
                stroke={option.color}
                strokeWidth={2}
                initial={animated ? { pathLength: 0 } : { pathLength: 1 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.8, delay: i * 0.15 }}
              />

              {/* Actual outcome marker */}
              <motion.g
                initial={animated ? { opacity: 0, y: 10 } : { opacity: 1, y: 0 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 + i * 0.1 }}
              >
                <line
                  x1={(data.actualOutcome[option.id] / 100) * chartWidth}
                  y1={0}
                  x2={(data.actualOutcome[option.id] / 100) * chartWidth}
                  y2={chartHeight}
                  stroke={option.color}
                  strokeWidth={2}
                  strokeDasharray="4,4"
                />
                <circle
                  cx={(data.actualOutcome[option.id] / 100) * chartWidth}
                  cy={chartHeight + 8}
                  r={4}
                  fill={option.color}
                  stroke="white"
                  strokeWidth={1.5}
                />
              </motion.g>

              {/* User prediction marker */}
              <motion.g
                initial={animated ? { opacity: 0, y: -10 } : { opacity: 1, y: 0 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1 + i * 0.1 }}
              >
                <polygon
                  points={`
                    ${(data.userPrediction[option.id] / 100) * chartWidth},-8
                    ${(data.userPrediction[option.id] / 100) * chartWidth - 5},-16
                    ${(data.userPrediction[option.id] / 100) * chartWidth + 5},-16
                  `}
                  fill={option.color}
                  stroke="white"
                  strokeWidth={1.5}
                />
              </motion.g>
            </g>
          ))}
        </g>
      </svg>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mt-4 text-sm justify-center">
        {data.options.map((opt) => (
          <div key={opt.id} className="flex items-center gap-2">
            <div
              className="w-4 h-4 rounded"
              style={{ backgroundColor: opt.color }}
            />
            <span className="text-gray-300">{opt.label}</span>
          </div>
        ))}
      </div>
      <div className="flex gap-6 mt-2 text-xs text-gray-500 justify-center">
        <span>▼ Your prediction</span>
        <span>● Actual result</span>
      </div>
    </div>
  );
}
