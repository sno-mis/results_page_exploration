import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { MultipleChoiceVisualizationProps } from '../../types';
import { getOptionPredictionDistribution } from '../../data/multipleChoiceMockData';

// KDE calculation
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

type CompareMode = 'user-vs-crowd' | 'predicted-vs-actual';

export function MCSplitViolin({
  data,
  width = 500,
  height = 400,
  animated = true,
}: MultipleChoiceVisualizationProps) {
  const [compareMode, setCompareMode] = useState<CompareMode>('user-vs-crowd');

  const padding = { top: 50, right: 30, bottom: 50, left: 100 };
  const chartWidth = width - padding.left - padding.right;
  const rowHeight = (height - padding.top - padding.bottom) / data.options.length;
  const maxViolinWidth = rowHeight * 0.8;

  // Generate comparison data based on mode
  const violinData = useMemo(() => {
    return data.options.map((opt) => {
      const crowdValues = getOptionPredictionDistribution(data, opt.id);
      const crowdKDE = calculateKDE(crowdValues, 6);

      // Normalize
      const maxDensity = Math.max(...crowdKDE.map((k) => k.density));
      const normalizedCrowdKDE = crowdKDE.map((k) => ({
        ...k,
        density: k.density / maxDensity,
      }));

      // For "user vs crowd", we'll show user's single prediction as a spike
      // For "predicted vs actual", we compare crowd prediction distribution vs a spike at actual

      return {
        option: opt,
        crowdKDE: normalizedCrowdKDE,
        crowdMean: crowdValues.reduce((a, b) => a + b, 0) / crowdValues.length,
        userPrediction: data.userPrediction[opt.id],
        actual: data.actualOutcome[opt.id],
      };
    });
  }, [data]);

  // Create half-violin path (one side only)
  const createHalfViolin = (
    kde: { x: number; density: number }[],
    centerY: number,
    direction: 'up' | 'down'
  ) => {
    const multiplier = direction === 'up' ? -1 : 1;

    const points = kde.map((d) => ({
      x: (d.x / 100) * chartWidth,
      y: centerY + multiplier * d.density * (maxViolinWidth / 2),
    }));

    let path = `M ${points[0].x} ${centerY}`;
    points.forEach((p) => {
      path += ` L ${p.x} ${p.y}`;
    });
    path += ` L ${points[points.length - 1].x} ${centerY}`;

    return path;
  };

  const leftLabel = compareMode === 'user-vs-crowd' ? 'Your Prediction' : 'Crowd Prediction';
  const rightLabel = compareMode === 'user-vs-crowd' ? 'Crowd Distribution' : 'Actual Result';
  const leftColor = '#6366f1';
  const rightColor = compareMode === 'user-vs-crowd' ? '#8b5cf6' : '#10b981';

  return (
    <div className="visualization-card">
      <h3 className="visualization-title">Split Violin Comparison</h3>
      <p className="text-gray-500 text-sm mb-2">
        Compare distributions side-by-side like a probability "tug-of-war"
      </p>

      {/* Mode toggle */}
      <div className="flex justify-center mb-4">
        <div className="inline-flex rounded-lg bg-gray-900 p-1">
          <button
            onClick={() => setCompareMode('user-vs-crowd')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              compareMode === 'user-vs-crowd'
                ? 'bg-gray-700 text-white'
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            You vs Crowd
          </button>
          <button
            onClick={() => setCompareMode('predicted-vs-actual')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              compareMode === 'predicted-vs-actual'
                ? 'bg-gray-700 text-white'
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            Predicted vs Actual
          </button>
        </div>
      </div>

      <svg width={width} height={height}>
        <defs>
          <linearGradient id="left-grad" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor={leftColor} stopOpacity={0.2} />
            <stop offset="100%" stopColor={leftColor} stopOpacity={0.7} />
          </linearGradient>
          <linearGradient id="right-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={rightColor} stopOpacity={0.2} />
            <stop offset="100%" stopColor={rightColor} stopOpacity={0.7} />
          </linearGradient>
        </defs>

        <g transform={`translate(${padding.left}, ${padding.top})`}>
          {/* Header labels */}
          <text x={chartWidth / 4} y={-25} textAnchor="middle" className="text-xs fill-indigo-400 font-medium">
            {leftLabel}
          </text>
          <text x={(chartWidth * 3) / 4} y={-25} textAnchor="middle" className="text-xs font-medium" fill={rightColor}>
            {rightLabel}
          </text>

          {/* Center line */}
          <line
            x1={chartWidth / 2}
            y1={-10}
            x2={chartWidth / 2}
            y2={height - padding.top - padding.bottom + 10}
            stroke="#4b5563"
            strokeWidth={1}
          />

          {/* X-axis labels */}
          {[0, 25, 50, 75, 100].map((tick) => (
            <text
              key={tick}
              x={(tick / 100) * chartWidth}
              y={height - padding.top - padding.bottom + 18}
              textAnchor="middle"
              className="text-[10px] fill-gray-500"
            >
              {tick}%
            </text>
          ))}

          {/* Split violins */}
          {violinData.map((row, i) => {
            const centerY = i * rowHeight + rowHeight / 2;

            return (
              <g key={row.option.id}>
                {/* Option label */}
                <text
                  x={-10}
                  y={centerY}
                  textAnchor="end"
                  dominantBaseline="middle"
                  className="text-xs font-medium"
                  fill={row.option.color}
                >
                  {row.option.label}
                </text>

                {/* Upper half - Left comparison */}
                {compareMode === 'user-vs-crowd' ? (
                  // User prediction as spike
                  <motion.g
                    initial={animated ? { opacity: 0, scaleY: 0 } : {}}
                    animate={{ opacity: 1, scaleY: 1 }}
                    transition={{ duration: 0.4, delay: i * 0.1 }}
                    style={{ transformOrigin: `0 ${centerY}px` }}
                  >
                    <line
                      x1={(row.userPrediction / 100) * chartWidth}
                      y1={centerY}
                      x2={(row.userPrediction / 100) * chartWidth}
                      y2={centerY - maxViolinWidth / 2}
                      stroke={leftColor}
                      strokeWidth={4}
                      strokeLinecap="round"
                    />
                    <circle
                      cx={(row.userPrediction / 100) * chartWidth}
                      cy={centerY - maxViolinWidth / 2 - 4}
                      r={4}
                      fill={leftColor}
                    />
                  </motion.g>
                ) : (
                  // Crowd distribution (upper half)
                  <motion.path
                    d={createHalfViolin(row.crowdKDE, centerY, 'up')}
                    fill="url(#left-grad)"
                    stroke={leftColor}
                    strokeWidth={1}
                    initial={animated ? { opacity: 0, scaleY: 0 } : {}}
                    animate={{ opacity: 1, scaleY: 1 }}
                    transition={{ duration: 0.4, delay: i * 0.1 }}
                    style={{ transformOrigin: `0 ${centerY}px` }}
                  />
                )}

                {/* Lower half - Right comparison */}
                {compareMode === 'user-vs-crowd' ? (
                  // Crowd distribution (lower half)
                  <motion.path
                    d={createHalfViolin(row.crowdKDE, centerY, 'down')}
                    fill="url(#right-grad)"
                    stroke={rightColor}
                    strokeWidth={1}
                    initial={animated ? { opacity: 0, scaleY: 0 } : {}}
                    animate={{ opacity: 1, scaleY: 1 }}
                    transition={{ duration: 0.4, delay: i * 0.1 + 0.1 }}
                    style={{ transformOrigin: `0 ${centerY}px` }}
                  />
                ) : (
                  // Actual as spike
                  <motion.g
                    initial={animated ? { opacity: 0, scaleY: 0 } : {}}
                    animate={{ opacity: 1, scaleY: 1 }}
                    transition={{ duration: 0.4, delay: i * 0.1 + 0.1 }}
                    style={{ transformOrigin: `0 ${centerY}px` }}
                  >
                    <line
                      x1={(row.actual / 100) * chartWidth}
                      y1={centerY}
                      x2={(row.actual / 100) * chartWidth}
                      y2={centerY + maxViolinWidth / 2}
                      stroke={rightColor}
                      strokeWidth={4}
                      strokeLinecap="round"
                    />
                    <circle
                      cx={(row.actual / 100) * chartWidth}
                      cy={centerY + maxViolinWidth / 2 + 4}
                      r={4}
                      fill={rightColor}
                    />
                  </motion.g>
                )}

                {/* Center baseline */}
                <line
                  x1={0}
                  y1={centerY}
                  x2={chartWidth}
                  y2={centerY}
                  stroke="#374151"
                  strokeWidth={1}
                />
              </g>
            );
          })}
        </g>
      </svg>

      {/* Insight */}
      <div className="mt-2 text-center text-xs text-gray-500">
        {compareMode === 'user-vs-crowd'
          ? 'See how your prediction compares to where the crowd predicted'
          : 'Compare what people predicted vs what actually happened'}
      </div>
    </div>
  );
}
