# 2nd Order Predictions - Design Context

## What is this?

This is a visualization exploration for **Chomp's "Surprisingly Popular" algorithm** results page. Users make 2nd order predictions - they predict what percentage of OTHER people will choose each answer option.

### User Flow
1. User sees a multiple choice question (e.g., "What is the capital of Australia?")
2. User selects their answer (1st order)
3. User predicts what % of others will pick each option (2nd order) - this is what we're visualizing
4. After voting closes, user sees results comparing:
   - Their predictions vs actual outcomes
   - Their predictions vs crowd predictions
   - How accurate they were relative to others

### Why "Surprisingly Popular"?
The algorithm finds answers where:
- Few people chose it directly (1st order minority)
- But people predicted others would choose it more than they did

This reveals "hidden knowledge" - when people know something is true but assume others don't know it.

---

## Key Data Points to Communicate

### Primary (must show clearly)
1. **User's prediction** for each option (what they guessed)
2. **Actual outcome** for each option (ground truth)
3. **Prediction error** - how far off was the user?
4. **User's score** for the question

### Secondary (good to show)
4. **Crowd average prediction** - what did others predict?
5. **User's percentile** - how did they rank vs others?
6. **Distribution shape** - where did predictions cluster?

### Tertiary (nice to have)
7. **Surprisingly popular indicator** - flag unexpected results
8. **Individual predictions** - see the raw data points
9. **Confidence/spread** - how much disagreement was there?

---

## User Personas & Goals

### THE CONNECTOR ARCHETYPE (our main target audience)
- wants to know "what does my friend think" "what patterns are there?"
- cares about understanding others through their responses


### The Competitive Player
- Wants to know: "Did I win? How did I rank?"
- Cares about: Accuracy score, percentile, beating others
- Best visualizations: Target accuracy, vote reveal, score displays

### The Curious Analyst
- Wants to know: "What patterns emerged? What was surprising?"
- Cares about: Distribution shapes, outliers, crowd wisdom
- Best visualizations: Ridgeline, raincloud, box plots, split violin

### The Casual Participant
- Wants to know: "Was I close? What actually happened?"
- Cares about: Simple comparison, quick understanding
- Best visualizations: Waffle chart, slope chart, grouped bars

---

## Design Considerations

### Mobile Responsiveness
- Most visualizations are 500px wide - need responsive versions
- Consider vertical layouts for mobile (stack instead of side-by-side)
- Touch targets for interactive elements (minimum 44px)
- Swipeable gallery on mobile?

### Accessibility
- **Color blindness**: Don't rely on color alone
  - Add patterns, shapes, or labels
  - Test with deuteranopia/protanopia simulators
  - Current palette may need adjustment (red/green issues)
- **Screen readers**: Add ARIA labels to SVG elements
- **Reduced motion**: Respect `prefers-reduced-motion`
- **Contrast**: Ensure text meets WCAG AA (4.5:1 ratio)

### Color Palette (current)
```
User prediction:  #6366f1 (Indigo)
Actual outcome:   #10b981 (Emerald)
Crowd average:    #8b5cf6 (Violet) or #9ca3af (Gray)
Highlight/Alert:  #f59e0b (Amber)
Error/Miss:       #ef4444 (Red)
Answer options:   Rotating palette per option
```

**Consideration**: Indigo and Violet are close - may need more contrast.

### Animation Principles
- **Reveal animations**: Build anticipation, guide attention
- **Timing**:
  - Fast for UI feedback (0.1-0.2s)
  - Medium for data reveals (0.3-0.5s)
  - Slow for dramatic effect (0.8-1.5s)
- **Stagger**: Cascade animations for multiple items (0.05-0.15s delay each)
- **Easing**: Use ease-out for enters, ease-in for exits

### When to Animate vs Static
| Scenario | Recommendation |
|----------|----------------|
| First view of results | Animated reveal |
| Returning to page | Static (or quick) |
| Changing filters/controls | Quick transition |
| Game show reveal | Full dramatic animation |
| Comparing options | Static for careful analysis |

---

## Edge Cases to Consider

### Number of Options
- **2 options**: Binary choice - some visualizations overkill
- **3-4 options**: Sweet spot for most visualizations
- **5-6 options**: Getting crowded, need compact views
- **7+ options**: Consider collapsing or scrolling

### Sample Sizes
- **< 20 predictions**: Individual dots meaningful, distributions unreliable
- **20-100**: Good for all visualization types
- **100-500**: Smooth distributions, dots may need sampling
- **500+**: Definitely sample dots, distributions very smooth

### Extreme Distributions
- **Unanimous (95%+ one option)**: Most charts will be lopsided
- **Even split**: Multiple options at ~25% each
- **Bimodal**: Two clusters of predictions
- **High variance**: Wide spread, low consensus

### User Accuracy Extremes
- **Perfect prediction**: Celebrate! Special treatment?
- **Completely wrong**: Gentle messaging, don't shame
- **Middle of pack**: Most common, normalize this

---

## Visualization Recommendations by Use Case

### "Quick glance" (5 seconds)
Best: Waffle Chart (grid), Stacked Bar, Slope Chart
Why: Immediately graspable, minimal cognitive load

### "How did I do?" (10-20 seconds)
Best: Target Accuracy, Grouped Bar, Score displays
Why: Clear user position, gamified feedback

### "What happened?" (30+ seconds)
Best: Vote Reveal, Ridgeline, Raincloud
Why: Detailed analysis, pattern discovery

### "Compare everything" (deep dive)
Best: Small multiples, Split Violin, Box Plots
Why: Systematic comparison across all dimensions

---

## Interaction Patterns

### Hover States
- Show exact values on hover
- Highlight related elements (same option across charts)
- Tooltip with context

### Click/Tap Actions
- Expand for detail view?
- Filter to single option?
- Share this result?

### Controls?
- Toggle between views (user/crowd/first order/second order)
- Show/hide elements (markers, distributions)
- Change comparison mode

---

## Copy & Messaging Tone

### Positive Results
- "Nice prediction!"
- "You beat 73% of predictors"
- "Your instincts were spot on"

### Negative Results (be gentle)
- "This one was tricky"
- "The crowd found this surprising too"
- "Room to improve next time"

### Neutral/Informative
- "Here's how predictions compared to reality"
- "The crowd predicted..."
- "Actual results showed..."

### Surprisingly Popular
- "Plot twist!"
- "The crowd missed this one"
- "Hidden knowledge revealed"

---

## Open Questions for Design

1. **Progressive disclosure**: Should we show simple view first, then reveal complexity?

2. **Personalization**: Should visualizations adapt based on user's accuracy? (celebrate wins, soften losses)

3. **Social features**: Show friends' predictions? Leaderboards?

4. **Historical context**: Compare to past performance? Trends over time?

5. **Explanation**: How much do we explain the "surprisingly popular" concept?

6. **Default view**: Which visualization should be the "hero" on page load?

7. **Export/Share**: Can users share their results? What format?

8. **Sound**: Audio feedback for reveals? (game show style)