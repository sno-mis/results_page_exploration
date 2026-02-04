import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { MultipleChoiceVisualizationProps } from '../../types';
import { getOptionPredictionDistribution } from '../../data/multipleChoiceMockData';

// Simple KDE calculation
function calculateKDE(values: number[], bandwidth: number = 5, points: number = 50) {
  const result: { x: number; density: number }[] = [];
  for (let i = 0; i <= points; i++) {
    const x = (i / points) * 100;
    let density = 0;
    values.forEach((v) => {
      const u = (x - v) / bandwidth;
      density += Math.exp(-0.5 * u * u) / (bandwidth * Math.sqrt(2 * Math.PI));
    });
    density /= values.length;
    result.push({ x, density });
  }
  return result;
}

export function MCRidgeline({
  data,
  width = 500,
  height = 350,
  animated = true,
}: MultipleChoiceVisualizationProps) {
  const padding = { top: 30, right: 40, bottom: 40, left: 100 };
  const chartWidth = width - padding.left - padding.right;
  const rowHeight = (height - padding.top - padding.bottom) / data.options.length;
  const overlap = 0.4; // How much ridges overlap (0 = none, 1 = full)

  // Calculate KDE for each option
  const ridges = useMemo(() => {
    const allKDEs = data.options.map((opt) => {
      const values = getOptionPredictionDistribution(data, opt.id);
      const kde = calculateKDE(values, 6);
      return { option: opt, kde, values };
    });

    // Find global max density for consistent scaling
    const maxDensity = Math.max(...allKDEs.flatMap((r) => r.kde.map((k) => k.density)));

    return allKDEs.map((r) => ({
      ...r,
      kde: r.kde.map((k) => ({ ...k, density: k.density / maxDensity })),
    }));
  }, [data]);

  // Create filled area path
  const createAreaPath = (kde: { x: number; density: number }[], baseY: number, maxHeight: number) => {
    const points = kde.map((d) => ({
      x: (d.x / 100) * chartWidth,
      y: baseY - d.density * maxHeight,
    }));

    let path = `M 0 ${baseY}`;
    points.forEach((p) => {
      path += ` L ${p.x} ${p.y}`;
    });
    path += ` L ${chartWidth} ${baseY} Z`;

    return path;
  };

  return (
    <div className="visualization-card">
      <h3 className="visualization-title">Ridgeline Plot</h3>
      <p className="text-gray-500 text-sm mb-4">
        Prediction distributions stacked for easy comparison
      </p>

      <svg width={width} height={height}>
        <defs>
          {data.options.map((opt) => (
            <linearGradient
              key={opt.id}
              id={`ridge-grad-${opt.id}`}
              x1="0%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <stop offset="0%" stopColor={opt.color} stopOpacity={0.9} />
              <stop offset="100%" stopColor={opt.color} stopOpacity={0.3} />
            </linearGradient>
          ))}
        </defs>

        <g transform={`translate(${padding.left}, ${padding.top})`}>
          {/* X-axis */}
          <line
            x1={0}
            y1={height - padding.top - padding.bottom}
            x2={chartWidth}
            y2={height - padding.top - padding.bottom}
            stroke="#4b5563"
            strokeWidth={1}
          />

          {/* X-axis labels */}
          {[0, 25, 50, 75, 100].map((tick) => (
            <g key={tick}>
              <line
                x1={(tick / 100) * chartWidth}
                y1={height - padding.top - padding.bottom}
                x2={(tick / 100) * chartWidth}
                y2={height - padding.top - padding.bottom + 5}
                stroke="#4b5563"
                strokeWidth={1}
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

          {/* Ridges (drawn bottom to top so earlier ones are behind) */}
          {[...ridges].reverse().map((ridge, reverseIndex) => {
            const i = ridges.length - 1 - reverseIndex;
            const baseY = (i + 1) * rowHeight;
            const maxHeight = rowHeight * (1 + overlap);
            const path = createAreaPath(ridge.kde, baseY, maxHeight);

            // Calculate mean for marker
            const mean = ridge.values.reduce((a, b) => a + b, 0) / ridge.values.length;
            const actual = data.actualOutcome[ridge.option.id];
            const userPred = data.userPrediction[ridge.option.id];

            return (
              <g key={ridge.option.id}>
                {/* Ridge area */}
                <motion.path
                  d={path}
                  fill={`url(#ridge-grad-${ridge.option.id})`}
                  stroke={ridge.option.color}
                  strokeWidth={1.5}
                  initial={animated ? { opacity: 0, y: 20 } : {}}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                />

                {/* Option label */}
                <text
                  x={-10}
                  y={baseY - rowHeight * 0.3}
                  textAnchor="end"
                  dominantBaseline="middle"
                  className="text-xs font-medium"
                  fill={ridge.option.color}
                >
                  {ridge.option.label}
                </text>

                {/* Mean marker */}
                <motion.line
                  x1={(mean / 100) * chartWidth}
                  y1={baseY}
                  x2={(mean / 100) * chartWidth}
                  y2={baseY - rowHeight * 0.6}
                  stroke="white"
                  strokeWidth={2}
                  strokeDasharray="3,3"
                  opacity={0.5}
                  initial={animated ? { opacity: 0 } : {}}
                  animate={{ opacity: 0.5 }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                />

                {/* Actual outcome marker */}
                <motion.circle
                  cx={(actual / 100) * chartWidth}
                  cy={baseY - 4}
                  r={5}
                  fill="#10b981"
                  stroke="white"
                  strokeWidth={1.5}
                  initial={animated ? { scale: 0 } : {}}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.7 + i * 0.1, type: 'spring' }}
                />

                {/* User prediction marker */}
                <motion.polygon
                  points={`
                    ${(userPred / 100) * chartWidth},${baseY - 4}
                    ${(userPred / 100) * chartWidth - 4},${baseY - 12}
                    ${(userPred / 100) * chartWidth + 4},${baseY - 12}
                  `}
                  fill="#6366f1"
                  stroke="white"
                  strokeWidth={1.5}
                  initial={animated ? { scale: 0 } : {}}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.8 + i * 0.1, type: 'spring' }}
                />
              </g>
            );
          })}
        </g>
      </svg>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mt-2 text-xs justify-center text-gray-500">
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-indigo-500" />
          <span>Your prediction</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>Actual result</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-4 h-0.5 bg-white/50" style={{ borderTop: '2px dashed white' }} />
          <span>Crowd mean</span>
        </div>
      </div>
    </div>
  );
}
