import { DistributionData } from '../types';
import { calculateStats } from '../data/mockData';
import { HistogramView } from './visualizations/HistogramView';
import { DensityPlot } from './visualizations/DensityPlot';
import { BeeSwarmPlot } from './visualizations/BeeSwarmPlot';
import { GradientBar } from './visualizations/GradientBar';
import { RevealAnimation } from './animations/RevealAnimation';
import { AccuracyScore } from './AccuracyScore';

interface GalleryProps {
  data: DistributionData;
  animationSpeed?: number;
}

export function Gallery({ data, animationSpeed = 1 }: GalleryProps) {
  const stats = calculateStats(data);

  return (
    <div className="max-w-7xl mx-auto">
      {/* Stats Overview */}
      <div className="mb-8 bg-gray-800 rounded-xl p-6 border border-gray-700">
        <h2 className="text-lg font-semibold text-gray-200 mb-4">Distribution Statistics</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <StatCard label="Sample Size" value={stats.sampleSize.toString()} />
          <StatCard label="Mean" value={`${stats.mean.toFixed(1)}%`} />
          <StatCard label="Median" value={`${stats.median.toFixed(1)}%`} />
          <StatCard label="Std Dev" value={stats.stdDev.toFixed(1)} />
          <StatCard label="Min" value={`${stats.min.toFixed(1)}%`} />
          <StatCard label="Max" value={`${stats.max.toFixed(1)}%`} />
        </div>
      </div>

      {/* Visualization Gallery */}
      <h2 className="text-xl font-semibold text-gray-200 mb-4">Distribution Visualizations</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <HistogramView data={data} width={500} height={250} />
        <DensityPlot data={data} width={500} height={250} />
        <BeeSwarmPlot data={data} width={500} height={250} />
        <GradientBar data={data} width={500} height={140} />
      </div>

      {/* Interactive Elements */}
      <h2 className="text-xl font-semibold text-gray-200 mb-4">Interactive Elements</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <RevealAnimation data={data} animationSpeed={animationSpeed} />
        <AccuracyScore data={data} />
      </div>

      {/* User Insights */}
      <h2 className="text-xl font-semibold text-gray-200 mb-4">User Insights</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <InsightCard
          title="Your Percentile"
          value={`${Math.round(stats.userPercentile)}th`}
          description={`Your prediction of ${data.userPrediction}% was ${
            stats.userPercentile > 50 ? 'above' : 'below'
          } the median`}
          color="indigo"
        />
        <InsightCard
          title="Accuracy Score"
          value={`${Math.round(stats.userAccuracy)}%`}
          description={`You were ${Math.abs(data.userPrediction - data.actualOutcome).toFixed(0)} points away from the actual ${data.actualOutcome}%`}
          color="emerald"
        />
        <InsightCard
          title="Beat Other Predictors"
          value={`${Math.round(100 - stats.closerPercentage)}%`}
          description={`${Math.round(stats.closerPercentage)}% of people were closer to the actual outcome`}
          color="amber"
        />
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-gray-900 rounded-lg p-4">
      <p className="text-gray-500 text-xs uppercase tracking-wide">{label}</p>
      <p className="text-xl font-semibold text-gray-200">{value}</p>
    </div>
  );
}

function InsightCard({
  title,
  value,
  description,
  color,
}: {
  title: string;
  value: string;
  description: string;
  color: 'indigo' | 'emerald' | 'amber';
}) {
  const colorClasses = {
    indigo: 'text-indigo-400 border-indigo-500/30',
    emerald: 'text-emerald-400 border-emerald-500/30',
    amber: 'text-amber-400 border-amber-500/30',
  };

  return (
    <div className={`bg-gray-800 rounded-xl p-6 border ${colorClasses[color]}`}>
      <p className="text-gray-400 text-sm mb-1">{title}</p>
      <p className={`text-4xl font-bold ${colorClasses[color].split(' ')[0]} mb-2`}>{value}</p>
      <p className="text-gray-500 text-sm">{description}</p>
    </div>
  );
}
