import { motion } from 'framer-motion';
import { MultipleChoiceVisualizationProps } from '../../types';
import { calculateMCStats } from '../../data/multipleChoiceMockData';
import { useMemo } from 'react';

export function MCTargetAccuracy({
  data,
  width = 400,
  height = 400,
  animated = true,
}: MultipleChoiceVisualizationProps) {
  const stats = useMemo(() => calculateMCStats(data), [data]);
  const centerX = width / 2;
  const centerY = height / 2 - 20;
  const maxRadius = Math.min(width, height) / 2 - 60;

  // Calculate total error (sum of absolute differences)
  const totalError = stats.optionStats.reduce((sum, opt) => sum + opt.userError, 0);
  const avgError = totalError / stats.optionStats.length;

  // Map error to radius (0 error = center, 50 error = edge)
  const errorRadius = (avgError / 50) * maxRadius;

  // Rings for the target
  const rings = [
    { radius: maxRadius * 0.2, label: 'Perfect', color: '#10b981' },
    { radius: maxRadius * 0.4, label: 'Great', color: '#22c55e' },
    { radius: maxRadius * 0.6, label: 'Good', color: '#eab308' },
    { radius: maxRadius * 0.8, label: 'Fair', color: '#f97316' },
    { radius: maxRadius, label: 'Miss', color: '#ef4444' },
  ];

  // Determine which ring the user hit
  const hitRing = rings.find(r => errorRadius <= r.radius) || rings[rings.length - 1];

  // Calculate angle for each option's error dot
  const optionDots = stats.optionStats.map((opt, i) => {
    const angle = (i / stats.optionStats.length) * 2 * Math.PI - Math.PI / 2;
    const dotRadius = (opt.userError / 50) * maxRadius;
    return {
      ...opt,
      x: centerX + dotRadius * Math.cos(angle),
      y: centerY + dotRadius * Math.sin(angle),
      angle,
    };
  });

  return (
    <div className="visualization-card">
      <h3 className="visualization-title">Accuracy Target</h3>
      <p className="text-gray-500 text-sm mb-4">
        How close did your predictions hit the bullseye?
      </p>

      <svg width={width} height={height}>
        {/* Target rings */}
        {[...rings].reverse().map((ring, i) => (
          <motion.circle
            key={ring.label}
            cx={centerX}
            cy={centerY}
            r={ring.radius}
            fill={ring.color}
            opacity={0.15 + i * 0.05}
            stroke={ring.color}
            strokeWidth={1}
            initial={animated ? { scale: 0 } : {}}
            animate={{ scale: 1 }}
            transition={{ duration: 0.3, delay: i * 0.1 }}
          />
        ))}

        {/* Center dot */}
        <circle cx={centerX} cy={centerY} r={8} fill="#10b981" />

        {/* Ring labels */}
        {rings.map((ring) => (
          <text
            key={`label-${ring.label}`}
            x={centerX + ring.radius - 5}
            y={centerY - 5}
            className="text-[9px] fill-gray-400"
            textAnchor="end"
          >
            {ring.label}
          </text>
        ))}

        {/* Lines from center to each option dot */}
        {optionDots.map((dot, i) => (
          <motion.line
            key={`line-${dot.optionId}`}
            x1={centerX}
            y1={centerY}
            x2={dot.x}
            y2={dot.y}
            stroke={dot.color}
            strokeWidth={2}
            strokeDasharray="4,4"
            opacity={0.5}
            initial={animated ? { pathLength: 0 } : {}}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.5, delay: 0.5 + i * 0.1 }}
          />
        ))}

        {/* Option dots */}
        {optionDots.map((dot, i) => (
          <motion.g key={dot.optionId}>
            <motion.circle
              cx={dot.x}
              cy={dot.y}
              r={12}
              fill={dot.color}
              stroke="white"
              strokeWidth={2}
              initial={animated ? { scale: 0 } : {}}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3, delay: 0.8 + i * 0.1, type: 'spring' }}
            />
            <motion.text
              x={dot.x}
              y={dot.y + 1}
              textAnchor="middle"
              dominantBaseline="middle"
              className="text-[10px] fill-white font-bold"
              initial={animated ? { opacity: 0 } : {}}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 + i * 0.1 }}
            >
              {dot.label.charAt(0)}
            </motion.text>
          </motion.g>
        ))}

        {/* Average accuracy indicator */}
        <motion.circle
          cx={centerX}
          cy={centerY + errorRadius}
          r={6}
          fill="white"
          stroke={hitRing.color}
          strokeWidth={3}
          initial={animated ? { scale: 0 } : {}}
          animate={{ scale: 1 }}
          transition={{ delay: 1.2, type: 'spring' }}
        />
      </svg>

      {/* Score display */}
      <div className="text-center mt-2">
        <motion.div
          className="text-4xl font-bold"
          style={{ color: hitRing.color }}
          initial={animated ? { scale: 0 } : {}}
          animate={{ scale: 1 }}
          transition={{ delay: 1.3, type: 'spring' }}
        >
          {hitRing.label}!
        </motion.div>
        <p className="text-gray-500 text-sm mt-1">
          Average error: {avgError.toFixed(1)} points
        </p>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-3 mt-4 text-xs">
        {stats.optionStats.map((opt) => (
          <div key={opt.optionId} className="flex items-center gap-1">
            <div
              className="w-3 h-3 rounded-full flex items-center justify-center text-[8px] text-white font-bold"
              style={{ backgroundColor: opt.color }}
            >
              {opt.label.charAt(0)}
            </div>
            <span className="text-gray-400">{Math.round(opt.userError)} off</span>
          </div>
        ))}
      </div>
    </div>
  );
}
