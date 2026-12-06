/**
 * PLAYGROUND.JS — Interactive experiments & mini tools
 */
function initPlayground() {
  initGradientTool();
  initColorPalette();
  initTypingTest();
  initShadowTool();
  initClock();
  initQuoteTool();
}

/* ── Gradient Generator ───────────────────────────────────── */
function initGradientTool() {
  const c1 = document.getElementById('grad-color1');
  const c2 = document.getElementById('grad-color2');
  const c3 = document.getElementById('grad-color3');
  const angleEl = document.getElementById('grad-angle');
  const preview  = document.getElementById('grad-preview');
  const output   = document.getElementById('grad-output');
  const copyBtn  = document.getElementById('grad-copy');
  if (!preview) return;

  function update() {
    const angle = angleEl ? angleEl.value : 135;
    const v1 = c1 ? c1.value : '#6d28d9';
    const v2 = c2 ? c2.value : '#4f46e5';
    const v3 = c3 ? c3.value : '#06b6d4';
    const css = `linear-gradient(${angle}deg, ${v1}, ${v2}, ${v3})`;
    preview.style.background = css;
    if (output) output.textContent = `background: ${css};`;
  }

  [c1,c2,c3,angleEl].forEach(el => el && el.addEventListener('input', update));
  if (copyBtn && output) copyBtn.addEventListener('click', () => copyToClipboard(output.textContent, 'CSS copied!'));
  update();
}

/* ── Color Palette Generator ──────────────────────────────── */
function initColorPalette() {
  const btn = document.getElementById('palette-generate');
  const container = document.getElementById('palette-output');
  if (!btn || !container) return;

  btn.addEventListener('click', generatePalette);
  generatePalette();

  function generatePalette() {
    const hue = Math.floor(Math.random() * 360);
    const shades = [95, 85, 70, 55, 45, 35, 25, 15];
    container.innerHTML = shades.map(l => {
      const hex = hslToHex(hue, 60, l);
      return `<div class="palette-swatch" title="${hex}"
        style="flex:1;height:60px;background:${hex};cursor:pointer;transition:transform .2s;border-radius:6px"
        onclick="copyToClipboard('${hex}','${hex} copied!')"
        onmouseenter="this.style.transform='scaleY(1.1)'"
        onmouseleave="this.style.transform='scaleY(1)'"
      ><div style="text-align:center;padding-top:36px;font-size:10px;font-family:monospace;opacity:.7">${hex}</div></div>`;
    }).join('');
  }

  function hslToHex(h, s, l) {
    s /= 100; l /= 100;
    const a = s * Math.min(l, 1-l);
    const f = n => { const k=(n+h/30)%12; const c=l-a*Math.max(-1,Math.min(k-3,9-k,1)); return Math.round(255*c).toString(16).padStart(2,'0'); };
    return `#${f(0)}${f(8)}${f(4)}`;
  }
}

/* ── CSS Shadow Generator ─────────────────────────────────── */
function initShadowTool() {
  const inputs = { x:'shadow-x', y:'shadow-y', blur:'shadow-blur', spread:'shadow-spread', color:'shadow-color', opacity:'shadow-opacity' };
  const preview = document.getElementById('shadow-preview');
  const output  = document.getElementById('shadow-output');
  const copyBtn = document.getElementById('shadow-copy');
  if (!preview) return;

  function update() {
    const x       = document.getElementById(inputs.x)?.value || 0;
    const y       = document.getElementById(inputs.y)?.value || 8;
    const blur    = document.getElementById(inputs.blur)?.value || 24;
    const spread  = document.getElementById(inputs.spread)?.value || 0;
    const color   = document.getElementById(inputs.color)?.value || '#6d28d9';
    const opacity = document.getElementById(inputs.opacity)?.value || 40;
    const rgba    = hexToRgba(color, opacity / 100);
    const css     = `${x}px ${y}px ${blur}px ${spread}px ${rgba}`;
    preview.style.boxShadow = css;
    if (output) output.textContent = `box-shadow: ${css};`;
  }
  Object.values(inputs).forEach(id => { const el = document.getElementById(id); if (el) el.addEventListener('input', update); });
  if (copyBtn && output) copyBtn.addEventListener('click', () => copyToClipboard(output.textContent, 'CSS copied!'));
  update();
}

function hexToRgba(hex, a) {
  const r = parseInt(hex.slice(1,3),16);
  const g = parseInt(hex.slice(3,5),16);
  const b = parseInt(hex.slice(5,7),16);
  return `rgba(${r},${g},${b},${a.toFixed(2)})`;
}

/* ── Typing Speed Test ────────────────────────────────────── */
function initTypingTest() {
  const textEl  = document.getElementById('typing-text');
  const inputEl = document.getElementById('typing-input');
  const wpmEl   = document.getElementById('typing-wpm');
  const accEl   = document.getElementById('typing-accuracy');
  const timeEl  = document.getElementById('typing-time');
  const resetBtn= document.getElementById('typing-reset');
  if (!textEl || !inputEl) return;

  const sentences = [
    'The quick brown fox jumps over the lazy dog.',
    'Learning to code opens a world of creative possibilities.',
    'Great software is built with patience, curiosity, and care.',
    'Technology is best when it brings people together.',
    'Every expert was once a beginner with a willingness to learn.',
  ];

  let start = null, timer = null, currentSentence = '';

  function reset() {
    clearInterval(timer);
    start = null;
    currentSentence = sentences[Math.floor(Math.random() * sentences.length)];
    textEl.innerHTML = currentSentence.split('').map((c,i)=>`<span id="tc${i}">${c==' '?'&nbsp;':c}</span>`).join('');
    inputEl.value = '';
    inputEl.focus();
    if (wpmEl) wpmEl.textContent = '0';
    if (accEl) accEl.textContent = '100%';
    if (timeEl) timeEl.textContent = '0s';
  }

  inputEl.addEventListener('input', () => {
    if (!start) {
      start = Date.now();
      timer = setInterval(() => { if (timeEl) timeEl.textContent = ((Date.now()-start)/1000).toFixed(1)+'s'; }, 100);
    }
    const val = inputEl.value;
    let correct = 0;
    currentSentence.split('').forEach((c,i) => {
      const span = document.getElementById('tc'+i);
      if (!span) return;
      if (val[i] === undefined) { span.style.color = ''; span.style.background = ''; }
      else if (val[i] === c)    { span.style.color = '#10b981'; span.style.background = ''; correct++; }
      else                       { span.style.color = '#ef4444'; span.style.background = 'rgba(239,68,68,0.1)'; }
    });
    if (val.length > 0 && wpmEl) {
      const mins = (Date.now() - start) / 60000;
      wpmEl.textContent = Math.round((val.split(' ').length) / Math.max(mins, 0.001));
    }
    if (val.length > 0 && accEl) {
      accEl.textContent = Math.round((correct / val.length) * 100) + '%';
    }
    if (val === currentSentence) {
      clearInterval(timer);
      showToast('Test complete! 🎉', 'success');
    }
  });

  if (resetBtn) resetBtn.addEventListener('click', reset);
  reset();
}

/* ── Digital Clock ────────────────────────────────────────── */
function initClock() {
  const el = document.getElementById('digital-clock');
  if (!el) return;
  function tick() {
    const now = new Date();
    el.textContent = now.toLocaleTimeString('en-US', { hour12: false, hour:'2-digit', minute:'2-digit', second:'2-digit' });
  }
  tick();
  setInterval(tick, 1000);
}

/* ── Random Quote ─────────────────────────────────────────── */
function initQuoteTool() {
  const quoteEl  = document.getElementById('random-quote');
  const authorEl = document.getElementById('quote-author');
  const btn      = document.getElementById('new-quote');
  if (!quoteEl) return;

  const quotes = [
    { q: 'First, solve the problem. Then, write the code.', a: 'John Johnson' },
    { q: 'Code is like humor. When you have to explain it, it\'s bad.', a: 'Cory House' },
    { q: 'Programs must be written for people to read, and only incidentally for machines to execute.', a: 'Harold Abelson' },
    { q: 'The best way to predict the future is to implement it.', a: 'David Heinemeier Hansson' },
    { q: 'Simplicity is the soul of efficiency.', a: 'Austin Freeman' },
    { q: 'Make it work, make it right, make it fast.', a: 'Kent Beck' },
    { q: 'The function of good software is to make the complex appear to be simple.', a: 'Grady Booch' },
  ];

  let last = -1;
  function show() {
    let i; do { i = Math.floor(Math.random() * quotes.length); } while (i === last);
    last = i;
    quoteEl.style.opacity = '0';
    setTimeout(() => {
      quoteEl.textContent = `"${quotes[i].q}"`;
      if (authorEl) authorEl.textContent = `— ${quotes[i].a}`;
      quoteEl.style.opacity = '1';
    }, 300);
  }
  quoteEl.style.transition = 'opacity .3s';
  if (btn) btn.addEventListener('click', show);
  show();
}
