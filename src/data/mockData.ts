import { DistributionData, DistributionShape, Prediction } from '../types';

// Box-Muller transform for normal distribution
function randomNormal(mean: number, stdDev: number): number {
  const u1 = Math.random();
  const u2 = Math.random();
  const z0 = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
  return z0 * stdDev + mean;
}

// Clamp value between 0 and 100
function clamp(value: number): number {
  return Math.max(0, Math.min(100, value));
}

// Generate predictions based on distribution shape
export function generatePredictions(
  shape: DistributionShape,
  count: number
): number[] {
  const predictions: number[] = [];

  switch (shape) {
    case 'normal':
      for (let i = 0; i < count; i++) {
        predictions.push(clamp(randomNormal(50, 15)));
      }
      break;

    case 'bimodal':
      for (let i = 0; i < count; i++) {
        // Two peaks at 30 and 70
        const peak = Math.random() > 0.5 ? 30 : 70;
        predictions.push(clamp(randomNormal(peak, 10)));
      }
      break;

    case 'skewed-left':
      for (let i = 0; i < count; i++) {
        // Beta-like distribution skewed left (higher values)
        const base = Math.pow(Math.random(), 0.5) * 100;
        predictions.push(clamp(base));
      }
      break;

    case 'skewed-right':
      for (let i = 0; i < count; i++) {
        // Beta-like distribution skewed right (lower values)
        const base = (1 - Math.pow(Math.random(), 0.5)) * 100;
        predictions.push(clamp(base));
      }
      break;

    case 'uniform':
      for (let i = 0; i < count; i++) {
        predictions.push(Math.random() * 100);
      }
      break;
  }

  return predictions;
}

// Generate full distribution data
export function generateDistributionData(
  shape: DistributionShape,
  count: number,
  userPrediction: number,
  actualOutcome: number
): DistributionData {
  const values = generatePredictions(shape, count);
  const predictions: Prediction[] = values.map((value, index) => ({
    id: `pred-${index}`,
    value,
  }));

  return {
    predictions,
    userPrediction,
    actualOutcome,
  };
}

// Calculate statistics for display
export function calculateStats(data: DistributionData) {
  const values = data.predictions.map((p) => p.value);
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;

  const mean = values.reduce((a, b) => a + b, 0) / n;
  const median = n % 2 === 0
    ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2
    : sorted[Math.floor(n / 2)];

  const variance = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / n;
  const stdDev = Math.sqrt(variance);

  // Calculate user's percentile
  const belowUser = values.filter((v) => v < data.userPrediction).length;
  const userPercentile = (belowUser / n) * 100;

  // Calculate user's accuracy (distance from actual)
  const userAccuracy = 100 - Math.abs(data.userPrediction - data.actualOutcome);

  // Calculate how many were closer than user
  const userDistance = Math.abs(data.userPrediction - data.actualOutcome);
  const closerThanUser = values.filter(
    (v) => Math.abs(v - data.actualOutcome) < userDistance
  ).length;
  const closerPercentage = (closerThanUser / n) * 100;

  return {
    mean,
    median,
    stdDev,
    min: sorted[0],
    max: sorted[n - 1],
    userPercentile,
    userAccuracy,
    closerPercentage,
    sampleSize: n,
  };
}

// Create histogram bins
export function createHistogramBins(
  predictions: Prediction[],
  binCount: number = 10
): { bin: number; count: number; percentage: number }[] {
  const binWidth = 100 / binCount;
  const bins: number[] = new Array(binCount).fill(0);

  predictions.forEach((p) => {
    const binIndex = Math.min(Math.floor(p.value / binWidth), binCount - 1);
    bins[binIndex]++;
  });

  const total = predictions.length;
  return bins.map((count, i) => ({
    bin: i * binWidth + binWidth / 2,
    count,
    percentage: (count / total) * 100,
  }));
}

// Calculate kernel density estimation for smooth density plot
export function calculateKDE(
  predictions: Prediction[],
  bandwidth: number = 5,
  points: number = 100
): { x: number; density: number }[] {
  const values = predictions.map((p) => p.value);
  const result: { x: number; density: number }[] = [];

  for (let i = 0; i <= points; i++) {
    const x = (i / points) * 100;
    let density = 0;

    values.forEach((v) => {
      // Gaussian kernel
      const u = (x - v) / bandwidth;
      density += Math.exp(-0.5 * u * u) / (bandwidth * Math.sqrt(2 * Math.PI));
    });

    density /= values.length;
    result.push({ x, density });
  }

  // Normalize to max = 1 for easier visualization
  const maxDensity = Math.max(...result.map((r) => r.density));
  return result.map((r) => ({ x: r.x, density: r.density / maxDensity }));
}
