import { motion } from 'framer-motion';

interface ActualOutcomeMarkerProps {
  position: number;
  chartWidth: number;
  chartHeight: number;
  animated?: boolean;
  showLine?: boolean;
}

export function ActualOutcomeMarker({
  position,
  chartWidth,
  chartHeight,
  animated = true,
  showLine = false,
}: ActualOutcomeMarkerProps) {
  const x = (position / 100) * chartWidth;

  return (
    <motion.g
      initial={animated ? { opacity: 0, y: 20 } : { opacity: 1, y: 0 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: animated ? 0.8 : 0 }}
    >
      {showLine && (
        <line
          x1={x}
          y1={0}
          x2={x}
          y2={chartHeight}
          stroke="#10b981"
          strokeWidth={2}
          strokeDasharray="4,4"
          opacity={0.6}
        />
      )}
      {/* Arrow marker pointing up */}
      <g transform={`translate(${x}, ${chartHeight + 5})`}>
        <motion.path
          d="M0,0 L-8,12 L-3,12 L-3,22 L3,22 L3,12 L8,12 Z"
          fill="#10b981"
          stroke="white"
          strokeWidth={2}
          initial={animated ? { scale: 0 } : { scale: 1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.3, delay: animated ? 0.9 : 0, type: 'spring' }}
        />
      </g>
    </motion.g>
  );
}
