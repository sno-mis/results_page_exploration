import { motion } from 'framer-motion';
import { MultipleChoiceVisualizationProps } from '../../types';
import { useState } from 'react';

type ViewMode = 'user' | 'actual' | 'crowd';

export function MCWaffleChart({
  data,
  animated = true,
}: MultipleChoiceVisualizationProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('actual');

  const gridSize = 10; // 10x10 = 100 squares
  const squareSize = 28;
  const gap = 3;
  const totalSize = gridSize * squareSize + (gridSize - 1) * gap;

  // Get values based on view mode
  const getValues = () => {
    switch (viewMode) {
      case 'user':
        return data.options.map(opt => ({
          ...opt,
          value: data.userPrediction[opt.id],
        }));
      case 'actual':
        return data.options.map(opt => ({
          ...opt,
          value: data.actualOutcome[opt.id],
        }));
      case 'crowd':
        // Calculate crowd mean
        const crowdMean: Record<string, number> = {};
        data.options.forEach(opt => {
          const values = data.predictions.map(p => p.predictions[opt.id]);
          crowdMean[opt.id] = values.reduce((a, b) => a + b, 0) / values.length;
        });
        return data.options.map(opt => ({
          ...opt,
          value: crowdMean[opt.id],
        }));
    }
  };

  const values = getValues();

  // Create grid assignment
  const getSquareColor = (index: number) => {
    let cumulative = 0;
    for (const opt of values) {
      cumulative += opt.value;
      if (index < cumulative) {
        return opt.color;
      }
    }
    return values[values.length - 1]?.color || '#374151';
  };

  return (
    <div className="visualization-card">
      <h3 className="visualization-title">100 People Grid</h3>
      <p className="text-gray-500 text-sm mb-4">
        Each square represents 1% - see the distribution at a glance
      </p>

      {/* View mode switcher */}
      <div className="flex justify-center mb-4">
        <div className="inline-flex rounded-lg bg-gray-900 p-1">
          {[
            { mode: 'user' as ViewMode, label: 'Your Prediction' },
            { mode: 'actual' as ViewMode, label: 'Actual Result' },
            { mode: 'crowd' as ViewMode, label: 'Crowd Average' },
          ].map(({ mode, label }) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                viewMode === mode
                  ? 'bg-gray-700 text-white'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Waffle grid */}
      <div className="flex justify-center">
        <svg width={totalSize} height={totalSize}>
          {Array.from({ length: 100 }, (_, i) => {
            const row = Math.floor(i / gridSize);
            const col = i % gridSize;
            const x = col * (squareSize + gap);
            const y = row * (squareSize + gap);
            const color = getSquareColor(i);

            return (
              <motion.rect
                key={i}
                x={x}
                y={y}
                width={squareSize}
                height={squareSize}
                rx={4}
                fill={color}
                initial={animated ? { opacity: 0, scale: 0.5 } : {}}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                  duration: 0.2,
                  delay: animated ? i * 0.008 : 0,
                }}
              />
            );
          })}
        </svg>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-4 mt-4">
        {values.map((opt) => (
          <div key={opt.id} className="flex items-center gap-2">
            <div
              className="w-4 h-4 rounded"
              style={{ backgroundColor: opt.color }}
            />
            <span className="text-sm text-gray-300">
              {opt.label}: <span className="font-medium">{Math.round(opt.value)}%</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
