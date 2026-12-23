// The motion on every page, and the few buttons that change what a page shows.
// Without this file, or with Reduce Motion on, every page is complete and still.
class Site {
off = [];
ease = 'cubic-bezier(.2,.8,.2,1)';

constructor(el) {
  this.el = el;
  this.mq = matchMedia('(prefers-reduced-motion: reduce)');
  this.mq.addEventListener('change', () => { this.stop(); this.start(); });
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-do]'); if (b) this[b.dataset.do](); if (e.target.closest('.sheet a')) this.menu(false); });
  this.start();
  // Links from another page to a scene of the moving homepage land on that scene.
  if (location.hash && this.on) this.land();
}
land() { const go = () => { if (!this.jump?.()) document.getElementById(location.hash.slice(1))?.scrollIntoView(); }; go(); addEventListener('load', go, { once: true }); }

// Still with Reduce Motion on, and still where a whole page is laid out at once.
start() {
  if (!this.el || this.mq.matches || innerHeight > 2200) return;
  this.on = true;
  // The opening waits a moment for the typeface, so the headline never changes shape mid-move.
  const first = scrollY > 200 ? [] : this.$('[data-in],.film,.flow');
  const show = () => first.splice(0).forEach((el) => { el.style.opacity = ''; });
  first.forEach((el) => { el.style.opacity = 0; }); this.off.push(show);
  let begun = false; const begin = () => { if (begun || !this.on) return; begun = true; show(); this.opening(); };
  document.fonts.load('600 40px "Bricolage Grotesque"', 'Cut').then(begin, begin); this.after(900, begin);
  this.scroll();
}
stop() {
  this.on = false;
  this.off.splice(0).forEach((f) => f());
}

$(s, r) { return [...(r || this.el).querySelectorAll(s)]; }
anim(el, frames, o) {
  if (!el || !this.on) return;
  const a = el.animate(frames, { duration: 900, easing: this.ease, fill: 'backwards', ...o });
  this.off.push(() => a.cancel());
  return a;
}
rise(el, delay = 0, y = 28) { return this.anim(el, [{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'none' }], { delay }); }
after(ms, f) { const t = setTimeout(() => this.on && f(), ms); this.off.push(() => clearTimeout(t)); }
frame(f) { let id = requestAnimationFrame(function go(t) { if (f(t) !== false) id = requestAnimationFrame(go); }); const end = () => cancelAnimationFrame(id); this.off.push(end); return end; }
words(el) { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n, last; while ((n = w.nextNode())) if (n.nodeValue.trim()) last = n; return last; }
roll(el, from, to, digits, ms, unit = '') {
  if (!el) return;
  const put = (v) => { const n = this.words(el); if (n) n.nodeValue = v.toFixed(digits) + unit; };
  if (!this.on) return put(to);
  el.rollEnd?.();
  let t0; const end = this.frame((t) => { t0 ??= t; const p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 4); put(from + (to - from) * e); return p < 1; });
  const settle = () => put(to); this.off.push(settle);
  el.rollEnd = end;
}

opening() {
  if (scrollY > 200) return;
  this.$('[data-in]').forEach((el) => this.rise(el, +el.dataset.in));
  const [gap] = this.$('.gap');
  if (gap) {
    const wide = getComputedStyle(gap).getPropertyValue('--open');
    this.anim(gap, [{ width: wide }, { width: wide, offset: 0.6, easing: 'cubic-bezier(.7,0,.15,1)' }, { width: '0em' }], { duration: 1900, easing: 'linear' });
    this.$('b', gap).forEach((d, i) => this.anim(d, [{ scale: 0, easing: 'cubic-bezier(.3,1.6,.5,1)' }, { scale: 1, offset: 0.25 }, { scale: 1, offset: 0.78, easing: 'ease-in' }, { scale: 0 }], { duration: 1250, delay: 150 + i * 90, easing: 'linear' }));
  }
  const box = this.$('.stage').find((e) => e.offsetParent), [phone] = box ? this.$('.phone', box) : [];
  if (phone) {
    this.anim(phone, [{ opacity: 0, transform: 'perspective(1400px) translateY(120px) rotateX(16deg) scale(.94)' }, { opacity: 1, transform: 'perspective(1400px) translateY(0) rotateX(0) scale(1)' }], { duration: 1400, delay: 700 });
    this.anim(this.$('.lane.l', box)[0], [{ clipPath: 'inset(0 0 0 100%)', transform: 'scaleY(.1)' }, { clipPath: 'inset(0 0 0 0)', transform: 'none' }], { duration: 1500, delay: 1150 });
    this.anim(this.$('.lane.r', box)[0], [{ clipPath: 'inset(0 100% 0 0)', transform: 'scaleY(.1)' }, { clipPath: 'inset(0 0 0 0)', transform: 'none' }], { duration: 1500, delay: 1350 });
    this.rise(this.$('.tag.a', box)[0], 1300, 14); this.rise(this.$('.tag.b', box)[0], 1500, 14);
    const b = this.$('.tag.b b', box)[0];
    this.after(1500, () => this.roll(b, 29.6, 20.4, 1, 1500, 's'));
  }
  this.join(1000, this.$('.mark-cut')[0]);
}
// The logo's silence closes up.
join(delay, svg) {
  if (!svg) return;
  const o = { duration: 1300, delay, easing: 'cubic-bezier(.7,0,.15,1)' };
  this.anim(this.$('.ml', svg)[0], [{ transform: 'translateX(0)' }, { transform: 'translateX(73px)' }], o);
  this.anim(this.$('.mr', svg)[0], [{ transform: 'translateX(0)' }, { transform: 'translateX(-73px)' }], o);
  this.anim(this.$('.md', svg)[0], [{ opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0, offset: 0.65 }, { opacity: 0 }], { ...o, easing: 'linear' });
}

// ---- Scrolling. One damped value follows the page, and every scene below is a pure function of it,
// so each one stops when you stop and runs backwards when you scroll back up.
put(el, prop, v) { el.style.setProperty(prop, v); (this.touched ??= new Map()).set(el, (this.touched.get(el) || new Set()).add(prop)); }
top(el) { let y = 0; for (; el; el = el.offsetParent) y += el.offsetTop; return y; }
// range() gives the first and last scroll position of the scene, draw(p) paints it for p from 0 to 1.
scene(range, draw) { this.scenes.push({ range, draw, p: -1 }); }
// How far a scene has run once it is held in place: 0 when it sticks, 1 after one more screen of scrolling.
passing(el, from, to) { const y = this.top(el); return [y - innerHeight * from, y - innerHeight * to]; }

scroll() {
  this.scenes = []; this.el.classList.add('live'); const narrow = () => this.el.classList.toggle('narrow', innerWidth < 900 || innerWidth / innerHeight < 1.2); narrow();
  if (innerHeight < 560) this.el.classList.add('short');
  this.journey(); this.cards(); this.focus(); this.finale(); this.reveals(); this.contents();
  const runs = this.$('.lane .run').flatMap((e) => e.getAnimations()); runs.forEach((a) => { a.currentTime = 34000 * 50; });
  let y = scrollY, last = 0, id = 0, speed = 0;
  const measure = () => {
    const end = document.documentElement.scrollHeight - innerHeight;
    narrow(); this.scenes.forEach((s) => { const [a, b] = s.range(); s.b = Math.min(b, end); s.a = Math.min(a, s.b - 1); s.p = -1; });
    wake();
  };
  const tick = (t) => {
    const dt = Math.min(50, last ? t - last : 16), before = y; last = t;
    y += (scrollY - y) * (1 - Math.exp(-dt / 85)); if (Math.abs(scrollY - y) < 0.4) y = scrollY;
    this.scenes.forEach((s) => { const p = Math.max(0, Math.min(1, (y - s.a) / (s.b - s.a))); if (p !== s.p) { s.p = p; s.draw(p); } });
    speed += ((y - before) / dt - speed) * 0.15; if (Math.abs(speed) < 0.01) speed = 0;
    runs.forEach((a) => { a.playbackRate = 1 + Math.max(-14, Math.min(14, speed * 7)); });
    id = y !== scrollY || speed ? requestAnimationFrame(tick) : 0; if (!id) last = 0;
  };
  const wake = () => { if (!id) id = requestAnimationFrame(tick); };
  const size = new ResizeObserver(measure); size.observe(this.el);
  addEventListener('scroll', wake, { passive: true }); addEventListener('resize', measure);
  measure();
  this.off.push(() => {
    cancelAnimationFrame(id); size.disconnect(); removeEventListener('scroll', wake); removeEventListener('resize', measure);
    runs.forEach((a) => { a.playbackRate = 1; }); this.el.classList.remove('live', 'short', 'narrow'); this.scenes = [];
    this.touched?.forEach((props, el) => props.forEach((k) => el.style.removeProperty(k))); this.touched = null;
    this.$('.said').forEach((b) => b.classList.remove('said'));
  });
}
part(p, a, b) { return Math.max(0, Math.min(1, (p - a) / (b - a))); }
out(p) { return 1 - Math.pow(1 - p, 3); }
// key(s, [at, value], ...) reads a value off a list of moments, easing in and out of each one.
key(s, ...k) {
  if (s <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (s < k[i][0]) { const [a, v] = k[i - 1], [b, w] = k[i], p = (s - a) / (b - a); return v + (w - v) * p * p * (3 - 2 * p); }
  return k[k.length - 1][1];
}

// Real frames of the take on one sheet, drawn one at a time: scrolling picks the frame, so the scrollbar plays the video.
reel(el) {
  const sheet = el?.previousElementSibling, pen = el?.getContext('2d'); if (!pen) return () => {};
  const { width: w, height: h } = el, cols = 8, n = 48; let want = 0, was = -1;
  if (!sheet.src) sheet.src = sheet.dataset.src;
  const draw = () => { if (want === was || !sheet.complete || !sheet.naturalWidth) return; was = want; pen.drawImage(sheet, (want % cols) * w, Math.floor(want / cols) * h, w, h, 0, 0, w, h); };
  sheet.addEventListener('load', draw); this.off.push(() => sheet.removeEventListener('load', draw));
  return (p) => { want = Math.max(0, Math.min(n - 1, Math.floor(p * n))); draw(); };
}

// One held screen, and one phone carried through all of it. The camera moves in on the video until it fills
// the screen, the silences are cut there, then it pulls back out and takes the phone on to the next scene.
// Every number below is a moment in the scene, counted in screens of scrolling.
journey() {
  const [film] = this.$('.film'); if (!film || !film.offsetParent) return;
  const one = (s) => this.$(s, film)[0], [stage, rig, phone, win, tl, night, bar] = [one('.stage'), one('.rig'), one('.rig .phone'), one('.win'), one('.line'), one('.night'), this.$('header')[0]];
  const [amb, scrim, title, count, note, ln, script, subs, tp, raw, play] = ['.amb', '.scrim', '.big-t', '.count', '.note', '.ln', '.say', '.subs', '.tp', '.reel.raw', '.reel.play'].map(one);
  const toRaw = this.reel(raw), toPlay = this.reel(play), pw = this.$('.pw i', phone), words = [this.$('.script b', script), this.$('b', tp)];
  const lanes = this.$('.lane', film), tags = this.$('.tag', film), num = this.words(count), red = one('.note em'), lead = this.words(one('.note span'));
  const bars = this.$('i', ln), steps = []; let loud = 0, total = 0, quiet = 0;
  bars.forEach((b, i) => {
    const q = b.classList.contains('q'), last = steps[steps.length - 1];
    if (q) quiet++;
    if (q && last?.q) return last.bars.push(b);
    steps.push({ q, bars: [b], i, x: loud, at: total, size: q ? 4 : 1 }); total += q ? 4 : 1; if (!q) loud++;
  });
  const rows = this.$('.row', night), caps = this.$('.r1 span', night), nt = [one('.night .h2'), one('.night .lead')];
  // A phone's browser bar slides away as you scroll. vh is the screen without the bar, sv is the part always in view.
  const END = 9.4; let m;
  const size = () => {
    const vw = this.el.offsetWidth, vh = stage.offsetHeight, sv = (film.offsetHeight - vh) / END, narrow = this.el.classList.contains('narrow'), h = phone.offsetHeight, w = phone.offsetWidth, top = bar.offsetHeight;
    const ww = win.offsetWidth, wh = win.offsetHeight, off = win.offsetTop + phone.clientTop + wh / 2 - h / 2;
    const cy = top + (sv - top - h) / 2 + h / 2 - (narrow ? 30 : 0), kz = narrow ? Math.max(vw / ww, vh / wh) * 1.01 : ((vh - top) * 0.92) / wh;
    const row = rows[0], tr = new DOMMatrix(getComputedStyle(row).transform).e;
    m = { vw, vh, sv, narrow, h, w, cy, kz, off, zy: (narrow ? vh / 2 : top + (vh - top) / 2) - off * kz, side: Math.min(vw * 0.25, 340), bar: bars[0].offsetWidth || m?.bar || 14, wide: 0, caps: caps.map((c) => [c.offsetLeft, c.offsetLeft + c.offsetWidth]), row: row.offsetLeft + tr, mid: one('.night .tl').offsetWidth / 2, r: parseFloat(getComputedStyle(phone).borderRadius) };
  };
  const range = () => { this.put(ln, '--w', innerWidth < 900 ? '9px' : '15px'); steps.forEach((t) => { t.e = null; }); bars.forEach((b) => b.style.removeProperty('width')); size(); const a = this.top(film); return [a - m.sv, a + m.sv * END]; };
  this.scene(range, (p) => {
    const s = -1 + p * (END + 1), K = (...k) => this.key(s, ...k), { narrow, vw, vh, sv } = m, put = (e, o, y = 0, x = 0) => { this.put(e, 'opacity', o); this.put(e, 'visibility', o > 0.001 ? 'visible' : 'hidden'); this.put(e, 'transform', `translate(${x}px, ${y}px)`); };
    // the phone
    const low = narrow ? 0.98 : 1, park = narrow ? sv * 0.27 : 0;
    const k = K([-0.8, 0.86], [0, 1], [0.3, 1], [1.05, m.kz], [4.15, m.kz], [4.95, low], [7.3, low], [8, low * 1.15]);
    const x = narrow ? 0 : K([4.15, 0], [4.95, m.side], [5.95, m.side], [6.55, -m.side]);
    const y = K([0.3, m.cy], [1.05, m.zy], [4.15, m.zy], [4.95, m.cy + park]);
    const tilt = narrow ? 0 : K([4.15, 0], [4.6, -9], [5.2, 0], [5.95, 0], [6.25, 12], [6.6, 0]);
    this.put(rig, 'transform', `translate(${x}px, ${y - m.h / 2}px) scale(${k}) perspective(1600px) rotateY(${tilt}deg)`);
    this.put(phone, '--ui', K([0.3, 1], [0.75, 0], [4.35, 0], [4.8, 1]));
    // light and dark
    // The room goes dark from the phone outwards, and light again back into it.
    const frame = (c) => { const hw = (m.w * k) / 2, hh = (m.h * k) / 2, cx = vw / 2 + x; return c < 0.001 ? 'none' : `inset(${Math.max(0, (y - hh) * c)}px ${Math.max(0, (vw - cx - hw) * c)}px ${Math.max(0, (vh - y - hh) * c)}px ${Math.max(0, (cx - hw) * c)}px round ${m.r * k * c}px)`; };
    const dark = K([0.3, 0], [0.95, 1], [4.2, 1], [4.85, 0]); this.put(amb, 'clip-path', frame(1 - dark)); this.put(amb, 'visibility', dark ? 'visible' : 'hidden');
    this.put(rig, 'will-change', (s > 0.3 && s < 1.05) || (s > 4.15 && s < 4.95) || (s > 5.95 && s < 6.6) ? 'transform' : 'auto');
    this.put(scrim, 'opacity', K([0.6, 0], [1, 0.62], [1.45, 0.62], [1.7, narrow ? 0.42 : 0.12], [3.95, narrow ? 0.42 : 0.12], [4.3, 0]));
    // sound runs in on the left and comes out clean on the right
    lanes.forEach((l, i) => { const o = K([0.3, 1], [0.8, 0]); this.put(l, 'opacity', o); this.put(l, 'transform', `translateX(${(1 - o) * (i ? 1 : -1) * vw * 0.3}px) scaleY(${1 + (1 - o) * 0.8})`); });
    tags.forEach((t, i) => put(t, K([0.2, 1], [0.6, 0]), 0, (1 - K([0.2, 1], [0.6, 0])) * (i ? 160 : -160)));
    put(title, K([0.7, 0], [1, 1], [1.4, 1], [1.62, 0]), K([0.7, 90], [1.05, 0], [1.35, 0], [1.65, -110]));
    // the cut: the timeline runs left under a fixed playhead, and each silence closes when it gets there
    const at = this.part(s, 1.85, 3.8) * total; let run = 0, gone = 0, i = 0;
    steps.forEach((t) => {
      const d = Math.max(0, Math.min(1, (at - t.at) / t.size)); if (d > 0) { i = t.i + d * t.bars.length; run = t.x + (t.q ? 0 : d); }
      if (t.q) { const e = this.out(d); gone += e * t.bars.length; if (t.e !== e) { t.e = e; t.bars.forEach((b) => { this.put(b, 'width', `${(1 - e) * m.bar}px`); this.put(b, 'opacity', 1 - e); }); } }
    });
    this.put(ln, 'transform', `translateX(${-run * m.bar}px)`);
    const len = (29.6 - (9.2 * gone) / quiet).toFixed(1), done = s >= 3.79; if (num.nodeValue !== len) num.nodeValue = len;
    if (done !== m.done) { m.done = done; red.textContent = done ? '9.2 of silence gone.' : '9.2 of them are silence.'; lead.nodeValue = done ? 'seconds. ' : 'seconds, and '; }
    const cut = K([1.55, 0], [1.85, 1], [4.05, 1], [4.3, 0]), rise = K([1.55, 70], [1.85, 0], [4.05, 0], [4.35, -90]);
    put(count, cut, rise); put(note, cut, rise * 1.35); put(tl, cut, rise * 0.8);
    // what the phone is playing
    this.put(raw, 'opacity', K([1.02, 0], [1.2, 1], [3.8, 1], [3.86, 0], [4.7, 0], [4.9, 1], [6.1, 1], [6.3, 0]));
    toRaw(s < 4.4 ? i / bars.length : 0.12 + this.part(s, 4.7, 6.2) * 0.4);
    const at2 = K([-0.6, 0], [1, 0.3], [3.8, 0.3], [5, 0.5], [6.1, 0.42], [7.4, 0.999]); toPlay(at2);
    const heard = ((3 + at2 * 7.5) / 20.4) * pw.length; pw.forEach((b, n) => b.classList.toggle('p', n < heard));
    // reading a script, then subtitles
    put(script, K([4.75, 0], [5.1, 1], [5.9, 1], [6.15, 0]), K([4.75, 110], [5.1, 0], [5.9, 0], [6.2, -120]));
    this.put(tp, 'opacity', K([4.85, 0], [5.05, 1], [5.95, 1], [6.1, 0]));
    const said = this.part(s, 5.05, 5.8); words.forEach((w) => w.forEach((b, n) => b.classList.toggle('said', n < said * w.length)));
    put(subs, K([6.4, 0], [6.78, 1], [7.35, 1], [7.6, 0]), K([6.4, 110], [6.78, 0], [7.35, 0], [7.65, -70]));
    // the timeline opens out of the phone until it is the whole screen
    const open = K([7.3, 0], [8, 1]), show = s > 7.3; this.put(night, 'visibility', show ? 'visible' : 'hidden');
    if (show) {
      this.put(night, 'clip-path', frame(1 - open));
      this.put(night, 'opacity', this.part(s, 7.3, 7.42));
      nt.forEach((e, n) => { const q = this.key(s, [7.65 + n * 0.08, 0], [8.05 + n * 0.08, 1]); this.put(e, 'opacity', q); this.put(e, 'transform', `translateY(${(1 - q) * 60}px)`); });
      const slide = 560 - this.part(s, 7.5, END) * 1080; rows.forEach((e) => this.put(e, 'translate', `${slide.toFixed(1)}px 0`));
      const here = m.mid - m.row - slide; caps.forEach((c2, n) => c2.classList.toggle('on', m.caps[n][0] - 3 <= here && m.caps[n][1] + 3 > here));
    }
    this.dim('film', (s > 0.86 && s < 4.36) || s > 7.93);
  });
  // The bar goes back to light once the dark screen has scrolled out from under it.
  this.scene(() => { const y = this.top(film) + film.offsetHeight - 44; return [y - 1, y]; }, (p) => this.dim('past', p === 1));
  const at = (hash) => ({ '#how': 1.15, '#features': 5.1 })[hash], y = (n) => this.top(film) + m.sv * n;
  const go = (e) => { const n = at(e.target.closest?.('a[href]')?.getAttribute('href')); if (n === undefined || !this.on) return; e.preventDefault(); size(); this.glide(y(n), Math.min(3200, 900 + Math.abs(scrollY - y(n)) * 0.9)); };
  this.jump = () => { const n = at(location.hash); if (n === undefined) return false; size(); scrollTo(0, y(n)); return true; };
  this.el.addEventListener('click', go);
  this.off.push(() => { this.el.removeEventListener('click', go); bar.classList.remove('dark'); this.dims = {}; });
}
dim(k, v) { (this.dims ??= {})[k] = v; const [bar] = this.$('header'); bar.classList.toggle('dark', !!(this.dims.film && !this.dims.past)); bar.classList.toggle('red', !!this.dims.red); }
// Buttons move the page itself, so what they show and where you are never disagree. Touching the page takes over.
glide(to, ms) {
  this.glideEnd?.(); const from = scrollY; let t0;
  const end = this.frame((t) => { t0 ??= t; const p = Math.min(1, (t - t0) / ms), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(2 - 2 * p, 2) / 2; scrollTo(0, from + (to - from) * e); if (p === 1) stop(); return p < 1; });
  const stop = () => { end(); ['wheel', 'touchstart', 'pointerdown'].forEach((k) => removeEventListener(k, stop)); };
  ['wheel', 'touchstart', 'pointerdown'].forEach((k) => addEventListener(k, stop, { passive: true })); this.glideEnd = stop; this.off.push(stop);
}
// The line you are on is in ink. The ones before and after wait in grey.
focus() {
  this.$('.more li').forEach((li) => this.scene(() => this.passing(li, 1, 0.1), (p) => { const d = Math.abs(p - 0.5) * 2; this.put(li, 'opacity', this.key(d, [0.3, 1], [0.75, 0.25])); this.put(li, 'transform', `translateX(${this.key(d, [0.3, 0], [0.9, innerWidth < 900 ? 0 : 28])}px)`); }));
}
cards() {
  this.$('.slots i').forEach((s, n) => this.scene(() => this.passing(s, 0.98 - (n % 8) * 0.015, 0.74 - (n % 8) * 0.015), (p) => this.put(s, 'clip-path', p < 1 ? `inset(0 ${(1 - this.out(p)) * 100}% 0 0 round 10px)` : 'none')));
  const [box] = this.$('.streak');
  if (box) {
    const bars = this.$('.week i', box), n = this.words(this.$('strong', box)[0]);
    this.scene(() => this.passing(box, 0.9, 0.42), (p) => { n.nodeValue = Math.round(1 + p * 11); bars.forEach((b, i) => this.put(b, 'transform', `scaleY(${this.out(this.part(p, i * 0.11, i * 0.11 + 0.34))})`)); });
    this.off.push(() => { n.nodeValue = '12'; });
  }
  this.$('.price .ticks path').forEach((s, n) => this.scene(() => this.passing(s.closest('li'), 0.9 - n * 0.02, 0.72 - n * 0.02), (p) => this.put(s, 'stroke-dashoffset', 1 - p)));
  const [price] = this.$('.price .num'); if (price) this.scene(() => this.passing(price, 0.98, 0.5), (p) => { this.put(price, 'opacity', this.part(p, 0, 0.5)); this.put(price, 'transform', `scale(${0.72 + 0.28 * this.out(p)})`); });
}
// The page ends as close as it can get to one red dot of the logo, then pulls back until it is the logo.
finale() {
  const [box] = this.$('.finale'); if (!box || !box.offsetParent) return;
  const one = (q) => this.$(q, box)[0], svg = one('svg'), pane = one('.pane'), text = this.$('[data-f]', box);
  this.scene(() => { const a = this.top(box); return [a - pane.offsetHeight, a + box.offsetHeight - pane.offsetHeight]; }, (p) => {
    const vh = pane.offsetHeight, vw = this.el.offsetWidth, s = p * (box.offsetHeight / vh) - 1, e = this.key(s, [0.05, 0], [1.25, 1]);
    const end = (420 * vw) / Math.min(300, vw * 0.5), start = (27 * vw) / Math.hypot(vw, vh), w = start * Math.pow(end / start, e), h = (w * vh) / vw;
    svg.setAttribute('viewBox', `${210 - w / 2} ${166.5 - h * (0.5 - 0.17 * e)} ${w} ${h}`);
    const o = 1 - this.out(this.part(s, -0.9, -0.1)); this.put(pane, 'clip-path', o > 0.001 ? `inset(0 ${o * 12}% round ${o * 80}px)` : 'none');
    this.dim('red', s > -0.05 && w * 0.5 < 15 * 1.6 * (vw / Math.hypot(vw, vh)) * (vh > vw ? 2 : 1.6));
    text.forEach((t, i) => { const q = this.key(s, [0.95 + i * 0.08, 0], [1.3 + i * 0.08, 1]); this.put(t, 'opacity', q); this.put(t, 'visibility', q ? 'visible' : 'hidden'); this.put(t, 'transform', `translateY(${(1 - q) * 70}px)`); });
  });
}
reveals() {
  this.$('[data-m]').forEach((el) => { if (!el.offsetParent || el.matches('li')) return; const i = +el.dataset.m || 0, y = el.matches('.card') ? 150 : 90, z = el.matches('.card') ? 0.12 : 0.08;
    this.scene(() => this.passing(el, 0.98 - i * 0.05, 0.68 - i * 0.05), (p) => { const e = this.out(p); this.put(el, 'opacity', e); this.put(el, 'transform', e < 1 ? `translateY(${(1 - e) * y}px) scale(${1 - (1 - e) * z})` : 'none'); }); });
}
// The privacy page's contents follow along with the section you are reading.
contents() {
  const links = this.$('.toc a'), parts = this.$('.pol section'); if (!links.length) return;
  let tops = [];
  this.scene(() => { tops = parts.map((s) => this.top(s)); return [0, 1e9]; }, () => {
    const y = scrollY + innerHeight * 0.35; let k = 0; tops.forEach((t, i) => { if (t <= y) k = i; }); if (scrollY + innerHeight > document.documentElement.scrollHeight - 4) k = tops.length - 1;
    links.forEach((a, i) => a.classList.toggle('here', i === k)); });
  this.off.push(() => links.forEach((a) => a.classList.remove('here')));
}

// ---- Buttons
menu(open) { this.$('.sheet')[0].classList.toggle('open', open); this.$('.burger')[0].setAttribute('aria-expanded', open); }
toggleMenu() { this.menu(!this.$('.sheet')[0].classList.contains('open')); }
press(box, second) { this.$('.seg button', box).forEach((b, i) => b.setAttribute('aria-pressed', !!i === second)); }
show(cut) {
  const [box] = this.$('.demo'); box.classList.toggle('cut', cut); this.press(box, cut);
  this.$('.num', box)[0].textContent = cut ? '20.4' : '29.6';
  this.$('.read p', box)[0].innerHTML = cut ? 'seconds. <em>9.2 of silence gone.</em>' : 'seconds, and <em>9.2 of them are silence.</em>';
}
showRaw() { this.show(false); }
showCut() { this.show(true); }
replay() { this.show(!this.$('.demo')[0].classList.contains('cut')); }
bill(monthly) {
  const [box] = this.$('.price'), [num] = this.$('.num', box); this.press(box, monthly);
  this.$('.bill', box)[0].textContent = monthly ? 'Billed monthly. Cancel any time.' : '$379.99 billed once a year';
  this.$('#get-pro')[0].href = monthly ? 'account.html?plan=monthly' : 'account.html';
  this.roll(num, parseFloat(this.words(num).nodeValue), monthly ? 49.99 : 31.67, 2, 700);
}
showYear() { this.bill(false); }
showMonth() { this.bill(true); }
}
new Site(document.querySelector('.s'));
