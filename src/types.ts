export interface Prediction {
  id: string;
  value: number; // 0-100 percentage
}

export interface DistributionData {
  predictions: Prediction[];
  userPrediction: number;
  actualOutcome: number;
}

export type DistributionShape = 'normal' | 'bimodal' | 'skewed-left' | 'skewed-right' | 'uniform';

export interface VisualizationProps {
  data: DistributionData;
  width?: number;
  height?: number;
  showUserMarker?: boolean;
  showActualMarker?: boolean;
  animated?: boolean;
}

export interface MarkerProps {
  position: number; // 0-100
  label?: string;
  color?: string;
}

export interface GalleryControls {
  distributionShape: DistributionShape;
  userPrediction: number;
  actualOutcome: number;
  sampleSize: number;
  animationSpeed: number;
}

// Multiple Choice Types
export interface AnswerOption {
  id: string;
  label: string;
  color: string;
}

export interface MultipleChoicePrediction {
  odId: string;
  odAnswerId: string; // which answer this person predicted would be most popular
  predictions: Record<string, number>; // predicted % for each answer (should sum to 100)
}

export interface MultipleChoiceData {
  question: string;
  options: AnswerOption[];
  predictions: MultipleChoicePrediction[];
  userPrediction: Record<string, number>; // user's predicted % for each answer
  actualOutcome: Record<string, number>; // actual % for each answer
  correctAnswer?: string; // optional: the "correct" answer if there is one
}

export interface MultipleChoiceVisualizationProps {
  data: MultipleChoiceData;
  width?: number;
  height?: number;
  animated?: boolean;
}
