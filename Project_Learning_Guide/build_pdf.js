import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Marked } from 'file:///C:/Users/moham/.gemini/antigravity/scratch/bengaluru-newcomer-marketplace/app/node_modules/@react-native/debugger-frontend/dist/third-party/front_end/third_party/marked/marked.js';

const baseDir = 'C:/Users/moham/.gemini/antigravity/scratch/bengaluru-newcomer-marketplace/Project_Learning_Guide';
const synopsisDir = 'C:/Users/moham/.gemini/antigravity/scratch/bengaluru-newcomer-marketplace/Synopsis';

// Chapter configuration with titles
const chapters = [
  { file: '01_Project_Overview.md', number: '01', title: 'Complete Project Overview & Problem Statement' },
  { file: '02_Technology_Stack.md', number: '02', title: 'Technology Stack Deep-Dive & Code Mapping' },
  { file: '03_Frontend_Explanation.md', number: '03', title: 'Frontend Architecture & Mobile Client Walkthrough' },
  { file: '04_Backend_Explanation.md', number: '04', title: 'Backend Architecture, Middleware & API Pipeline' },
  { file: '05_Database_Explanation.md', number: '05', title: 'Database Architecture, Relational Schema & SQL' },
  { file: '06_Complete_Workflows.md', number: '06', title: 'Complete User Workflows & Internal Execution' },
  { file: '07_Algorithms_and_Architecture.md', number: '07', title: 'Bayesian Ranking Algorithm & System Design' },
  { file: '08_Project_Setup_and_Testing.md', number: '08', title: 'Project Setup, Local Execution & Demo Script' },
  { file: '09_Important_Code_Files.md', number: '09', title: '20 Important Source Files & Line-by-Line Guide' },
  { file: '10_Viva_Questions_and_Answers.md', number: '10', title: 'Comprehensive Project Viva: 65 Technical Q&As' }
];

// Helper: load diagram as base64
function getDiagramBase64(filename) {
  const p = path.join(synopsisDir, filename);
  if (fs.existsSync(p)) {
    const data = fs.readFileSync(p).toString('base64');
    return `data:image/png;base64,${data}`;
  }
  return null;
}

const diag1 = getDiagramBase64('diagram_4_1.png');
const diag2 = getDiagramBase64('diagram_4_2.png');
const diag3 = getDiagramBase64('diagram_4_3.png');
const diag4 = getDiagramBase64('diagram_4_4.png');
const diag5 = getDiagramBase64('diagram_4_5.png');

console.log('Diagrams loaded:', {
  diag1: !!diag1,
  diag2: !!diag2,
  diag3: !!diag3,
  diag4: !!diag4,
  diag5: !!diag5
});

// Process chapters
let chaptersHtml = '';

for (const chap of chapters) {
  const filePath = path.join(baseDir, chap.file);
  let md = fs.readFileSync(filePath, 'utf-8');

  // Insert diagram images where appropriate
  if (chap.file === '01_Project_Overview.md' && diag1) {
    md += `\n\n### Overall System Architecture Diagram\n\n<p align="center"><img src="${diag1}" style="max-width:98%; border:1px solid #cbd5e1; border-radius:6px; box-shadow:0 2px 4px rgba(0,0,0,0.05); margin:12px 0;" /><br><em>Diagram 1.1: Overall System Architecture (Newcomer & Local Expert Modules)</em></p>\n`;
  }
  if (chap.file === '05_Database_Explanation.md' && diag1) {
    // Also include architecture context
  }
  if (chap.file === '06_Complete_Workflows.md') {
    if (diag2) {
      md = md.replace('## WORKFLOW A: Newcomer Registration', `## WORKFLOW A: Newcomer Registration\n\n<p align="center"><img src="${diag2}" style="max-width:95%; border:1px solid #cbd5e1; border-radius:6px; margin:10px 0;" /><br><em>Diagram 6.1: Newcomer Registration & Search Workflow</em></p>`);
    }
    if (diag3) {
      md = md.replace('## WORKFLOW C: Local Expert Registration', `## WORKFLOW C: Local Expert Registration\n\n<p align="center"><img src="${diag3}" style="max-width:95%; border:1px solid #cbd5e1; border-radius:6px; margin:10px 0;" /><br><em>Diagram 6.2: Local Expert Registration & Slot Setup Workflow</em></p>`);
    }
    if (diag4) {
      md = md.replace('## WORKFLOW E: The 5-Stage Booking Lifecycle', `## WORKFLOW E: The 5-Stage Booking Lifecycle\n\n<p align="center"><img src="${diag4}" style="max-width:95%; border:1px solid #cbd5e1; border-radius:6px; margin:10px 0;" /><br><em>Diagram 6.3: Booking State Machine Workflow</em></p>`);
    }
  }
  if (chap.file === '07_Algorithms_and_Architecture.md') {
    if (diag5) {
      md = md.replace('## 2. The Multi-Attribute Matching & Ranking Formula', `## 2. The Multi-Attribute Matching & Ranking Formula\n\n<p align="center"><img src="${diag5}" style="max-width:95%; border:1px solid #cbd5e1; border-radius:6px; margin:10px 0;" /><br><em>Diagram 7.1: Multi-Attribute Matching & Bayesian Trust Flowchart</em></p>`);
    }
  }

  // Parse markdown
  let parsed = Marked(md, { gfm: true });

  // Post-process HTML:
  // Enhance Math formatting
  parsed = parsed.replace(/\$\$(.*?)\$\$/gs, (match, formula) => {
    let cleanFormula = formula
      .replace(/\\text\{Score\}/g, 'Final Score')
      .replace(/\\text\{Final Score\}/g, 'Final Score')
      .replace(/\\text\{Smoothed Rating\}/g, 'Smoothed Rating')
      .replace(/\\text\{Smoothed\}/g, 'Smoothed Rating')
      .replace(/\\text\{ratingSum\}/g, 'ratingSum')
      .replace(/\\text\{ratingCount\}/g, 'ratingCount')
      .replace(/\\times/g, '&times;')
      .replace(/\\cdot/g, '&bull;')
      .replace(/\\approx/g, '&asymp;')
      .replace(/\\implies/g, '&rArr;')
      .replace(/\\mathbf\{([^}]+)\}/g, '<strong>$1</strong>')
      .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '<span class="fraction"><span class="num">$1</span><span class="den">$2</span></span>');
    return `<div class="math-box">${cleanFormula}</div>`;
  });

  // Also replace inline math $...$
  parsed = parsed.replace(/(?<!\$)\$(?!\$)([^\$\n]+?)\$(?!\$)/g, (match, formula) => {
    let clean = formula
      .replace(/\\text\{([^}]+)\}/g, '$1')
      .replace(/\\times/g, '&times;')
      .replace(/\\cdot/g, '&bull;')
      .replace(/\\le/g, '&le;')
      .replace(/\\ge/g, '&ge;')
      .replace(/\\mathbf\{([^}]+)\}/g, '<strong>$1</strong>');
    return `<code class="math-inline">${clean}</code>`;
  });

  // Enhance Viva questions in Chapter 10 to avoid page breaks inside questions
  if (chap.file === '10_Viva_Questions_and_Answers.md') {
    parsed = parsed.replace(/<h3 id="q(\d+)/g, '<div class="viva-card"><h3 id="q$1');
    // close divs before next h3 or h2
    parsed = parsed.replace(/<\/p>(\s*<div class="viva-card">)/g, '</p></div>$1');
    parsed = parsed.replace(/<\/p>(\s*<h2)/g, '</p></div>$1');
    parsed += '</div>';
  }

  chaptersHtml += `
  <section class="chapter" id="chap-${chap.number}">
    <div class="chapter-header">
      <span class="chapter-badge">MODULE ${chap.number}</span>
      <h1 class="chapter-title">${chap.title}</h1>
    </div>
    <div class="chapter-content">
      ${parsed}
    </div>
  </section>
  `;
}

// Generate Master HTML
const masterHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Bengaluru Newcomer Marketplace - Complete Technical Learning Guide</title>
<style>
  @page {
    size: A4 portrait;
    margin: 16mm 14mm 16mm 14mm;
    @top-left {
      content: "Bengaluru Newcomer Marketplace | Project Learning Guide";
      font-size: 8pt;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      color: #64748b;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 4px;
    }
    @bottom-right {
      content: "Page " counter(page);
      font-size: 8pt;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      color: #64748b;
    }
    @bottom-left {
      content: "Department of Computer Science & Engineering | AY 2025-26";
      font-size: 8pt;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      color: #64748b;
    }
  }

  *, *:before, *:after {
    box-sizing: border-box;
  }

  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    font-size: 10pt;
    line-height: 1.55;
    color: #1e293b;
    background-color: #ffffff;
    margin: 0;
    padding: 0;
  }

  /* Cover Page */
  .cover-page {
    page-break-after: always;
    min-height: 92vh;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 30px 20px 20px 20px;
    border: 3px double #2563eb;
    border-radius: 8px;
    background: linear-gradient(180deg, #f8fafc 0%, #ffffff 100%);
  }

  .cover-top {
    text-align: center;
  }
  .cover-univ {
    font-size: 12pt;
    font-weight: 700;
    color: #1e3a8a;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    margin-bottom: 6px;
  }
  .cover-dept {
    font-size: 10pt;
    font-weight: 600;
    color: #475569;
    text-transform: uppercase;
    margin-bottom: 30px;
  }
  .cover-title-badge {
    display: inline-block;
    background: #2563eb;
    color: white;
    padding: 4px 14px;
    border-radius: 20px;
    font-size: 9pt;
    font-weight: 700;
    letter-spacing: 1px;
    margin-bottom: 16px;
  }
  .cover-main-title {
    font-size: 24pt;
    font-weight: 800;
    color: #0f172a;
    line-height: 1.25;
    margin-bottom: 12px;
  }
  .cover-sub-title {
    font-size: 12pt;
    color: #334155;
    font-weight: 500;
    line-height: 1.4;
    max-width: 650px;
    margin: 0 auto 25px auto;
  }
  .cover-tags {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
    margin-bottom: 30px;
  }
  .cover-tag {
    background: #e2e8f0;
    color: #0f172a;
    padding: 4px 10px;
    border-radius: 6px;
    font-size: 8.5pt;
    font-weight: 600;
  }

  .cover-toc-box {
    background: #f1f5f9;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 16px 20px;
    margin: 20px 0;
    font-size: 9pt;
  }
  .cover-toc-title {
    font-weight: 700;
    font-size: 10pt;
    color: #0f172a;
    margin-bottom: 8px;
    border-bottom: 1px solid #cbd5e1;
    padding-bottom: 4px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  .cover-toc-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px 20px;
  }
  .toc-item {
    color: #334155;
  }
  .toc-item strong {
    color: #2563eb;
  }

  .cover-footer {
    border-top: 2px solid #e2e8f0;
    padding-top: 15px;
    display: flex;
    justify-content: space-between;
    font-size: 8.5pt;
    color: #64748b;
  }

  /* Chapters */
  .chapter {
    page-break-before: always;
  }
  .chapter-header {
    border-bottom: 2px solid #2563eb;
    padding-bottom: 8px;
    margin-bottom: 20px;
  }
  .chapter-badge {
    background: #2563eb;
    color: white;
    font-size: 8pt;
    font-weight: 700;
    letter-spacing: 1px;
    padding: 2px 8px;
    border-radius: 4px;
    text-transform: uppercase;
  }
  .chapter-title {
    font-size: 18pt;
    font-weight: 800;
    color: #0f172a;
    margin: 8px 0 0 0;
    line-height: 1.25;
  }

  /* Headings */
  h1, h2, h3, h4, h5 {
    color: #0f172a;
    font-weight: 700;
    page-break-after: avoid;
  }
  h2 {
    font-size: 13pt;
    border-bottom: 1px solid #e2e8f0;
    padding-bottom: 4px;
    margin-top: 22px;
    margin-bottom: 10px;
  }
  h3 {
    font-size: 11pt;
    color: #1e3a8a;
    margin-top: 16px;
    margin-bottom: 6px;
  }
  h4 {
    font-size: 10pt;
    color: #334155;
    margin-top: 12px;
    margin-bottom: 4px;
  }

  p {
    margin: 0 0 10px 0;
  }

  /* Tables */
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 14px 0;
    font-size: 8.5pt;
    page-break-inside: avoid;
  }
  th, td {
    border: 1px solid #cbd5e1;
    padding: 6px 10px;
    text-align: left;
    vertical-align: top;
  }
  th {
    background-color: #1e293b;
    color: #ffffff;
    font-weight: 600;
  }
  tr:nth-child(even) {
    background-color: #f8fafc;
  }

  /* Code Blocks */
  pre {
    background-color: #0f172a;
    color: #f8fafc;
    border-radius: 6px;
    padding: 10px 14px;
    font-family: Consolas, Menlo, Monaco, "Courier New", monospace;
    font-size: 8pt;
    line-height: 1.45;
    overflow-x: auto;
    margin: 12px 0;
    border: 1px solid #334155;
    page-break-inside: avoid;
  }
  code {
    font-family: Consolas, Menlo, Monaco, "Courier New", monospace;
    font-size: 8.5pt;
  }
  p code, li code, td code {
    background-color: #f1f5f9;
    color: #0f172a;
    padding: 1px 5px;
    border-radius: 4px;
    border: 1px solid #e2e8f0;
  }

  /* Math Blocks */
  .math-box {
    background-color: #eff6ff;
    border: 1px solid #bfdbfe;
    border-left: 4px solid #2563eb;
    border-radius: 6px;
    padding: 12px 18px;
    margin: 14px 0;
    text-align: center;
    font-family: "Georgia", serif;
    font-size: 11pt;
    color: #1e3a8a;
    page-break-inside: avoid;
  }
  .fraction {
    display: inline-block;
    vertical-align: middle;
    margin: 0 4px;
    text-align: center;
  }
  .fraction .num {
    display: block;
    border-bottom: 1px solid #1e3a8a;
    padding: 0 4px 1px 4px;
    font-size: 9.5pt;
  }
  .fraction .den {
    display: block;
    padding: 1px 4px 0 4px;
    font-size: 9.5pt;
  }
  .math-inline {
    background: #eff6ff;
    color: #1e40af;
    border: 1px solid #dbeafe;
    padding: 1px 4px;
    border-radius: 3px;
    font-family: "Georgia", serif;
  }

  /* Viva Cards */
  .viva-card {
    page-break-inside: avoid;
    margin-bottom: 14px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-left: 3px solid #2563eb;
    border-radius: 4px;
    padding: 8px 12px;
  }
  .viva-card h3 {
    margin-top: 0;
    margin-bottom: 4px;
    font-size: 10pt;
    color: #0f172a;
  }
  .viva-card p {
    margin: 0;
    font-size: 9pt;
  }

  /* Lists */
  ul, ol {
    margin: 6px 0 10px 0;
    padding-left: 20px;
  }
  li {
    margin-bottom: 4px;
  }

  /* Blockquotes / Callouts */
  blockquote {
    border-left: 3px solid #2563eb;
    background-color: #f8fafc;
    margin: 10px 0;
    padding: 8px 14px;
    font-style: italic;
    color: #334155;
    page-break-inside: avoid;
  }

  /* Images */
  img {
    max-width: 100%;
    height: auto;
    display: block;
    margin: 10px auto;
    page-break-inside: avoid;
  }

  hr {
    border: 0;
    height: 1px;
    background: #e2e8f0;
    margin: 20px 0;
  }
</style>
</head>
<body>

  <!-- Cover Page -->
  <div class="cover-page">
    <div class="cover-top">
      <div class="cover-univ">Acharya Institute of Technology</div>
      <div class="cover-dept">Department of Computer Science & Engineering</div>
      <div class="cover-title-badge">MINI-PROJECT COMPREHENSIVE LEARNING GUIDE & VIVA PREPARATION</div>
      <div class="cover-main-title">BENGALURU NEWCOMER MARKETPLACE</div>
      <div class="cover-sub-title">A Hyperlocal Peer-to-Peer Relocation Assistance Platform with Explainable Bayesian Trust Ranking</div>
      <div class="cover-tags">
        <span class="cover-tag">React Native (Expo SDK 51)</span>
        <span class="cover-tag">Node.js & Express.js 4.19</span>
        <span class="cover-tag">Dual-Engine Relational SQL</span>
        <span class="cover-tag">Bayesian Ranking Algorithm</span>
        <span class="cover-tag">JWT & Bcrypt Security</span>
        <span class="cover-tag">Tailwind CSS Admin Console</span>
      </div>
    </div>

    <div class="cover-toc-box">
      <div class="cover-toc-title">Table of Contents & Curriculum Map</div>
      <div class="cover-toc-grid">
        <div class="toc-item"><strong>Module 01:</strong> Project Overview & Societal Problem</div>
        <div class="toc-item"><strong>Module 02:</strong> Technology Stack & Source Mapping</div>
        <div class="toc-item"><strong>Module 03:</strong> Frontend Architecture (React Native)</div>
        <div class="toc-item"><strong>Module 04:</strong> Backend Architecture & API Pipeline</div>
        <div class="toc-item"><strong>Module 05:</strong> Database Architecture & 13 SQL Tables</div>
        <div class="toc-item"><strong>Module 06:</strong> User Workflows & State Machine</div>
        <div class="toc-item"><strong>Module 07:</strong> Bayesian Ranking Math & Architecture</div>
        <div class="toc-item"><strong>Module 08:</strong> Project Execution, Testing & Live Script</div>
        <div class="toc-item"><strong>Module 09:</strong> 20 Critical Code Files Walkthrough</div>
        <div class="toc-item"><strong>Module 10:</strong> Comprehensive Viva Guide (65 Q&As)</div>
      </div>
    </div>

    <div class="cover-footer">
      <div><strong>Target Course:</strong> BCS586 Mini-Project | Semester V</div>
      <div><strong>Academic Year:</strong> 2025 – 2026</div>
      <div><strong>Engineered with:</strong> Full-Stack JavaScript & SQL</div>
    </div>
  </div>

  <!-- Chapters Content -->
  ${chaptersHtml}

</body>
</html>
`;

const outputPath = path.join(baseDir, 'Project_Learning_Guide_Master.html');
fs.writeFileSync(outputPath, masterHtml, 'utf-8');

console.log('Successfully generated Master HTML:');
console.log('Path:', outputPath);
console.log('File size:', fs.statSync(outputPath).size, 'bytes');
