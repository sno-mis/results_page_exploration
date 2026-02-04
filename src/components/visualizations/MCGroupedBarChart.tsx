import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { MultipleChoiceVisualizationProps } from '../../types';
import { calculateMCStats } from '../../data/multipleChoiceMockData';

export function MCGroupedBarChart({
  data,
  width = 500,
  animated = true,
}: MultipleChoiceVisualizationProps) {
  const stats = useMemo(() => calculateMCStats(data), [data]);

  const padding = { top: 20, right: 20, bottom: 20, left: 100 };
  const chartWidth = width - padding.left - padding.right;

  const rowHeight = 60;
  const barHeight = 16;
  const totalHeight = padding.top + data.options.length * rowHeight + padding.bottom;

  return (
    <div className="visualization-card">
      <h3 className="visualization-title">Prediction vs Actual</h3>
      <p className="text-gray-500 text-sm mb-4">
        Compare your predictions against what actually happened
      </p>

      <svg width={width} height={totalHeight}>
        <defs>
          {data.options.map((opt) => (
            <linearGradient key={opt.id} id={`bar-grad-${opt.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={opt.color} />
              <stop offset="100%" stopColor={opt.color} stopOpacity={0.7} />
            </linearGradient>
          ))}
        </defs>

        <g transform={`translate(${padding.left}, ${padding.top})`}>
          {/* Grid lines */}
          {[0, 25, 50, 75, 100].map((tick) => (
            <g key={tick}>
              <line
                x1={(tick / 100) * chartWidth}
                y1={0}
                x2={(tick / 100) * chartWidth}
                y2={data.options.length * rowHeight}
                stroke="#374151"
                strokeWidth={1}
                strokeDasharray={tick === 0 ? 'none' : '2,4'}
              />
              <text
                x={(tick / 100) * chartWidth}
                y={data.options.length * rowHeight + 15}
                textAnchor="middle"
                className="text-[10px] fill-gray-500"
              >
                {tick}%
              </text>
            </g>
          ))}

          {/* Rows for each option */}
          {stats.optionStats.map((opt, i) => {
            const y = i * rowHeight;
            const userWidth = (opt.userPrediction / 100) * chartWidth;
            const actualWidth = (opt.actual / 100) * chartWidth;
            const crowdWidth = (opt.mean / 100) * chartWidth;

            return (
              <g key={opt.optionId} transform={`translate(0, ${y})`}>
                {/* Option label */}
                <text
                  x={-10}
                  y={rowHeight / 2}
                  textAnchor="end"
                  dominantBaseline="middle"
                  className="text-xs fill-gray-300 font-medium"
                >
                  {opt.label}
                </text>

                {/* Crowd mean (background reference) */}
                <motion.rect
                  x={0}
                  y={10}
                  width={crowdWidth}
                  height={barHeight}
                  fill={opt.color}
                  opacity={0.2}
                  rx={3}
                  initial={animated ? { width: 0 } : {}}
                  animate={{ width: crowdWidth }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                />

                {/* Your prediction bar */}
                <motion.rect
                  x={0}
                  y={10}
                  width={userWidth}
                  height={barHeight}
                  fill={`url(#bar-grad-${opt.optionId})`}
                  opacity={0.7}
                  rx={3}
                  initial={animated ? { width: 0 } : {}}
                  animate={{ width: userWidth }}
                  transition={{ duration: 0.6, delay: i * 0.1 + 0.1 }}
                />

                {/* Your prediction value */}
                <motion.text
                  x={userWidth + 5}
                  y={18}
                  className="text-[10px] fill-gray-400"
                  initial={animated ? { opacity: 0 } : {}}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.1 + 0.5 }}
                >
                  You: {Math.round(opt.userPrediction)}%
                </motion.text>

                {/* Actual result bar */}
                <motion.rect
                  x={0}
                  y={32}
                  width={actualWidth}
                  height={barHeight}
                  fill={opt.color}
                  stroke="white"
                  strokeWidth={1.5}
                  rx={3}
                  initial={animated ? { width: 0 } : {}}
                  animate={{ width: actualWidth }}
                  transition={{ duration: 0.6, delay: i * 0.1 + 0.3 }}
                />

                {/* Actual value */}
                <motion.text
                  x={actualWidth + 5}
                  y={40}
                  className="text-[10px] fill-white font-medium"
                  initial={animated ? { opacity: 0 } : {}}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.1 + 0.7 }}
                >
                  Actual: {Math.round(opt.actual)}%
                </motion.text>

                {/* Error indicator */}
                {opt.userError > 0 && (
                  <motion.text
                    x={Math.max(userWidth, actualWidth) + 70}
                    y={28}
                    className={`text-[10px] font-medium ${
                      opt.userError < 5
                        ? 'fill-green-400'
                        : opt.userError < 10
                        ? 'fill-yellow-400'
                        : 'fill-red-400'
                    }`}
                    initial={animated ? { opacity: 0 } : {}}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.1 + 0.8 }}
                  >
                    {opt.userPrediction > opt.actual ? '↓' : '↑'} {Math.round(opt.userError)} off
                  </motion.text>
                )}

                {/* Surprisingly popular badge */}
                {stats.surprisinglyPopular?.optionId === opt.optionId && (
                  <motion.g
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 1, type: 'spring' }}
                  >
                    <rect
                      x={-95}
                      y={20}
                      width={70}
                      height={18}
                      fill="#f59e0b"
                      rx={9}
                    />
                    <text
                      x={-60}
                      y={32}
                      textAnchor="middle"
                      className="text-[9px] fill-white font-bold"
                    >
                      SURPRISE!
                    </text>
                  </motion.g>
                )}
              </g>
            );
          })}
        </g>
      </svg>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mt-2 text-xs justify-center text-gray-500">
        <div className="flex items-center gap-1">
          <div className="w-3 h-2 rounded-sm bg-gray-500 opacity-70" />
          <span>Your prediction</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-2 rounded-sm bg-gray-500 border border-white" />
          <span>Actual result</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-2 rounded-sm bg-gray-500 opacity-20" />
          <span>Crowd average</span>
        </div>
      </div>
    </div>
  );
}
