import { useState, useMemo } from 'react';
import { Gallery } from './components/Gallery';
import { MCGallery } from './components/MCGallery';
import { generateDistributionData } from './data/mockData';
import {
  generateMultipleChoiceData,
  PredictionPattern,
  SAMPLE_QUESTIONS,
} from './data/multipleChoiceMockData';
import { DistributionShape, GalleryControls } from './types';

type ViewMode = 'continuous' | 'multiple-choice';

function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('multiple-choice');

  // Continuous mode controls
  const [controls, setControls] = useState<GalleryControls>({
    distributionShape: 'normal',
    userPrediction: 45,
    actualOutcome: 62,
    sampleSize: 100,
    animationSpeed: 1,
  });

  // Multiple choice controls
  const [mcControls, setMcControls] = useState({
    questionIndex: 0,
    pattern: 'surprisingly-popular' as PredictionPattern,
    sampleSize: 100,
  });

  const continuousData = useMemo(
    () =>
      generateDistributionData(
        controls.distributionShape,
        controls.sampleSize,
        controls.userPrediction,
        controls.actualOutcome
      ),
    [controls.distributionShape, controls.sampleSize, controls.userPrediction, controls.actualOutcome]
  );

  const mcData = useMemo(
    () =>
      generateMultipleChoiceData(
        mcControls.questionIndex,
        mcControls.pattern,
        mcControls.sampleSize
      ),
    [mcControls.questionIndex, mcControls.pattern, mcControls.sampleSize]
  );

  const updateControl = <K extends keyof GalleryControls>(
    key: K,
    value: GalleryControls[K]
  ) => {
    setControls((prev) => ({ ...prev, [key]: value }));
  };

  const updateMcControl = <K extends keyof typeof mcControls>(
    key: K,
    value: (typeof mcControls)[K]
  ) => {
    setMcControls((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="min-h-screen p-8">
      <header className="max-w-7xl mx-auto mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">
          2nd Order Predictions Visualizer
        </h1>
        <p className="text-gray-400">
          Explore different ways to display prediction distributions from the Surprisingly Popular algorithm
        </p>
      </header>

      {/* Mode Switcher */}
      <div className="max-w-7xl mx-auto mb-6">
        <div className="inline-flex rounded-lg bg-gray-800 p-1">
          <button
            onClick={() => setViewMode('continuous')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              viewMode === 'continuous'
                ? 'bg-indigo-600 text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Continuous (0-100%)
          </button>
          <button
            onClick={() => setViewMode('multiple-choice')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              viewMode === 'multiple-choice'
                ? 'bg-indigo-600 text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Multiple Choice
          </button>
        </div>
      </div>

      {viewMode === 'continuous' ? (
        <>
          {/* Continuous Mode Controls */}
          <div className="max-w-7xl mx-auto mb-8 bg-gray-800 rounded-xl p-6 border border-gray-700">
            <h2 className="text-lg font-semibold text-gray-200 mb-4">Controls</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
              <div>
                <label className="control-label">Distribution Shape</label>
                <select
                  className="control-input"
                  value={controls.distributionShape}
                  onChange={(e) =>
                    updateControl('distributionShape', e.target.value as DistributionShape)
                  }
                >
                  <option value="normal">Normal</option>
                  <option value="bimodal">Bimodal</option>
                  <option value="skewed-left">Skewed Left</option>
                  <option value="skewed-right">Skewed Right</option>
                  <option value="uniform">Uniform</option>
                </select>
              </div>

              <div>
                <label className="control-label">
                  Your Prediction: {controls.userPrediction}%
                </label>
                <input
                  type="range"
                  className="control-slider"
                  min="0"
                  max="100"
                  value={controls.userPrediction}
                  onChange={(e) => updateControl('userPrediction', Number(e.target.value))}
                />
              </div>

              <div>
                <label className="control-label">
                  Actual Outcome: {controls.actualOutcome}%
                </label>
                <input
                  type="range"
                  className="control-slider"
                  min="0"
                  max="100"
                  value={controls.actualOutcome}
                  onChange={(e) => updateControl('actualOutcome', Number(e.target.value))}
                />
              </div>

              <div>
                <label className="control-label">
                  Sample Size: {controls.sampleSize}
                </label>
                <input
                  type="range"
                  className="control-slider"
                  min="20"
                  max="500"
                  step="10"
                  value={controls.sampleSize}
                  onChange={(e) => updateControl('sampleSize', Number(e.target.value))}
                />
              </div>

              <div>
                <label className="control-label">
                  Animation Speed: {controls.animationSpeed}x
                </label>
                <input
                  type="range"
                  className="control-slider"
                  min="0.5"
                  max="3"
                  step="0.5"
                  value={controls.animationSpeed}
                  onChange={(e) => updateControl('animationSpeed', Number(e.target.value))}
                />
              </div>
            </div>
          </div>

          <Gallery data={continuousData} animationSpeed={controls.animationSpeed} />
        </>
      ) : (
        <>
          {/* Multiple Choice Controls */}
          <div className="max-w-7xl mx-auto mb-8 bg-gray-800 rounded-xl p-6 border border-gray-700">
            <h2 className="text-lg font-semibold text-gray-200 mb-4">Controls</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="control-label">Sample Question</label>
                <select
                  className="control-input"
                  value={mcControls.questionIndex}
                  onChange={(e) => updateMcControl('questionIndex', Number(e.target.value))}
                >
                  {SAMPLE_QUESTIONS.map((q, i) => (
                    <option key={i} value={i}>
                      {q.question}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="control-label">Prediction Pattern</label>
                <select
                  className="control-input"
                  value={mcControls.pattern}
                  onChange={(e) =>
                    updateMcControl('pattern', e.target.value as PredictionPattern)
                  }
                >
                  <option value="consensus">Consensus (one dominant answer)</option>
                  <option value="split">Split (two close answers)</option>
                  <option value="surprisingly-popular">Surprisingly Popular</option>
                  <option value="confused">Confused (even spread)</option>
                  <option value="perfect-prediction">Perfect Prediction (user nails it)</option>
                  <option value="totally-wrong">Totally Wrong (user way off)</option>
                </select>
              </div>

              <div>
                <label className="control-label">
                  Sample Size: {mcControls.sampleSize}
                </label>
                <input
                  type="range"
                  className="control-slider"
                  min="20"
                  max="500"
                  step="10"
                  value={mcControls.sampleSize}
                  onChange={(e) => updateMcControl('sampleSize', Number(e.target.value))}
                />
              </div>
            </div>
          </div>

          <MCGallery data={mcData} />
        </>
      )}
    </div>
  );
}

export default App;
