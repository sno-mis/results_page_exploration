import { motion } from 'framer-motion';
import { MultipleChoiceVisualizationProps } from '../../types';
import { calculateMCStats } from '../../data/multipleChoiceMockData';
import { useMemo } from 'react';

export function MCSlopeChart({
  data,
  width = 500,
  height = 300,
  animated = true,
}: MultipleChoiceVisualizationProps) {
  const stats = useMemo(() => calculateMCStats(data), [data]);
  const padding = { top: 40, right: 80, bottom: 40, left: 80 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  // Scale Y: 0-100% maps to chartHeight-0
  const scaleY = (value: number) => chartHeight - (value / 100) * chartHeight;

  return (
    <div className="visualization-card">
      <h3 className="visualization-title">Prediction → Reality</h3>
      <p className="text-gray-500 text-sm mb-4">
        See how your predictions shifted from expectation to outcome
      </p>

      <svg width={width} height={height}>
        <g transform={`translate(${padding.left}, ${padding.top})`}>
          {/* Left axis (Your Prediction) */}
          <line x1={0} y1={0} x2={0} y2={chartHeight} stroke="#4b5563" strokeWidth={2} />
          <text x={0} y={-15} textAnchor="middle" className="text-xs fill-gray-400 font-medium">
            Your Prediction
          </text>

          {/* Right axis (Actual) */}
          <line x1={chartWidth} y1={0} x2={chartWidth} y2={chartHeight} stroke="#4b5563" strokeWidth={2} />
          <text x={chartWidth} y={-15} textAnchor="middle" className="text-xs fill-gray-400 font-medium">
            Actual Result
          </text>

          {/* Y-axis labels */}
          {[0, 25, 50, 75, 100].map((tick) => (
            <g key={tick}>
              <text
                x={-10}
                y={scaleY(tick)}
                textAnchor="end"
                dominantBaseline="middle"
                className="text-[10px] fill-gray-500"
              >
                {tick}%
              </text>
              <text
                x={chartWidth + 10}
                y={scaleY(tick)}
                textAnchor="start"
                dominantBaseline="middle"
                className="text-[10px] fill-gray-500"
              >
                {tick}%
              </text>
              {/* Grid line */}
              <line
                x1={0}
                y1={scaleY(tick)}
                x2={chartWidth}
                y2={scaleY(tick)}
                stroke="#374151"
                strokeWidth={1}
                strokeDasharray="2,4"
                opacity={0.5}
              />
            </g>
          ))}

          {/* Slope lines for each option */}
          {stats.optionStats.map((opt, i) => {
            const startY = scaleY(opt.userPrediction);
            const endY = scaleY(opt.actual);
            const isUp = opt.actual > opt.userPrediction;
            const diff = Math.abs(opt.actual - opt.userPrediction);

            return (
              <g key={opt.optionId}>
                {/* Connection line */}
                <motion.line
                  x1={0}
                  y1={startY}
                  x2={chartWidth}
                  y2={endY}
                  stroke={opt.color}
                  strokeWidth={3}
                  strokeLinecap="round"
                  initial={animated ? { pathLength: 0, opacity: 0 } : {}}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.8, delay: i * 0.15 }}
                />

                {/* Start dot (prediction) */}
                <motion.circle
                  cx={0}
                  cy={startY}
                  r={8}
                  fill={opt.color}
                  stroke="white"
                  strokeWidth={2}
                  initial={animated ? { scale: 0 } : {}}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.3, delay: i * 0.15 }}
                />

                {/* End dot (actual) */}
                <motion.circle
                  cx={chartWidth}
                  cy={endY}
                  r={8}
                  fill={opt.color}
                  stroke="white"
                  strokeWidth={2}
                  initial={animated ? { scale: 0 } : {}}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.3, delay: i * 0.15 + 0.6 }}
                />

                {/* Label on left */}
                <motion.text
                  x={-15}
                  y={startY}
                  textAnchor="end"
                  dominantBaseline="middle"
                  className="text-[10px] font-medium"
                  fill={opt.color}
                  initial={animated ? { opacity: 0, x: -25 } : {}}
                  animate={{ opacity: 1, x: -15 }}
                  transition={{ delay: i * 0.15 + 0.2 }}
                >
                  {opt.label}
                </motion.text>

                {/* Label on right with change indicator */}
                <motion.text
                  x={chartWidth + 15}
                  y={endY}
                  textAnchor="start"
                  dominantBaseline="middle"
                  className="text-[10px] font-medium"
                  fill={opt.color}
                  initial={animated ? { opacity: 0, x: chartWidth + 25 } : {}}
                  animate={{ opacity: 1, x: chartWidth + 15 }}
                  transition={{ delay: i * 0.15 + 0.8 }}
                >
                  {opt.label} {diff > 2 && (isUp ? `↑${Math.round(diff)}` : `↓${Math.round(diff)}`)}
                </motion.text>
              </g>
            );
          })}
        </g>
      </svg>

      {/* Insight */}
      <div className="mt-4 text-center text-sm text-gray-500">
        {stats.optionStats.some(o => Math.abs(o.userPrediction - o.actual) > 15) ? (
          <span className="text-amber-400">Big shifts detected! Some predictions were way off.</span>
        ) : (
          <span className="text-emerald-400">Predictions were fairly close to reality!</span>
        )}
      </div>
    </div>
  );
}
