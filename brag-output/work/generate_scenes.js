const fs = require('fs');
const path = require('path');

const workDir = 'C:/Users/moham/.gemini/antigravity/scratch/bengaluru-newcomer-marketplace/brag-output/work';

// Shared CSS styles for the 1920x1080 scenes
const baseCss = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    width: 1920px;
    height: 1080px;
    background: radial-gradient(circle at 75% 30%, #1e3a8a 0%, #0f172a 50%, #020617 100%);
    font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    color: #f8fafc;
    overflow: hidden;
    position: relative;
    -webkit-font-smoothing: antialiased;
  }

  /* Grid overlay for subtle tech texture */
  .grid-bg {
    position: absolute;
    inset: 0;
    background-image: 
      linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px);
    background-size: 60px 60px;
    pointer-events: none;
  }

  /* Ambient light blobs */
  .glow-blue {
    position: absolute;
    width: 700px;
    height: 700px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(37,99,235,0.25) 0%, transparent 70%);
    filter: blur(80px);
    pointer-events: none;
  }

  .glow-emerald {
    position: absolute;
    width: 500px;
    height: 500px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(16,185,129,0.2) 0%, transparent 70%);
    filter: blur(70px);
    pointer-events: none;
  }

  /* Smartphone Device Mockup Container */
  .phone-mockup {
    width: 420px;
    height: 860px;
    background: #000000;
    border-radius: 52px;
    border: 11px solid #1e293b;
    box-shadow: 
      0 0 0 2px #475569,
      0 25px 60px -15px rgba(0, 0, 0, 0.8),
      0 0 50px rgba(37, 99, 235, 0.3);
    position: relative;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  /* Dynamic Island / Speaker notch */
  .dynamic-island {
    position: absolute;
    top: 12px;
    left: 50%;
    transform: translateX(-50%);
    width: 120px;
    height: 28px;
    background: #000;
    border-radius: 20px;
    z-index: 50;
  }

  /* Phone status bar */
  .status-bar {
    height: 48px;
    padding: 14px 28px 0;
    display: flex;
    justify-content: space-between;
    font-size: 13px;
    font-weight: 700;
    color: #0f172a;
    z-index: 40;
  }

  .phone-screen {
    flex: 1;
    background: #f8fafc;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    padding: 0 16px 16px;
    font-family: 'Plus Jakarta Sans', sans-serif;
  }
`;

// 1. SCENE 1: THE RELOCATION HOOK
const scene1Html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
${baseCss}
.scene1-layout {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  padding: 80px;
}
.badge-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: rgba(37, 99, 235, 0.2);
  border: 1px solid rgba(59, 130, 246, 0.4);
  color: #60a5fa;
  padding: 8px 20px;
  border-radius: 30px;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  margin-bottom: 28px;
}
.hero-question {
  font-size: 76px;
  font-weight: 800;
  line-height: 1.15;
  background: linear-gradient(180deg, #ffffff 0%, #cbd5e1 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin-bottom: 24px;
  letter-spacing: -1.5px;
}
.sub-warning {
  font-size: 32px;
  font-weight: 600;
  color: #94a3b8;
  max-width: 900px;
  line-height: 1.4;
  margin-bottom: 48px;
}
.warning-highlight {
  color: #f87171;
  font-weight: 700;
}
.floating-elements {
  display: flex;
  gap: 20px;
}
.problem-card {
  background: rgba(15, 23, 42, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 16px 28px;
  border-radius: 16px;
  font-size: 18px;
  font-weight: 600;
  color: #e2e8f0;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.4);
}
</style>
</head>
<body>
  <div class="grid-bg"></div>
  <div class="glow-blue" style="top: 15%; left: 35%;"></div>
  <div class="scene1-layout">
    <div class="badge-pill">📍 BENGALURU RELOCATION CHALLENGE</div>
    <div class="hero-question">Moving to Bengaluru?</div>
    <div class="sub-warning">
      New city. New language. <span class="warning-highlight">Predatory broker deposits & rental scams.</span>
    </div>
    <div class="floating-elements">
      <div class="problem-card">🏢 10-Month Security Deposit Traps</div>
      <div class="problem-card">🗣️ Language Barriers</div>
      <div class="problem-card">🚌 Water & Transit Confusion</div>
    </div>
  </div>
</body>
</html>`;

// 2. SCENE 2: NEWCOMER DISCOVERY & BAYESIAN MATCHING
const scene2Html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
${baseCss}
.scene-split {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 120px;
}
.left-content {
  max-width: 720px;
}
.badge-blue {
  display: inline-block;
  background: #2563eb;
  color: #fff;
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
  margin-bottom: 20px;
}
.scene-title {
  font-size: 56px;
  font-weight: 800;
  line-height: 1.15;
  color: #ffffff;
  margin-bottom: 20px;
  letter-spacing: -1px;
}
.scene-desc {
  font-size: 22px;
  color: #94a3b8;
  line-height: 1.5;
  margin-bottom: 36px;
}
.feature-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.feat-item {
  display: flex;
  align-items: center;
  gap: 14px;
  font-size: 20px;
  font-weight: 600;
  color: #e2e8f0;
}
.feat-check {
  width: 32px;
  height: 32px;
  background: rgba(16, 185, 129, 0.2);
  border: 1px solid #10b981;
  color: #10b981;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}

/* Phone UI Elements */
.app-header {
  font-size: 17px;
  font-weight: 800;
  color: #0f172a;
  margin: 10px 0 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.filter-label {
  font-size: 11px;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 6px;
}
.chips-row {
  display: flex;
  gap: 6px;
  margin-bottom: 14px;
}
.chip {
  padding: 6px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
  background: #e2e8f0;
  color: #334155;
}
.chip-active {
  background: #2563eb;
  color: #ffffff;
  box-shadow: 0 4px 10px rgba(37,99,235,0.3);
}

/* Expert Card */
.expert-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 16px;
  box-shadow: 0 10px 25px -5px rgba(0,0,0,0.08);
  margin-top: 10px;
}
.expert-top {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 12px;
}
.expert-avatar {
  width: 52px;
  height: 52px;
  border-radius: 26px;
  background: linear-gradient(135deg, #2563eb, #60a5fa);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 20px;
}
.expert-meta {
  flex: 1;
}
.expert-name-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.expert-name {
  font-size: 16px;
  font-weight: 800;
  color: #0f172a;
}
.match-badge {
  background: #ecfdf5;
  color: #059669;
  border: 1px solid #a7f3d0;
  font-size: 11px;
  font-weight: 800;
  padding: 2px 8px;
  border-radius: 10px;
}
.expert-occ {
  font-size: 12px;
  color: #475569;
  font-weight: 600;
}
.expert-sub {
  font-size: 11px;
  color: #94a3b8;
}
.expert-intro {
  font-size: 12px;
  color: #334155;
  line-height: 1.4;
  margin-bottom: 12px;
  font-style: italic;
}
.reason-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 14px;
}
.rtag {
  background: #eff6ff;
  color: #1e40af;
  border: 1px solid #dbeafe;
  font-size: 10px;
  font-weight: 700;
  padding: 3px 7px;
  border-radius: 6px;
}
.expert-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid #f1f5f9;
  padding-top: 10px;
}
.rating-val {
  font-size: 14px;
  font-weight: 800;
  color: #0f172a;
  display: flex;
  align-items: center;
  gap: 4px;
}
.star-icon {
  color: #f59e0b;
}
.price-val {
  font-size: 15px;
  font-weight: 800;
  color: #2563eb;
}
</style>
</head>
<body>
  <div class="grid-bg"></div>
  <div class="glow-blue" style="top: 20%; right: 20%;"></div>
  <div class="scene-split">
    <div class="left-content">
      <div class="badge-blue">NEWCOMER EXPERIENCE</div>
      <div class="scene-title">Hyperlocal Discovery & Bayesian Ranking</div>
      <div class="scene-desc">
        Filter by neighbourhood, required assistance, and regional languages. 
        Our explainable algorithm matches you with verified residents in seconds.
      </div>
      <div class="feature-list">
        <div class="feat-item"><div class="feat-check">✓</div> Verified Local Bengaluru Residents</div>
        <div class="feat-item"><div class="feat-check">✓</div> Multi-Attribute Scoring (Service, Area, Language)</div>
        <div class="feat-item"><div class="feat-check">✓</div> Transparent Bayesian Trust Ratings (No Fake Reviews)</div>
      </div>
    </div>

    <!-- Phone Mockup -->
    <div class="phone-mockup">
      <div class="dynamic-island"></div>
      <div class="status-bar"><span>9:41</span><span>5G 􀛨</span></div>
      <div class="phone-screen">
        <div class="app-header">
          <span>LocalAssist Bengaluru</span>
          <span style="font-size:12px; color:#2563eb; font-weight:700;">Filter (3)</span>
        </div>

        <div class="filter-label">Selected Locality & Services</div>
        <div class="chips-row">
          <div class="chip chip-active">📍 Koramangala</div>
          <div class="chip chip-active">🏠 PG Inspection</div>
          <div class="chip chip-active">🗣️ Kannada</div>
        </div>

        <div class="filter-label" style="display:flex; justify-content:space-between;">
          <span>Top Ranked Match</span>
          <span style="color:#10b981;">Algorithm: S+L+T+G</span>
        </div>

        <!-- Real Expert Card Component -->
        <div class="expert-card">
          <div class="expert-top">
            <div class="expert-avatar">KK</div>
            <div class="expert-meta">
              <div class="expert-name-row">
                <span class="expert-name">Kiran Kumar</span>
                <span class="match-badge">96% Match</span>
              </div>
              <div class="expert-occ">Senior Tech Lead & Resident</div>
              <div class="expert-sub">6 years in Koramangala</div>
            </div>
          </div>
          <div class="expert-intro">
            "Helping freshers inspect PGs, check Cauvery water supply, and verify rental lease clauses."
          </div>
          <div class="reason-tags">
            <span class="rtag">✓ Covers all needs</span>
            <span class="rtag">📍 Knows Koramangala</span>
            <span class="rtag">🗣️ Speaks Kannada, Hindi</span>
            <span class="rtag">🕒 Free Sat morning</span>
          </div>
          <div class="expert-footer">
            <div class="rating-val">
              <span class="star-icon">★</span> 4.8 
              <span style="font-size:11px; color:#64748b; font-weight:500;">(14 reviews)</span>
            </div>
            <div class="price-val">₹450 / hr</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;

// 3. SCENE 3: SEAMLESS ONE-TAP BOOKING
const scene3Html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
${baseCss}
.scene-split {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 120px;
}
.left-content {
  max-width: 720px;
}
.badge-blue {
  display: inline-block;
  background: #2563eb;
  color: #fff;
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
  margin-bottom: 20px;
}
.scene-title {
  font-size: 56px;
  font-weight: 800;
  line-height: 1.15;
  color: #ffffff;
  margin-bottom: 20px;
  letter-spacing: -1px;
}
.scene-desc {
  font-size: 22px;
  color: #94a3b8;
  line-height: 1.5;
  margin-bottom: 36px;
}

/* Phone UI Elements */
.app-header {
  font-size: 17px;
  font-weight: 800;
  color: #0f172a;
  margin: 10px 0 14px;
}
.booking-box {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 16px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.05);
  margin-bottom: 14px;
}
.slot-select {
  display: flex;
  gap: 8px;
  margin: 10px 0 14px;
}
.slot-btn {
  flex: 1;
  text-align: center;
  padding: 10px 4px;
  border-radius: 10px;
  border: 1px solid #cbd5e1;
  font-size: 11px;
  font-weight: 700;
  color: #334155;
}
.slot-active {
  background: #eff6ff;
  border-color: #2563eb;
  color: #1e40af;
}
.btn-book {
  width: 100%;
  background: #2563eb;
  color: #ffffff;
  text-align: center;
  padding: 14px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 800;
  margin-top: 10px;
  box-shadow: 0 4px 14px rgba(37,99,235,0.4);
}
.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: #fef3c7;
  color: #b45309;
  border: 1px solid #fde68a;
  padding: 8px 14px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 800;
  margin-top: 14px;
}
</style>
</head>
<body>
  <div class="grid-bg"></div>
  <div class="glow-blue" style="top: 25%; right: 25%;"></div>
  <div class="scene-split">
    <div class="left-content">
      <div class="badge-blue">ASYNCHRONOUS COORDINATION</div>
      <div class="scene-title">Instant On-Demand Scheduling</div>
      <div class="scene-desc">
        Pick your date, choose your morning, afternoon, or evening slot, and dispatch your request.
        Row-level database locks ensure 100% conflict-free appointments.
      </div>
      <div style="background:rgba(15,23,42,0.6); border:1px solid #334155; padding:20px 24px; border-radius:16px; max-width:550px;">
        <div style="font-size:15px; font-weight:700; color:#38bdf8; margin-bottom:6px;">🔒 Atomic Transaction Guard</div>
        <div style="font-size:15px; color:#cbd5e1; line-height:1.4;">
          Guarantees no double-booking race conditions while automatically reserving the 20% platform commission and 80% expert payout.
        </div>
      </div>
    </div>

    <!-- Phone Mockup -->
    <div class="phone-mockup">
      <div class="dynamic-island"></div>
      <div class="status-bar"><span>9:41</span><span>5G 􀛨</span></div>
      <div class="phone-screen">
        <div class="app-header">Request Assistance</div>

        <div class="booking-box">
          <div style="font-size:11px; font-weight:700; color:#64748b; text-transform:uppercase;">Guide</div>
          <div style="font-size:15px; font-weight:800; color:#0f172a; margin-top:2px;">Kiran Kumar (4.8 ★)</div>
          <div style="font-size:12px; color:#475569;">Flat & PG Lease Inspection</div>
        </div>

        <div class="booking-box">
          <div style="font-size:11px; font-weight:700; color:#64748b; text-transform:uppercase;">Select Weekly Slot</div>
          <div class="slot-select">
            <div class="slot-btn slot-active">🌅 Morning<br><span style="font-size:9px;">9 AM - 12 PM</span></div>
            <div class="slot-btn">☀️ Afternoon<br><span style="font-size:9px;">1 PM - 4 PM</span></div>
            <div class="slot-btn">🌆 Evening<br><span style="font-size:9px;">5 PM - 8 PM</span></div>
          </div>
          <div style="font-size:11px; font-weight:700; color:#64748b; text-transform:uppercase;">Requirement Notes</div>
          <div style="background:#f1f5f9; padding:8px 10px; border-radius:8px; font-size:11px; color:#334155; margin-top:4px;">
            "Need help inspecting 2 PGs near Sony World Signal, Koramangala."
          </div>
        </div>

        <div class="btn-book">Confirm Request (₹450)</div>

        <div style="text-align:center;">
          <div class="status-pill">⏳ Status: REQUESTED (Pending Expert)</div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;

// 4. SCENE 4: LOCAL EXPERT EXPERIENCE & PAYOUT
const scene4Html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
${baseCss}
.scene-split {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 120px;
}
.left-content {
  max-width: 720px;
}
.badge-emerald {
  display: inline-block;
  background: #10b981;
  color: #fff;
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
  margin-bottom: 20px;
}
.scene-title {
  font-size: 56px;
  font-weight: 800;
  line-height: 1.15;
  color: #ffffff;
  margin-bottom: 20px;
  letter-spacing: -1px;
}
.scene-desc {
  font-size: 22px;
  color: #94a3b8;
  line-height: 1.5;
  margin-bottom: 36px;
}
.metric-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  max-width: 550px;
}
.mcard {
  background: rgba(15, 23, 42, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 16px 20px;
  border-radius: 16px;
}
.mval {
  font-size: 32px;
  font-weight: 800;
  color: #10b981;
}
.mlbl {
  font-size: 13px;
  color: #94a3b8;
  font-weight: 600;
}

/* Phone UI Elements */
.expert-banner {
  background: #1e293b;
  color: #ffffff;
  border-radius: 12px;
  padding: 12px;
  margin-bottom: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.req-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 14px;
  margin-bottom: 12px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
}
.action-btns {
  display: flex;
  gap: 8px;
  margin-top: 10px;
}
.btn-accept {
  flex: 2;
  background: #10b981;
  color: #fff;
  text-align: center;
  padding: 10px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 800;
}
.payout-success {
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  border-radius: 12px;
  padding: 12px;
  text-align: center;
  margin-top: 6px;
}
</style>
</head>
<body>
  <div class="grid-bg"></div>
  <div class="glow-emerald" style="top: 20%; right: 20%;"></div>
  <div class="scene-split">
    <div class="left-content">
      <div class="badge-emerald">EXPERT EXPERIENCE</div>
      <div class="scene-title">Empower Locals & Earn Transparent Payouts</div>
      <div class="scene-desc">
        Residents manage incoming requests, accept jobs on their own schedule, 
        and earn an instant 80% net payout upon service completion.
      </div>
      <div class="metric-grid">
        <div class="mcard">
          <div class="mval">80%</div>
          <div class="mlbl">Direct Expert Payout</div>
        </div>
        <div class="mcard">
          <div class="mval">100%</div>
          <div class="mlbl">Closed-Loop Verified Reviews</div>
        </div>
      </div>
    </div>

    <!-- Phone Mockup -->
    <div class="phone-mockup">
      <div class="dynamic-island"></div>
      <div class="status-bar"><span>9:41</span><span>5G 􀛨</span></div>
      <div class="phone-screen">
        <div class="expert-banner">
          <div>
            <div style="font-size:10px; text-transform:uppercase; color:#94a3b8;">Expert Mode</div>
            <div style="font-size:14px; font-weight:800;">Kiran Kumar</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:10px; color:#10b981; font-weight:700;">Balance</div>
            <div style="font-size:14px; font-weight:800; color:#10b981;">₹3,420</div>
          </div>
        </div>

        <div class="req-card">
          <div style="display:flex; justify-content:space-between;">
            <span style="font-size:11px; font-weight:700; color:#2563eb;">NEW REQUEST</span>
            <span style="font-size:11px; font-weight:700; color:#059669;">Net: ₹360</span>
          </div>
          <div style="font-size:14px; font-weight:800; color:#0f172a; margin-top:4px;">Priya S.</div>
          <div style="font-size:11px; color:#64748b;">PG Lease Inspection • Sat 10:00 AM</div>
          <div class="action-btns">
            <div class="btn-accept">✓ Booking Accepted</div>
          </div>
        </div>

        <div class="payout-success">
          <div style="font-size:14px; font-weight:800; color:#065f46;">Service Completed! 🎉</div>
          <div style="font-size:12px; color:#047857; margin-top:2px;">₹360 Credited to Account</div>
          <div style="font-size:11px; color:#0f766e; margin-top:6px; font-style:italic;">
            ★ ★ ★ ★ ★ "Super helpful with Kannada & lease terms!"
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;

// 5. SCENE 5: HERO BRAND PACKSHOT
const scene5Html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
${baseCss}
.scene5-layout {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  padding: 60px;
}
.brand-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: rgba(37, 99, 235, 0.2);
  border: 1px solid rgba(59, 130, 246, 0.4);
  color: #60a5fa;
  padding: 8px 24px;
  border-radius: 30px;
  font-size: 15px;
  font-weight: 800;
  letter-spacing: 2px;
  text-transform: uppercase;
  margin-bottom: 24px;
}
.brand-title {
  font-size: 72px;
  font-weight: 800;
  line-height: 1.1;
  background: linear-gradient(180deg, #ffffff 0%, #cbd5e1 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin-bottom: 16px;
  letter-spacing: -1.5px;
}
.brand-tagline {
  font-size: 34px;
  font-weight: 700;
  color: #38bdf8;
  margin-bottom: 36px;
  letter-spacing: -0.5px;
}
.pills-row {
  display: flex;
  gap: 16px;
  margin-bottom: 48px;
}
.pill {
  background: rgba(15, 23, 42, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.15);
  padding: 12px 24px;
  border-radius: 30px;
  font-size: 17px;
  font-weight: 600;
  color: #f1f5f9;
  display: flex;
  align-items: center;
  gap: 8px;
}
.footer-credits {
  font-size: 15px;
  color: #64748b;
  font-weight: 600;
  letter-spacing: 0.5px;
}
</style>
</head>
<body>
  <div class="grid-bg"></div>
  <div class="glow-blue" style="top: 20%; left: 35%;"></div>
  <div class="scene5-layout">
    <div class="brand-badge">🚀 BENGALURU 2026</div>
    <div class="brand-title">BENGALURU NEWCOMER MARKETPLACE</div>
    <div class="brand-tagline">Your City. Your People. Zero Stress.</div>
    <div class="pills-row">
      <div class="pill">🛡️ Verified Residents</div>
      <div class="pill">📍 Hyperlocal Bayesian Matching</div>
      <div class="pill">🤝 Peer-to-Peer micro-Assistance</div>
      <div class="pill">🚫 Zero Brokerage</div>
    </div>
    <div class="footer-credits">
      Department of Computer Science & Engineering • Built with React Native & Express
    </div>
  </div>
</body>
</html>`;

fs.writeFileSync(path.join(workDir, 'scene1.html'), scene1Html, 'utf-8');
fs.writeFileSync(path.join(workDir, 'scene2.html'), scene2Html, 'utf-8');
fs.writeFileSync(path.join(workDir, 'scene3.html'), scene3Html, 'utf-8');
fs.writeFileSync(path.join(workDir, 'scene4.html'), scene4Html, 'utf-8');
fs.writeFileSync(path.join(workDir, 'scene5.html'), scene5Html, 'utf-8');

console.log('All 5 HTML scenes written successfully to:', workDir);
