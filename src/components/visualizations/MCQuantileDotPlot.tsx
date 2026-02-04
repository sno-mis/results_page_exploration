import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { MultipleChoiceVisualizationProps } from '../../types';
import { getOptionPredictionDistribution } from '../../data/multipleChoiceMockData';

export function MCQuantileDotPlot({
  data,
  width = 500,
  height = 350,
  animated = true,
}: MultipleChoiceVisualizationProps) {
  const padding = { top: 30, right: 30, bottom: 50, left: 100 };
  const chartWidth = width - padding.left - padding.right;
  const rowHeight = (height - padding.top - padding.bottom) / data.options.length;

  const dotsPerRow = 20; // Each dot = 5% of predictions
  const dotRadius = Math.min(8, (chartWidth / 100) * 4);

  // Calculate quantile positions for dots
  const quantileDots = useMemo(() => {
    return data.options.map((opt) => {
      const values = getOptionPredictionDistribution(data, opt.id);
      const sorted = [...values].sort((a, b) => a - b);
      const n = sorted.length;

      // Get value at each quantile (every 5%)
      const dots: { quantile: number; value: number }[] = [];
      for (let i = 0; i < dotsPerRow; i++) {
        const quantile = (i + 0.5) / dotsPerRow; // Center of each 5% bin
        const index = Math.floor(quantile * n);
        dots.push({
          quantile,
          value: sorted[Math.min(index, n - 1)],
        });
      }

      return { option: opt, dots };
    });
  }, [data]);

  return (
    <div className="visualization-card">
      <h3 className="visualization-title">Quantile Dot Plot</h3>
      <p className="text-gray-500 text-sm mb-4">
        Each dot represents 5% of predictions - see where they cluster
      </p>

      <svg width={width} height={height}>
        <g transform={`translate(${padding.left}, ${padding.top})`}>
          {/* X-axis grid lines */}
          {[0, 25, 50, 75, 100].map((tick) => (
            <g key={tick}>
              <line
                x1={(tick / 100) * chartWidth}
                y1={0}
                x2={(tick / 100) * chartWidth}
                y2={height - padding.top - padding.bottom}
                stroke="#374151"
                strokeWidth={1}
                strokeDasharray="2,4"
              />
              <text
                x={(tick / 100) * chartWidth}
                y={height - padding.top - padding.bottom + 18}
                textAnchor="middle"
                className="text-[10px] fill-gray-500"
              >
                {tick}%
              </text>
            </g>
          ))}

          <text
            x={chartWidth / 2}
            y={height - padding.top - padding.bottom + 35}
            textAnchor="middle"
            className="text-[10px] fill-gray-400"
          >
            Predicted percentage
          </text>

          {/* Quantile dots for each option */}
          {quantileDots.map((row, i) => {
            const rowY = i * rowHeight + rowHeight / 2;
            const actual = data.actualOutcome[row.option.id];
            const userPred = data.userPrediction[row.option.id];

            return (
              <g key={row.option.id}>
                {/* Option label */}
                <text
                  x={-10}
                  y={rowY}
                  textAnchor="end"
                  dominantBaseline="middle"
                  className="text-xs font-medium"
                  fill={row.option.color}
                >
                  {row.option.label}
                </text>

                {/* Baseline */}
                <line
                  x1={0}
                  y1={rowY}
                  x2={chartWidth}
                  y2={rowY}
                  stroke="#374151"
                  strokeWidth={1}
                />

                {/* Dots */}
                {row.dots.map((dot, j) => (
                  <motion.circle
                    key={j}
                    cx={(dot.value / 100) * chartWidth}
                    cy={rowY}
                    r={dotRadius}
                    fill={row.option.color}
                    stroke="white"
                    strokeWidth={1}
                    opacity={0.8}
                    initial={animated ? { scale: 0, opacity: 0 } : {}}
                    animate={{ scale: 1, opacity: 0.8 }}
                    transition={{
                      duration: 0.2,
                      delay: animated ? i * 0.1 + j * 0.02 : 0,
                      type: 'spring',
                      stiffness: 300,
                    }}
                  />
                ))}

                {/* Actual outcome marker */}
                <motion.g
                  initial={animated ? { opacity: 0, y: 10 } : {}}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 + 0.5 }}
                >
                  <line
                    x1={(actual / 100) * chartWidth}
                    y1={rowY - rowHeight * 0.35}
                    x2={(actual / 100) * chartWidth}
                    y2={rowY + rowHeight * 0.35}
                    stroke="#10b981"
                    strokeWidth={3}
                    strokeLinecap="round"
                  />
                  <text
                    x={(actual / 100) * chartWidth}
                    y={rowY - rowHeight * 0.35 - 5}
                    textAnchor="middle"
                    className="text-[9px] fill-emerald-400 font-medium"
                  >
                    {Math.round(actual)}%
                  </text>
                </motion.g>

                {/* User prediction marker */}
                <motion.g
                  initial={animated ? { opacity: 0, y: -10 } : {}}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 + 0.6 }}
                >
                  <polygon
                    points={`
                      ${(userPred / 100) * chartWidth},${rowY + rowHeight * 0.35 + 2}
                      ${(userPred / 100) * chartWidth - 6},${rowY + rowHeight * 0.35 + 12}
                      ${(userPred / 100) * chartWidth + 6},${rowY + rowHeight * 0.35 + 12}
                    `}
                    fill="#6366f1"
                    stroke="white"
                    strokeWidth={1.5}
                  />
                </motion.g>
              </g>
            );
          })}
        </g>
      </svg>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mt-2 text-xs justify-center text-gray-500">
        <div className="flex items-center gap-1">
          <div className="flex gap-0.5">
            {[1, 2, 3].map((n) => (
              <div key={n} className="w-2 h-2 rounded-full bg-gray-500 opacity-60" />
            ))}
          </div>
          <span>Each dot = 5% of predictions</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-1 h-3 bg-emerald-500 rounded" />
          <span>Actual result</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-b-[6px] border-b-indigo-500" />
          <span>Your prediction</span>
        </div>
      </div>
    </div>
  );
}
