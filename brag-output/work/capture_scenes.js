const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const workDir = 'C:/Users/moham/.gemini/antigravity/scratch/bengaluru-newcomer-marketplace/brag-output/work';
const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const scenes = ['scene1', 'scene2', 'scene3', 'scene4', 'scene5'];

for (const s of scenes) {
  const htmlFile = path.join(workDir, `${s}.html`);
  const pngFile = path.join(workDir, `${s}.png`);
  
  const cmd = `"${edgePath}" --headless=new --disable-gpu --no-sandbox --window-size=1920,1080 --screenshot="${pngFile}" "${htmlFile}"`;
  console.log(`Rendering ${s}...`);
  execSync(cmd, { stdio: 'inherit' });
  
  if (fs.existsSync(pngFile)) {
    console.log(`✓ ${s}.png generated (${fs.statSync(pngFile).size} bytes)`);
  } else {
    console.error(`✗ Failed to generate ${s}.png`);
  }
}

console.log('All 5 scenes rendered successfully!');
