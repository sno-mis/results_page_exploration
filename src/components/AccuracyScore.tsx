import { motion } from 'framer-motion';
import { DistributionData } from '../types';
import { calculateStats } from '../data/mockData';

interface AccuracyScoreProps {
  data: DistributionData;
}

export function AccuracyScore({ data }: AccuracyScoreProps) {
  const stats = calculateStats(data);
  const accuracy = stats.userAccuracy;
  const distance = Math.abs(data.userPrediction - data.actualOutcome);

  // Determine grade and color based on accuracy
  const getGrade = (acc: number) => {
    if (acc >= 95) return { grade: 'S', color: '#fbbf24', label: 'Perfect!' };
    if (acc >= 90) return { grade: 'A', color: '#10b981', label: 'Excellent' };
    if (acc >= 80) return { grade: 'B', color: '#6366f1', label: 'Great' };
    if (acc >= 70) return { grade: 'C', color: '#8b5cf6', label: 'Good' };
    if (acc >= 60) return { grade: 'D', color: '#f97316', label: 'Fair' };
    return { grade: 'F', color: '#ef4444', label: 'Try Again' };
  };

  const { grade, color, label } = getGrade(accuracy);

  // Calculate ring parameters
  const size = 180;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (accuracy / 100) * circumference;

  return (
    <div className="visualization-card">
      <h3 className="visualization-title">Accuracy Score</h3>

      <div className="flex items-center justify-around">
        {/* Circular progress */}
        <div className="relative">
          <svg width={size} height={size} className="-rotate-90">
            {/* Background circle */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="#374151"
              strokeWidth={strokeWidth}
            />
            {/* Progress circle */}
            <motion.circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={color}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: circumference - progress }}
              transition={{ duration: 1.5, ease: 'easeOut' }}
            />
          </svg>
          {/* Center content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.span
              className="text-5xl font-bold"
              style={{ color }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, delay: 1 }}
            >
              {grade}
            </motion.span>
            <motion.span
              className="text-sm text-gray-400"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 1.2 }}
            >
              {label}
            </motion.span>
          </div>
        </div>

        {/* Stats breakdown */}
        <div className="space-y-4">
          <div>
            <p className="text-gray-500 text-xs uppercase">Accuracy</p>
            <p className="text-2xl font-bold text-gray-200">
              {Math.round(accuracy)}%
            </p>
          </div>
          <div>
            <p className="text-gray-500 text-xs uppercase">Distance</p>
            <p className="text-2xl font-bold text-gray-200">
              {distance.toFixed(0)} pts
            </p>
          </div>
          <div>
            <p className="text-gray-500 text-xs uppercase">Ranking</p>
            <p className="text-lg font-medium text-gray-200">
              Better than{' '}
              <span className="text-violet-400">
                {Math.round(100 - stats.closerPercentage)}%
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Visual comparison */}
      <div className="mt-6 pt-4 border-t border-gray-700">
        <p className="text-gray-500 text-xs uppercase mb-2">Your prediction vs Actual</p>
        <div className="relative h-8 bg-gray-900 rounded-full overflow-hidden">
          {/* Connection line */}
          <motion.div
            className="absolute top-1/2 h-1 bg-gray-600"
            style={{
              left: `${Math.min(data.userPrediction, data.actualOutcome)}%`,
              width: `${Math.abs(data.userPrediction - data.actualOutcome)}%`,
              transform: 'translateY(-50%)',
            }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          />
          {/* User prediction dot */}
          <motion.div
            className="absolute top-1/2 w-4 h-4 bg-indigo-500 rounded-full border-2 border-white"
            style={{
              left: `${data.userPrediction}%`,
              transform: 'translate(-50%, -50%)',
            }}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.3, delay: 0.3 }}
          />
          {/* Actual outcome dot */}
          <motion.div
            className="absolute top-1/2 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white"
            style={{
              left: `${data.actualOutcome}%`,
              transform: 'translate(-50%, -50%)',
            }}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.3, delay: 0.6 }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>0%</span>
          <span>50%</span>
          <span>100%</span>
        </div>
      </div>
    </div>
  );
}
