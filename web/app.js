(function () {
'use strict';
const $ = (id) => document.getElementById(id);
const STR = {
  en: {
    sub: 'Turn any song into a vertical video where the lyrics are typed as code. Everything runs in your browser. Nothing is uploaded.',
    local: '100% local', hero_a: 'Turn lyrics into', hero_b: 'code that sings.',
    meta1: '15 look presets', meta2: 'Renders in your browser', meta3: 'No upload. No install.',
    h_song: 'Song', pick: 'Choose audio file (mp3, m4a, wav)', drop: 'or drop an audio file here', l_start: 'Start at', l_len: 'Length', listen: 'Listen to this part', stop: 'Stop',
    wave_sel: 'Selected part', exp_note: 'keep this screen on',
    h_len: 'Tip: 20 to 45 seconds works best. Pick the hook or the chorus.',
    h_lyrics: 'Lyrics', ph_lyrics: 'Paste the lyrics for this part here, one line per line.\n[Chorus] style labels are ignored.',
    h_lyr: 'Your own wording is used in the video. Only paste lyrics you have the right to use.',
    h_look: 'Look', l_res: 'Video size', l_title: 'Name shown in the code (file name)',
    h_timing: 'Timing', m_tap: 'Tap along', m_tap2: 'Most accurate', m_auto: 'Auto', m_auto2: 'AI, experimental', m_even: 'Even', m_even2: 'Rough, instant',
    l_shift: 'Shift all timing', tapstart: 'Start tapping to the song',
    h_prev: 'Preview & export', pv_empty: 'Choose a song, paste lyrics and set the timing to see the preview.',
    play: 'Play', pause: 'Pause', make: 'Create MP4', cancel: 'Cancel', l_audio: 'Include the song audio in the video',
    dl: 'Download MP4', share: 'Share / save', foot: 'Open source. Runs in Chrome, Edge, Android Chrome (recommended) and recent Safari.',
    songinfo: (n, d) => `${n} · ${d}`, noaudio: 'Could not read this audio file. Try mp3 or m4a.', needsong: 'Choose an audio file first.',
    tapttl: 'Tap when each line starts', tapundo: 'Undo', tapclose: 'Done', taphint: 'The song plays. Tap the big button (or press Space) the moment each highlighted line begins being sung.',
    tapbtn: 'TAP', taptapfirst: 'Tap to start line 1', tapfinished: '✔ All lines tapped. Press Done.',
    lyrcount: (n) => `${n} lines.`, lyrsplit: (a, b) => `${a} long lines were split into ${b} short phrases so the code stays readable.`,
    needlyr: 'Paste your lyrics first.', tapmsg: (n, t) => `${n} of ${t} lines tapped.`, tapnone: 'No taps yet. Press the pink button and tap along with the song.',
    evenmsg: 'Lines are spread evenly across the clip. Good for a quick look, but tapping or Auto is much better.',
    automsg: 'Downloads a speech model the first time (needs internet). Your lyrics are matched to what was heard.',
    autoneedlyr: 'Paste the real lyrics first. Auto only detects when each word is sung; without lyrics the video uses Whisper to guess the words, which often goes wrong on singing.',
    asrgo: 'Detect word timing', asrload: 'Loading the model…', asrrun: 'Listening to the song…', asrok: (m, t) => `Done. ${m}/${t} lyric words matched.`, asrdone: (n) => `Done. ${n} words heard. Paste the real lyrics to use your own wording.`,
    asr_tiny: 'Whisper tiny (~40 MB, fast)', asr_base: 'Whisper base (~80 MB, better)', asr_small: 'Whisper small (~250 MB, most accurate, slow)', asr_auto: 'Auto language',
    asrdev_auto: 'Auto device', asrdev_cpu: 'CPU (safe)', asrdev_gpu: 'GPU (fast)',
    asrfail: 'Could not run the speech model here. Use “Tap along” instead.',
    asrslow: 'still running on the CPU — tiny is much faster',
    asrslowclip: 'Whisper small is the reliable choice for singing; a 1-minute clip can take a few minutes. Base is faster but often misses the first verse. If the GPU feels slow, Auto retries on CPU.',
    asrbasehint: 'Whisper base is fast but often misses words in singing. If the timing looks off, choose Whisper small and detect again.',
    asrgpuslow: 'GPU was too slow for this clip, retrying on CPU…',
    asrcancel: 'Canceling…',
    capok: 'Your browser can create MP4 files.', capnoh264: 'This browser cannot encode H.264 video. Use Chrome or Edge (Android or computer).',
    capnoaac: 'No AAC encoder in this browser: the video is saved without sound. Add the song in Instagram or any editor.',
    exp: (p) => `Rendering ${Math.round(p * 100)}% · keep this screen on`, expdone: 'Done!', expfail: 'Export failed: ', aborted: 'Canceled.',
    resmsg: (mb, a) => `${mb.toFixed(1)} MB · ${a ? 'with song audio' : 'no audio'}`,
    resaudio: 'Tip: for Instagram, export without audio and add music from the Instagram library to avoid copyright strikes.',
    nodur: 'The song is shorter than the chosen length. Length was reduced.'
  },
  id: {
    sub: 'Ubah lagu jadi video vertikal di mana liriknya diketik sebagai kode. Semua berjalan di browser kamu. Tidak ada yang diunggah.',
    local: '100% lokal', hero_a: 'Ubah lirik jadi', hero_b: 'kode yang bernyanyi.',
    meta1: '15 preset tampilan', meta2: 'Render di browser kamu', meta3: 'Tanpa upload. Tanpa install.',
    h_song: 'Lagu', pick: 'Pilih file audio (mp3, m4a, wav)', drop: 'atau lepas file audio di sini', l_start: 'Mulai dari', l_len: 'Durasi', listen: 'Dengarkan bagian ini', stop: 'Berhenti',
    wave_sel: 'Bagian terpilih', exp_note: 'biarkan layar menyala',
    h_len: 'Tips: 20 sampai 45 detik paling bagus. Pilih bagian hook atau reff.',
    h_lyrics: 'Lirik', ph_lyrics: 'Tempel lirik bagian ini di sini, satu baris per baris.\nLabel seperti [Chorus] diabaikan.',
    h_lyr: 'Lirik buatanmu dipakai persis di video. Tempel hanya lirik yang boleh kamu pakai.',
    h_look: 'Tampilan', l_res: 'Ukuran video', l_title: 'Nama yang tampil di kode (nama file)',
    h_timing: 'Timing', m_tap: 'Ketuk', m_tap2: 'Paling akurat', m_auto: 'Otomatis', m_auto2: 'AI, eksperimental', m_even: 'Rata', m_even2: 'Kasar, instan',
    l_shift: 'Geser semua timing', tapstart: 'Mulai mengetuk mengikuti lagu',
    h_prev: 'Pratinjau & ekspor', pv_empty: 'Pilih lagu, tempel lirik, dan atur timing untuk melihat pratinjau.',
    play: 'Putar', pause: 'Jeda', make: 'Buat MP4', cancel: 'Batal', l_audio: 'Sertakan audio lagu di video',
    dl: 'Unduh MP4', share: 'Bagikan / simpan', foot: 'Open source. Jalan di Chrome, Edge, Chrome Android (disarankan) dan Safari terbaru.',
    songinfo: (n, d) => `${n} · ${d}`, noaudio: 'File audio tidak bisa dibaca. Coba mp3 atau m4a.', needsong: 'Pilih file audio dulu.',
    tapttl: 'Ketuk saat tiap baris mulai', tapundo: 'Batal', tapclose: 'Selesai', taphint: 'Lagu diputar. Ketuk tombol besar (atau tekan Spasi) tepat saat baris yang disorot mulai dinyanyikan.',
    tapbtn: 'KETUK', taptapfirst: 'Ketuk untuk memulai baris 1', tapfinished: '✔ Semua baris selesai. Tekan Selesai.',
    lyrcount: (n) => `${n} baris.`, lyrsplit: (a, b) => `${a} baris panjang dipecah jadi ${b} frasa pendek supaya kodenya tetap enak dibaca.`,
    needlyr: 'Tempel liriknya dulu.', tapmsg: (n, t) => `${n} dari ${t} baris sudah diketuk.`, tapnone: 'Belum ada ketukan. Tekan tombol pink lalu ketuk mengikuti lagu.',
    evenmsg: 'Baris disebar rata di sepanjang klip. Cukup untuk lihat-lihat, tapi mengetuk atau Otomatis jauh lebih bagus.',
    automsg: 'Pertama kali akan mengunduh model suara (butuh internet). Lirikmu dicocokkan dengan yang terdengar.',
    autoneedlyr: 'Tempel lirik asli dulu. Auto hanya mendeteksi kapan tiap kata dinyanyikan; tanpa lirik, video memakai tebakan Whisper yang sering salah pada nyanyian.',
    asrgo: 'Deteksi timing kata', asrload: 'Memuat model…', asrrun: 'Mendengarkan lagu…', asrok: (m, t) => `Selesai. ${m}/${t} kata lirik cocok.`, asrdone: (n) => `Selesai. ${n} kata terdengar. Tempel lirik asli untuk memakai kata-katamu sendiri.`,
    asr_tiny: 'Whisper tiny (~40 MB, cepat)', asr_base: 'Whisper base (~80 MB, lebih baik)', asr_small: 'Whisper small (~250 MB, paling akurat, lambat)', asr_auto: 'Deteksi bahasa otomatis',
    asrdev_auto: 'Perangkat otomatis', asrdev_cpu: 'CPU (aman)', asrdev_gpu: 'GPU (cepat)',
    asrfail: 'Model suara tidak bisa jalan di sini. Pakai “Ketuk” saja.',
    asrslow: 'masih jalan di CPU — tiny jauh lebih cepat',
    asrslowclip: 'Whisper small paling andal untuk nyanyian; klip 1 menit bisa beberapa menit. Base lebih cepat tapi sering melewatkan bait awal. Kalau GPU lambat, Auto akan mencoba lagi di CPU.',
    asrbasehint: 'Whisper base cepat tapi sering melewatkan kata di nyanyian. Kalau timing terasa meleset, pilih Whisper small lalu deteksi ulang.',
    asrgpuslow: 'GPU terlalu lambat untuk klip ini, mencoba lagi di CPU…',
    asrcancel: 'Membatalkan…',
    capok: 'Browser kamu bisa membuat file MP4.', capnoh264: 'Browser ini tidak bisa meng-encode video H.264. Pakai Chrome atau Edge (Android atau komputer).',
    capnoaac: 'Browser ini tidak punya encoder AAC: video disimpan tanpa suara. Tambahkan lagunya di Instagram atau editor apa saja.',
    exp: (p) => `Merender ${Math.round(p * 100)}% · biarkan layar tetap menyala`, expdone: 'Selesai!', expfail: 'Ekspor gagal: ', aborted: 'Dibatalkan.',
    resmsg: (mb, a) => `${mb.toFixed(1)} MB · ${a ? 'dengan audio lagu' : 'tanpa audio'}`,
    resaudio: 'Tips: untuk Instagram, ekspor tanpa audio lalu tambahkan musik dari perpustakaan Instagram agar aman dari hak cipta.',
    nodur: 'Lagunya lebih pendek dari durasi yang dipilih. Durasi dikurangi.'
  }
};
const PDESC_ID = {
  clean: 'Tampilan VS Code rapi: kursor putih, refleksi, autocomplete, garis error merah, zoom-out ke terminal. Cocok untuk video referensi 1.',
  glitch: 'Monolog batin yang gelisah: kursor blok merah, depth-of-field, whip blur, RGB split, popup “not responding”, kumbang, lampu kamera. Cocok untuk video referensi 2.',
  light: 'Editor siang yang terang dan bersih. Pas untuk lagu tenang, ceria, atau akustik.',
  dracula: 'Palet ungu-merah muda Dracula. Cocok untuk lagu sendu, romantis, atau malam.',
  nord: 'Biru-abu arktik yang dingin. Tenang, melankolis, cocok untuk lagu musim dingin.',
  gruvbox: 'Cokelat dan oranye retro yang hangat. Nostalgia, folk, lagu lawas.',
  monokai: 'Monokai klasik: kata kunci merah muda, pemanggilan hijau, properti sian. Pop dan rock energik.',
  synthwave: 'Teks neon berkilau di atas matahari terbenam retro dan grid perspektif bergerak. Synth-pop, 80-an, elektronik.',
  cyberpunk: 'Kursor kuning neon, teks sian dan merah muda menyala, scanline dan glitch. Rap, EDM, dark pop.',
  mac: 'Jendela gaya macOS dengan lampu lalu lintas di atas wallpaper peach-lavender. Zoom-out memperlihatkan seluruh jendela. Lo-fi, chill, edit estetik.',
  pastel: 'Jendela pastel terang di gradasi merah muda-biru. Manis dan lucu, nuansa K-pop / indie-pop.',
  terminal: 'Shell: lirik diketik sebagai perintah (echo, git commit, grep...) dengan output di bawah tiap perintah.',
  matrix: 'Shell fosfor hijau di atas hujan karakter. Lagu hacker, gelap, techno, sinematik.',
  amber: 'Monitor fosfor amber lawas dengan scanline, glow, bar bergulir, dan kedip halus. Retro, vintage, oldies.',
  vim: 'Neovim dalam mode insert: nomor baris relatif, status line line:col, “-- INSERT --”. Untuk developer dan edit bernuansa nerd.'
};
let lang = (localStorageGet('lcvlang') || (navigator.language || 'en').slice(0, 2)) === 'id' ? 'id' : 'en';
function localStorageGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function localStorageSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
const T = (k, ...a) => { const v = STR[lang][k]; return typeof v === 'function' ? v(...a) : v; };

const S = { presets: null, preset: 'dracula', presetPicked: false, method: 'tap', taps: [], asrRel: null, asrInfo: '', buf: null, peaks: null, fileName: '', songDur: 0,
            start: 0, len: 30, shift: 0, project: null, lcv: null, stage: null, tapLive: false, playing: false, abort: null, outUrl: null };
const aud = $('aud');
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let toastTimer = null;
function toast(msg) {
  const el = $('toast'); if (!el) return;
  el.textContent = msg; el.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('on'), 3200);
}

// ------------------------------------------------------------------ i18n
function setLabel(id, text) {
  const el = $(id); if (!el) return;
  const lbl = el.querySelector('.lbl');
  if (lbl) lbl.textContent = text; else el.textContent = text;
}
function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-t]').forEach((el) => { const v = T(el.dataset.t); if (typeof v === 'string') el.textContent = v; });
  document.querySelectorAll('.lang button').forEach((b) => b.classList.toggle('on', b.dataset.l === lang));
  setLabel('pick', T('pick')); setLabel('listen', S.playing === 'listen' ? T('stop') : T('listen'));
  $('listen').classList.toggle('is-playing', S.playing === 'listen');
  $('lyrics').placeholder = T('ph_lyrics'); setLabel('tapstart', T('tapstart')); setLabel('asrgo', asrBusy ? T('cancel') : T('asrgo'));
  setLabel('play', S.playing === 'play' ? T('pause') : T('play'));
  $('play').classList.toggle('is-playing', S.playing === 'play');
  setLabel('make', T('make')); setLabel('cancel', T('cancel'));
  setLabel('dl', T('dl')); setLabel('share', T('share'));
  $('tapttl').textContent = T('tapttl'); setLabel('tapundo', T('tapundo')); setLabel('tapclose', T('tapclose'));
  $('taphint').textContent = T('taphint'); setLabel('tapbtn', T('tapbtn'));
  const am = $('asrmodel').options, al = $('asrlang').options;
  if (am[0]) am[0].textContent = T('asr_tiny'); if (am[1]) am[1].textContent = T('asr_base'); if (am[2]) am[2].textContent = T('asr_small');
  if (al[0]) al[0].textContent = T('asr_auto');
  markPreset();
  updateSongInfo(); updateTimeMsg(); updateLyrInfo(); updateCaps();
  drawWave();
}
document.querySelectorAll('.lang button').forEach((b) => b.addEventListener('click', () => { lang = b.dataset.l; localStorageSet('lcvlang', lang); applyLang(); }));

// ------------------------------------------------------------------ presets
async function loadPresets() {
  const r = await fetch('../resources/engine/presets.json'); S.presets = await r.json();
  const box = $('chips');
  S.presets.order.forEach((n) => {
    const pd = LCVCore.resolvePreset(S.presets, n);
    const b = document.createElement('button'); b.className = 'chip'; b.dataset.n = n; b.type = 'button';
    b.setAttribute('role', 'option'); b.setAttribute('aria-label', pd.label || n);
    const sw = document.createElement('span'); sw.className = 'swatch';
    const bg = pd.bg || '#10131c';
    const c1 = (pd.colors && (pd.colors.kw || pd.colors.head)) || '#8b6bff';
    const c2 = (pd.colors && (pd.colors.str || pd.colors.prop)) || '#38e8ff';
    sw.style.background = `linear-gradient(135deg, ${bg} 0 34%, ${c1} 34% 67%, ${c2} 67%)`;
    const full = pd.label || n;
    const m = full.match(/^([^(]+)\((.+)\)\s*$/);
    const noteMap = { dracula: 'purple night', nord: 'arctic blue', gruvbox: 'warm retro', monokai: 'classic vivid' };
    const name = (m ? m[1] : full).trim();
    const note = (m ? m[2].split(',')[0] : noteMap[n] || pd.family || 'look').trim();
    const tx = document.createElement('span'); tx.className = 'chip-text';
    const nm = document.createElement('span'); nm.className = 'chip-name'; nm.textContent = name;
    const nt = document.createElement('span'); nt.className = 'chip-note'; nt.textContent = note;
    tx.append(nm, nt); b.append(sw, tx);
    b.addEventListener('click', () => { S.preset = n; S.presetPicked = true; markPreset(); rebuild(); });
    box.appendChild(b);
  });
  markPreset();
}
function markPreset() {
  document.querySelectorAll('.chip').forEach((c) => { const on = c.dataset.n === S.preset; c.classList.toggle('on', on); c.setAttribute('aria-selected', on ? 'true' : 'false'); });
  const pd = S.presets && LCVCore.resolvePreset(S.presets, S.preset);
  $('pdesc').textContent = pd ? (lang === 'id' && PDESC_ID[S.preset]) || pd.description || '' : '';
  updateFilePrev();
}

// ------------------------------------------------------------------ audio file + waveform
function computePeaks(buf) {
  const ch = buf.getChannelData(0), N = 1400, out = new Float32Array(N);
  const per = Math.max(1, Math.floor(ch.length / N));
  const stride = Math.max(1, Math.floor(per / 12));
  let gmax = 0;
  for (let i = 0; i < N; i++) {
    let max = 0; const a = i * per, b = Math.min(ch.length, a + per);
    for (let j = a; j < b; j += stride) { const v = Math.abs(ch[j]); if (v > max) max = v; }
    out[i] = max; if (max > gmax) gmax = max;
  }
  if (gmax > 0) for (let i = 0; i < N; i++) out[i] = out[i] / gmax;
  return out;
}
function drawWave() {
  const cv = $('wave');
  if (!cv || !S.buf || !S.peaks || $('wavecard').hidden) return;
  const w = cv.clientWidth || 280, h = 54;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  const c = cv.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
  const n = S.peaks.length, dur = S.songDur || 1;
  const selA = Math.max(0, Math.min(1, S.start / dur)), selB = Math.max(0, Math.min(1, (S.start + S.len) / dur));
  c.fillStyle = 'rgba(56,232,255,.055)'; c.fillRect(selA * w, 0, Math.max(0, selB - selA) * w, h);
  const grad = c.createLinearGradient(selA * w, 0, Math.max(selA * w + 1, selB * w), 0);
  grad.addColorStop(0, '#38e8ff'); grad.addColorStop(1, '#ff5cd6');
  const step = 2;
  for (let x = 0; x < w; x += step) {
    const idx = Math.min(n - 1, Math.floor(x / w * n));
    const bh = Math.max(2, S.peaks[idx] * (h - 8));
    const inSel = x / w >= selA && x / w <= selB;
    c.fillStyle = inSel ? grad : 'rgba(255,255,255,.13)';
    c.fillRect(x, (h - bh) / 2, Math.max(1, step - 1), bh);
  }
  c.fillStyle = 'rgba(56,232,255,.65)'; c.fillRect(Math.round(selA * w), 0, 1, h);
  c.fillStyle = 'rgba(255,92,214,.75)'; c.fillRect(Math.max(0, Math.round(selB * w) - 1), 0, 1, h);
  S.taps.forEach((t) => {
    if (t == null) return;
    const x = Math.round(((S.start + t) / dur) * w);
    c.fillStyle = 'rgba(255,92,214,.85)'; c.fillRect(x, 0, 1, h);
  });
}
async function loadAudioFile(f) {
  if (!f) return;
  $('songinfo').className = 'hint'; $('songinfo').textContent = '…';
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    S.buf = await ctx.decodeAudioData(await f.arrayBuffer()); ctx.close && ctx.close();
  } catch (err) {
    S.buf = null; S.peaks = null;
    $('wavecard').hidden = true; $('partbox').hidden = true;
    $('songinfo').textContent = T('noaudio'); $('songinfo').className = 'hint err';
    rebuild(); return;
  }
  S.fileName = f.name; S.songDur = S.buf.duration; S.peaks = computePeaks(S.buf);
  if (S.outUrl) { URL.revokeObjectURL(S.outUrl); S.outUrl = null; }
  aud.src = URL.createObjectURL(f);
  const base = f.name.replace(/\.[^.]+$/, '').replace(/[^\p{L}\p{N} ]+/gu, ' ').trim();
  $('title').value = base.slice(0, 28) || 'song';
  $('start').max = Math.max(0, Math.floor(S.songDur - 10)); $('start').value = 0; S.start = 0;
  $('len').max = Math.min(60, Math.floor(S.songDur)); S.len = Math.min(30, Math.floor(S.songDur)); $('len').value = S.len;
  $('partbox').hidden = false; $('wavecard').hidden = false; $('songinfo').className = 'hint';
  S.taps = []; clearAsrResult();
  $('result').hidden = true;
  updateSongInfo(); updateRanges(); updateTimeMsg(); rebuild();
}
$('pick').addEventListener('click', () => $('file').click());
$('file').addEventListener('change', (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) loadAudioFile(f); });
const dz = $('dropzone');
['dragenter', 'dragover'].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.add('dragover'); }));
['dragleave', 'drop'].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.remove('dragover'); }));
dz.addEventListener('drop', (e) => { const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (f) loadAudioFile(f); });

function updateSongInfo() {
  if (!S.buf) return;
  $('songinfo').textContent = T('songinfo', S.fileName, fmt(S.songDur));
  $('wavename').textContent = S.fileName;
  $('wavedur').textContent = fmt(S.songDur);
}
function fillRange(el) {
  if (!el) return;
  const min = +el.min || 0, max = +el.max || 100, v = +el.value;
  el.style.setProperty('--fill', max > min ? ((v - min) / (max - min) * 100) + '%' : '0%');
}
function updateRanges() {
  S.start = +$('start').value; S.len = +$('len').value;
  if (S.start + S.len > S.songDur) { S.len = Math.max(5, Math.floor(S.songDur - S.start)); $('len').value = S.len; }
  $('startv').textContent = fmt(S.start); $('lenv').textContent = S.len + ' s';
  fillRange($('start')); fillRange($('len'));
  $('wavesel').textContent = `${fmt(S.start)} – ${fmt(S.start + S.len)}`;
  drawWave();
}
let rbTimer = null;
['start', 'len'].forEach((id) => $(id).addEventListener('input', () => { updateRanges(); S.taps = []; clearAsrResult(); clearTimeout(rbTimer); rbTimer = setTimeout(rebuild, 250); }));
$('lyrics').addEventListener('input', () => { updateLyrInfo(); S.taps = []; clearAsrResult(); clearTimeout(rbTimer); rbTimer = setTimeout(rebuild, 400); });
$('title').addEventListener('input', () => { S.presetPicked = true; clearTimeout(rbTimer); rbTimer = setTimeout(rebuild, 400); });
$('res').addEventListener('change', () => { S.presetPicked = true; rebuild(); });
$('shift').addEventListener('input', () => { S.shift = +$('shift').value; $('shiftv').textContent = S.shift.toFixed(2) + ' s'; fillRange($('shift')); clearTimeout(rbTimer); rbTimer = setTimeout(rebuild, 150); });

$('listen').addEventListener('click', () => {
  if (S.playing === 'listen') return stopAll();
  stopAll(); aud.currentTime = S.start; aud.play(); S.playing = 'listen'; applyLang();
  const chk = () => { if (S.playing !== 'listen') return; if (aud.currentTime >= S.start + S.len) stopAll(); else requestAnimationFrame(chk); }; chk();
});
function stopAll() { aud.pause(); S.playing = false; applyLang(); }

// ------------------------------------------------------------------ timing method
document.querySelectorAll('#seg button').forEach((b) => b.addEventListener('click', () => { S.method = b.dataset.m; markMethod(); rebuild(); }));
function markMethod() {
  document.querySelectorAll('#seg button').forEach((b) => b.classList.toggle('on', b.dataset.m === S.method));
  $('tapbox').hidden = S.method !== 'tap'; $('autobox').hidden = S.method !== 'auto'; updateTimeMsg();
}
function updateLyrInfo() {
  const raw = LCVCore.linesOf($('lyrics').value, false), sp = LCVCore.linesOf($('lyrics').value, true), el = $('lyrinfo');
  el.textContent = !raw.length ? '' : (sp.length > raw.length ? T('lyrsplit', raw.length, sp.length) : T('lyrcount', sp.length));
  $('lyrstat').textContent = sp.length ? T('lyrcount', sp.length) : '';
  updateStepStates();
}
function updateTimeMsg() {
  const lines = LCVCore.linesOf($('lyrics').value, true), el = $('timemsg'); el.className = 'hint';
  if (S.method === 'tap') el.textContent = S.taps.length ? T('tapmsg', S.taps.filter((t) => t != null).length, lines.length) : T('tapnone');
  else if (S.method === 'even') el.textContent = T('evenmsg');
  else {
    const model = $('asrmodel').value;
    const slow = /small/i.test(model) && (S.len || 0) > 30;
    const fast = !/small|tiny/i.test(model) && (S.len || 0) > 30;
    el.textContent = S.asrInfo || (!lines.length ? T('autoneedlyr') : (slow ? T('asrslowclip') : (fast ? T('asrbasehint') : T('automsg'))));
  }
}
$('asrmodel').addEventListener('change', updateTimeMsg);

// ------------------------------------------------------------------ tap sync
$('tapstart').addEventListener('click', () => {
  const lines = LCVCore.linesOf($('lyrics').value, true);
  if (!S.buf) { toast(T('needsong')); return; }
  if (!lines.length) { toast(T('needlyr')); return; }
  stopAll(); S.taps = []; renderTapLines(lines); $('tap').classList.add('on'); S.tapLive = true;
  document.body.classList.add('taplock');
  aud.currentTime = S.start; aud.play(); S.playing = 'tap';
  $('tapbtn').focus({ preventScroll: true });
  const chk = () => {
    if (!S.tapLive) return;
    if (aud.currentTime >= S.start + S.len) aud.pause();
    const txt = `${fmt(Math.max(0, Math.min(S.len, aud.currentTime - S.start)))} / ${fmt(S.len)}`;
    if ($('taptime').textContent !== txt) $('taptime').textContent = txt;
    requestAnimationFrame(chk);
  }; chk();
});
function renderTapLines(lines) {
  const box = $('taplines'); box.innerHTML = '';
  lines.forEach((ws, i) => { const d = document.createElement('div'); d.textContent = ws.join(' '); if (i === S.taps.length) d.className = 'cur'; else if (i < S.taps.length) d.className = 'done'; box.appendChild(d); });
  const cur = box.children[S.taps.length]; if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'center' });
  $('tapprog').style.width = (lines.length ? S.taps.length / lines.length * 100 : 0) + '%';
  if (S.taps.length >= lines.length) $('taphint').textContent = T('tapfinished');
  else $('taphint').textContent = S.taps.length ? T('taphint') : T('taptapfirst');
  drawWave();
}
function tapNow() {
  if (!S.tapLive) return; const lines = LCVCore.linesOf($('lyrics').value, true);
  if (S.taps.length >= lines.length) return;
  S.taps.push(Math.max(0, aud.currentTime - S.start - 0.12)); renderTapLines(lines);
  if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) { /* ignore */ }
}
$('tapbtn').addEventListener('pointerdown', (e) => { e.preventDefault(); tapNow(); });
document.addEventListener('keydown', (e) => {
  if (!S.tapLive || (e.code !== 'Space' && e.code !== 'Enter')) return;
  if (e.target && e.target.closest && e.target.closest('.tap-actions')) return;
  e.preventDefault(); tapNow();
});
$('tapundo').addEventListener('click', () => { S.taps.pop(); renderTapLines(LCVCore.linesOf($('lyrics').value, true)); });
$('tapclose').addEventListener('click', () => { S.tapLive = false; stopAll(); $('tap').classList.remove('on'); document.body.classList.remove('taplock'); updateTimeMsg(); rebuild(); });

// ------------------------------------------------------------------ auto timing (Whisper in the browser, experimental)
let asrDevice = '', asrGpuBroken = false, asrTimer = null, asrStarted = 0, asrModelTag = '', asrTargetModel = '';
let asrBusy = false, asrGpuName = '', asrCancel = false, asrGpuTimer = null;
let asrWorker = null, asrPending = null, asrRunId = 0;

// A timing result is only valid for the lyrics and clip it was detected from. Clear the old
// "Done" message when either changes, so an Even/Tap export cannot silently reuse stale timing.
function clearAsrResult() {
  S.asrRel = null; S.asrInfo = '';
  if (asrBusy) return;
  const m = $('asrmsg'); if (m) { m.className = 'hint'; m.textContent = ''; }
}

// A software WebGPU adapter (SwiftShader/WARP) is slower than plain WASM, so skip it.
async function pickAsrDevice() {
  if (!navigator.gpu || asrGpuBroken) return 'wasm';
  try {
    const ad = await navigator.gpu.requestAdapter();
    if (!ad) return 'wasm';
    const i = ad.info || {};
    const txt = [i.vendor, i.architecture, i.device, i.description].filter(Boolean).join(' ').toLowerCase();
    asrGpuName = String(i.description || i.device || i.vendor || '').trim();
    if (ad.isFallbackAdapter || /swiftshader|software|basic render|llvmpipe|warp/.test(txt)) return 'wasm';
    return 'webgpu';
  } catch (e) { return 'wasm'; }
}

function asrStopTimer() { clearInterval(asrTimer); asrTimer = null; clearTimeout(asrGpuTimer); asrGpuTimer = null; }
function asrGpuWatchStart(perWindow) {
  clearTimeout(asrGpuTimer); asrGpuTimer = null;
  if (asrDevice !== 'webgpu') return;
  // A GPU that needs more than a minute for one 15 s window is slower than WASM here.
  // The total budget only covers the gap before the first window message arrives.
  const secs = perWindow ? 60 : Math.max(90, Math.min(240, Math.ceil((S.len || 60) * 1.5)));
  asrGpuTimer = setTimeout(() => {
    asrGpuTimer = null;
    if (!asrBusy || asrCancel || asrDevice !== 'webgpu' || !asrPending) return;
    const p = asrPending; asrPending = null;
    killAsrWorker(); asrStopTimer();
    p.reject(Object.assign(new Error('gpu-slow'), { gpuSlow: true }));
  }, secs * 1000);
}
function asrTimerStart(model) {
  asrModelTag = /tiny/i.test(model) ? 'tiny' : /small/i.test(model) ? 'small' : 'base';
  asrStarted = performance.now();
  asrStopTimer();
  asrTimer = setInterval(() => {
    const s = Math.floor((performance.now() - asrStarted) / 1000);
    const mm = String(Math.floor(s / 60)).padStart(2, '0'), ss = String(s % 60).padStart(2, '0');
    const dev = asrDevice === 'webgpu' ? ('GPU' + (asrGpuName ? ' ? ' + asrGpuName.slice(0, 24) : '')) : 'CPU';
    const el = $('asrmsg');
    el.textContent = `${T('asrrun')} ${mm}:${ss} ? ${asrModelTag} ? ${dev}`;
    if (s >= 180 && asrDevice !== 'webgpu') el.textContent += ' ? ' + T('asrslow');
  }, 1000);
}

function asrWorkerMessage(e) {
  const d = e.data || {};
  if (d.type === 'progress') {
    $('asrbar').style.width = (2 + Math.max(0, Math.min(1, d.p)) * 56).toFixed(1) + '%';
    return;
  }
  if (d.type === 'load') {
    asrDevice = d.device;
    $('asrmsg').textContent = T('asrload');
    $('asrbar').style.width = '10%';
    return;
  }
  if (d.type === 'device') {
    asrDevice = d.device;
    if (d.fellBack) asrGpuBroken = true;
    return;
  }
  if (d.type === 'run') {
    asrDevice = d.device;
    $('asrmsg').textContent = T('asrrun');
    $('asrbar').style.width = '65%';
    // Keep counting across a GPU->CPU fallback instead of restarting at 00:00.
    if (!asrTimer) asrTimerStart(asrTargetModel);
    asrGpuWatchStart();
    return;
  }
  if (d.type === 'window') {
    if (d.device) asrDevice = d.device;
    const total = Math.max(1, +d.total || 1), idx = Math.max(0, +d.index || 0);
    $('asrbar').style.width = (62 + 33 * ((idx + 0.5) / total)).toFixed(1) + '%';
    if (!asrTimer) asrTimerStart(asrTargetModel);
    asrGpuWatchStart(true);
    return;
  }
  const p = asrPending;
  if (!p || d.id !== p.id) return;
  asrPending = null;
  asrStopTimer();
  if (d.type === 'done') p.resolve(d.out);
  else if (d.type === 'error') p.reject(new Error(d.message || 'asr'));
}

function killAsrWorker() {
  if (asrWorker) { asrWorker.terminate(); asrWorker = null; }
}
function runAsr(payload) {
  return new Promise((resolve, reject) => {
    const id = ++asrRunId;
    asrPending = { id, resolve, reject };
    if (!asrWorker) {
      asrWorker = new Worker('asr-worker.js?v=3', { type: 'module' });
      asrWorker.onmessage = asrWorkerMessage;
      asrWorker.onerror = (e) => {
        const p = asrPending; asrPending = null;
        killAsrWorker(); asrStopTimer();
        if (p) p.reject(new Error((e && e.message) || 'worker'));
      };
    }
    asrWorker.postMessage(Object.assign({ type: 'run', id, sr: 16000 }, payload));
  });
}
function cancelAsr() {
  asrCancel = true;
  const p = asrPending; asrPending = null;
  killAsrWorker(); asrStopTimer();
  $('asrbar').style.width = '0';
  const m = $('asrmsg'); m.className = 'hint'; m.textContent = T('aborted');
  if (p) p.reject(Object.assign(new Error('canceled'), { canceled: true }));
}

$('asrgo').addEventListener('click', async () => {
  if (asrBusy) { cancelAsr(); $('asrgo').disabled = true; return; }
  if (!S.buf) { toast(T('needsong')); return; }
  if (!LCVCore.linesOf($('lyrics').value, true).length) { toast(T('needlyr')); $('lyrics').focus(); return; }
  const msg = $('asrmsg'), bar = $('asrbar'); msg.className = 'hint'; bar.style.width = '2%';
  asrBusy = true; asrCancel = false; setLabel('asrgo', T('cancel'));
  try {
    const model = $('asrmodel').value;
    asrTargetModel = model;
    const pref = $('asrdev').value;
    if (pref === 'webgpu') asrGpuBroken = false;
    let device = pref === 'wasm' ? 'wasm' : (pref === 'webgpu' ? 'webgpu' : await pickAsrDevice());
    if (asrCancel) { bar.style.width = '0'; msg.className = 'hint'; msg.textContent = T('aborted'); return; }

    // Whisper needs context around the cut, but never pad across a 30 s chunk boundary (that would
    // make Transformers.js run a second full encoder pass for a few extra milliseconds of audio).
    const sr = 16000;
    const win = LCVCore.asrWindow(S.start, S.len, S.buf.duration);
    const pStart = win.start, pLen = win.len;
    const ctx = new OfflineAudioContext(1, Math.ceil(pLen * sr), sr), src = ctx.createBufferSource();
    src.buffer = S.buf; src.connect(ctx.destination); src.start(0, pStart, pLen);
    const pcm = (await ctx.startRendering()).getChannelData(0);
    if (asrCancel) { bar.style.width = '0'; msg.className = 'hint'; msg.textContent = T('aborted'); return; }

    asrDevice = device;
    msg.textContent = T('asrload'); bar.style.width = '2%';
    const opts = { return_timestamps: 'word', chunk_length_s: 30, stride_length_s: 5, task: 'transcribe' };
    const lg = $('asrlang').value; if (lg) opts.language = lg;
    const out = await (async () => {
      try { return await runAsr({ model, device, pcm, opts }); }
      catch (err) {
        if (asrCancel || (err && err.canceled)) throw err;
        if (!(device === 'webgpu' && err && err.gpuSlow)) throw err;
        // The GPU missed its deadline. Retry on CPU now and remember the choice, so the next
        // Auto run goes straight to CPU instead of burning the same time again.
        asrGpuBroken = true; device = 'wasm'; asrDevice = 'wasm';
        $('asrdev').value = 'wasm';
        asrStopTimer();
        msg.className = 'hint'; msg.textContent = T('asrgpuslow'); bar.style.width = '10%';
        return await runAsr({ model, device, pcm, opts });
      }
    })();
    if (asrCancel) { bar.style.width = '0'; msg.className = 'hint'; msg.textContent = T('aborted'); return; }

    const words = [];
    (out.chunks || []).forEach((c) => {
      const w = String(c.text || '').trim(); if (!w) return;
      let s = Number(c.timestamp && c.timestamp[0]), e = Number(c.timestamp && c.timestamp[1]);
      if (!isFinite(s)) s = 0;
      if (!isFinite(e) || e < s) e = s + 0.3;
      words.push({ w, start: Math.max(0, s), end: Math.max(e, s + 0.05) });
    });
    if (!words.length) throw new Error('no words');
    const lyr = $('lyrics').value.trim();
    let rel;
    if (lyr) {
      const al = LCVCore.alignLyrics(lyr, words, { split: true, fuzzy: true });
      rel = al.words; S.asrInfo = T('asrok', al.matched, al.total);
    } else { rel = words; S.asrInfo = T('asrdone', words.length); }
    rel = LCVCore.refineWordTimings(pcm, sr, rel, { maxShift: 0.16 });
    const shift = pStart - S.start, inRange = [];
    for (const w of rel) {
      const s = w.start + shift, e = w.end + shift;
      if (e <= -0.05 || s >= S.len + 0.05) continue;
      const cs = Math.min(Math.max(0, s), S.len), ce = Math.min(Math.max(cs + 0.05, e), S.len);
      if (ce - cs < 0.03) continue;
      inRange.push({ w: w.w, start: LCVCore.round2(cs), end: LCVCore.round2(ce), line: w.line });
    }
    if (!inRange.length) throw new Error('no words in range');
    if (asrCancel) { bar.style.width = '0'; msg.className = 'hint'; msg.textContent = T('aborted'); return; }
    S.asrRel = inRange;
    S.method = 'auto'; markMethod();
    asrStopTimer();
    bar.style.width = '100%'; msg.className = 'hint ok'; msg.textContent = S.asrInfo; updateTimeMsg(); rebuild();
  } catch (err) {
    asrStopTimer();
    if (asrCancel || (err && err.canceled)) {
      bar.style.width = '0'; msg.className = 'hint'; msg.textContent = T('aborted');
    } else {
      console.error(err); bar.style.width = '0'; msg.className = 'hint err'; msg.textContent = T('asrfail');
      killAsrWorker();
    }
  } finally {
    asrStopTimer();
    asrPending = null; asrBusy = false; asrCancel = false; $('asrgo').disabled = false;
    setLabel('asrgo', T('asrgo'));
  }
});

// ------------------------------------------------------------------ build project + preview
function relWords() {
  const lines = LCVCore.linesOf($('lyrics').value, true);
  if (S.method === 'even') return lines.length ? LCVCore.wordsEven(lines, S.len) : null;
  if (S.method === 'tap') { const t = S.taps.map((x) => (x == null ? null : Math.max(0, x + S.shift))); return t.length ? LCVCore.wordsFromTaps(lines, t, S.len) : null; }
  return S.asrRel;
}
function rebuild() {
  if (!S.presets) return;
  stopPreview();
  $('result').hidden = true;
  const rel = S.buf ? relWords() : null;
  S.project = null;
  if (rel && rel.length) {
    const abs = rel.map((w) => ({ ...w, start: w.start + S.start, end: w.end + S.start }));
    const W = +$('res').value, H = Math.round(W * 16 / 9 / 2) * 2;
    try {
      const mp = LCVCore.makeProject({ words: abs, presets: S.presets, preset: S.preset, start: S.start, dur: S.len, title: $('title').value || 'song', width: W, height: H, fps: 30 });
      LCVCore.attachTypingSchedule(mp.project, rel);
      S.project = mp.project;
    } catch (e) { console.error(e); }
  }
  mount(); updateTimeMsg(); updateStepStates(); updateFilePrev();
  $('durt').textContent = fmt(S.project ? S.project.duration : S.len);
  fillRange($('scrub'));
}
function updateStepStates() {
  const lines = LCVCore.linesOf($('lyrics').value, true);
  $('s1').classList.toggle('done', !!S.buf);
  $('s2').classList.toggle('done', lines.length > 0);
  $('s3').classList.toggle('done', !!S.presetPicked);
  $('s4').classList.toggle('done', !!S.project);
}
function updateFilePrev() {
  const el = $('fileprev'); if (!el) return;
  el.textContent = '';
  if (!S.project || !S.project.file) return;
  const b = document.createElement('b');
  b.textContent = (S.project.folder ? S.project.folder + '/' : '') + S.project.file;
  el.append(document.createTextNode('▸ '), b,
    document.createTextNode(` · ${S.project.width}×${S.project.height} · ${S.project.fps} fps`));
}
function mount() {
  const root = $('root');
  root.style.transform = ''; root.innerHTML = '';
  $('pvempty').hidden = !!S.project; $('play').disabled = $('make').disabled = $('scrub').disabled = !S.project;
  if (!S.project) {
    S.lcv = null; S.stage = null; $('capmsg').textContent = '';
    $('curt').textContent = '0:00'; $('durt').textContent = fmt(S.len);
    $('scrub').value = 0; fillRange($('scrub')); return;
  }
  root.style.width = S.project.width + 'px'; root.style.height = S.project.height + 'px';
  S.lcv = LCV.create(S.project, root); S.stage = root.firstElementChild;       // measured un-scaled, scaled afterwards
  fitPreview(); showAt(S.project.duration * 0.45); updateCaps();
}
let waveTimer = null;
function fitPreview() { if (!S.project) return; const k = $('pvwrap').clientWidth / S.project.width; $('root').style.transform = `scale(${k})`; }
window.addEventListener('resize', () => { fitPreview(); clearTimeout(waveTimer); waveTimer = setTimeout(drawWave, 120); });
function showAt(t) {
  if (S.lcv) S.lcv.renderFrame(Math.max(0, Math.min(t, S.project.duration)));
  $('scrub').value = S.project ? Math.round(t / S.project.duration * 1000) : 0;
  fillRange($('scrub')); $('curt').textContent = fmt(t);
}
$('scrub').addEventListener('input', () => { stopPreview(); showAt(+$('scrub').value / 1000 * S.project.duration); });
$('play').addEventListener('click', () => { if (S.playing === 'play') return stopPreview(); startPreview(); });
function startPreview() {
  stopAll(); if (!S.project) return; let t0 = +$('scrub').value / 1000 * S.project.duration; if (t0 > S.project.duration - 0.3) t0 = 0;
  aud.currentTime = S.start + t0; aud.play().catch(() => {}); S.playing = 'play'; applyLang();
  const tick = () => { if (S.playing !== 'play') return; const t = aud.currentTime - S.start; if (t >= S.project.duration) return stopPreview(); showAt(t); requestAnimationFrame(tick); }; tick();
}
function stopPreview() { if (S.playing === 'play') { aud.pause(); S.playing = false; applyLang(); } }

// ------------------------------------------------------------------ capabilities + export
async function updateCaps() {
  const el = $('capmsg'); if (!S.project) { el.textContent = ''; return; }
  const proj = S.project;
  const c = await LCVExport.capabilities(proj.width, proj.height, 30);
  if (S.project !== proj) return;
  el.className = 'hint ' + (c.video ? (c.audio ? 'ok' : 'warn') : 'err');
  el.textContent = !c.video ? T('capnoh264') : (!c.audio && $('inclaudio').checked ? T('capnoaac') : T('capok'));
  $('make').disabled = !c.video || !S.project;
}
$('inclaudio').addEventListener('change', updateCaps);
$('make').addEventListener('click', async () => {
  if (!S.project) return; stopAll();
  S.abort = new AbortController(); $('result').hidden = true; $('expbox').hidden = false; $('make').disabled = true;
  $('expmsg').className = 'hint'; $('expbar').style.width = '0%'; $('exppct').textContent = '0%';
  let lock = null; try { lock = navigator.wakeLock && await navigator.wakeLock.request('screen'); } catch (e) { /* ignore */ }
  const t0 = performance.now();
  try {
    const inc = $('inclaudio').checked;
    const r = await LCVExport.exportMP4({
      stage: S.stage, render: (t) => S.lcv.renderFrame(t), width: S.project.width, height: S.project.height, fps: S.project.fps, duration: S.project.duration,
      audioBuffer: inc ? S.buf : null, audioStart: S.start, signal: S.abort.signal,
      onProgress: (p) => {
        $('expbar').style.width = (p * 100).toFixed(1) + '%';
        $('exppct').textContent = Math.round(p * 100) + '%';
        const el = (performance.now() - t0) / 1000; $('expmsg').textContent = T('exp', p) + (p > 0.05 ? ` · ~${Math.max(0, Math.round(el / p - el))} s` : '');
      }
    });
    if (S.outUrl) URL.revokeObjectURL(S.outUrl);
    S.outUrl = URL.createObjectURL(r.blob); $('outv').src = S.outUrl;
    const name = ($('title').value || 'lyric-code-video').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') + '.mp4';
    const a = $('dl'); a.href = S.outUrl; a.download = name;
    const file = new File([r.blob], name, { type: 'video/mp4' });
    $('share').hidden = !(navigator.canShare && navigator.canShare({ files: [file] }));
    $('share').onclick = () => navigator.share({ files: [file], title: name }).catch(() => {});
    $('resmsg').textContent = T('resmsg', r.blob.size / 1048576, r.hasAudio) + (inc && !r.hasAudio ? ' · ' + T('capnoaac') : '') + ' ' + (r.hasAudio ? T('resaudio') : '');
    $('exppct').textContent = '100%'; $('expbar').style.width = '100%';
    $('result').hidden = false; $('expbox').hidden = true; $('result').scrollIntoView({ behavior: 'smooth', block: 'center' });
  } catch (err) {
    $('expmsg').className = 'hint err';
    $('expmsg').textContent = err && err.message === 'ABORTED' ? T('aborted') : T('expfail') + (err && err.message === 'NO_H264' ? T('capnoh264') : (err && err.message || err));
    console.error(err);
  } finally { if (lock) try { lock.release(); } catch (e) { /* ignore */ } $('make').disabled = !S.project; mount(); updateStepStates(); }
});
$('cancel').addEventListener('click', () => { if (S.abort) S.abort.abort(); });

// ------------------------------------------------------------------ boot
markMethod(); fillRange($('start')); fillRange($('len')); fillRange($('shift')); fillRange($('scrub')); applyLang();
loadPresets().then(() => { rebuild(); }).catch((e) => { console.error(e); $('pvempty').textContent = 'Could not load presets.json: ' + e.message; });
window.__lcvApp = S;   // handy for debugging
})();
