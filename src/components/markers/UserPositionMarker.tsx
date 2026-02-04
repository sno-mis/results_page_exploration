import { motion } from 'framer-motion';

interface UserPositionMarkerProps {
  position: number;
  chartWidth: number;
  chartHeight: number;
  animated?: boolean;
  showLine?: boolean;
}

export function UserPositionMarker({
  position,
  chartWidth,
  chartHeight,
  animated = true,
  showLine = false,
}: UserPositionMarkerProps) {
  const x = (position / 100) * chartWidth;

  return (
    <motion.g
      initial={animated ? { opacity: 0, y: -20 } : { opacity: 1, y: 0 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: animated ? 0.6 : 0 }}
    >
      {showLine && (
        <line
          x1={x}
          y1={0}
          x2={x}
          y2={chartHeight}
          stroke="#6366f1"
          strokeWidth={2}
          strokeDasharray="4,4"
          opacity={0.6}
        />
      )}
      {/* Pin marker pointing down */}
      <g transform={`translate(${x}, -5)`}>
        <motion.path
          d="M0,0 L-6,-12 L-6,-18 C-6,-22 -3,-25 0,-25 C3,-25 6,-22 6,-18 L6,-12 Z"
          fill="#6366f1"
          stroke="white"
          strokeWidth={2}
          initial={animated ? { scale: 0 } : { scale: 1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.3, delay: animated ? 0.7 : 0, type: 'spring' }}
        />
        <circle cx={0} cy={-20} r={3} fill="white" />
      </g>
    </motion.g>
  );
}
