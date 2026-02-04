import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { VisualizationProps } from '../../types';
import { calculateKDE } from '../../data/mockData';

export function GradientBar({
  data,
  width = 400,
  height = 120,
  showUserMarker = true,
  showActualMarker = true,
  animated = true,
}: VisualizationProps) {
  const padding = { top: 30, right: 20, bottom: 40, left: 20 };
  const barHeight = 40;
  const chartWidth = width - padding.left - padding.right;

  // Calculate density for gradient
  const densityData = useMemo(
    () => calculateKDE(data.predictions, 8, 50),
    [data.predictions]
  );

  // Create gradient stops based on density
  const gradientStops = useMemo(() => {
    return densityData.map((d) => ({
      offset: `${d.x}%`,
      opacity: 0.2 + d.density * 0.8,
    }));
  }, [densityData]);

  const userX = (data.userPrediction / 100) * chartWidth;
  const actualX = (data.actualOutcome / 100) * chartWidth;

  return (
    <div className="visualization-card">
      <h3 className="visualization-title">Gradient Density Bar</h3>
      <svg width={width} height={height}>
        <defs>
          <linearGradient id="density-bar-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            {gradientStops.map((stop, i) => (
              <stop
                key={i}
                offset={stop.offset}
                stopColor="#8b5cf6"
                stopOpacity={stop.opacity}
              />
            ))}
          </linearGradient>
        </defs>

        <g transform={`translate(${padding.left}, ${padding.top})`}>
          {/* Background bar */}
          <rect
            x={0}
            y={0}
            width={chartWidth}
            height={barHeight}
            fill="#1f2937"
            rx={8}
          />

          {/* Density gradient bar */}
          <motion.rect
            x={0}
            y={0}
            width={chartWidth}
            height={barHeight}
            fill="url(#density-bar-gradient)"
            rx={8}
            initial={animated ? { scaleX: 0 } : { scaleX: 1 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            style={{ transformOrigin: 'left' }}
          />

          {/* Border */}
          <rect
            x={0}
            y={0}
            width={chartWidth}
            height={barHeight}
            fill="none"
            stroke="#4b5563"
            strokeWidth={1}
            rx={8}
          />

          {/* X-axis labels */}
          {[0, 25, 50, 75, 100].map((tick) => (
            <text
              key={tick}
              x={(tick / 100) * chartWidth}
              y={barHeight + 20}
              textAnchor="middle"
              className="text-xs fill-gray-500"
            >
              {tick}%
            </text>
          ))}

          {/* User marker */}
          {showUserMarker && (
            <motion.g
              initial={animated ? { opacity: 0, y: -10 } : { opacity: 1, y: 0 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: animated ? 0.8 : 0 }}
            >
              <line
                x1={userX}
                y1={-8}
                x2={userX}
                y2={barHeight + 8}
                stroke="#6366f1"
                strokeWidth={3}
                strokeLinecap="round"
              />
              <circle
                cx={userX}
                cy={-12}
                r={6}
                fill="#6366f1"
                stroke="white"
                strokeWidth={2}
              />
              <text
                x={userX}
                y={-22}
                textAnchor="middle"
                className="text-xs fill-indigo-400 font-medium"
              >
                You
              </text>
            </motion.g>
          )}

          {/* Actual outcome marker */}
          {showActualMarker && (
            <motion.g
              initial={animated ? { opacity: 0, y: 10 } : { opacity: 1, y: 0 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: animated ? 1 : 0 }}
            >
              <polygon
                points={`${actualX},${barHeight + 8} ${actualX - 6},${barHeight + 18} ${actualX + 6},${barHeight + 18}`}
                fill="#10b981"
                stroke="white"
                strokeWidth={2}
              />
              <text
                x={actualX}
                y={barHeight + 34}
                textAnchor="middle"
                className="text-xs fill-emerald-400 font-medium"
              >
                Actual
              </text>
            </motion.g>
          )}
        </g>
      </svg>

      {/* Stats */}
      <div className="flex gap-4 mt-2 text-sm">
        <span className="text-gray-400">
          Darker = more predictions
        </span>
      </div>
    </div>
  );
}
