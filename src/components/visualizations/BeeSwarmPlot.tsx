import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { VisualizationProps } from '../../types';
import { UserPositionMarker } from '../markers/UserPositionMarker';
import { ActualOutcomeMarker } from '../markers/ActualOutcomeMarker';

export function BeeSwarmPlot({
  data,
  width = 400,
  height = 200,
  showUserMarker = true,
  showActualMarker = true,
  animated = true,
}: VisualizationProps) {
  const padding = { top: 30, right: 20, bottom: 40, left: 40 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  // Calculate positions using simple collision detection
  const positions = useMemo(() => {
    const radius = 4;
    const sorted = [...data.predictions].sort((a, b) => a.value - b.value);
    const placed: { x: number; y: number; value: number }[] = [];

    sorted.forEach((pred) => {
      const x = (pred.value / 100) * chartWidth;
      let y = chartHeight / 2;
      let attempts = 0;
      const maxAttempts = 50;

      // Try to find a non-overlapping position
      while (attempts < maxAttempts) {
        let collision = false;
        for (const p of placed) {
          const dx = x - p.x;
          const dy = y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < radius * 2.2) {
            collision = true;
            break;
          }
        }

        if (!collision) break;

        // Alternate up/down placement
        const direction = attempts % 2 === 0 ? 1 : -1;
        const offset = Math.ceil(attempts / 2) * radius * 2.2;
        y = chartHeight / 2 + direction * offset;
        attempts++;
      }

      placed.push({ x, y, value: pred.value });
    });

    return placed;
  }, [data.predictions, chartWidth, chartHeight]);

  return (
    <div className="visualization-card">
      <h3 className="visualization-title">Bee Swarm Plot</h3>
      <svg width={width} height={height}>
        <defs>
          <radialGradient id="dot-gradient">
            <stop offset="0%" stopColor="#a78bfa" />
            <stop offset="100%" stopColor="#7c3aed" />
          </radialGradient>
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

          {/* Center line */}
          <line
            x1={0}
            y1={chartHeight / 2}
            x2={chartWidth}
            y2={chartHeight / 2}
            stroke="#374151"
            strokeWidth={1}
            strokeDasharray="4,4"
          />

          {/* Dots */}
          {positions.map((pos, i) => (
            <motion.circle
              key={i}
              cx={pos.x}
              cy={pos.y}
              r={4}
              fill="url(#dot-gradient)"
              opacity={0.7}
              initial={animated ? { scale: 0, opacity: 0 } : { scale: 1, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 0.7 }}
              transition={{
                duration: 0.3,
                delay: animated ? i * 0.01 : 0,
                ease: 'easeOut',
              }}
              whileHover={{ scale: 1.5, opacity: 1 }}
            />
          ))}

          {/* Markers */}
          {showUserMarker && (
            <UserPositionMarker
              position={data.userPrediction}
              chartWidth={chartWidth}
              chartHeight={chartHeight}
              animated={animated}
              showLine
            />
          )}
          {showActualMarker && (
            <ActualOutcomeMarker
              position={data.actualOutcome}
              chartWidth={chartWidth}
              chartHeight={chartHeight}
              animated={animated}
              showLine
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
