import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { MultipleChoiceVisualizationProps } from '../../types';
import { getOptionPredictionDistribution } from '../../data/multipleChoiceMockData';

// KDE calculation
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

// Calculate quartiles
function getQuartiles(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  return {
    min: sorted[0],
    q1: sorted[Math.floor(n * 0.25)],
    median: sorted[Math.floor(n * 0.5)],
    q3: sorted[Math.floor(n * 0.75)],
    max: sorted[n - 1],
  };
}

// Jitter points to avoid overlap
function jitterPoints(values: number[], maxJitter: number) {
  return values.map((v, i) => ({
    value: v,
    jitter: (Math.random() - 0.5) * maxJitter,
    id: i,
  }));
}

export function MCRaincloud({
  data,
  width = 500,
  height = 400,
  animated = true,
}: MultipleChoiceVisualizationProps) {
  const padding = { top: 30, right: 30, bottom: 50, left: 100 };
  const chartWidth = width - padding.left - padding.right;
  const rowHeight = (height - padding.top - padding.bottom) / data.options.length;

  // Component heights within each row
  const violinHeight = rowHeight * 0.35;
  const boxHeight = 8;
  const pointsHeight = rowHeight * 0.25;

  const clouds = useMemo(() => {
    return data.options.map((opt) => {
      const values = getOptionPredictionDistribution(data, opt.id);
      const kde = calculateKDE(values, 6);
      const quartiles = getQuartiles(values);
      const points = jitterPoints(values.slice(0, 50), pointsHeight); // Limit points for performance

      // Normalize KDE
      const maxDensity = Math.max(...kde.map((k) => k.density));
      const normalizedKDE = kde.map((k) => ({ ...k, density: k.density / maxDensity }));

      return { option: opt, kde: normalizedKDE, quartiles, points, values };
    });
  }, [data, pointsHeight]);

  // Create half-violin path (cloud part)
  const createCloudPath = (kde: { x: number; density: number }[], baseY: number) => {
    const points = kde.map((d) => ({
      x: (d.x / 100) * chartWidth,
      y: baseY - d.density * violinHeight,
    }));

    let path = `M ${points[0].x} ${baseY}`;
    points.forEach((p) => {
      path += ` L ${p.x} ${p.y}`;
    });
    path += ` L ${points[points.length - 1].x} ${baseY} Z`;

    return path;
  };

  return (
    <div className="visualization-card">
      <h3 className="visualization-title">Raincloud Plot</h3>
      <p className="text-gray-500 text-sm mb-4">
        Density cloud + box plot + individual predictions
      </p>

      <svg width={width} height={height}>
        <defs>
          {data.options.map((opt) => (
            <linearGradient
              key={opt.id}
              id={`cloud-grad-${opt.id}`}
              x1="0%"
              y1="100%"
              x2="0%"
              y2="0%"
            >
              <stop offset="0%" stopColor={opt.color} stopOpacity={0.1} />
              <stop offset="100%" stopColor={opt.color} stopOpacity={0.6} />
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
            <text
              key={tick}
              x={(tick / 100) * chartWidth}
              y={height - padding.top - padding.bottom + 18}
              textAnchor="middle"
              className="text-[10px] fill-gray-500"
            >
              {tick}%
            </text>
          ))}

          <text
            x={chartWidth / 2}
            y={height - padding.top - padding.bottom + 35}
            textAnchor="middle"
            className="text-[10px] fill-gray-400"
          >
            Predicted percentage
          </text>

          {/* Rainclouds */}
          {clouds.map((cloud, i) => {
            const rowY = i * rowHeight;
            const cloudBaseY = rowY + violinHeight + 5;
            const boxY = cloudBaseY + 8;
            const pointsY = boxY + boxHeight + 8;

            const { quartiles } = cloud;
            const actual = data.actualOutcome[cloud.option.id];
            const userPred = data.userPrediction[cloud.option.id];

            return (
              <g key={cloud.option.id}>
                {/* Option label */}
                <text
                  x={-10}
                  y={rowY + rowHeight / 2}
                  textAnchor="end"
                  dominantBaseline="middle"
                  className="text-xs font-medium"
                  fill={cloud.option.color}
                >
                  {cloud.option.label}
                </text>

                {/* Cloud (half violin) */}
                <motion.path
                  d={createCloudPath(cloud.kde, cloudBaseY)}
                  fill={`url(#cloud-grad-${cloud.option.id})`}
                  stroke={cloud.option.color}
                  strokeWidth={1}
                  initial={animated ? { opacity: 0, scaleY: 0 } : {}}
                  animate={{ opacity: 1, scaleY: 1 }}
                  transition={{ duration: 0.4, delay: i * 0.15 }}
                  style={{ transformOrigin: `0 ${cloudBaseY}px` }}
                />

                {/* Box plot */}
                <g>
                  {/* Whisker line */}
                  <motion.line
                    x1={(quartiles.min / 100) * chartWidth}
                    y1={boxY + boxHeight / 2}
                    x2={(quartiles.max / 100) * chartWidth}
                    y2={boxY + boxHeight / 2}
                    stroke={cloud.option.color}
                    strokeWidth={1}
                    initial={animated ? { opacity: 0 } : {}}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.15 + 0.2 }}
                  />

                  {/* Box (IQR) */}
                  <motion.rect
                    x={(quartiles.q1 / 100) * chartWidth}
                    y={boxY}
                    width={((quartiles.q3 - quartiles.q1) / 100) * chartWidth}
                    height={boxHeight}
                    fill={cloud.option.color}
                    opacity={0.6}
                    stroke={cloud.option.color}
                    strokeWidth={1}
                    rx={2}
                    initial={animated ? { scaleX: 0 } : {}}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: i * 0.15 + 0.3 }}
                    style={{ transformOrigin: `${(quartiles.median / 100) * chartWidth}px ${boxY}px` }}
                  />

                  {/* Median line */}
                  <motion.line
                    x1={(quartiles.median / 100) * chartWidth}
                    y1={boxY}
                    x2={(quartiles.median / 100) * chartWidth}
                    y2={boxY + boxHeight}
                    stroke="white"
                    strokeWidth={2}
                    initial={animated ? { opacity: 0 } : {}}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.15 + 0.4 }}
                  />
                </g>

                {/* Rain drops (jittered points) */}
                {cloud.points.map((point, j) => (
                  <motion.circle
                    key={point.id}
                    cx={(point.value / 100) * chartWidth}
                    cy={pointsY + point.jitter}
                    r={2}
                    fill={cloud.option.color}
                    opacity={0.4}
                    initial={animated ? { opacity: 0, y: -10 } : {}}
                    animate={{ opacity: 0.4, y: 0 }}
                    transition={{ delay: i * 0.15 + 0.3 + j * 0.005 }}
                  />
                ))}

                {/* Actual outcome marker */}
                <motion.g
                  initial={animated ? { opacity: 0, scale: 0 } : {}}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.15 + 0.6, type: 'spring' }}
                >
                  <line
                    x1={(actual / 100) * chartWidth}
                    y1={rowY + 5}
                    x2={(actual / 100) * chartWidth}
                    y2={pointsY + pointsHeight / 2}
                    stroke="#10b981"
                    strokeWidth={2}
                    strokeDasharray="3,3"
                  />
                  <circle
                    cx={(actual / 100) * chartWidth}
                    cy={rowY + 5}
                    r={4}
                    fill="#10b981"
                    stroke="white"
                    strokeWidth={1.5}
                  />
                </motion.g>

                {/* User prediction marker */}
                <motion.g
                  initial={animated ? { opacity: 0, scale: 0 } : {}}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.15 + 0.7, type: 'spring' }}
                >
                  <polygon
                    points={`
                      ${(userPred / 100) * chartWidth},${pointsY + pointsHeight / 2 + 8}
                      ${(userPred / 100) * chartWidth - 5},${pointsY + pointsHeight / 2 + 16}
                      ${(userPred / 100) * chartWidth + 5},${pointsY + pointsHeight / 2 + 16}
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
          <div className="w-3 h-3 rounded-sm bg-gray-500/50 border border-gray-500" />
          <span>IQR (25th-75th)</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-0.5 h-3 bg-white" />
          <span>Median</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>Actual</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-b-[6px] border-b-indigo-500" />
          <span>You</span>
        </div>
      </div>
    </div>
  );
}
