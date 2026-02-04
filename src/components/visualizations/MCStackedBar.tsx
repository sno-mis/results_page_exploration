import { motion } from 'framer-motion';
import { MultipleChoiceVisualizationProps } from '../../types';
import { calculateMCStats } from '../../data/multipleChoiceMockData';
import { useMemo } from 'react';

export function MCStackedBar({
  data,
  width = 500,
  animated = true,
}: MultipleChoiceVisualizationProps) {
  const stats = useMemo(() => calculateMCStats(data), [data]);
  const padding = { top: 20, right: 20, bottom: 20, left: 100 };
  const chartWidth = width - padding.left - padding.right;
  const barHeight = 40;
  const barGap = 30;

  // Calculate cumulative positions for stacked bars
  const getStackedPositions = (values: Record<string, number>) => {
    let cumulative = 0;
    return data.options.map((opt) => {
      const start = cumulative;
      const width = values[opt.id];
      cumulative += width;
      return { optionId: opt.id, start, width, color: opt.color };
    });
  };

  const crowdMeanValues: Record<string, number> = {};
  stats.optionStats.forEach((s) => {
    crowdMeanValues[s.optionId] = s.mean;
  });

  const crowdStack = getStackedPositions(crowdMeanValues);
  const userStack = getStackedPositions(data.userPrediction);
  const actualStack = getStackedPositions(data.actualOutcome);

  const rows = [
    { label: 'Crowd Mean', stack: crowdStack, y: 0 },
    { label: 'Your Prediction', stack: userStack, y: barHeight + barGap },
    { label: 'Actual Result', stack: actualStack, y: (barHeight + barGap) * 2 },
  ];

  const totalHeight = padding.top + rows.length * (barHeight + barGap) - barGap + padding.bottom;

  return (
    <div className="visualization-card">
      <h3 className="visualization-title">Stacked Comparison</h3>
      <p className="text-gray-500 text-sm mb-4">
        See how predictions stack up against reality
      </p>

      <svg width={width} height={totalHeight}>
        <g transform={`translate(${padding.left}, ${padding.top})`}>
          {rows.map((row, rowIndex) => (
            <g key={row.label} transform={`translate(0, ${row.y})`}>
              {/* Row label */}
              <text
                x={-10}
                y={barHeight / 2}
                textAnchor="end"
                dominantBaseline="middle"
                className="text-xs fill-gray-400"
              >
                {row.label}
              </text>

              {/* Stacked segments */}
              {row.stack.map((segment, i) => (
                <motion.rect
                  key={segment.optionId}
                  x={(segment.start / 100) * chartWidth}
                  y={0}
                  width={(segment.width / 100) * chartWidth}
                  height={barHeight}
                  fill={segment.color}
                  opacity={rowIndex === 2 ? 1 : 0.7}
                  stroke={rowIndex === 2 ? 'white' : 'none'}
                  strokeWidth={rowIndex === 2 ? 2 : 0}
                  rx={i === 0 ? 4 : 0}
                  initial={animated ? { scaleX: 0 } : { scaleX: 1 }}
                  animate={{ scaleX: 1 }}
                  transition={{
                    duration: 0.4,
                    delay: rowIndex * 0.2 + i * 0.05,
                    ease: 'easeOut',
                  }}
                  style={{ transformOrigin: 'left' }}
                />
              ))}

              {/* Percentage labels inside segments */}
              {row.stack.map((segment) => {
                const segmentWidth = (segment.width / 100) * chartWidth;
                if (segmentWidth < 30) return null; // Skip if too narrow

                return (
                  <motion.text
                    key={`label-${segment.optionId}`}
                    x={(segment.start / 100) * chartWidth + segmentWidth / 2}
                    y={barHeight / 2}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="text-xs fill-white font-medium"
                    initial={animated ? { opacity: 0 } : { opacity: 1 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: rowIndex * 0.2 + 0.4 }}
                  >
                    {Math.round(segment.width)}%
                  </motion.text>
                );
              })}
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
    </div>
  );
}
