// Checks the web-only accuracy helpers: fuzzy lyric alignment, onset refinement and the
// per-character typing schedule. Run with: node tests/web_accuracy_test.js
const fs = require('fs'), path = require('path');
const core = require('../web/lcv-core.js');
const REPO = path.resolve(__dirname, '..');
const presets = JSON.parse(fs.readFileSync(REPO + '/resources/engine/presets.json', 'utf8'));
let fails = 0;
function ok(cond, msg) { if (!cond) { console.log('  FAIL', msg); fails++; } }
function near(a, b, eps, msg) { ok(Math.abs(a - b) <= eps, `${msg}: ${a} vs ${b}`); }

// ---- fuzzy alignment recovers a near-miss ASR word
const asr = [
  { w: 'hello', start: 1.0, end: 1.3 },
  { w: 'wonderfull', start: 2.0, end: 2.4 },
  { w: 'world', start: 3.0, end: 3.3 }
];
const strict = core.alignLyrics('hello wonderful world', asr);
const fuzzy = core.alignLyrics('hello wonderful world', asr, { fuzzy: true });
ok(strict.matched === 2, 'strict alignment should match the exact words only');
ok(fuzzy.matched === 3, 'fuzzy alignment should recover "wonderfull"');
near(fuzzy.words[1].start, 2.0, 1e-9, 'fuzzy word start');
near(fuzzy.words[1].end, 2.4, 1e-9, 'fuzzy word end');

// ---- interpolated words stay ordered and inside the anchored gap
const gap = core.alignLyrics('one two three four five', [
  { w: 'one', start: 0.2, end: 0.5 },
  { w: 'five', start: 3.0, end: 3.4 }
], { fuzzy: true });
ok(gap.matched === 2, 'gap test matched anchors');
ok(gap.words[0].start >= 0.2 - 1e-9, 'first word respects anchor');
for (let i = 1; i < gap.words.length; i++) {
  ok(gap.words[i].start >= gap.words[i - 1].start, `word ${i} is monotonic`);
  ok(gap.words[i].start >= gap.words[i - 1].end - 1e-9, `word ${i} does not start before the previous end`);
}
ok(gap.words[4].end <= 3.4 + 1e-9, 'last word respects the next anchor');

// ---- a tight (or overlapping) anchor gap stays ordered instead of spilling past the next word
const tight = core.alignLyrics('a b c d', [
  { w: 'a', start: 1.0, end: 1.5 },
  { w: 'd', start: 1.55, end: 1.9 }
], { fuzzy: true });
for (let i = 1; i < tight.words.length; i++) ok(tight.words[i].start >= tight.words[i - 1].start, `tight gap word ${i} ordered`);
near(tight.words[3].start, 1.55, 1e-9, 'tight gap last anchor');

// ---- onset refinement snaps 100 ms late Whisper stamps to synthetic 440 Hz bursts
const sr = 16000, seconds = 4.2;
const pcm = new Float32Array(Math.ceil(sr * seconds));
const bursts = [[1.0, 0.25], [2.0, 0.25], [3.0, 0.25]];
for (const [at, len] of bursts) {
  const a = Math.round(at * sr), b = Math.min(pcm.length, Math.round((at + len) * sr));
  for (let i = a; i < b; i++) pcm[i] = 0.5 * Math.sin(2 * Math.PI * 440 * i / sr);
}
const raw = [
  { w: 'a', start: 1.13, end: 1.38 },
  { w: 'b', start: 2.10, end: 2.35 },
  { w: 'c', start: 2.92, end: 3.25 }
];
const refined = core.refineWordTimings(pcm, sr, raw, { maxShift: 0.16 });
for (let i = 0; i < bursts.length; i++) near(refined[i].start, bursts[i][0], 0.03, `refined start ${i}`);

// ---- ASR decode padding never adds another 30 s Whisper chunk
const chunks = (l) => 1 + (l > 30 ? Math.ceil((l - 30) / 20) : 0);
for (const len of [5, 20, 29, 29.9, 30, 30.1, 45, 49.9, 50, 50.1, 55, 70, 70.1]) {
  const win = core.asrWindow(10, len, 300);
  ok(win.len >= len - 1e-9, `window ${len} keeps the whole clip`);
  ok(chunks(win.len) <= chunks(len), `window ${len} did not add a chunk (${win.len})`);
}
near(core.asrWindow(10, 30, 300).pad, 0, 1e-9, '30 s clip is not padded');
ok(core.asrWindow(10, 29, 300).len <= 30 + 1e-9, '29 s clip padded inside one chunk');
near(core.asrWindow(10, 45, 300).len, 46, 1e-9, '45 s clip gets 1 s of context');

// ---- typing schedule: monotonic, full length and inside the chunk window
const words = core.wordsEven(core.linesOf('hello world\nfoo bar baz', true), 12);
const mp = core.makeProject({ words, presets, preset: 'clean', start: 0, dur: 12, title: 'test', width: 720, height: 1280, fps: 30 });
core.attachTypingSchedule(mp.project, words);
let scheduled = 0;
for (const line of mp.project.lines) {
  for (const c of line.chunks || []) {
    if (!c.ct) continue;
    scheduled++;
    ok(c.ct.length === c.text.length, 'typing schedule length matches the text');
    for (let i = 0; i < c.ct.length; i++) {
      ok(c.ct[i] >= c.t0 - 1e-9 && c.ct[i] <= c.t1 + 1e-9, 'character time inside the chunk window');
      if (i) ok(c.ct[i] >= c.ct[i - 1], 'character times are monotonic');
    }
    const r = Array.isArray(c.w) ? c.w : [c.w, c.w];
    near(c.ct[0], Math.max(c.t0, words[r[0]].start), 0.02, 'first character starts with the first word');
    ok(c.ct[c.ct.length - 1] <= words[r[1]].end + 0.02, 'last character ends with the last word');
  }
}
ok(scheduled > 0, 'at least one chunk got a typing schedule');

console.log(fails ? `\nACCURACY FAILED ${fails}` : '\nACCURACY OK');
process.exit(fails ? 1 : 0);
