const fs = require('fs'), cp = require('child_process'), path = require('path'), os = require('os');
const core = require('../web/lcv-core.js');
const REPO = path.resolve(__dirname, '..');
const presets = JSON.parse(fs.readFileSync(REPO + '/resources/engine/presets.json', 'utf8'));
const words0 = JSON.parse(fs.readFileSync(REPO + '/examples/example.words.json', 'utf8'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lcvt-'));
// variant with explicit lyric line numbers (4 words per line) and negative words to hit error branches
const negs = ['sorry', 'lost', 'goodbye', 'never', 'cry'];
const wordsL = words0.map((w, i) => ({ ...w, w: i % 9 === 3 ? negs[(i / 9 | 0) % 5] : w.w, line: Math.floor(i / 4) }));
const wordsN = words0.map((w, i) => ({ ...w, w: i % 7 === 2 ? negs[(i / 7 | 0) % 5] : w.w }));
let fails = 0;
function same(a, b, p) {
  if (typeof a === 'number' && typeof b === 'number') { if (Math.abs(a - b) > 1e-6) { console.log('  DIFF', p, a, b); fails++; } return; }
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') { if (a !== b) { console.log('  DIFF', p, JSON.stringify(a), JSON.stringify(b)); fails++; } return; }
  if (Array.isArray(a) !== Array.isArray(b)) { console.log('  DIFF type', p); fails++; return; }
  const ka = Object.keys(a).sort(), kb = Object.keys(b).sort();
  if (ka.join() !== kb.join()) { console.log('  DIFF keys', p, ka.join(), '|', kb.join()); fails++; return; }
  for (const k of ka) same(a[k], b[k], p + '.' + k);
}
for (const [vn, words] of [['plain', words0], ['lines', wordsL], ['neg', wordsN]]) {
  const wf = path.join(tmp, vn + '.words.json'); fs.writeFileSync(wf, JSON.stringify(words));
  for (const name of presets.order) {
    for (const [start, dur] of [[0, 24], [3.5, 12]]) {
      const sf = path.join(tmp, 's.json'), pf = path.join(tmp, 'p.json');
      cp.execFileSync('python3', ['-I', REPO + '/scripts/draft_story.py', wf, '--preset', name, '--start', String(start), '--dur', String(dur), '--title', 'my song', '--out', sf], { stdio: 'pipe' });
      let pyStory = JSON.parse(fs.readFileSync(sf, 'utf8'));
      let jsStory;
      try { jsStory = core.draftStory(words, { presets, preset: name, start, dur, title: 'my song', audio: 'song.mp3', seed: 7 }); }
      catch (e) { console.log('JS ERR', vn, name, e.message); fails++; continue; }
      const before = fails; same(pyStory, jsStory, `${vn}/${name}/${start}/story`);
      cp.execFileSync('python3', ['-I', REPO + '/scripts/build_project.py', sf, wf, pf], { stdio: 'pipe' });
      const pyProj = JSON.parse(fs.readFileSync(pf, 'utf8'));
      const jsProj = core.buildProject(jsStory, words, presets).project;
      same(pyProj, jsProj, `${vn}/${name}/${start}/project`);
      if (fails === before) process.stdout.write('.'); else process.stdout.write('F');
    }
  }
}
// align_lyrics
const lyr = "[Verse]\nthe city sleeps tonight\nbut i stay up counting every light\nthat flickers when you call my name\nsorry won't you stay";
fs.writeFileSync(path.join(tmp, 'l.txt'), lyr);
const asr = words0.filter((w, i) => i % 5 !== 3).map((w) => ({ ...w, w: w.w.replace(/e/g, i => i) }));
fs.writeFileSync(path.join(tmp, 'asr.json'), JSON.stringify(asr));
cp.execFileSync('python3', ['-I', REPO + '/scripts/align_lyrics.py', path.join(tmp, 'l.txt'), path.join(tmp, 'asr.json'), path.join(tmp, 'al.json')], { stdio: 'pipe' });
const pyAl = JSON.parse(fs.readFileSync(path.join(tmp, 'al.json'), 'utf8'));
const jsAl = core.alignLyrics(lyr, asr);
console.log('\nalign matched', jsAl.matched, '/', jsAl.total);
same(pyAl, jsAl.words, 'align');
console.log(fails ? `\nFAILED ${fails}` : '\nALL MATCH PYTHON');
process.exit(fails ? 1 : 0);
