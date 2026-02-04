import { motion } from 'framer-motion';
import { MultipleChoiceVisualizationProps } from '../../types';
import { useState } from 'react';

type ViewMode = 'user' | 'actual' | 'crowd';

export function MCDonutComparison({
  data,
  width = 450,
  height = 350,
  animated = true,
}: MultipleChoiceVisualizationProps) {
  const [hoveredSegment, setHoveredSegment] = useState<string | null>(null);

  const centerX = width / 2;
  const centerY = height / 2 - 20;

  // Three rings: outer = actual, middle = crowd, inner = user
  const rings = [
    {
      type: 'actual' as ViewMode,
      radius: 120,
      thickness: 35,
      label: 'Actual',
      values: data.options.map(opt => ({ ...opt, value: data.actualOutcome[opt.id] }))
    },
    {
      type: 'crowd' as ViewMode,
      radius: 80,
      thickness: 30,
      label: 'Crowd',
      values: data.options.map(opt => {
        const crowdMean = data.predictions.reduce((sum, p) => sum + p.predictions[opt.id], 0) / data.predictions.length;
        return { ...opt, value: crowdMean };
      })
    },
    {
      type: 'user' as ViewMode,
      radius: 45,
      thickness: 25,
      label: 'You',
      values: data.options.map(opt => ({ ...opt, value: data.userPrediction[opt.id] }))
    },
  ];

  // Create arc path
  const createArc = (
    startAngle: number,
    endAngle: number,
    innerRadius: number,
    outerRadius: number
  ) => {
    const startOuter = {
      x: centerX + outerRadius * Math.cos(startAngle),
      y: centerY + outerRadius * Math.sin(startAngle),
    };
    const endOuter = {
      x: centerX + outerRadius * Math.cos(endAngle),
      y: centerY + outerRadius * Math.sin(endAngle),
    };
    const startInner = {
      x: centerX + innerRadius * Math.cos(endAngle),
      y: centerY + innerRadius * Math.sin(endAngle),
    };
    const endInner = {
      x: centerX + innerRadius * Math.cos(startAngle),
      y: centerY + innerRadius * Math.sin(startAngle),
    };

    const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;

    return `
      M ${startOuter.x} ${startOuter.y}
      A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${endOuter.x} ${endOuter.y}
      L ${startInner.x} ${startInner.y}
      A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${endInner.x} ${endInner.y}
      Z
    `;
  };

  return (
    <div className="visualization-card">
      <h3 className="visualization-title">Nested Ring Comparison</h3>
      <p className="text-gray-500 text-sm mb-4">
        Compare your predictions, crowd average, and actual results
      </p>

      <svg width={width} height={height}>
        {/* Rings */}
        {rings.map((ring, ringIndex) => {
          let currentAngle = -Math.PI / 2; // Start from top

          return (
            <g key={ring.type}>
              {ring.values.map((opt, i) => {
                const angle = (opt.value / 100) * 2 * Math.PI;
                const startAngle = currentAngle;
                const endAngle = currentAngle + angle;
                currentAngle = endAngle;

                const innerRadius = ring.radius - ring.thickness;
                const outerRadius = ring.radius;
                const path = createArc(startAngle, endAngle, innerRadius, outerRadius);
                const isHovered = hoveredSegment === `${ring.type}-${opt.id}`;

                return (
                  <motion.path
                    key={`${ring.type}-${opt.id}`}
                    d={path}
                    fill={opt.color}
                    opacity={ring.type === 'actual' ? 1 : ring.type === 'crowd' ? 0.6 : 0.8}
                    stroke="#1f2937"
                    strokeWidth={2}
                    initial={animated ? { scale: 0, opacity: 0 } : {}}
                    animate={{
                      scale: isHovered ? 1.05 : 1,
                      opacity: ring.type === 'actual' ? 1 : ring.type === 'crowd' ? 0.6 : 0.8
                    }}
                    transition={{
                      duration: 0.5,
                      delay: animated ? ringIndex * 0.2 + i * 0.05 : 0
                    }}
                    style={{ transformOrigin: `${centerX}px ${centerY}px` }}
                    onMouseEnter={() => setHoveredSegment(`${ring.type}-${opt.id}`)}
                    onMouseLeave={() => setHoveredSegment(null)}
                    className="cursor-pointer"
                  />
                );
              })}
            </g>
          );
        })}

        {/* Center label */}
        <circle cx={centerX} cy={centerY} r={18} fill="#1f2937" />
        <text
          x={centerX}
          y={centerY + 1}
          textAnchor="middle"
          dominantBaseline="middle"
          className="text-[10px] fill-gray-400 font-medium"
        >
          100%
        </text>

        {/* Ring labels */}
        <text x={centerX + 130} y={centerY} className="text-[10px] fill-gray-400">Actual</text>
        <text x={centerX + 90} y={centerY} className="text-[10px] fill-gray-500">Crowd</text>
        <text x={centerX + 50} y={centerY} className="text-[10px] fill-gray-500">You</text>
      </svg>

      {/* Hover info */}
      <div className="h-8 text-center">
        {hoveredSegment && (() => {
          const [type, optId] = hoveredSegment.split('-');
          const opt = data.options.find(o => o.id === optId);
          const ring = rings.find(r => r.type === type);
          const value = ring?.values.find(v => v.id === optId)?.value;
          return (
            <motion.p
              className="text-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <span style={{ color: opt?.color }}>{opt?.label}</span>
              <span className="text-gray-500"> ({ring?.label}): </span>
              <span className="text-white font-medium">{Math.round(value || 0)}%</span>
            </motion.p>
          );
        })()}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-4 mt-2">
        {data.options.map((opt) => (
          <div key={opt.id} className="flex items-center gap-2">
            <div
              className="w-4 h-4 rounded"
              style={{ backgroundColor: opt.color }}
            />
            <span className="text-sm text-gray-300">{opt.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
