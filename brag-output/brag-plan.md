# Brag Plan: Bengaluru Newcomer Marketplace

## What is this app?
The **Bengaluru Newcomer Marketplace** is a hyperlocal peer-to-peer mobile platform connecting newcomers, students, and migrant professionals in Bengaluru directly with verified local residents for on-ground flat/PG inspection, Kannada language assistance, and transit orientation.

## The angle
Skip the broker syndicates, predatory 10-month rental deposits, and language barriers. Moving to Bengaluru doesn't have to be an anxiety-inducing gamble—hire a verified local resident who knows every street, landlord trick, and transit route.

## Hook (first 2-3 seconds)
Cinematic typography over a dark atmospheric cityscape with bold, urgent pacing:
**"Moving to Bengaluru?"**
Fast typographic flash: **"New city. New language. Broker traps."**
A floating, glossy modern smartphone mockup glides in with the live mobile app glowing.

## Key moments (the middle)
1. **Hyperlocal Discovery & Matching (Scene 2)**:
   - Live mobile screen: Newcomer taps locality chip ("Koramangala"), required assistance ("Flat & PG Inspection"), and language ("Kannada").
   - The Explainable Ranked Expert Card drops into view with **"96% Match"**, **"★ 4.8"**, and transparent Bayesian reason chips (*"Knows Koramangala"*, *"Speaks Kannada"*, *"Free Sat morning"*).
2. **Instant Asynchronous Booking (Scene 3)**:
   - Scheduling sheet: User picks **"Saturday Morning"** and taps **"Request Assistance"**.
   - Immediate visual feedback: Amber status badge flips to `Requested`.
3. **The Local Expert Experience & Real Payout (Scene 4)**:
   - Seamless perspective flip into the **Local Expert Dashboard**: Incoming request notification pops up with newcomer note.
   - Expert taps **"Accept"** $\rightarrow$ Status becomes `Accepted`.
   - Rapid cut to service completion: **"₹360 Payout Credited (80%)"** + 5-Star Verified Review badge unlocks!

## Outro / punchline
The smartphone tilts into an elegant perspective angle as the main brand typography locks onto the screen:
**"BENGALURU NEWCOMER MARKETPLACE"**
**"Your City. Your People. Zero Stress."**
Subtle golden sheen sweeps across the badge as the music hits its final resonant chord.

## User flow worth showing
**Entry**: Newcomer selects locality ("Koramangala") and assistance ("PG Inspection").
**Key Action**: Dispatches booking request to top-ranked local expert Kiran K. for Saturday morning.
**Result**: Expert confirms instantly; service concluded with verified 5-star rating and payout.

## Tone
- **Preset**: `polished` (with cinematic product trailer energy)
- **Creative direction**: "High-production mobile product launch film for an urban peer-to-peer marketplace"
- **Interpretation**: Confident holds, elegant phone frame motion, crisp typography, clean dark-mode contrast, and zero generic SaaS fluff.

## Format: landscape — 1920x1080
## Duration: 20.0s (600 frames at 30 fps)

## Visual identity (from the project)
- **Background Canvas**: `#0B1120` to `#0F172A` (deep dark slate gradient)
- **Accent / Primary**: `#2563EB` (vibrant royal blue) and `#3B82F6` (glow)
- **Secondary / Ratings**: `#F59E0B` (amber gold)
- **Success / Match**: `#10B981` (emerald green)
- **Display Font**: System bold sans-serif (`-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`)
- **Body Font**: Monospace and clean sans-serif for UI labels
- **Strongest Visual Elements**: The actual React Native `<ExpertCard />`, `<ReasonChips />`, and `<StatusBadge />`.

## Share copy (draft)
Moving to Bengaluru? Skip the broker scams and language barriers. Meet Bengaluru Newcomer Marketplace—hyperlocal, peer-to-peer assistance powered by verified local residents.

## Audio direction
- **Role**: Warm, steady modern corporate-tech rhythm with cinematic impact accents.
- **Music**: `happy-beats-business-moves-vol-12-by-ende-dot-app.mp3` (CC BY 4.0 by ende.app).
- **Music Treatment**: Starts at 0.0s at volume 0.38, swells smoothly through middle reveals, dips slightly during UI tap accents, and lands on a crisp fade under the final logo resonance.
- **Audio-Reactive Treatment**: Subtle; ambient glow and card reflections gently breathe with music bass energy.
- **SFX Posture**: Tasteful, motion-matched UI cues from Kenney CC0 library.
- **Restraint Rule**: No loud cartoon buzzers or jarring glitch noises; maintain elegant product film aesthetics.

## Music cue guidance
- **Track**: `happy-beats-business-moves-vol-12-by-ende-dot-app.mp3` (Tempo: ~110 BPM).
- **Strong Cue 1**: `8.74s` — Major transition into the booking scheduling sheet.
- **Strong Cue 2**: `13.11s` — Expert acceptance button press and payout animation.
- **Strong Cue 3**: `17.47s` — Hero brand packshot reveal and logo lock.
- **Beat-grid windows**: Sequential chip activations at 4.2s, 4.8s, 5.4s.

---

## Storyboard (Exact 20.0s Duration)

### Scene 1 — The Relocation Dilemma — 3.5s (0.0s – 3.5s)
- **Visual**: Dark cinematic canvas with ambient blue lighting. Bold typography punches in:
  `"Moving to Bengaluru?"` (0.0s - 1.5s)
  `"New city. New language. Broker traps."` (1.5s - 3.0s)
  At 2.8s, the sleek smartphone mockup glides up from the bottom with glowing edges.
- **Sequential/Interaction**: Two-stage text reveal followed by hardware entry.
- **Audio intent**: Mysterious, tension-building intro leading into the beat drop.
- **Audio-coupled idea**: Sub-bass impact riser (`impact/impactSoft_medium_001.ogg`) at 0.1s.
- **Transition**: Camera pushes smoothly into the smartphone screen $\rightarrow$ Scene 2.

### Scene 2 — Newcomer Discovery & Bayesian Matching — 4.5s (3.5s – 8.0s)
- **Visual**: Inside the live mobile app:
  Header: `LocalAssist Bengaluru`
  Filter category selected: `🏠 Housing & PG`
  Chips animate and activate: `Koramangala`, `PG Lease Inspection`, `Kannada`.
  At 5.2s, the Bayesian ranking card drops into view:
  `Kiran K.` (6 yrs in Bengaluru) | `96% Match` | `₹450/hr`
  Rating: `★ 4.8 (14 reviews)`
  Reason Chips: `"Covers all needs"`, `"Knows Koramangala"`, `"Speaks Kannada"`
- **Sequential/Interaction**: Filter chips tap sequentially $\rightarrow$ Ranked card slides into place.
- **Audio intent**: Rhythmic, satisfying product interaction.
- **Audio-coupled idea**: Soft click on chip selection (`ui/click1.ogg`) at 4.2s; card drop sound (`casino/card-slide-1.ogg`) at 5.2s.
- **Transition**: Card expands into booking view $\rightarrow$ Scene 3.

### Scene 3 — Seamless One-Tap Booking — 4.0s (8.0s – 12.0s)
- **Visual**: `BookScreen` opens:
  Selected Slot: `Saturday Morning (10:00 AM)`
  Newcomer Note: `"Need help inspecting 2 PGs near Sony World Signal"`
  Newcomer taps button: `Request Assistance`.
  Status Badge flips with a soft pulse from `Empty` to `Requested (Pending Expert)`.
- **Sequential/Interaction**: Simulated finger tap on "Request Assistance" button.
- **Audio intent**: Confirmation of action dispatched.
- **Audio-coupled idea**: Tap click (`interface/switch_001.ogg`) at 10.2s; confirmation tone (`interface/drop_001.ogg`) at 10.8s.
- **Transition**: Smooth wipe transition across the phone to the Expert dashboard $\rightarrow$ Scene 4.

### Scene 4 — The Local Expert Experience & Instant Payout — 4.5s (12.0s – 16.5s)
- **Visual**: Mobile UI switches to **Local Expert Mode**:
  Incoming Request Banner: `Priya S. • PG Inspection • Koramangala`
  Expert taps `Accept Booking` button.
  Instant state transition: `Booking Confirmed`.
  Card flips to completion: `Service Completed! 🎉`
  Financial readout: `₹360 Credited to Balance (80% Payout)`.
  Verified Review card pops in: `★ ★ ★ ★ ★ "Avoided a fake deposit scam! Fluent in Kannada."`
- **Sequential/Interaction**: Incoming alert $\rightarrow$ Accept tap $\rightarrow$ Earnings credit $\rightarrow$ 5-star review.
- **Audio intent**: High-energy payoff and trust validation.
- **Audio-coupled idea**: Match bell (`impact/impactBell_heavy_000.ogg`) at 13.1s; chip coin jingle (`casino/chips-collide-1.ogg`) at 14.5s.
- **Transition**: Phone recedes into a 3D isometric tilt $\rightarrow$ Scene 5.

### Scene 5 — Brand Packshot & Outro — 3.5s (16.5s – 20.0s)
- **Visual**: Hero typography glides into the center:
  **"BENGALURU NEWCOMER MARKETPLACE"**
  Tagline: **"Your City. Your People. Zero Stress."**
  Badges: `Verified Local Residents` | `Zero Brokerage` | `Bangalore-First`
  Phone sits proudly alongside with subtle golden ambient glow.
- **Sequential/Interaction**: Title lock $\rightarrow$ Subtitle reveal $\rightarrow$ Final hold.
- **Audio intent**: Final cinematic resolution and memory hook.
- **Audio-coupled idea**: Deep resonant bell (`impact/impactBell_heavy_003.ogg`) at 17.5s, fading out naturally at 20.0s.

---

**Total Duration**: `3.5s + 4.5s + 4.0s + 4.5s + 3.5s = 20.0s` (Exactly 600 frames at 30 fps)
**Audio summary**: A polished corporate-tech music bed supported by crisp UI clicks, card-slide accents, an escrow payout chime, and an authoritative closing bell.
