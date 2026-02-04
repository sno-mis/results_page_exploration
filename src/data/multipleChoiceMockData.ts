import {
  AnswerOption,
  MultipleChoiceData,
  MultipleChoicePrediction,
} from '../types';

export const DEFAULT_COLORS = [
  '#6366f1', // indigo
  '#10b981', // emerald
  '#f59e0b', // amber
  '#ef4444', // red
  '#8b5cf6', // violet
  '#ec4899', // pink
];

export const SAMPLE_QUESTIONS: { question: string; options: string[] }[] = [
  {
    question: 'What is the capital of Australia?',
    options: ['Sydney', 'Melbourne', 'Canberra', 'Brisbane'],
  },
  {
    question: 'Which planet has the most moons?',
    options: ['Jupiter', 'Saturn', 'Uranus', 'Neptune'],
  },
  {
    question: 'What year did the iPhone first release?',
    options: ['2005', '2006', '2007', '2008'],
  },
  {
    question: 'Is a hot dog a sandwich?',
    options: ['Yes', 'No'],
  },
  {
    question: 'Which sense would you least want to lose?',
    options: ['Sight', 'Hearing', 'Taste', 'Touch', 'Smell'],
  },
  {
    question: 'What\'s the best pizza topping?',
    options: ['Pepperoni', 'Mushrooms', 'Pineapple'],
  },
];

function randomNormal(mean: number, stdDev: number): number {
  const u1 = Math.random();
  const u2 = Math.random();
  const z0 = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
  return z0 * stdDev + mean;
}

function normalizeToSum100(values: number[]): number[] {
  const sum = values.reduce((a, b) => a + b, 0);
  if (sum === 0) return values.map(() => 100 / values.length);
  return values.map((v) => (v / sum) * 100);
}

export type PredictionPattern =
  | 'consensus' // most people agree on one answer
  | 'split' // roughly even split
  | 'surprisingly-popular' // minority answer is actually correct
  | 'confused' // predictions are all over the place
  | 'perfect-prediction' // user nails it
  | 'totally-wrong'; // user is way off

export function generateMultipleChoiceData(
  questionIndex: number = 0,
  pattern: PredictionPattern = 'consensus',
  sampleSize: number = 100
): MultipleChoiceData {
  const { question, options: optionLabels } = SAMPLE_QUESTIONS[questionIndex % SAMPLE_QUESTIONS.length];

  const options: AnswerOption[] = optionLabels.map((label, i) => ({
    id: `option-${i}`,
    label,
    color: DEFAULT_COLORS[i % DEFAULT_COLORS.length],
  }));

  // Generate actual outcome based on pattern
  let actualOutcome: Record<string, number> = {};
  let userPrediction: Record<string, number> = {};

  // Generate base distributions that adapt to number of options
  const n = options.length;

  switch (pattern) {
    case 'consensus':
      // One answer dominates
      actualOutcome = generateDistribution(options, [60, ...Array(n - 1).fill(40 / (n - 1))]);
      userPrediction = generateDistribution(options, [55, ...Array(n - 1).fill(45 / (n - 1))]);
      break;

    case 'split':
      // Two answers are close
      if (n === 2) {
        actualOutcome = generateDistribution(options, [52, 48]);
        userPrediction = generateDistribution(options, [48, 52]);
      } else {
        actualOutcome = generateDistribution(options, [40, 38, ...Array(n - 2).fill(22 / (n - 2))]);
        userPrediction = generateDistribution(options, [35, 40, ...Array(n - 2).fill(25 / (n - 2))]);
      }
      break;

    case 'surprisingly-popular':
      // Later option actually wins despite low predictions
      if (n === 2) {
        actualOutcome = generateDistribution(options, [40, 60]);
        userPrediction = generateDistribution(options, [65, 35]);
      } else {
        const surpriseIndex = Math.min(2, n - 1);
        const actualDist = Array(n).fill(20);
        actualDist[surpriseIndex] = 35;
        actualDist[0] = 25;
        const userDist = Array(n).fill(15);
        userDist[0] = 40;
        userDist[1] = 30;
        actualOutcome = generateDistribution(options, actualDist);
        userPrediction = generateDistribution(options, userDist);
      }
      break;

    case 'confused':
      // Fairly even distribution
      actualOutcome = generateDistribution(options, Array(n).fill(100 / n));
      userPrediction = generateDistribution(options, Array(n).fill(100 / n).map((v, i) => v + (i - n/2) * 2));
      break;

    case 'perfect-prediction':
      // User nails it almost exactly
      actualOutcome = generateDistribution(options, [45, 30, ...Array(n - 2).fill(25 / (n - 2))]);
      userPrediction = generateDistribution(options, [44, 31, ...Array(n - 2).fill(25 / (n - 2))]);
      break;

    case 'totally-wrong':
      // User has it backwards
      actualOutcome = generateDistribution(options, [15, 55, ...Array(n - 2).fill(30 / (n - 2))]);
      userPrediction = generateDistribution(options, [50, 20, ...Array(n - 2).fill(30 / (n - 2))]);
      break;
  }

  // Generate individual predictions from crowd
  const predictions: MultipleChoicePrediction[] = [];
  for (let i = 0; i < sampleSize; i++) {
    const pred: Record<string, number> = {};

    // Generate prediction around actual with noise
    options.forEach((opt) => {
      const base = actualOutcome[opt.id];
      const noise = randomNormal(0, 10);
      pred[opt.id] = Math.max(0, base + noise);
    });

    // Normalize to 100
    const sum = Object.values(pred).reduce((a, b) => a + b, 0);
    options.forEach((opt) => {
      pred[opt.id] = (pred[opt.id] / sum) * 100;
    });

    // Determine which answer this person thinks will be most popular
    const maxPred = Math.max(...Object.values(pred));
    const predictedAnswer = options.find((opt) => pred[opt.id] === maxPred)?.id || options[0].id;

    predictions.push({
      odId: `pred-${i}`,
      odAnswerId: predictedAnswer,
      predictions: pred,
    });
  }

  return {
    question,
    options,
    predictions,
    userPrediction,
    actualOutcome,
    correctAnswer: options[2].id, // Third option is "correct" for demo
  };
}

function generateDistribution(
  options: AnswerOption[],
  percentages: number[]
): Record<string, number> {
  const normalized = normalizeToSum100(percentages.slice(0, options.length));
  const result: Record<string, number> = {};
  options.forEach((opt, i) => {
    result[opt.id] = normalized[i] || 0;
  });
  return result;
}

// Calculate statistics for multiple choice data
export function calculateMCStats(data: MultipleChoiceData) {
  const { options, predictions, userPrediction, actualOutcome } = data;

  // For each option, calculate mean and std dev of predictions
  const optionStats = options.map((opt) => {
    const values = predictions.map((p) => p.predictions[opt.id]);
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);

    return {
      optionId: opt.id,
      label: opt.label,
      color: opt.color,
      mean,
      stdDev,
      min: Math.min(...values),
      max: Math.max(...values),
      userPrediction: userPrediction[opt.id],
      actual: actualOutcome[opt.id],
      userError: Math.abs(userPrediction[opt.id] - actualOutcome[opt.id]),
    };
  });

  // Overall user accuracy (lower is better)
  const totalError = optionStats.reduce((sum, s) => sum + s.userError, 0) / options.length;
  const userAccuracy = Math.max(0, 100 - totalError * 2);

  // Find surprisingly popular (option where actual > mean prediction)
  const surprisinglyPopular = optionStats.find(
    (s) => s.actual > s.mean + s.stdDev
  );

  // Calculate how many people were more accurate than user
  const userTotalError = options.reduce(
    (sum, opt) => sum + Math.abs(userPrediction[opt.id] - actualOutcome[opt.id]),
    0
  );

  let betterThanUser = 0;
  predictions.forEach((pred) => {
    const predError = options.reduce(
      (sum, opt) => sum + Math.abs(pred.predictions[opt.id] - actualOutcome[opt.id]),
      0
    );
    if (predError < userTotalError) betterThanUser++;
  });

  const userPercentile = 100 - (betterThanUser / predictions.length) * 100;

  return {
    optionStats,
    userAccuracy,
    userPercentile,
    surprisinglyPopular,
    sampleSize: predictions.length,
  };
}

// Get distribution of predictions for a single option (for histogram/density)
export function getOptionPredictionDistribution(
  data: MultipleChoiceData,
  optionId: string
): number[] {
  return data.predictions.map((p) => p.predictions[optionId]);
}
