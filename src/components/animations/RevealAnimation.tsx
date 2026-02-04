import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DistributionData } from '../../types';
import { calculateStats } from '../../data/mockData';

interface RevealAnimationProps {
  data: DistributionData;
  animationSpeed?: number;
}

type RevealStage = 'hidden' | 'distribution' | 'user' | 'actual' | 'stats';

export function RevealAnimation({
  data,
  animationSpeed = 1,
}: RevealAnimationProps) {
  const [stage, setStage] = useState<RevealStage>('hidden');
  const [isPlaying, setIsPlaying] = useState(false);

  const stats = calculateStats(data);

  const startReveal = () => {
    setIsPlaying(true);
    setStage('hidden');

    const baseDuration = 1000 / animationSpeed;

    setTimeout(() => setStage('distribution'), baseDuration * 0.5);
    setTimeout(() => setStage('user'), baseDuration * 1.5);
    setTimeout(() => setStage('actual'), baseDuration * 2.5);
    setTimeout(() => {
      setStage('stats');
      setIsPlaying(false);
    }, baseDuration * 3.5);
  };

  const reset = () => {
    setStage('hidden');
    setIsPlaying(false);
  };

  return (
    <div className="visualization-card">
      <div className="flex justify-between items-center mb-4">
        <h3 className="visualization-title mb-0">Reveal Animation</h3>
        <div className="flex gap-2">
          <button
            onClick={startReveal}
            disabled={isPlaying}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-600
                     text-white rounded-lg text-sm font-medium transition-colors"
          >
            {isPlaying ? 'Playing...' : 'Play Reveal'}
          </button>
          <button
            onClick={reset}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600
                     text-white rounded-lg text-sm font-medium transition-colors"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Visualization area */}
      <div className="relative bg-gray-900 rounded-lg p-6 min-h-[200px]">
        {/* Stage: Distribution */}
        <AnimatePresence>
          {(stage === 'distribution' || stage === 'user' || stage === 'actual' || stage === 'stats') && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="mb-4"
            >
              <p className="text-gray-400 text-sm mb-2">Distribution of predictions:</p>
              <div className="h-16 bg-gray-800 rounded-lg relative overflow-hidden">
                {/* Simple histogram representation */}
                <div className="absolute inset-0 flex items-end justify-around px-2 pb-2">
                  {Array.from({ length: 10 }, (_, i) => {
                    const binStart = i * 10;
                    const binEnd = (i + 1) * 10;
                    const count = data.predictions.filter(
                      (p) => p.value >= binStart && p.value < binEnd
                    ).length;
                    const maxCount = Math.max(
                      ...Array.from({ length: 10 }, (_, j) => {
                        const s = j * 10;
                        const e = (j + 1) * 10;
                        return data.predictions.filter((p) => p.value >= s && p.value < e).length;
                      })
                    );
                    const height = (count / maxCount) * 100;

                    return (
                      <motion.div
                        key={i}
                        className="w-[8%] bg-violet-500 rounded-t"
                        initial={{ height: 0 }}
                        animate={{ height: `${height}%` }}
                        transition={{ duration: 0.3, delay: i * 0.05 }}
                      />
                    );
                  })}
                </div>
                {/* X-axis labels */}
                <div className="absolute bottom-0 left-0 right-0 flex justify-between px-2 text-[10px] text-gray-500">
                  <span>0%</span>
                  <span>50%</span>
                  <span>100%</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stage: User prediction */}
        <AnimatePresence>
          {(stage === 'user' || stage === 'actual' || stage === 'stats') && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="mb-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-indigo-500" />
                <span className="text-gray-300">Your prediction: </span>
                <motion.span
                  className="text-indigo-400 font-bold text-lg"
                  initial={{ scale: 1.5 }}
                  animate={{ scale: 1 }}
                >
                  {data.userPrediction}%
                </motion.span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stage: Actual outcome */}
        <AnimatePresence>
          {(stage === 'actual' || stage === 'stats') && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="mb-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-emerald-500" />
                <span className="text-gray-300">Actual outcome: </span>
                <motion.span
                  className="text-emerald-400 font-bold text-lg"
                  initial={{ scale: 1.5 }}
                  animate={{ scale: 1 }}
                >
                  {data.actualOutcome}%
                </motion.span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stage: Stats */}
        <AnimatePresence>
          {stage === 'stats' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="pt-4 border-t border-gray-700"
            >
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-800 rounded-lg p-3">
                  <p className="text-gray-500 text-xs uppercase">Your Accuracy</p>
                  <p className="text-2xl font-bold text-amber-400">
                    {Math.round(stats.userAccuracy)}%
                  </p>
                </div>
                <div className="bg-gray-800 rounded-lg p-3">
                  <p className="text-gray-500 text-xs uppercase">You beat</p>
                  <p className="text-2xl font-bold text-violet-400">
                    {Math.round(100 - stats.closerPercentage)}%
                  </p>
                  <p className="text-gray-500 text-xs">of predictors</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hidden state message */}
        {stage === 'hidden' && (
          <div className="flex items-center justify-center h-32 text-gray-500">
            Click "Play Reveal" to see the animated results
          </div>
        )}
      </div>
    </div>
  );
}
