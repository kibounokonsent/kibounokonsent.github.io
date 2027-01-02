// 効果音はすべてその場で合成（音声素材なし）
export class Sound {
  constructor() { this.on = true; }
  start() { if (this.c) { this.c.resume(); return; } try { this.c = new AudioContext(); this.m = this.c.createGain(); this.m.gain.value = .5; this.m.connect(this.c.destination);
    const n = this.c.sampleRate, b = this.nb = this.c.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; } catch { this.c = null; } }
  async load() { if (!this.c || this.buf) return; this.buf = {}; for (const k of ['bgm', 'boss']) try { this.buf[k] = await this.c.decodeAudioData(await (await fetch(`audio/${k}.mp3`)).arrayBuffer()); } catch (e) { console.warn('music', k, e); } if (this.wantBgm) this.bgm(); }
  play(k, v) { const b = this.buf?.[k]; if (!b) return null; const s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = b; g.gain.value = v; s.connect(g).connect(this.m); s.start(); return { s, g }; }
  fade(x, v, t) { if (!x) return; const T = this.c.currentTime; x.g.gain.cancelScheduledValues(T); x.g.gain.setValueAtTime(x.g.gain.value, T); x.g.gain.linearRampToValueAtTime(v, T + t); }
  // 通常BGM。同じ16小節を3回つないだ音源の2回目だけをループさせ、継ぎ目を消す
  bgm() { this.wantBgm = true; if (this.b) { this.fade(this.b, .42, .3); return; } const b = this.play('bgm', .42); if (!b) return; b.s.loop = true; b.s.loopStart = 32 * 60 / 168; b.s.loopEnd = 64 * 60 / 168; this.b = b; }
  stop() { this.wantBgm = false; for (const k of ['b', 'bs']) { const x = this[k]; if (x) { this.fade(x, 0, .5); x.s.stop(this.c.currentTime + .6); this[k] = null; } } }
  toggle() { this.on = !this.on; if (this.m) this.m.gain.value = this.on ? .5 : 0; return this.on; }
  tone(f, f2, t, v, type = 'sine', at = 0) { if (!this.c) return; const T = this.c.currentTime + at, o = this.c.createOscillator(), g = this.c.createGain(); o.type = type; o.frequency.setValueAtTime(f, T); o.frequency.exponentialRampToValueAtTime(f2, T + t); g.gain.setValueAtTime(v, T); g.gain.exponentialRampToValueAtTime(.001, T + t); o.connect(g).connect(this.m); o.start(T); o.stop(T + t); }
  noise(t, v, f, q = 1, type = 'bandpass', f2 = f) { if (!this.c) return; const T = this.c.currentTime, s = this.c.createBufferSource(), b = this.c.createBiquadFilter(), g = this.c.createGain(); s.buffer = this.nb; s.loop = true; b.type = type; b.frequency.setValueAtTime(f, T); b.frequency.exponentialRampToValueAtTime(f2, T + t); b.Q.value = q; g.gain.setValueAtTime(v, T); g.gain.exponentialRampToValueAtTime(.001, T + t); s.connect(b).connect(g).connect(this.m); s.start(T, Math.random()); s.stop(T + t); }
  lim(k, ms) { const t = performance.now(); if (t - (this['_' + k] || 0) < ms) return true; this['_' + k] = t; }
  // 火・油を出している間の持続音
  jet(k, on) { const j = (this.jets ||= {}); if (!this.c) return; if (on && !j[k]) { const s = this.c.createBufferSource(), b = this.c.createBiquadFilter(), g = this.c.createGain(), T = this.c.currentTime; s.buffer = this.nb; s.loop = true; b.type = k === 'fire' ? 'lowpass' : 'highpass'; b.frequency.value = k === 'fire' ? 720 : 3600; g.gain.setValueAtTime(.001, T); g.gain.linearRampToValueAtTime(k === 'fire' ? .75 : .2, T + .06); s.connect(b).connect(g).connect(this.m); s.start(); j[k] = { s, g }; if (k === 'fire') this.tone(75, 48, .3, .6); } else if (!on && j[k]) { this.fade(j[k], 0, .12); j[k].s.stop(this.c.currentTime + .15); j[k] = null; } }
  pick(n = 0) { if (this.lim('p', 28)) return; const f = 420 + (n % 24) * 32; this.tone(f, f * 1.3, .05, .1, 'triangle'); }
  shot() { this.tone(300, 760, .07, .12, 'triangle'); this.noise(.07, .12, 1400, 1); }
  splat() { if (this.lim('s', 60)) return; this.noise(.12, .55, 900, .7); this.tone(150, 60, .12, .5); }
  gulp() { if (this.lim('g', 45)) return; this.tone(330, 95, .13, .3); this.tone(110, 190, .09, .22, 'sine', .13); }
  launch(b) { this.noise(.13, .7, 1700, .7); this.tone(150, 42, .2, .75); this.noise(.45, .28, 700, .8, 'bandpass', 2600); if (b) this.tone(80, 28, .6, .9); }
  // 閉店前の大一番。オーケストラに切り替える
  hush() { for (const k of ['bs', 'b']) if (this[k]) this.fade(this[k], .06, 1.2); }
  bossOn() { if (this.b) this.fade(this.b, 0, .8); setTimeout(() => { if (this.wantBgm && !this.bs) { this.bs = this.play('boss', .62); if (this.bs) this.bs.s.loop = true; } }, 1500); }
  stomp() { this.tone(62, 24, .55, 1); this.noise(.5, .8, 190, .5, 'lowpass', 60); }
  inhale() { this.noise(2.6, .4, 500, .9, 'bandpass', 2600); this.tone(150, 420, 2.4, .08, 'sawtooth'); }
  sneeze() { this.noise(.7, 1, 2600, .5, 'bandpass', 300); this.tone(240, 45, .5, .8); }
  evolve() { [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => this.tone(262 * 2 ** (n / 12), 262 * 2 ** (n / 12), .5, .2, 'triangle', i * .07)); this.noise(1.2, .5, 500, .6, 'bandpass', 4200); }
  lick() { this.tone(300, 900, .12, .2, 'triangle'); this.noise(.12, .3, 1500, 1); }
  shout() { this.tone(210, 165, .7, .4, 'sawtooth'); this.tone(317, 250, .7, .25, 'sawtooth'); this.noise(.6, .4, 900, .6); }
  gong() { [98, 147, 233, 311].forEach((f, i) => this.tone(f, f * .985, 4.5 - i * .7, .5 / (i + 1))); }
  jackpot() { for (let i = 0; i < 9; i++) this.tone(880 * 2 ** ([0, 4, 7, 12][i % 4] / 12), 880 * 2 ** ([0, 4, 7, 12][i % 4] / 12), .12, .16, 'square', i * .06); }
  choir() { [[262, 330, 392, 523], [349, 440, 523, 698], [392, 494, 587, 784], [523, 659, 784, 1047]].forEach((c, i) => c.forEach(f => { this.tone(f, f, 2.8, .07, 'triangle', i * 2.1); this.tone(f * 1.004, f * 1.004, 2.8, .05, 'sine', i * 2.1); })); }
  crack() { if (this.lim('k', 90)) return; this.noise(.3, .45, 700, .8, 'bandpass', 180); this.tone(130, 60, .16, .3, 'triangle'); }
  tempo(r) { if (this.b) this.b.s.playbackRate.value = r; }
  ding(n) { if (this.lim('d', 30)) return; const P = [0, 2, 4, 7, 9], f = 523 * 2 ** ((P[n % 5] + 12 * Math.min(2, (n / 5) | 0)) / 12); this.tone(f, f, .16, .13, 'triangle'); this.tone(f * 2, f * 2, .1, .05); }
  throw() { this.noise(.16, .25, 700, 1.2, 'bandpass', 1900); }
  thud(k) { if (this.lim('t', 50)) return; this.tone(130, 60, .09, .35 * k); this.noise(.05, .15 * k, 500); }
  pop() { this.tone(260, 720, .09, .3, 'triangle'); this.noise(.07, .2, 900); }
  sizzle(deep) { this.noise(deep ? 1.3 : .95, .4, deep ? 3800 : 5200, .6, 'highpass'); if (deep) this.tone(90, 60, .2, .3); }
  no() { this.tone(210, 150, .2, .2, 'sawtooth'); }
  punch() { this.tone(170, 45, .16, .8); this.noise(.1, .5, 1100, .8); }
  boom() { this.tone(120, 28, .6, 1); this.noise(.55, .9, 900, .5, 'lowpass', 90); }
  fanfare() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, f, .22, .16, 'square', i * .11)); }
}
