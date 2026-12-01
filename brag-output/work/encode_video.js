const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const baseDir = 'C:/Users/moham/.gemini/antigravity/scratch/bengaluru-newcomer-marketplace';
const workDir = path.join(baseDir, 'brag-output/work');
const assetsDir = path.join(baseDir, 'brag-output/composition/assets');
const outputDir = path.join(baseDir, 'brag-output');
const ffmpeg = path.join(baseDir, 'node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe');

console.log('Using ffmpeg:', ffmpeg);

// Step 1: Render video clips for each scene
const scenes = [
  { name: 'scene1', duration: 3.5 },
  { name: 'scene2', duration: 4.5 },
  { name: 'scene3', duration: 4.0 },
  { name: 'scene4', duration: 4.5 },
  { name: 'scene5', duration: 3.5 }
];

const clipFiles = [];

for (const s of scenes) {
  const imgPath = path.join(workDir, `${s.name}.png`);
  const clipPath = path.join(workDir, `${s.name}.mp4`);
  clipFiles.push(clipPath);

  console.log(`Generating clip for ${s.name} (${s.duration}s)...`);
  // Use yuv420p, 30fps, exact duration
  const cmd = `"${ffmpeg}" -y -loop 1 -i "${imgPath}" -c:v libx264 -t ${s.duration} -pix_fmt yuv420p -r 30 "${clipPath}"`;
  execSync(cmd, { stdio: 'inherit' });
}

// Step 2: Create concat list file
const listFilePath = path.join(workDir, 'clips.txt');
const listContent = clipFiles.map(c => `file '${c.replace(/\\/g, '/')}'`).join('\n');
fs.writeFileSync(listFilePath, listContent, 'utf-8');

console.log('Concatenating visual clips...');
const visualOnlyMp4 = path.join(workDir, 'visual_only.mp4');
const concatCmd = `"${ffmpeg}" -y -f concat -safe 0 -i "${listFilePath}" -c copy "${visualOnlyMp4}"`;
execSync(concatCmd, { stdio: 'inherit' });

// Step 3: Mix Audio (Music + 8 SFX tracks with adelay)
const musicPath = path.join(assetsDir, 'music/happy-beats-business-moves-vol-12-by-ende-dot-app.mp3');
const sfx1 = path.join(assetsDir, 'sfx/impact/impactSoft_medium_001.ogg');
const sfx2 = path.join(assetsDir, 'sfx/ui/click1.ogg');
const sfx3 = path.join(assetsDir, 'sfx/casino/card-slide-1.ogg');
const sfx4 = path.join(assetsDir, 'sfx/interface/switch_001.ogg');
const sfx5 = path.join(assetsDir, 'sfx/interface/drop_001.ogg');
const sfx6 = path.join(assetsDir, 'sfx/impact/impactBell_heavy_000.ogg');
const sfx7 = path.join(assetsDir, 'sfx/casino/chips-collide-1.ogg');
const sfx8 = path.join(assetsDir, 'sfx/impact/impactBell_heavy_003.ogg');

const mixedAudioMp4 = path.join(workDir, 'brag_raw.mp4');

console.log('Mixing audio and video into final MP4...');
const mixCmd = `"${ffmpeg}" -y -i "${visualOnlyMp4}" -i "${musicPath}" -i "${sfx1}" -i "${sfx2}" -i "${sfx3}" -i "${sfx4}" -i "${sfx5}" -i "${sfx6}" -i "${sfx7}" -i "${sfx8}" -filter_complex "[1:a]atrim=0:20,afade=t=out:st=19.0:d=1.0,volume=0.38[m];[2:a]adelay=100|100,volume=0.75[a1];[3:a]adelay=4200|4200,volume=0.85[a2];[4:a]adelay=5200|5200,volume=0.85[a3];[5:a]adelay=10200|10200,volume=0.80[a4];[6:a]adelay=10800|10800,volume=0.80[a5];[7:a]adelay=13100|13100,volume=0.85[a6];[8:a]adelay=14500|14500,volume=0.85[a7];[9:a]adelay=17500|17500,volume=0.90[a8];[m][a1][a2][a3][a4][a5][a6][a7][a8]amix=inputs=9:duration=first:dropout_transition=2[aout]" -map 0:v -map "[aout]" -c:v copy -c:a aac -b:a 192k -t 20.0 "${mixedAudioMp4}"`;

execSync(mixCmd, { stdio: 'inherit' });

// Step 4: Pick best poster frame (from scene 2 settled state at 5.5s)
const posterPath = path.join(outputDir, 'brag.jpg');
console.log('Extracting poster frame at 5.5s...');
const posterCmd = `"${ffmpeg}" -y -ss 5.5 -i "${mixedAudioMp4}" -frames:v 1 -q:v 2 "${posterPath}"`;
execSync(posterCmd, { stdio: 'inherit' });

// Step 5: Bake poster into frame 0 of brag.mp4
const finalMp4 = path.join(outputDir, 'brag.mp4');
console.log('Baking poster as frame 0 of final brag.mp4...');
const bakeCmd = `"${ffmpeg}" -y -i "${mixedAudioMp4}" -i "${posterPath}" -filter_complex "[0:v][1:v]overlay=0:0:enable='eq(n,0)'[v]" -map "[v]" -map 0:a -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p -c:a copy -movflags +faststart "${finalMp4}"`;
execSync(bakeCmd, { stdio: 'inherit' });

console.log('============================================================');
console.log('✓ VIDEO RENDER COMPLETE!');
console.log('Output Video:', finalMp4, `(${fs.statSync(finalMp4).size} bytes)`);
console.log('Output Poster:', posterPath, `(${fs.statSync(posterPath).size} bytes)`);
console.log('============================================================');
