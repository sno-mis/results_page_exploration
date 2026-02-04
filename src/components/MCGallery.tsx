import { MultipleChoiceData } from '../types';
import { calculateMCStats } from '../data/multipleChoiceMockData';
import { MCGroupedBarChart } from './visualizations/MCGroupedBarChart';
import { MCDistributionOverlay } from './visualizations/MCDistributionOverlay';
import { MCBoxPlot } from './visualizations/MCBoxPlot';
import { MCRadarChart } from './visualizations/MCRadarChart';
import { MCStackedBar } from './visualizations/MCStackedBar';
import { MCSlopeChart } from './visualizations/MCSlopeChart';
import { MCWaffleChart } from './visualizations/MCWaffleChart';
import { MCTargetAccuracy } from './visualizations/MCTargetAccuracy';
import { MCVoteReveal } from './visualizations/MCVoteReveal';
import { MCDonutComparison } from './visualizations/MCDonutComparison';
import { MCRidgeline } from './visualizations/MCRidgeline';
import { MCRaincloud } from './visualizations/MCRaincloud';
import { MCQuantileDotPlot } from './visualizations/MCQuantileDotPlot';
import { MCSplitViolin } from './visualizations/MCSplitViolin';

interface MCGalleryProps {
  data: MultipleChoiceData;
}

export function MCGallery({ data }: MCGalleryProps) {
  const stats = calculateMCStats(data);

  return (
    <div className="max-w-7xl mx-auto">
      {/* Question Header */}
      <div className="mb-8 bg-gray-800 rounded-xl p-6 border border-gray-700">
        <h2 className="text-xl font-semibold text-gray-200 mb-2">{data.question}</h2>
        <div className="flex flex-wrap gap-3">
          {data.options.map((opt) => (
            <span
              key={opt.id}
              className="px-3 py-1 rounded-full text-sm font-medium"
              style={{
                backgroundColor: `${opt.color}20`,
                color: opt.color,
                border: `1px solid ${opt.color}40`,
              }}
            >
              {opt.label}
            </span>
          ))}
        </div>
      </div>

      {/* User Performance Summary */}
      <div className="mb-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gray-800 rounded-xl p-6 border border-indigo-500/30">
          <p className="text-gray-400 text-sm mb-1">Your Accuracy</p>
          <p className="text-4xl font-bold text-indigo-400">
            {Math.round(stats.userAccuracy)}%
          </p>
          <p className="text-gray-500 text-sm mt-1">
            Based on prediction error
          </p>
        </div>

        <div className="bg-gray-800 rounded-xl p-6 border border-emerald-500/30">
          <p className="text-gray-400 text-sm mb-1">Your Percentile</p>
          <p className="text-4xl font-bold text-emerald-400">
            {Math.round(stats.userPercentile)}th
          </p>
          <p className="text-gray-500 text-sm mt-1">
            Better than {Math.round(stats.userPercentile)}% of predictors
          </p>
        </div>

        {stats.surprisinglyPopular ? (
          <div className="bg-gray-800 rounded-xl p-6 border border-amber-500/30">
            <p className="text-gray-400 text-sm mb-1">Surprisingly Popular</p>
            <p className="text-2xl font-bold text-amber-400">
              {stats.surprisinglyPopular.label}
            </p>
            <p className="text-gray-500 text-sm mt-1">
              Got {Math.round(stats.surprisinglyPopular.actual)}% despite only{' '}
              {Math.round(stats.surprisinglyPopular.mean)}% predicted
            </p>
          </div>
        ) : (
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-600">
            <p className="text-gray-400 text-sm mb-1">Sample Size</p>
            <p className="text-4xl font-bold text-gray-300">
              {stats.sampleSize}
            </p>
            <p className="text-gray-500 text-sm mt-1">
              Predictions analyzed
            </p>
          </div>
        )}
      </div>

      {/* Interactive / Animated Section */}
      <h2 className="text-xl font-semibold text-gray-200 mb-4">
        Interactive Reveals
      </h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <MCVoteReveal data={data} />
        <MCWaffleChart data={data} />
      </div>

      {/* Comparison Visualizations */}
      <h2 className="text-xl font-semibold text-gray-200 mb-4">
        Prediction vs Reality
      </h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <MCGroupedBarChart data={data} width={500} />
        <MCSlopeChart data={data} width={500} height={320} />
        <MCStackedBar data={data} width={500} />
        <MCTargetAccuracy data={data} width={450} height={400} />
      </div>

      {/* Distribution Analysis */}
      <h2 className="text-xl font-semibold text-gray-200 mb-4">
        Distribution Analysis
      </h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <MCRidgeline data={data} width={500} height={350} />
        <MCRaincloud data={data} width={500} height={400} />
        <MCQuantileDotPlot data={data} width={500} height={350} />
        <MCSplitViolin data={data} width={500} height={400} />
        <MCDistributionOverlay data={data} width={500} height={300} />
        <MCBoxPlot data={data} width={500} height={320} />
      </div>

      {/* Alternative Views */}
      <h2 className="text-xl font-semibold text-gray-200 mb-4">
        Alternative Views
      </h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <MCRadarChart data={data} width={450} height={400} />
        <MCDonutComparison data={data} width={450} height={380} />
      </div>

      {/* Per-Option Breakdown */}
      <div className="mb-8 bg-gray-800 rounded-xl p-6 border border-gray-700">
        <h3 className="text-lg font-semibold text-gray-200 mb-4">Detailed Breakdown</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.optionStats.map((opt) => (
            <div
              key={opt.optionId}
              className="bg-gray-900 rounded-lg p-4"
              style={{ borderLeft: `4px solid ${opt.color}` }}
            >
              <p className="text-gray-300 font-medium mb-2">{opt.label}</p>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">You predicted:</span>
                  <span className="text-indigo-400">{Math.round(opt.userPrediction)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Crowd mean:</span>
                  <span className="text-gray-400">{Math.round(opt.mean)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Actual:</span>
                  <span className="text-emerald-400 font-medium">{Math.round(opt.actual)}%</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-gray-700">
                  <span className="text-gray-500">Your error:</span>
                  <span className={opt.userError < 5 ? 'text-green-400' : opt.userError < 10 ? 'text-yellow-400' : 'text-red-400'}>
                    {opt.userError.toFixed(1)} pts
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Insights Panel */}
      <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
        <h3 className="text-lg font-semibold text-gray-200 mb-4">Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Wisdom of Crowds */}
          <div className="bg-gray-900 rounded-lg p-4">
            <p className="text-violet-400 font-medium mb-1">Wisdom of the Crowd</p>
            <p className="text-gray-400 text-sm">
              The crowd's average prediction was{' '}
              <span className="text-white font-medium">
                {Math.round(
                  stats.optionStats.reduce((sum, s) => sum + Math.abs(s.mean - s.actual), 0) /
                    stats.optionStats.length
                )}{' '}
                points
              </span>{' '}
              off on average per answer.
            </p>
          </div>

          {/* User vs Crowd */}
          <div className="bg-gray-900 rounded-lg p-4">
            <p className="text-indigo-400 font-medium mb-1">You vs The Crowd</p>
            <p className="text-gray-400 text-sm">
              {stats.userPercentile >= 50 ? (
                <>
                  You outperformed{' '}
                  <span className="text-white font-medium">
                    {Math.round(stats.userPercentile)}%
                  </span>{' '}
                  of other predictors!
                </>
              ) : (
                <>
                  <span className="text-white font-medium">
                    {Math.round(100 - stats.userPercentile)}%
                  </span>{' '}
                  of predictors were more accurate than you.
                </>
              )}
            </p>
          </div>

          {/* Surprising Result */}
          {stats.surprisinglyPopular && (
            <div className="bg-gray-900 rounded-lg p-4 border border-amber-500/30">
              <p className="text-amber-400 font-medium mb-1">Surprisingly Popular!</p>
              <p className="text-gray-400 text-sm">
                <span className="text-white font-medium">
                  {stats.surprisinglyPopular.label}
                </span>{' '}
                outperformed expectations by{' '}
                <span className="text-amber-400 font-medium">
                  {Math.round(stats.surprisinglyPopular.actual - stats.surprisinglyPopular.mean)}
                </span>{' '}
                points.
              </p>
            </div>
          )}

          {/* Biggest Miss */}
          {(() => {
            const biggestMiss = [...stats.optionStats].sort(
              (a, b) => b.userError - a.userError
            )[0];
            return (
              <div className="bg-gray-900 rounded-lg p-4">
                <p className="text-red-400 font-medium mb-1">Biggest Miss</p>
                <p className="text-gray-400 text-sm">
                  You were furthest off on{' '}
                  <span className="text-white font-medium">{biggestMiss.label}</span>:{' '}
                  <span className="text-red-400">{Math.round(biggestMiss.userError)} pts off</span>
                </p>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
