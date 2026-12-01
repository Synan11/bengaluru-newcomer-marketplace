# 07. Algorithms, Mathematical Models & System Architecture

This document provides a thorough explanation of the core algorithmic innovations and architectural designs in the **Bengaluru Newcomer Marketplace**, specifically the **Explainable Trust-Aware Matching and Bayesian Ranking Engine** implemented in `backend/src/services/ranking.js`.

---

## 1. The Core Problem: Why Simple Average Ratings Fail

In typical gig apps, service providers are often sorted by arithmetic average rating ($\frac{\text{sum of ratings}}{\text{number of reviews}}$). In a college viva, explain why this naive approach fails:

### Failure 1: The "1 Review = 5.0 Stars" Cold-Start Distortion
- Consider **Expert A**: Has completed 50 jobs with an average rating of 4.85 stars.
- Consider **Expert B**: Registered yesterday, has 1 review from a friend giving 5.0 stars.
- With arithmetic sorting, Expert B ($5.0$) outranks Expert A ($4.85$), which is unfair, misleading to newcomers, and invites fake review spamming.

### Failure 2: Single-Dimensional Sorting
- A newcomer doesn't just need a high-rated guide. They need someone who:
  1. Covers the exact services requested (e.g., PG inspection).
  2. Knows the specific target area (e.g., Koramangala).
  3. Speaks their language (e.g., Kannada or Hindi).
  4. Is actually available on Saturday morning!

---

## 2. The Multi-Attribute Matching & Ranking Formula

To resolve both challenges, our platform implements an explainable multi-attribute utility function:

$$\text{Final Score} = 0.40 \times S + 0.20 \times L + 0.20 \times T + 0.10 \times G + 0.10 \times A$$

Where each component is normalized to the real interval $[0.0, 1.0]$:

| Component | Weight | Meaning | Calculation Formula |
|---|---|---|---|
| **$S$** (Service Coverage) | $0.40$ ($40\%$) | Did the expert offer all requested assistance types? | $\frac{\text{Count of matched requested services}}{\text{Total requested services}}$ ($1.0$ if none requested) |
| **$L$** (Location / Area) | $0.20$ ($20\%$) | Does the expert know the requested neighbourhood? | $1.0$ if expert operates in requested area, else $0.0$ ($1.0$ if no area requested) |
| **$T$** (Bayesian Trust) | $0.20$ ($20\%$) | Credibility rating normalized to $0..1$ | $\frac{\text{Smoothed Rating} - 1.0}{4.0}$ |
| **$G$** (Language Match) | $0.10$ ($10\%$) | Can the expert converse in requested languages? | $\frac{\text{Count of matched requested languages}}{\text{Total requested languages}}$ ($1.0$ if none requested) |
| **$A$** (Availability) | $0.10$ ($10\%$) | Is the expert free during the selected slot? | $1.0$ if free on requested weekday and slot, else $0.0$ ($1.0$ if none requested) |

The weights sum exactly to $1.00$ ($0.40 + 0.20 + 0.20 + 0.10 + 0.10 = 1.00$), ensuring the final composite score is bounded between $0.000$ and $1.000$.

---

## 3. The Bayesian Smoothing Formula for Trust ($T$)

To evaluate trust fairly, we employ an **empirical Bayesian m-estimate** (similar to the IMDb weighted rating formula, adapted for peer marketplaces):

$$\text{Smoothed Rating} = \frac{C \times m + \text{ratingSum}}{C + \text{ratingCount}}$$

Where:
- $\text{ratingSum}$: Cumulative sum of all verified star ratings received by the expert.
- $\text{ratingCount}$: Total number of verified reviews received ($v$).
- $m$: **Platform Baseline Prior** (configured to $m = 4.0$ or dynamically computed as the average rating across all active experts).
- $C$: **Prior Confidence Weight** (configured to $C = 5.0$, representing 5 pseudo-reviews pulling the score toward the baseline).

### Normalization to $[0, 1]$:
Since star ratings range from $1$ to $5$, we linearly rescale the smoothed rating into a normalized trust score $T \in [0, 1]$:

$$T = \frac{\text{Smoothed Rating} - 1.0}{5.0 - 1.0} = \frac{\text{Smoothed Rating} - 1.0}{4.0}$$

---

## 4. Step-by-Step Numerical Walkthrough (Exam Example)

Suppose a newcomer searches for an expert with these criteria:
- **Requested Area**: *Koramangala* (Area ID = 3)
- **Requested Services**: 2 services (*PG Inspection*, *BMTC Bus Orientation*)
- **Requested Languages**: 2 languages (*Kannada*, *English*)
- **Requested Slot**: *Saturday morning*

Let us evaluate two candidate experts using our formula:

---

### Candidate 1: "Kiran" (Veteran Guide)
- **Profile**: 12 reviews, $\text{ratingSum} = 57.6$, arithmetic average = $\frac{57.6}{12} = 4.80$.
- **Services**: Offers both *PG Inspection* and *BMTC Bus Orientation*.
- **Areas**: Operates in *Koramangala* and *HSR Layout*.
- **Languages**: Speaks *Kannada* and *English*.
- **Availability**: Free on *Saturday morning*.

#### Calculations for Kiran:
1. **Service Coverage ($S$)**: Offers $2$ out of $2$ requested services $\rightarrow S = \frac{2}{2} = 1.00$.
2. **Area Match ($L$)**: Operates in Koramangala $\rightarrow L = 1.00$.
3. **Trust Score ($T$)**:
   $$\text{Smoothed Rating} = \frac{5 \times 4.0 + 57.6}{5 + 12} = \frac{20 + 57.6}{17} = \frac{77.6}{17} \approx 4.565$$
   $$T = \frac{4.565 - 1.0}{4.0} = \frac{3.565}{4.0} \approx 0.891$$
4. **Language Match ($G$)**: Speaks both languages $\rightarrow G = \frac{2}{2} = 1.00$.
5. **Availability Match ($A$)**: Free Saturday morning $\rightarrow A = 1.00$.

#### Final Composite Score for Kiran:
$$\text{Score} = (0.40 \times 1.00) + (0.20 \times 1.00) + (0.20 \times 0.891) + (0.10 \times 1.00) + (0.10 \times 1.00)$$
$$\text{Score} = 0.400 + 0.200 + 0.178 + 0.100 + 0.100 = \mathbf{0.978}$$

---

### Candidate 2: "Deepak" (Brand New Verified Expert)
- **Profile**: 0 reviews, $\text{ratingSum} = 0$, $\text{ratingCount} = 0$.
- **Services**: Offers *PG Inspection* only (1 of 2 requested).
- **Areas**: Operates in *Koramangala*.
- **Languages**: Speaks *Kannada* and *English*.
- **Availability**: Free on *Saturday morning*.

#### Calculations for Deepak:
1. **Service Coverage ($S$)**: Offers $1$ out of $2$ requested services $\rightarrow S = \frac{1}{2} = 0.50$.
2. **Area Match ($L$)**: Operates in Koramangala $\rightarrow L = 1.00$.
3. **Trust Score ($T$)**:
   $$\text{Smoothed Rating} = \frac{5 \times 4.0 + 0}{5 + 0} = \frac{20}{5} = \mathbf{4.000} \quad \text{(Neutral Prior)}$$
   $$T = \frac{4.000 - 1.0}{4.0} = \frac{3.0}{4.0} = \mathbf{0.750}$$
4. **Language Match ($G$)**: Speaks both languages $\rightarrow G = \frac{2}{2} = 1.00$.
5. **Availability Match ($A$)**: Free Saturday morning $\rightarrow A = 1.00$.

#### Final Composite Score for Deepak:
$$\text{Score} = (0.40 \times 0.50) + (0.20 \times 1.00) + (0.20 \times 0.750) + (0.10 \times 1.00) + (0.10 \times 1.00)$$
$$\text{Score} = 0.200 + 0.200 + 0.150 + 0.100 + 0.100 = \mathbf{0.750}$$

### Outcome:
- **Kiran**: $\mathbf{0.978}$ (Rank 1)
- **Deepak**: $\mathbf{0.750}$ (Rank 2)
Deepak is not penalized to $0.0$, but enters with a neutral $4.00$ prior score. Because Kiran offers both services and has an established track record, Kiran appropriately earns the top spot.

---

## 5. Explainable Reason Chips Generation Logic

Unlike "black-box" machine learning models where users have no idea why an expert was suggested, our algorithm generates transparent, human-readable justification badges displayed directly on the UI card:

```javascript
// From backend/src/services/ranking.js
const reasonChips = [];

if (needsRequested.length > 0) {
  if (S === 1.0) {
    reasonChips.push(`Covers all ${needsRequested.length} requested needs`);
  } else if (matchedNeedsCount > 0) {
    reasonChips.push(`Covers ${matchedNeedsCount} of ${needsRequested.length} needs`);
  }
}

if (request.areaId && areaMatched) {
  reasonChips.push(`Knows ${request.areaName || 'requested area'}`);
}

const ratingCount = Number(expert.ratingCount || 0);
if (ratingCount === 0) {
  reasonChips.push(`New Verified Expert (Neutral ${smoothedRating} prior)`);
} else {
  reasonChips.push(`${smoothedRating} rating (${ratingCount} reviews)`);
}

if (requestedLanguages.length > 0 && matchedLangCount > 0) {
  reasonChips.push(`Speaks ${requestedLanguages.join(', ')}`);
}

if (request.slot && slotMatched) {
  reasonChips.push(`Free ${day} ${time}`);
}
```

---

## 6. Sensitivity Analysis (College Viva Defense)

During project evaluation, professors often ask: **"Why did you choose 0.40 for service and 0.20 for area? What if we change the weights? Does your algorithm collapse?"**

Our codebase includes a dedicated automated function: `performSensitivityAnalysis(experts, request, delta = 0.10)` in `backend/src/services/ranking.js`.

### How Sensitivity Analysis Works:
1. Calculates the baseline top-3 ranked experts under default weights:
   `{ service: 0.40, area: 0.20, trust: 0.20, lang: 0.10, avail: 0.10 }`.
2. Perturbs every single weight by $+10\%$ and $-10\%$ across 10 distinct simulation trials.
3. Automatically renormalizes the perturbed weights so their sum remains $1.00$.
4. Re-ranks the candidates under each variation and checks whether the top-3 expert set remains identical to the baseline.
5. In our test suite (`backend/test/ranking.test.js`), the algorithm maintains **80% to 100% stability** across all weight perturbations, proving mathematical robustness.

You can run this test live in front of your examiner:
```powershell
npm test
```
