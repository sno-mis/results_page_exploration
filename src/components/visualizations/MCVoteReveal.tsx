import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MultipleChoiceVisualizationProps } from '../../types';

type RevealStage = 'idle' | 'countdown' | 'revealing' | 'complete';

export function MCVoteReveal({
  data,
  animated = true,
}: MultipleChoiceVisualizationProps) {
  const [stage, setStage] = useState<RevealStage>('idle');
  const [revealedValues, setRevealedValues] = useState<Record<string, number>>({});
  const [countdown, setCountdown] = useState(3);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Sort options by actual outcome for dramatic reveal (lowest first)
  const sortedOptions = [...data.options].sort(
    (a, b) => data.actualOutcome[a.id] - data.actualOutcome[b.id]
  );

  const startReveal = () => {
    setStage('countdown');
    setCountdown(3);
    setRevealedValues({});

    // Countdown
    let count = 3;
    const countdownInterval = setInterval(() => {
      count--;
      setCountdown(count);
      if (count === 0) {
        clearInterval(countdownInterval);
        setStage('revealing');
        revealVotes();
      }
    }, 800);
  };

  const revealVotes = () => {
    // Reveal each option with dramatic timing
    sortedOptions.forEach((opt, i) => {
      setTimeout(() => {
        // Animate the value counting up
        const targetValue = data.actualOutcome[opt.id];
        let currentValue = 0;
        const duration = 1000;
        const steps = 20;
        const increment = targetValue / steps;
        const stepTime = duration / steps;

        const countInterval = setInterval(() => {
          currentValue = Math.min(currentValue + increment, targetValue);
          setRevealedValues(prev => ({ ...prev, [opt.id]: currentValue }));

          if (currentValue >= targetValue) {
            clearInterval(countInterval);
            // Check if all revealed
            if (i === sortedOptions.length - 1) {
              setTimeout(() => setStage('complete'), 500);
            }
          }
        }, stepTime);
      }, i * 1500);
    });
  };

  const reset = () => {
    setStage('idle');
    setRevealedValues({});
    setCountdown(3);
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  // Find winner
  const winner = sortedOptions[sortedOptions.length - 1];

  return (
    <div className="visualization-card">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="visualization-title mb-0">Vote Reveal</h3>
          <p className="text-gray-500 text-sm">Game show style dramatic reveal</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={startReveal}
            disabled={stage !== 'idle' && stage !== 'complete'}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 disabled:bg-gray-600
                     text-white rounded-lg text-sm font-medium transition-colors"
          >
            {stage === 'idle' ? '🎬 Start Reveal' : stage === 'complete' ? '🔄 Replay' : 'Revealing...'}
          </button>
          {stage !== 'idle' && (
            <button
              onClick={reset}
              className="px-4 py-2 bg-gray-700 hover:bg-gray-600
                       text-white rounded-lg text-sm font-medium transition-colors"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      <div className="relative min-h-[300px] bg-gray-900 rounded-lg p-6 overflow-hidden">
        {/* Countdown overlay */}
        <AnimatePresence>
          {stage === 'countdown' && (
            <motion.div
              className="absolute inset-0 flex items-center justify-center bg-gray-900/90 z-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.span
                key={countdown}
                className="text-8xl font-bold text-amber-400"
                initial={{ scale: 2, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                {countdown}
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Vote bars */}
        <div className="space-y-4">
          {sortedOptions.map((opt, i) => {
            const revealed = revealedValues[opt.id] !== undefined;
            const value = revealedValues[opt.id] || 0;
            const userPredicted = data.userPrediction[opt.id];
            const isWinner = opt.id === winner?.id && stage === 'complete';

            return (
              <motion.div
                key={opt.id}
                className={`relative ${isWinner ? 'ring-2 ring-amber-400 rounded-lg' : ''}`}
                initial={animated ? { opacity: 0, x: -20 } : {}}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="flex items-center gap-4">
                  {/* Option name */}
                  <div className="w-24 text-right">
                    <span
                      className="text-sm font-medium"
                      style={{ color: revealed ? opt.color : '#6b7280' }}
                    >
                      {opt.label}
                    </span>
                  </div>

                  {/* Bar container */}
                  <div className="flex-1 h-10 bg-gray-800 rounded-lg overflow-hidden relative">
                    {/* Your prediction marker */}
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-white/50 z-10"
                      style={{ left: `${userPredicted}%` }}
                    />
                    <div
                      className="absolute -top-1 text-[9px] text-gray-500"
                      style={{ left: `${userPredicted}%`, transform: 'translateX(-50%)' }}
                    >
                      You
                    </div>

                    {/* Actual bar */}
                    <motion.div
                      className="h-full rounded-lg"
                      style={{ backgroundColor: opt.color }}
                      initial={{ width: 0 }}
                      animate={{ width: revealed ? `${value}%` : 0 }}
                      transition={{ duration: 0.1 }}
                    />

                    {/* Value label */}
                    {revealed && (
                      <motion.div
                        className="absolute inset-y-0 flex items-center px-3"
                        style={{ left: `${Math.min(value, 85)}%` }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                      >
                        <span className="text-white font-bold text-lg">
                          {Math.round(value)}%
                        </span>
                      </motion.div>
                    )}
                  </div>

                  {/* Winner badge */}
                  {isWinner && (
                    <motion.div
                      className="text-2xl"
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', delay: 0.3 }}
                    >
                      🏆
                    </motion.div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Idle state message */}
        {stage === 'idle' && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900/70">
            <p className="text-gray-400 text-lg">Click "Start Reveal" for the dramatic reveal!</p>
          </div>
        )}

        {/* Complete celebration */}
        <AnimatePresence>
          {stage === 'complete' && (
            <motion.div
              className="mt-6 text-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <p className="text-xl font-bold" style={{ color: winner?.color }}>
                🎉 {winner?.label} wins with {Math.round(data.actualOutcome[winner?.id])}%!
              </p>
              <p className="text-gray-500 text-sm mt-1">
                You predicted {Math.round(data.userPrediction[winner?.id])}% for the winner
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
