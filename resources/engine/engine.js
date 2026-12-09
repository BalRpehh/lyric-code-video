/*
 * lyric-code-video engine v2
 * Deterministic frame renderer: renderFrame(t) draws "lyrics typed as code" in a themed editor/terminal.
 * Pure function of time -> works inside Remotion (useCurrentFrame) and in the Playwright renderer.
 *
 * Usage:  const lcv = LCV.create(project, rootElement);  lcv.renderFrame(seconds);
 * `project.presetDef` is the resolved preset (see presets.json); build_project.py embeds it.
 * Layouts: ide | window | term | vim | bare.   See references/presets.md.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LCV = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const rand = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const noise1 = (t, seed) => {
    const i = Math.floor(t), f = t - i;
    return lerp(rand(i + seed * 57) * 2 - 1, rand(i + 1 + seed * 57) * 2 - 1, smooth(f));
  };
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const merge = (a, b) => {
    const o = Object.assign({}, a);
    for (const k in b || {}) o[k] = (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a && typeof a[k] === 'object') ? merge(a[k], b[k]) : b[k];
    return o;
  };

  const FONT = "'JetBrains Mono','Fira Code','DejaVu Sans Mono','Liberation Mono','Consolas','Menlo',monospace";
  const KW = new Set(['async', 'function', 'return', 'await', 'const', 'let', 'var', 'new', 'if', 'else', 'this', 'true', 'false', 'null', 'exit']);
  const TOK = /(\/\/.*)|("(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?|`[^`]*`?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)|([{}])|(\s+)|([\s\S])/g;
  // shell flavour: # comments and --flags
  const TOK_SH = /(#.*)|("(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?|`[^`]*`?)|(\b\d+(?:\.\d+)?\b)|(--?[A-Za-z][\w-]*|[A-Za-z_$.\/~][\w$.\/~-]*)|([{}])|(\s+)|([\s\S])/g;

  // class name per character of `text`
  function tokenize(text, shell) {
    const out = new Array(text.length).fill('pun');
    let m, first = true;
    const RX = shell ? TOK_SH : TOK;
    RX.lastIndex = 0;
    while ((m = RX.exec(text))) {
      const s = m.index, e = s + m[0].length;
      let c;
      if (m[1]) c = 'com';
      else if (m[2]) c = 'str';
      else if (m[3]) c = 'num';
      else if (m[4]) {
        let p = s - 1; while (p >= 0 && text[p] === ' ') p--;
        if (p >= 0 && text[p] === '.') c = 'prop';
        else if (shell) c = first ? 'head' : (m[4][0] === '-' ? 'prop' : 'var');
        else if (KW.has(m[4])) c = 'kw';
        else if (first) c = 'head';
        else c = 'var';
      } else if (m[5]) c = 'brace';
      else if (m[6]) c = 'ws';
      else c = 'pun';
      if (!m[6]) first = false;
      for (let i = s; i < e; i++) out[i] = c;
    }
    return out;
  }

  function typedPrefix(line, t) {
    let text = '';
    const segs = [];
    for (const c of line.chunks) {
      const n = c.text.length;
      let k;
      if (t >= c.t1) k = n;
      else if (t <= c.t0) k = 0;
      else if (c.ct && c.ct.length === n) {
        // per-character schedule from the web app: follows the sung word timings
        let lo = 0, hi = n;
        while (lo < hi) { const mid = (lo + hi) >> 1; if (c.ct[mid] <= t) lo = mid + 1; else hi = mid; }
        k = lo;
      } else k = Math.floor(n * (t - c.t0) / Math.max(1e-6, c.t1 - c.t0) + 1e-4);
      if (k > 0) segs.push({ s: text.length, e: text.length + k, c, done: k === n });
      text += c.text.slice(0, k);
      if (k < n) break;
    }
    return { text, segs, complete: text.length === line.len };
  }

  function codeHTML(text, segs, shell) {
    if (!text) return '';
    const cls = tokenize(text, shell);
    const err = new Array(text.length).fill(false);
    const hl = new Array(text.length).fill(false);
    for (const sg of segs) {
      if (!sg.done) continue;
      for (let i = sg.s; i < sg.e; i++) { if (sg.c.err) err[i] = true; if (sg.c.hl) hl[i] = true; }
    }
    let html = '', i = 0;
    while (i < text.length) {
      let j = i; while (j < text.length && hl[j] === hl[i]) j++;
      let inner = '', a = i;
      while (a < j) {
        let b = a; while (b < j && cls[b] === cls[a] && err[b] === err[a]) b++;
        inner += `<span class="c-${cls[a]}${err[a] ? ' e' : ''}">${esc(text.slice(a, b))}</span>`;
        a = b;
      }
      html += hl[i] ? `<span class="hlbox">${inner}</span>` : inner;
      i = j;
    }
    return html;
  }

  function bugSVG(ph, accent) {
    const legs = [];
    for (let i = 0; i < 3; i++) {
      const y = 62 + i * 26, w = Math.sin(ph * 9 + i * 2.1) * 10;
      legs.push(`<path d="M50 ${y} L${14 - w} ${y - 12 + w}" /><path d="M70 ${y} L${106 + w} ${y - 12 - w}" />`);
    }
    const a = Math.sin(ph * 7) * 6;
    return `<svg viewBox="0 0 120 170" width="100%" height="100%"><g stroke="#e8e8ee" stroke-width="3.5" stroke-linecap="round" fill="none">${legs.join('')}
      <path d="M54 30 Q${40 + a} 8 ${34 + a} -2" /><path d="M66 30 Q${80 - a} 8 ${86 - a} -2" /></g>
      <ellipse cx="60" cy="100" rx="30" ry="52" fill="#f1eef2" stroke="${accent}" stroke-width="3"/>
      <path d="M60 50 V150" stroke="${accent}" stroke-width="2.5"/>
      <g fill="${accent}">${[[44, 76], [76, 76], [42, 102], [78, 102], [46, 128], [74, 128], [52, 62], [68, 62]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="4"/>`).join('')}</g>
      <circle cx="60" cy="42" r="14" fill="#2a2a32" stroke="#e8e8ee" stroke-width="2.5"/></svg>`;
  }

  function create(P, rootEl) {
    if (!P.presetDef) throw new Error('project.presetDef is missing: build project.json with scripts/build_project.py');
    const W = P.width, H = P.height, K = W / 1080;
    const S = merge(P.presetDef, P.style || {});
    const C = S.colors, U = S.ui, FX = S.fx, CAM = S.cam, LAY = S.layout;
    const isTerm = LAY === 'term', isVim = LAY === 'vim', isWin = LAY === 'window', isIde = LAY === 'ide', isBare = LAY === 'bare';
    const shell = S.family === 'term';
    const showNums = S.chrome ? S.chrome.lineNumbers !== false : !isTerm;
    const wrap = P.wrapper || null;
    const FS = S.font.size, LH = S.font.lineH;

    // ---- normalise lines
    const lines = P.lines.map((l) => {
      const chunks = l.blank ? [] : l.chunks;
      const len = chunks.reduce((a, c) => a + c.text.length, 0);
      return {
        blank: !!l.blank, chunks, len, indent: l.indent == null ? (l.blank ? 0 : (isTerm ? 0 : 1)) : l.indent,
        error: l.error || null, out: l.out || null, outErr: !!l.outErr,
        ts: l.blank ? l.t : chunks[0].t0,
        te: l.blank ? l.t : chunks[chunks.length - 1].t1
      };
    });
    const intro = P.intro || { t0: 0.2, t1: Math.max(0.6, (lines[0] ? lines[0].ts : 1.5) - 0.2) };
    const headLine = wrap ? { chunks: [{ text: wrap.head, t0: intro.t0, t1: intro.t1 }], len: wrap.head.length, indent: 0, ts: 0, te: intro.t1 } : null;
    const tailLine = wrap ? { chunks: [{ text: wrap.tail, t0: -1, t1: -0.5 }], len: wrap.tail.length, indent: 0 } : null;
    const OUT_DELAY = 0.15, OUT_SPEED = 0.018;

    // ---- DOM + metrics
    rootEl.innerHTML = '';
    const stage = document.createElement('div');
    stage.className = 'lcv';
    rootEl.appendChild(stage);
    const probe = document.createElement('span');
    probe.style.cssText = `position:absolute;visibility:hidden;white-space:pre;font:${FS}px ${FONT}`;
    probe.textContent = 'M'.repeat(50);
    stage.appendChild(probe);
    let cw = probe.getBoundingClientRect().width / 50;
    if (!(cw > 1)) cw = FS * 0.6;
    stage.removeChild(probe);

    const GUT = 120;
    const X0 = (showNums || isTerm) ? 170 : 150;
    const TOP = { ide: 210, window: 175, term: 165, vim: 120, bare: 140 }[LAY];
    const PAD = isWin ? 60 : 30;
    const radius = { ide: 18, window: 36, term: 24, vim: 0, bare: 0 }[LAY];
    const showTermPanel = isIde && (!S.chrome || S.chrome.terminalPanel !== false);
    const nRows = (wrap ? 2 : 0) + lines.length + lines.filter((l) => l.out).length;
    const longest = Math.max(wrap ? wrap.head.length : 0, ...lines.map((l) => Math.max(l.len + l.indent * 2, (l.out || '').length)), 10);
    const worldW = Math.max(1600, X0 + longest * cw + 260);
    const termH = showTermPanel ? 440 : 0;
    const termY = TOP + (nRows + 1) * LH + 50;
    const worldH = showTermPanel ? termY + termH + 60 : TOP + (nRows + 2) * LH + (isWin ? 50 : 0);
    const vig = FX.vignette || 0, vigRGB = FX.vignetteRGB || '0,0,0';

    const css = `
.lcv{position:absolute;left:0;top:0;width:${W}px;height:${H}px;overflow:hidden;background:${S.bgCss || S.bg};font-family:${FONT};font-variant-ligatures:none}
.lcv *{box-sizing:border-box}
.lcv .fw,.lcv .pe,.lcv .cam{position:absolute;left:0;top:0;width:${W}px;height:${H}px}
.lcv .pe{perspective:${Math.round(1500 * K)}px}
.lcv .cam{transform-origin:50% 50%}
.lcv .world{position:absolute;left:0;top:0;width:${worldW}px;height:${worldH}px;transform-origin:0 0;font-size:${FS}px;color:${C.text}}
.lcv .panel{position:absolute;left:${-PAD}px;top:${isWin ? -10 : 0}px;width:${worldW + PAD}px;height:${worldH + (isWin ? 10 : 0)}px;background:${S.panel};border-radius:${radius}px;${isIde || isTerm ? `border:2px solid ${U.panelBorder};` : ''}${isWin ? `border:2px solid ${U.panelBorder};box-shadow:0 60px 140px rgba(40,10,70,.55),0 12px 40px rgba(0,0,0,.35);` : ''}${isTerm && FX.glow ? `box-shadow:0 0 70px ${C.prompt}33;` : ''}overflow:hidden}
.lcv .row{position:absolute;left:0;width:${worldW}px;height:${LH}px;line-height:${LH}px;white-space:pre}
.lcv .ln{position:absolute;left:0;width:${GUT}px;text-align:right;color:${C.ln};font-size:${FS * 0.62}px}
.lcv .row.act .ln{color:${C.lnActive}}
.lcv.rel .row.act .ln{text-align:left;padding-left:34px;font-size:${FS * 0.7}px}
.lcv.term .ln{font-size:${FS}px;width:${GUT + 4}px;color:${C.prompt}}
.lcv .code{position:absolute;left:${X0}px}
.lcv .c-head{color:${C.head}}.lcv .c-var{color:${C.var}}.lcv .c-prop{color:${C.prop}}.lcv .c-kw{color:${C.kw};font-style:italic}
.lcv .c-str{color:${C.str}}.lcv .c-num{color:${C.num}}.lcv .c-com{color:${C.com};font-style:italic}
.lcv .c-pun{color:${C.pun}}.lcv .c-brace{color:${C.brace}}.lcv .c-ws{color:${C.text}}.lcv .c-out{color:${C.out}}.lcv .c-oerr{color:${C.err}}
${FX.glow ? `.lcv .code span,.lcv .refl span,.lcv .ln{text-shadow:0 0 ${FX.glow}px currentColor}` : ''}
.lcv .e{text-decoration:underline wavy ${C.err};text-decoration-thickness:3px;text-underline-offset:9px}
.lcv .hlbox{background:${C.hl}33;box-shadow:0 0 0 3px ${C.hl};border-radius:4px;padding:0 2px}
.lcv .band{position:absolute;left:${-PAD}px;width:${worldW + PAD}px;height:${LH}px;background:${C.band};border-top:1px solid ${C.bar}55;border-bottom:1px solid ${C.bar}55}
.lcv .bar{position:absolute;left:${-PAD}px;width:8px;height:${LH}px;background:${C.bar}}
.lcv .cursor{position:absolute;${S.cursor.type === 'block' ? `width:${cw}px;height:${LH * 0.74}px;background:${S.cursor.color};box-shadow:0 0 28px ${S.cursor.color}aa;mix-blend-mode:normal` : S.cursor.type === 'underline' ? `width:${cw}px;height:6px;background:${S.cursor.color}` : `width:5px;height:${LH * 0.78}px;background:${S.cursor.color};border-radius:2px;box-shadow:0 0 18px ${S.cursor.color}88`}}
.lcv .refl{position:absolute;left:0;width:${worldW}px;height:${LH}px;transform:scaleY(-1);opacity:.2;-webkit-mask-image:linear-gradient(to top,#000,transparent);mask-image:linear-gradient(to top,#000,transparent);filter:blur(1.5px)}
.lcv .pill{position:absolute;top:${LH * 0.2}px;height:${LH * 0.6}px;line-height:${LH * 0.6}px;padding:0 18px;border-radius:8px;background:${C.err}26;color:${C.err};border:2px solid ${C.err}77;font-size:${FS * 0.5}px;text-shadow:none}
.lcv .ac{position:absolute;width:760px;background:${U.popupBg};border:2px solid ${U.popupBorder};border-radius:10px;font-size:${FS * 0.6}px;box-shadow:0 12px 30px rgba(0,0,0,.4);overflow:hidden}
.lcv .ac div{display:flex;justify-content:space-between;padding:10px 22px;color:${U.popupText}}
.lcv .ac div.sel{background:${U.popupSelBg};color:${U.popupSelText}}.lcv .ac span{opacity:.55;font-size:.8em}
.lcv .chrome{position:absolute;left:${-PAD}px;top:0;width:${worldW + PAD}px;color:${U.chrome};font-size:${FS * 0.5}px}
.lcv .tabs{display:flex;height:84px;align-items:flex-end;border-bottom:2px solid ${U.border}}
.lcv .tab{padding:0 34px;height:84px;line-height:84px;border-right:2px solid ${U.border};color:${U.tabText}}
.lcv .tab.on{color:${U.tabOn};background:${U.tabOnBg};border-top:4px solid ${C.bar}}
.lcv .tab b{display:inline-block;background:${U.badge};color:#fff;font-size:.7em;padding:0 8px;line-height:1.5;border-radius:5px;margin-right:16px}
.lcv .crumb{height:64px;line-height:64px;padding-left:${X0 - 30}px;font-size:.9em}
.lcv .winttl{position:absolute;right:50px;top:18px;color:${U.winTitle};font-size:.9em}
.lcv .tbar{position:absolute;left:${-PAD}px;top:${isWin ? -10 : 0}px;width:${worldW + PAD}px;height:${isWin ? 110 : 100}px;border-bottom:2px solid ${U.border};color:${U.winTitle};font-size:${FS * 0.52}px;text-align:center;line-height:${isWin ? 110 : 100}px}
.lcv .tbar i{position:absolute;top:${isWin ? 38 : 34}px;width:34px;height:34px;border-radius:50%}
.lcv .term{position:absolute;left:${-PAD}px;width:${worldW + PAD}px;height:${termH}px;border-top:2px solid ${U.termBorder};background:${U.termBg};font-size:${FS * 0.55}px;color:${U.termText}}
.lcv .tt{display:flex;gap:56px;padding:22px 60px;color:${U.termDim};font-size:.85em}.lcv .tt .on{color:${U.termText};border-bottom:3px solid ${C.bar}}
.lcv .tl{padding:6px 60px;white-space:pre;line-height:1.5}.lcv .tl.dim{color:${U.termDim}}.lcv .tl.ok{color:#5fd68a}.lcv .tl.err{color:${C.err}}
.lcv .nr{position:absolute;width:640px;background:#14161d;border:3px solid #ff2a40;border-radius:22px;padding:28px 34px;color:#f4f4f4;font-size:${FS * 0.62}px;box-shadow:0 30px 80px rgba(0,0,0,.8);transform-origin:0 100%}
.lcv .nr .sp{position:absolute;right:34px;top:30px;width:40px;height:40px;border:5px solid #444;border-top-color:#ddd;border-radius:50%}
.lcv .nr .btn{display:inline-block;margin-top:18px;padding:8px 26px;border-radius:10px;background:#e0243a;color:#fff;font-size:.8em}
.lcv .ov{position:absolute;left:0;top:0;width:${W}px;height:${H}px;pointer-events:none}
.lcv .vig{background:radial-gradient(ellipse at 50% 48%,rgba(${vigRGB},0) 40%,rgba(${vigRGB},${vig}) 100%)}
.lcv .scan{background:repeating-linear-gradient(to bottom,rgba(255,255,255,${FX.scanlines || 0}) 0,rgba(255,255,255,${FX.scanlines || 0}) 2px,transparent 2px,transparent ${Math.max(4, Math.round(6 * K))}px);display:${FX.scanlines ? 'block' : 'none'}}
.lcv .roll{position:absolute;left:0;width:${W}px;height:${H * 0.18}px;background:linear-gradient(to bottom,transparent,rgba(255,255,255,.05),transparent);display:${FX.crt ? 'block' : 'none'}}
.lcv .streak{position:absolute;left:0;width:${W}px;height:10px;opacity:0;mix-blend-mode:screen;filter:blur(2px)}
.lcv .bug{position:absolute;opacity:0;width:${Math.round(300 * K)}px;height:${Math.round(420 * K)}px;filter:drop-shadow(0 10px 18px rgba(0,0,0,.8)) brightness(1.15)}
.lcv .led{position:absolute;opacity:0;color:#4ade80;font-size:${Math.round(20 * K)}px;letter-spacing:1px}
.lcv .led i{display:block;width:${Math.round(12 * K)}px;height:${Math.round(12 * K)}px;border-radius:50%;background:#4ade80;box-shadow:0 0 14px #4ade80;margin:0 auto 6px}
.lcv .wm{position:absolute;right:${Math.round(40 * K)}px;top:${Math.round(40 * K)}px;text-align:right;color:#e9e9ee;font-size:${Math.round(22 * K)}px;letter-spacing:3px}
.lcv .wm small{display:block;font-size:.55em;opacity:.55;letter-spacing:4px}
.lcv .hud{position:absolute;left:0;bottom:0;width:${W}px;font-size:${Math.round(30 * K)}px;color:${U.hudText || U.chrome}}
.lcv .hud .sl{display:flex;align-items:center;height:${Math.round(62 * K)}px;background:${U.hudBg || U.termBg};padding:0 ${Math.round(24 * K)}px;gap:${Math.round(26 * K)}px}
.lcv .hud .mode{background:${U.modeBg || C.bar};color:${U.modeText || '#000'};padding:${Math.round(6 * K)}px ${Math.round(18 * K)}px;border-radius:${Math.round(6 * K)}px;font-weight:700}
.lcv .hud .g{flex:1}.lcv .hud .cmd{height:${Math.round(56 * K)}px;line-height:${Math.round(56 * K)}px;padding:0 ${Math.round(24 * K)}px;background:${S.panel};color:${U.hudText || U.chrome}}
.lcv .bgfx{position:absolute;left:0;top:0;width:${W}px;height:${H}px;overflow:hidden}
.lcv .sun{position:absolute;left:${W * 0.5 - W * 0.3}px;top:${H * 0.3}px;width:${W * 0.6}px;height:${W * 0.6}px;border-radius:50%;background:linear-gradient(to bottom,#fff06a 0%,#ff9a3c 45%,#ff2d95 100%);-webkit-mask-image:repeating-linear-gradient(to bottom,#000 0,#000 ${Math.round(34 * K)}px,transparent ${Math.round(34 * K)}px,transparent ${Math.round(42 * K)}px);mask-image:repeating-linear-gradient(to bottom,#000 0,#000 ${Math.round(34 * K)}px,transparent ${Math.round(34 * K)}px,transparent ${Math.round(42 * K)}px);opacity:.42}
.lcv .floor{position:absolute;left:${-W * 0.5}px;top:${H * 0.58}px;width:${W * 2}px;height:${H * 0.7}px;transform-origin:50% 0;transform:perspective(${Math.round(520 * K)}px) rotateX(62deg);background-image:linear-gradient(rgba(255,64,200,.75) 2px,transparent 2px),linear-gradient(90deg,rgba(255,64,200,.75) 2px,transparent 2px);background-size:${Math.round(120 * K)}px ${Math.round(120 * K)}px}
.lcv .horizon{position:absolute;left:0;top:${H * 0.58}px;width:${W}px;height:${H * 0.42}px;background:linear-gradient(to bottom,rgba(255,45,149,.35),rgba(8,2,30,.0) 40%)}
`;
    const styleEl = document.createElement('style');
    styleEl.textContent = css;
    stage.appendChild(styleEl);
    if (isTerm) stage.classList.add('term');
    if (isVim) stage.classList.add('rel');

    const svgNS = `<svg width="0" height="0" style="position:absolute"><filter id="lcvmb" color-interpolation-filters="sRGB" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur id="lcvblur" stdDeviation="0 0"/></filter></svg>`;
    const holder = document.createElement('div');
    holder.innerHTML = svgNS;
    stage.appendChild(holder.firstChild);

    stage.insertAdjacentHTML('beforeend', `
${FX.grid ? '<div class="bgfx"><div class="sun"></div><div class="horizon"></div><div class="floor" id="lcv-floor"></div></div>' : ''}
${FX.rain ? `<canvas id="lcv-rain" width="${W}" height="${H}" style="position:absolute;left:0;top:0;opacity:.9"></canvas>` : ''}
<div class="fw" id="lcv-fw"><div class="pe"><div class="cam" id="lcv-cam"><div class="world" id="lcv-world">
  <div class="panel"></div>
  <div id="lcv-chrome"></div>
  <div class="band" id="lcv-band"></div><div class="bar" id="lcv-bar"></div>
  <div id="lcv-rows"></div>
  <div class="refl" id="lcv-refl"></div>
  <div class="cursor" id="lcv-cur"></div>
  <div class="ac" id="lcv-ac" style="display:none"></div>
  <div class="nr" id="lcv-nr" style="display:none"><span class="sp"></span><div>Editor is not responding</div><div style="opacity:.55;font-size:.8em">Wait for it to recover?</div><span class="btn">Force quit</span></div>
  <div class="term" id="lcv-term" style="top:${termY}px;display:${showTermPanel ? 'block' : 'none'}"></div>
</div>
${isVim ? '<div class="hud" id="lcv-hud"></div>' : ''}
</div></div></div>
<div class="ov vig"></div><div class="ov scan"></div><div class="roll" id="lcv-roll"></div>
<div class="ov" id="lcv-fx"></div>`);
    const $ = (id) => stage.querySelector('#' + id);
    const fw = $('lcv-fw'), camEl = $('lcv-cam'), world = $('lcv-world'), rowsEl = $('lcv-rows'),
      band = $('lcv-band'), bar = $('lcv-bar'), refl = $('lcv-refl'), cur = $('lcv-cur'),
      ac = $('lcv-ac'), nr = $('lcv-nr'), term = $('lcv-term'), fx = $('lcv-fx'), blurEl = stage.querySelector('#lcvblur'),
      hud = $('lcv-hud'), roll = $('lcv-roll'), floor = $('lcv-floor'), rain = $('lcv-rain');
    fw.style.filter = 'url(#lcvmb)';
    if (!FX.reflection) refl.style.display = 'none';
    if (isTerm || isVim || isBare || isWin) { /* band stays, bar hidden when transparent */ }
    if (C.bar === 'transparent') bar.style.display = 'none';

    const f = P.file || 'main.ts', folder = P.folder || 'PROJECT';
    if (isIde) {
      $('lcv-chrome').outerHTML = `<div class="chrome" id="lcv-chrome"><div class="tabs"><div class="tab on"><b>TS</b>${esc(f)} ×</div><div class="tab"><b>TS</b>${esc(P.otherTab || 'index.ts')}</div></div>
        <div class="crumb">${esc(folder)} › src › ${esc(f)} › ƒ ${esc(f.replace(/\.\w+$/, ''))}</div><div class="winttl">${esc(f)} — ${esc(folder)}</div></div>`;
    } else if (isWin || isTerm) {
      const dots = isWin ? ['#ff5f57', '#febc2e', '#28c840'] : ['#ff5f57', '#febc2e', '#28c840'];
      $('lcv-chrome').outerHTML = `<div class="tbar" id="lcv-chrome">${dots.map((c, i) => `<i style="left:${50 + i * 52}px;background:${c}"></i>`).join('')}${esc(isTerm ? (P.file || 'zsh') + ' — 80×24' : f)}</div>`;
    } else if (isBare && P.file) {
      $('lcv-chrome').outerHTML = `<div class="chrome" id="lcv-chrome" style="top:24px;left:${X0}px;color:${U.chrome};width:900px">${esc(P.file)}</div>`;
    }

    // watermark / overlays (screen space)
    let fxHTML = '';
    for (let i = 0; i < 5; i++) fxHTML += `<div class="streak" id="lcv-st${i}"></div>`;
    const bugs = (P.events || []).filter((e) => e.type === 'bug');
    bugs.forEach((b, i) => { fxHTML += `<div class="bug" id="lcv-bug${i}"></div>`; });
    const leds = (P.events || []).filter((e) => e.type === 'led');
    leds.forEach((b, i) => { fxHTML += `<div class="led" id="lcv-led${i}"><i></i>${esc(b.text || 'camera on')}</div>`; });
    if (P.watermark && P.watermark.text) fxHTML += `<div class="wm">${esc(P.watermark.text)}${P.watermark.sub ? `<small>${esc(P.watermark.sub)}</small>` : ''}</div>`;
    fx.innerHTML = fxHTML;

    // ---- state helpers
    const evs = P.events || [];
    const camWin = (P.camera || []).map((c) => ({ a: c.t, b: c.t + c.dur }));
    const beats = P.beats || [];
    const accent = C.hl && C.hl !== 'transparent' ? C.hl : '#ff2a40';

    function layoutRows(t) {
      let k = 0;
      while (k < lines.length && lines[k].ts <= t) k++;
      const rows = [];
      if (wrap) rows.push({ line: headLine, kind: 'head' });
      for (let i = 0; i < k; i++) {
        rows.push({ line: lines[i], kind: 'line', i });
        const L = lines[i];
        if (L.out && (i < k - 1 || t >= L.te + OUT_DELAY)) rows.push({ line: L, kind: 'out', i });
      }
      if (wrap && k >= 1) rows.push({ line: tailLine, kind: 'tail' });
      let act = 0;
      if (k > 0) act = rows.findIndex((r) => r.kind === 'line' && r.i === k - 1);
      return { k, rows, act };
    }
    function activeState(t) {
      const { k, rows, act } = layoutRows(t);
      let n;
      if (k === 0) n = wrap ? typedPrefix(headLine, t).text.length : 0;
      else { const L = lines[k - 1]; n = L.indent * 2 + (L.blank ? 0 : typedPrefix(L, t).text.length); }
      return { k, row: act, nRows: rows.length, x: X0 + n * cw, y: TOP + act * LH + LH / 2, col: n };
    }

    // ---- camera precompute (exponential smoothing, deterministic)
    const RATE = 60, DT = 1 / RATE;
    const zf = W / (cw * S.font.charsAcross);
    const zo = Math.min((W * (isWin ? 0.8 : 0.9)) / worldW, (H * 0.62) / worldH);
    const N = Math.ceil(P.duration * RATE) + 2;
    const camT = { tx: new Float32Array(N), ty: new Float32Array(N), z: new Float32Array(N), w: new Float32Array(N) };
    (function () {
      const target = (t) => {
        const s = activeState(t);
        return { l: Math.max(-40, s.x - S.view.xAnchor * W / zf), tp: s.y - S.view.yAnchor * H / zf };
      };
      let g = target(0), vl = g.l, vt = g.tp;
      const ax = 1 - Math.exp(-DT / 0.30), ay = 1 - Math.exp(-DT / 0.17);
      for (let i = 0; i < N; i++) {
        const t = i * DT;
        g = target(t);
        vl += (g.l - vl) * ax; vt += (g.tp - vt) * ay;
        let w = 0;
        for (const c of camWin) w = Math.max(w, smooth((t - c.a) / 0.6) * (1 - smooth((t - c.b) / 0.6)));
        const z = Math.exp(lerp(Math.log(zf), Math.log(zo), w));
        camT.z[i] = z; camT.w[i] = w;
        camT.tx[i] = lerp(-vl * zf, (W - worldW * zo) / 2, w);
        camT.ty[i] = lerp(-vt * zf, (H - worldH * zo) / 2, w);
      }
    })();
    const idx = (t) => clamp(Math.round(t * RATE), 1, N - 2);

    // ---- row pool
    const rowEls = [];
    function getRow(i) {
      while (rowEls.length <= i) {
        const d = document.createElement('div');
        d.className = 'row';
        d.innerHTML = '<span class="ln"></span><span class="code"></span>';
        rowsEl.appendChild(d);
        rowEls.push({ el: d, ln: d.firstChild, code: d.lastChild, h: '', n: '', c: '' });
      }
      return rowEls[i];
    }

    // matrix rain (canvas, deterministic)
    const rainCtx = rain ? rain.getContext('2d') : null;
    const RAINCH = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖ0123456789{}<>;=+*/$#';
    function drawRain(t) {
      const cell = Math.round(34 * K), cols = Math.ceil(W / cell);
      rainCtx.clearRect(0, 0, W, H);
      rainCtx.font = `${Math.round(30 * K)}px ${FONT}`;
      rainCtx.textBaseline = 'top';
      for (let c = 0; c < cols; c++) {
        const speed = (140 + rand(c * 3.1) * 380) * K, len = 10 + Math.floor(rand(c * 7.3) * 16);
        const span = H + len * cell, off = rand(c * 11.7) * span;
        const head = ((off + t * speed) % span) - len * cell * 0.2;
        for (let i = 0; i < len; i++) {
          const y = head - i * cell;
          if (y < -cell || y > H) continue;
          const a = Math.pow(1 - i / len, 1.6);
          const ch = RAINCH[Math.floor(rand(c * 131 + i * 17 + Math.floor(t * 7 + i * 0.5)) * RAINCH.length)];
          rainCtx.fillStyle = i === 0 ? `rgba(220,255,230,${0.95})` : `rgba(0,255,65,${(0.62 * a).toFixed(3)})`;
          rainCtx.fillText(ch, c * cell, y);
        }
      }
    }

    function renderFrame(t) {
      const { k, rows, act } = layoutRows(t);
      const st = activeState(t);
      let activeHTML = '', activeTyping = false, activeLine = null;
      rows.forEach((r, i) => {
        const o = getRow(i);
        let html = '', pill = '', lnTxt = '', cls = 'row' + (i === act ? ' act' : '');
        if (r.kind === 'out') {
          const L = r.line, n = Math.max(0, Math.floor((t - (L.te + OUT_DELAY)) / OUT_SPEED));
          const txt = L.out.slice(0, r.i < k - 1 ? L.out.length : n);
          html = `<span class="${L.outErr ? 'c-oerr' : 'c-out'}">${esc(txt)}</span>`;
          cls += ' outrow';
        } else if (r.line.chunks && r.line.chunks.length) {
          const tp = r.kind === 'tail' ? { text: wrap.tail, segs: [], complete: true } : typedPrefix(r.line, t);
          html = codeHTML(tp.text, tp.segs, shell);
          if (i === act) { activeTyping = !tp.complete; activeLine = r.line; }
          if (r.line.error && tp.complete && t > r.line.te + 0.25) {
            pill = `<span class="pill" style="left:${X0 + (r.line.indent * 2 + r.line.len) * cw + 40}px">✖ ${esc(r.line.error)}</span>`;
          }
        } else if (i === act) activeLine = r.line;
        const pad = r.line.indent && r.kind !== 'out' ? ' '.repeat(r.line.indent * 2) : '';
        const full = pad + '​' + html + pill;
        if (isTerm) lnTxt = r.kind === 'out' ? '' : '❯';
        else if (isVim) lnTxt = i === act ? String(i + 1) : String(Math.abs(i - act));
        else if (showNums) lnTxt = String(i + 1).padStart(2, '0');
        o.el.style.display = 'block';
        o.el.style.top = TOP + i * LH + 'px';
        if (o.c !== cls) { o.el.className = cls; o.c = cls; }
        if (o.n !== lnTxt) { o.ln.textContent = lnTxt; o.n = lnTxt; }
        if (o.h !== full) { o.code.innerHTML = full; o.h = full; }
        if (S.fx.dofPx) {
          const d = Math.abs(i - act);
          o.el.style.filter = d > 0 ? `blur(${(Math.max(0, d - 0.3) * S.fx.dofPx).toFixed(2)}px)` : 'none';
          o.el.style.opacity = d === 0 ? 1 : Math.max(0.35, 1 - d * 0.14);
        }
        if (i === act) activeHTML = pad + '​' + html;
      });
      for (let i = rows.length; i < rowEls.length; i++) { rowEls[i].el.style.display = 'none'; rowEls[i].h = ''; }

      // active band, cursor, reflection
      const ay = TOP + act * LH;
      band.style.top = ay + 'px'; bar.style.top = ay + 'px';
      refl.style.top = ay + LH + 'px';
      if (FX.reflection) refl.innerHTML = `<span class="code" style="position:absolute;left:${X0}px">${activeHTML}</span>`;
      const lastTyping = activeTyping || (activeLine && t < (activeLine.te || 0) + 0.35);
      const blink = Math.floor(t * 2) % 2 === 0;
      cur.style.display = (lastTyping || blink) ? 'block' : 'none';
      cur.style.left = st.x + (S.cursor.type === 'bar' ? 2 : 0) + 'px';
      cur.style.top = S.cursor.type === 'underline' ? ay + LH * 0.82 + 'px' : ay + LH * 0.13 + 'px';

      // autocomplete
      const acEv = evs.find((e) => e.type === 'autocomplete' && t >= e.t && t < e.t + e.dur);
      if (acEv) {
        ac.style.display = 'block';
        ac.style.left = Math.max(X0, st.x - 40) + 'px';
        ac.style.top = ay + LH + 6 + 'px';
        ac.innerHTML = acEv.items.map((it, i) => `<div class="${i === 0 ? 'sel' : ''}">${esc(it.label)}<span>${esc(it.detail || '')}</span></div>`).join('');
      } else ac.style.display = 'none';

      // "not responding" popup
      const nrEv = evs.find((e) => e.type === 'notResponding' && t >= e.t && t < e.t + e.dur);
      if (nrEv) {
        const u = smooth((t - nrEv.t) / 0.18);
        nr.style.display = 'block';
        nr.style.left = st.x - 120 + 'px';
        nr.style.top = ay - 250 + 'px';
        nr.style.transform = `scale(${0.6 + 0.4 * u}) rotate(${-3 + Math.sin(t * 9) * 0.6}deg)`;
        nr.style.opacity = u;
        nr.firstChild.style.transform = `rotate(${(t * 360) % 360}deg)`;
      } else nr.style.display = 'none';

      // IDE terminal panel
      if (showTermPanel) {
        const tl = (P.terminal && P.terminal.lines) || [];
        const prompt = `<span style="color:${U.termDim}">${esc(folder)} ~ (${esc(P.branch || 'main')}) $</span>`;
        let h = `<div class="tt"><span>PROBLEMS</span><span>OUTPUT</span><span class="on">TERMINAL</span><span>DEBUG CONSOLE</span></div>`;
        h += `<div class="tl">${prompt} ${esc(P.terminal && P.terminal.cmd || 'node play.js')}</div>`;
        tl.forEach((l) => { if (t >= l.t) h += `<div class="tl ${l.cls || ''}">${esc(l.text)}</div>`; });
        if (term._h !== h) { term.innerHTML = h; term._h = h; }
      }

      // vim HUD
      if (hud) {
        const hh = `<div class="sl"><span class="mode">INSERT</span><span>${esc(P.file || 'song.js')}</span><span class="g"></span><span>utf-8</span><span>${act + 1}:${st.col + 1}</span><span>${Math.min(100, Math.round(((act + 1) / Math.max(1, rows.length)) * 100))}%</span></div><div class="cmd">-- INSERT --</div>`;
        if (hud._h !== hh) { hud.innerHTML = hh; hud._h = hh; }
      }

      // camera
      const i = idx(t);
      const z = camT.z[i], tx = camT.tx[i], ty = camT.ty[i];
      let punch = 0;
      for (let b = 0; b < beats.length; b++) { const d = t - beats[b]; if (d >= 0 && d < 0.6) punch += Math.exp(-d / 0.12); }
      const zz = z * (1 + CAM.punch * punch);
      const cx = W / 2, cy = H / 2;
      world.style.transform = `translate(${cx - (cx - tx) * (zz / z)}px,${cy - (cy - ty) * (zz / z)}px) scale(${zz})`;

      // line kick (little camera nudge every time a new line starts)
      let kick = 0;
      for (let l = 0; l < lines.length; l++) { const d = t - lines[l].ts; if (d >= 0 && d < 1) kick += Math.exp(-d / 0.22) * (l % 2 ? 1 : -1); }
      const ry = CAM.tilt.y * (0.6 * Math.sin(t * 0.55) + 0.4 * noise1(t * 0.7, 1)) + kick * CAM.kick * 0.5;
      const rx = CAM.tilt.x * (0.6 * Math.sin(t * 0.43 + 1) + 0.4 * noise1(t * 0.6, 2));
      const rz = CAM.tilt.z * (0.5 * Math.sin(t * 0.31 + 2) + 0.5 * noise1(t * 0.5, 3)) + kick * CAM.kick * 0.35;
      const dx = CAM.drift * K * noise1(t * 0.8, 4) + CAM.shake * K * noise1(t * 9, 7);
      const dy = CAM.drift * K * noise1(t * 0.7, 5) + CAM.shake * K * noise1(t * 11, 8);
      camEl.style.transform = `translate3d(${dx}px,${dy}px,0) rotateY(${ry}deg) rotateX(${rx}deg) rotateZ(${rz}deg)`;

      // motion blur from camera velocity
      const vx = (camT.tx[i + 1] - camT.tx[i - 1]) / (2 * DT), vy = (camT.ty[i + 1] - camT.ty[i - 1]) / (2 * DT);
      const mbx = Math.min(14 * K, Math.abs(vx) * 0.003 * FX.mb), mby = Math.min(22 * K, Math.abs(vy) * 0.008 * FX.mb);

      // glitch bursts
      const gl = evs.find((e) => e.type === 'glitch' && t >= e.t && t < e.t + e.dur);
      let amt = 0;
      if (gl) { amt = Math.sin(((t - gl.t) / gl.dur) * Math.PI); }
      const off = amt * 9 * K * (0.5 + rand(Math.floor(t * 30)));
      world.style.textShadow = amt > 0.02 ? `${off}px 0 rgba(255,20,60,.85),${-off}px 0 rgba(0,200,255,.8)` : 'none';
      blurEl.setAttribute('stdDeviation', `${(mbx + amt * 6 * K).toFixed(2)} ${mby.toFixed(2)}`);
      for (let s = 0; s < 5; s++) {
        const el = stage.querySelector('#lcv-st' + s);
        const seed = Math.floor(t * 24) * 5 + s;
        if (amt > 0.05 && rand(seed) > 0.35) {
          el.style.opacity = (0.35 + 0.5 * rand(seed + 9)) * amt;
          el.style.top = rand(seed + 3) * H + 'px';
          el.style.height = 4 + rand(seed + 5) * 26 * K + 'px';
          el.style.transform = `translateX(${(rand(seed + 7) - 0.5) * 200 * K}px)`;
          el.style.background = rand(seed + 11) > 0.5 ? accent : '#2f6bff';
        } else el.style.opacity = 0;
      }

      // bugs / leds
      bugs.forEach((b, n) => {
        const el = stage.querySelector('#lcv-bug' + n);
        if (t >= b.t && t < b.t + b.dur) {
          const u = (t - b.t) / b.dur;
          const [x0, y0] = b.from || [0.1, 0.8], [x1, y1] = b.to || [0.9, 0.2];
          const px = lerp(x0, x1, u) * W + Math.sin(u * 14) * 18 * K, py = lerp(y0, y1, u) * H + Math.cos(u * 11) * 12 * K;
          const ang = Math.atan2((y1 - y0) * H, (x1 - x0) * W) * 180 / Math.PI + 90;
          el.style.opacity = Math.min(1, u * 8, (1 - u) * 8);
          el.style.left = px - 150 * K + 'px'; el.style.top = py - 210 * K + 'px';
          el.style.transform = `rotate(${ang}deg) rotateX(35deg)`;
          el.innerHTML = bugSVG(t, accent);
        } else el.style.opacity = 0;
      });
      leds.forEach((b, n) => {
        const el = stage.querySelector('#lcv-led' + n);
        const on = t >= b.t && t < b.t + b.dur;
        el.style.opacity = on ? 0.9 : 0;
        el.style.left = (b.x == null ? 0.42 : b.x) * W + 'px';
        el.style.top = (b.y == null ? 0.1 : b.y) * H + 'px';
      });

      // background fx
      if (floor) floor.style.backgroundPosition = `0 ${((t * 90 * K) % (120 * K)).toFixed(1)}px`;
      if (rainCtx) drawRain(t);
      if (FX.crt) {
        roll.style.top = ((t * 0.09) % 1.3 - 0.15) * H + 'px';
        fw.style.opacity = 1 - (FX.flicker || 0) * (0.5 + 0.5 * Math.sin(t * 47) * (0.5 + rand(Math.floor(t * 24))));
      }
    }

    return { renderFrame, info: { cw, zf, zo, worldW, worldH, layout: LAY } };
  }

  return { create };
});
