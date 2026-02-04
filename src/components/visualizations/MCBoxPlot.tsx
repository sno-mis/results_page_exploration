import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { MultipleChoiceVisualizationProps } from '../../types';
import { getOptionPredictionDistribution } from '../../data/multipleChoiceMockData';

function calculateQuartiles(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;

  const q1Index = Math.floor(n * 0.25);
  const q2Index = Math.floor(n * 0.5);
  const q3Index = Math.floor(n * 0.75);

  return {
    min: sorted[0],
    q1: sorted[q1Index],
    median: sorted[q2Index],
    q3: sorted[q3Index],
    max: sorted[n - 1],
  };
}

export function MCBoxPlot({
  data,
  width = 500,
  height = 300,
  animated = true,
}: MultipleChoiceVisualizationProps) {
  const padding = { top: 30, right: 30, bottom: 70, left: 50 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const boxWidth = Math.min(60, chartWidth / data.options.length - 20);

  // Calculate quartiles for each option
  const boxData = useMemo(() => {
    return data.options.map((opt) => {
      const values = getOptionPredictionDistribution(data, opt.id);
      const quartiles = calculateQuartiles(values);
      return {
        option: opt,
        ...quartiles,
        userPrediction: data.userPrediction[opt.id],
        actual: data.actualOutcome[opt.id],
      };
    });
  }, [data]);

  const scaleY = (value: number) => chartHeight - (value / 100) * chartHeight;

  return (
    <div className="visualization-card">
      <h3 className="visualization-title">Prediction Spread (Box Plot)</h3>
      <p className="text-gray-500 text-sm mb-4">
        Shows the range and distribution of predictions for each answer
      </p>

      <svg width={width} height={height}>
        <g transform={`translate(${padding.left}, ${padding.top})`}>
          {/* Y-axis */}
          <line x1={0} y1={0} x2={0} y2={chartHeight} stroke="#4b5563" strokeWidth={1} />

          {/* Y-axis labels and grid */}
          {[0, 25, 50, 75, 100].map((tick) => (
            <g key={tick}>
              <line
                x1={0}
                y1={scaleY(tick)}
                x2={chartWidth}
                y2={scaleY(tick)}
                stroke="#374151"
                strokeWidth={1}
                strokeDasharray="2,2"
              />
              <text
                x={-10}
                y={scaleY(tick)}
                textAnchor="end"
                dominantBaseline="middle"
                className="text-xs fill-gray-500"
              >
                {tick}%
              </text>
            </g>
          ))}

          {/* Box plots */}
          {boxData.map((box, i) => {
            const x = (i + 0.5) * (chartWidth / data.options.length);

            return (
              <g key={box.option.id}>
                {/* Whisker line (min to max) */}
                <motion.line
                  x1={x}
                  y1={scaleY(box.min)}
                  x2={x}
                  y2={scaleY(box.max)}
                  stroke={box.option.color}
                  strokeWidth={2}
                  initial={animated ? { opacity: 0 } : { opacity: 1 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3, delay: i * 0.1 }}
                />

                {/* Min whisker cap */}
                <motion.line
                  x1={x - boxWidth / 4}
                  y1={scaleY(box.min)}
                  x2={x + boxWidth / 4}
                  y2={scaleY(box.min)}
                  stroke={box.option.color}
                  strokeWidth={2}
                  initial={animated ? { opacity: 0 } : { opacity: 1 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3, delay: i * 0.1 }}
                />

                {/* Max whisker cap */}
                <motion.line
                  x1={x - boxWidth / 4}
                  y1={scaleY(box.max)}
                  x2={x + boxWidth / 4}
                  y2={scaleY(box.max)}
                  stroke={box.option.color}
                  strokeWidth={2}
                  initial={animated ? { opacity: 0 } : { opacity: 1 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3, delay: i * 0.1 }}
                />

                {/* Box (Q1 to Q3) */}
                <motion.rect
                  x={x - boxWidth / 2}
                  y={scaleY(box.q3)}
                  width={boxWidth}
                  height={scaleY(box.q1) - scaleY(box.q3)}
                  fill={box.option.color}
                  fillOpacity={0.3}
                  stroke={box.option.color}
                  strokeWidth={2}
                  rx={4}
                  initial={animated ? { scaleY: 0 } : { scaleY: 1 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.4, delay: i * 0.1 + 0.2 }}
                  style={{ transformOrigin: 'center' }}
                />

                {/* Median line */}
                <motion.line
                  x1={x - boxWidth / 2}
                  y1={scaleY(box.median)}
                  x2={x + boxWidth / 2}
                  y2={scaleY(box.median)}
                  stroke="white"
                  strokeWidth={2}
                  initial={animated ? { opacity: 0 } : { opacity: 1 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3, delay: i * 0.1 + 0.3 }}
                />

                {/* User prediction marker */}
                <motion.g
                  initial={animated ? { opacity: 0, x: -10 } : { opacity: 1, x: 0 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.1 + 0.5 }}
                >
                  <circle
                    cx={x - boxWidth / 2 - 12}
                    cy={scaleY(box.userPrediction)}
                    r={6}
                    fill="#6366f1"
                    stroke="white"
                    strokeWidth={2}
                  />
                </motion.g>

                {/* Actual outcome marker */}
                <motion.g
                  initial={animated ? { opacity: 0, x: 10 } : { opacity: 1, x: 0 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.1 + 0.6 }}
                >
                  <polygon
                    points={`
                      ${x + boxWidth / 2 + 12},${scaleY(box.actual)}
                      ${x + boxWidth / 2 + 6},${scaleY(box.actual) - 6}
                      ${x + boxWidth / 2 + 6},${scaleY(box.actual) + 6}
                    `}
                    fill="#10b981"
                    stroke="white"
                    strokeWidth={2}
                  />
                </motion.g>

                {/* Option label */}
                <text
                  x={x}
                  y={chartHeight + 20}
                  textAnchor="middle"
                  className="text-xs fill-gray-300 font-medium"
                >
                  {box.option.label}
                </text>
              </g>
            );
          })}
        </g>
      </svg>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mt-4 text-sm justify-center">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-indigo-500 border-2 border-white" />
          <span className="text-gray-400">Your Prediction</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-0 h-0 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent border-l-[10px] border-l-emerald-500" />
          <span className="text-gray-400">Actual Result</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-1 bg-white" />
          <span className="text-gray-400">Median Prediction</span>
        </div>
      </div>
    </div>
  );
}
