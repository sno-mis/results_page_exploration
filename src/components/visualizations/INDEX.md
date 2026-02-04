# Visualization Component Index

Quick reference for all visualization components in this exploration.

---

## Interactive / Animated

### MCVoteReveal
**Game show style dramatic reveal**
- 3-2-1 countdown → progressive bar reveal (lowest to highest)
- Numbers count up for suspense
- Trophy animation for winner
- Best for: First-time results viewing, engagement

### MCWaffleChart
**100-square grid (each = 1%)**
- Toggle: Your Prediction / Actual / Crowd
- Animated square-by-square fill
- Best for: Intuitive percentage understanding, non-technical users

---

## Comparison Views

### MCGroupedBarChart
**Horizontal bars: prediction vs actual**
- Two bars per option: your prediction + actual
- Faded crowd average as background reference
- Color-coded error indicators
- Best for: Quick accuracy assessment per option

### MCSlopeChart
**Lines from prediction → actual**
- Left axis = your predictions, Right axis = actual
- Lines show direction and magnitude of error
- Arrows indicate over/under prediction
- Best for: Seeing which options you misjudged

### MCStackedBar
**Three 100% stacked bars**
- Crowd mean / Your prediction / Actual
- Side-by-side composition comparison
- Best for: Holistic view of all three data sources

### MCTargetAccuracy
**Bullseye/dartboard view**
- Center = perfect accuracy
- Dots for each option placed by error magnitude
- Grade: Perfect/Great/Good/Fair/Miss
- Best for: Gamified accuracy feedback

---

## Distribution Analysis

### MCRidgeline
**Stacked density curves (joyplot)**
- One density curve per option, overlapping vertically
- Shows shape of crowd predictions
- Markers for actual and user prediction
- Best for: Comparing distribution shapes across options

### MCRaincloud
**Violin + box plot + jittered points**
- Cloud (half-violin) shows density shape
- Box shows IQR and median
- Rain drops show individual predictions
- Best for: Complete statistical picture, analysts

### MCQuantileDotPlot
**Each dot = 5% of predictions**
- 20 dots per row, positioned at quantile values
- Shows clustering without bin-width issues
- Best for: Non-technical audiences, intuitive probabilities

### MCSplitViolin
**Mirrored half-violins**
- Toggle: You vs Crowd / Predicted vs Actual
- Upper half = one distribution, lower = comparison
- Best for: Direct two-way comparisons

### MCDistributionOverlay
**Overlaid density curves**
- All options' KDE curves on same axes
- Color-coded with markers
- Best for: Comparing where predictions concentrated

### MCBoxPlot
**Traditional box-and-whisker**
- IQR, median, whiskers for each option
- User and actual markers
- Best for: Statistical summary, outlier detection

---

## Alternative Views

### MCRadarChart
**Spider/radar polygon**
- Three overlaid shapes: You / Crowd / Actual
- One axis per option
- Best for: Holistic shape comparison

### MCDonutComparison
**Nested pie rings**
- Outer = Actual, Middle = Crowd, Inner = You
- Hover for details
- Best for: Compositional comparison

---

## Recommended Combinations

### For Casual Users
1. MCWaffleChart (primary)
2. MCGroupedBarChart (detail)
3. MCTargetAccuracy (score)

### For Power Users / Analysts
1. MCRaincloud (primary)
2. MCSplitViolin (comparison)
3. MCQuantileDotPlot (intuitive)

### For Gamification
1. MCVoteReveal (reveal moment)
2. MCTargetAccuracy (score)
3. MCWaffleChart (exploration)

### For Mobile (vertical-friendly)
1. MCGroupedBarChart
2. MCStackedBar
3. MCWaffleChart

---

## Props Reference

All multiple choice visualizations accept:

```typescript
interface MultipleChoiceVisualizationProps {
  data: MultipleChoiceData;  // Required
  width?: number;            // Default varies (400-500)
  height?: number;           // Default varies (200-400)
  animated?: boolean;        // Default: true
}
```

The `MultipleChoiceData` structure:

```typescript
interface MultipleChoiceData {
  question: string;
  options: AnswerOption[];
  predictions: MultipleChoicePrediction[];
  userPrediction: Record<string, number>;
  actualOutcome: Record<string, number>;
  correctAnswer?: string;
}
```
