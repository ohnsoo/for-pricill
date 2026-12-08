import * as I from './instruments'

// Efek suara & "stinger" musik yang menempel ke aksi Oncil dan kelinci.
// Semua lewat e.sfx (tidak ikut fade section musik).

const T = (e, dt = 0) => e.ctx.currentTime + 0.02 + dt

export function knock(e) {
  const hits = [0, 0.19, 0.38]
  hits.forEach((dt, n) => {
    const t = T(e, dt)
    const s = e.osc('sine', 170, false)
    s.frequency.setValueAtTime(175, t)
    s.frequency.exponentialRampToValueAtTime(92, t + 0.08)
    const g = e.ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(0.5 - n * 0.05, t + 0.003)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14)
    s.connect(g)
    I.route(e, g, e.sfx, -0.35, 0.35)
    s.start(t)
    s.stop(t + 0.16)
    const nz = e.noise(t, 0.05)
    const bp = I.filter(e, 'bandpass', 420, 4)
    const ng = e.ctx.createGain()
    ng.gain.setValueAtTime(0.45, t)
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.05)
    nz.connect(bp)
    bp.connect(ng)
    I.route(e, ng, e.sfx, -0.35, 0.3)
  })
}

export function door(e) {
  const t = T(e)
  // engsel berderit
  const s = e.osc('sawtooth', 96, false)
  s.frequency.setValueAtTime(96, t + 0.05)
  s.frequency.linearRampToValueAtTime(150, t + 0.9)
  const wob = e.osc('sine', 14, false)
  const wg = I.gain(e, 16)
  wob.connect(wg)
  wg.connect(s.frequency)
  const bp = I.filter(e, 'bandpass', 950, 6)
  const g = e.ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(0.09, t + 0.12)
  g.gain.setValueAtTime(0.09, t + 0.7)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 1)
  s.connect(bp)
  bp.connect(g)
  I.route(e, g, e.sfx, -0.4, 0.35)
  s.start(t)
  wob.start(t)
  s.stop(t + 1.05)
  wob.stop(t + 1.05)
  I.rim(e, e.sfx, t, 0.5)
}

export function steps(e, n = 4, gap = 0.42) {
  for (let k = 0; k < n; k++) {
    const t = T(e, k * gap)
    I.kick(e, e.sfx, t, 0.32, { from: 110, to: 60, len: 0.12 })
    const nz = e.noise(t, 0.05)
    const lp = I.filter(e, 'lowpass', 900)
    const g = e.ctx.createGain()
    g.gain.setValueAtTime(0.12, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05)
    nz.connect(lp)
    lp.connect(g)
    I.route(e, g, e.sfx, k % 2 ? 0.15 : -0.15, 0.2)
  }
}

export function pop(e, pitch = 1) {
  const t = T(e)
  const s = e.osc('sine', 520 * pitch, false)
  s.frequency.setValueAtTime(520 * pitch, t)
  s.frequency.exponentialRampToValueAtTime(900 * pitch, t + 0.05)
  const g = e.ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(0.11, t + 0.004)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09)
  s.connect(g)
  I.route(e, g, e.sfx, 0, 0.15)
  s.start(t)
  s.stop(t + 0.1)
}

export function shimmer(e, len = 1.6) {
  const scale = [77, 79, 81, 84, 86, 88, 89, 91, 93]
  for (let k = 0; k < 12; k++) {
    const t = T(e, (k / 12) * len + Math.random() * 0.05)
    I.bell(e, e.sfx, t, scale[Math.floor(Math.random() * scale.length)], 0.6, 0.28 + (k / 12) * 0.2, { glock: true, wet: 0.6 })
  }
  I.swell(e, e.sfx, T(e), len, 0.5)
}

export function poof(e) {
  const t = T(e)
  const nz = e.noise(t, 0.5)
  const lp = I.filter(e, 'lowpass', 5000, 0.8)
  lp.frequency.setValueAtTime(5000, t)
  lp.frequency.exponentialRampToValueAtTime(260, t + 0.4)
  const g = e.ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(0.22, t + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45)
  nz.connect(lp)
  lp.connect(g)
  I.route(e, g, e.sfx, 0, 0.4)
  ;[77, 81, 84, 89, 93].forEach((m, k) => I.bell(e, e.sfx, t + 0.05 + k * 0.045, m, 0.4, 0.45, { glock: true, wet: 0.5 }))
}

// Oncil kaget: piringan hitam digaruk + hentakan orkestra
export function scratch(e) {
  const t = T(e)
  const nz = e.noise(t, 0.45)
  const bp = I.filter(e, 'bandpass', 400, 5)
  const f = bp.frequency
  f.setValueAtTime(350, t)
  f.exponentialRampToValueAtTime(2600, t + 0.09)
  f.exponentialRampToValueAtTime(500, t + 0.2)
  f.exponentialRampToValueAtTime(2100, t + 0.29)
  f.exponentialRampToValueAtTime(300, t + 0.42)
  const g = e.ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(0.4, t + 0.02)
  g.gain.setValueAtTime(0.35, t + 0.3)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.44)
  nz.connect(bp)
  bp.connect(g)
  I.route(e, g, e.sfx, 0.1, 0.1)
}

export function hit(e, notes = [62, 65, 69, 74], root = 38) {
  const t = T(e, 0.5)
  notes.forEach((m) => I.brass(e, e.sfx, t, m, 0.32, 0.9, { level: 1.4 }))
  notes.forEach((m) => I.strings(e, e.sfx, t, m + 12, 0.35, 0.5, { attack: 0.01, release: 0.25 }))
  I.timpani(e, e.sfx, t, root, 0.8)
  I.crash(e, e.sfx, t, 0.5, 1.6)
}

// "Krucuk..." perut Pricill keroncongan
export function growl(e) {
  const t = T(e)
  const len = 1.2
  const s = e.osc('sawtooth', 70, false)
  s.frequency.setValueAtTime(92, t)
  s.frequency.linearRampToValueAtTime(58, t + len)
  const wob = e.osc('sine', 9, false)
  const wg = I.gain(e, 14)
  wob.connect(wg)
  wg.connect(s.frequency)
  const lp = I.filter(e, 'lowpass', 260, 4)
  const trem = e.osc('square', 13, false)
  const tg = I.gain(e, 0.5)
  const amp = e.ctx.createGain()
  amp.gain.value = 0
  trem.connect(tg)
  tg.connect(amp.gain)
  const env = e.ctx.createGain()
  env.gain.setValueAtTime(0.0001, t)
  env.gain.linearRampToValueAtTime(0.5, t + 0.25)
  env.gain.setValueAtTime(0.5, t + len - 0.4)
  env.gain.exponentialRampToValueAtTime(0.0001, t + len)
  s.connect(lp)
  lp.connect(amp)
  amp.connect(env)
  I.route(e, env, e.sfx, 0, 0.15)
  ;[s, wob, trem].forEach((o) => {
    o.start(t)
    o.stop(t + len + 0.05)
  })
}

export function snareRoll(e, len = 1.2) {
  const n = Math.floor(len / 0.045)
  for (let k = 0; k < n; k++) I.snare(e, e.sfx, T(e, k * 0.045), 0.12 + (k / n) * 0.5, { wet: 0.15 })
  I.crash(e, e.sfx, T(e, len), 0.6, 1.8)
  I.timpani(e, e.sfx, T(e, len), 43, 0.7)
}

// trombon sedih "wah wah wah waaah", versi lembut
export function sadTrombone(e) {
  const notes = [58, 57, 56, 55]
  notes.forEach((m, k) => {
    const t = T(e, 0.3 + k * 0.5)
    const len = k === 3 ? 1.5 : 0.42
    const f = I.mtof(m)
    const s = e.osc('sawtooth', f, false)
    const lfo = e.osc('sine', 6, false)
    const lg = I.gain(e, k === 3 ? f * 0.018 : 0)
    lfo.connect(lg)
    lg.connect(s.frequency)
    const bp = I.filter(e, 'bandpass', 500, 3)
    bp.frequency.setValueAtTime(380, t)
    bp.frequency.linearRampToValueAtTime(1300, t + 0.12)
    bp.frequency.linearRampToValueAtTime(600, t + len)
    const g = e.ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(0.16, t + 0.05)
    g.gain.setValueAtTime(0.14, t + len - 0.08)
    g.gain.linearRampToValueAtTime(0.0001, t + len)
    s.connect(bp)
    bp.connect(g)
    I.route(e, g, e.sfx, 0, 0.3)
    s.start(t)
    lfo.start(t)
    s.stop(t + len + 0.05)
    lfo.stop(t + len + 0.05)
  })
}

// "YES!" Pricill mau makan
export function yes(e) {
  ;[0, 0.08, 0.16, 0.24, 0.32].forEach((dt, k) => I.snare(e, e.sfx, T(e, dt), 0.2 + k * 0.08, { wet: 0.15 }))
  const t = T(e, 0.42)
  ;[65, 69, 72, 77].forEach((m) => I.brass(e, e.sfx, t, m, 0.9, 0.85, { level: 1.3 }))
  ;[53, 60].forEach((m) => I.brass(e, e.sfx, t, m, 0.9, 0.7))
  I.crash(e, e.sfx, t, 0.7, 2)
  I.timpani(e, e.sfx, t, 41, 0.8)
  ;[72, 74, 77, 79, 81, 84, 86, 89].forEach((m, k) => I.bell(e, e.sfx, t + 0.1 + k * 0.05, m, 0.4, 0.5, { glock: true }))
  ;[0.45, 0.9].forEach((dt) => I.clap(e, e.sfx, t + dt, 0.6))
}

export function aww(e) {
  I.bell(e, e.sfx, T(e), 76, 0.4, 0.35)
  I.bell(e, e.sfx, T(e, 0.18), 72, 0.6, 0.3)
}

export function hugDone(e) {
  I.swell(e, e.sfx, T(e), 0.4, 0.5)
  const t = T(e, 0.38)
  ;[65, 69, 72, 76, 79, 84, 88].forEach((m, k) => I.bell(e, e.sfx, t + k * 0.06, m, 1, 0.5, { glock: k % 2 === 1, wet: 0.6 }))
  I.pad(e, { dry: e.sfx.dry, padIn: e.sfx.dry }, t, [53, 60, 64, 67, 72], 2.4, 1.4, { attack: 0.3, release: 2 })
  I.crash(e, e.sfx, t, 0.3, 2.4)
}

export function crank(e, len = 1.5) {
  let at = 0
  let gap = 0.11
  while (at < len) {
    const t = T(e, at)
    const nz = e.noise(t, 0.012)
    const hp = I.filter(e, 'highpass', 2600, 1)
    const g = e.ctx.createGain()
    g.gain.setValueAtTime(0.22, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.012)
    nz.connect(hp)
    hp.connect(g)
    I.route(e, g, e.sfx, -0.2, 0.1)
    at += gap
    gap = Math.max(0.045, gap * 0.93)
  }
  // drumroll tegang di bawahnya
  const n = Math.floor(len / 0.04)
  for (let k = 0; k < n; k++) I.snare(e, e.sfx, T(e, k * 0.04), 0.05 + (k / n) * 0.25, { brush: true })
}

export function capsule(e) {
  // kapsul jatuh dan memantul
  ;[0, 0.22, 0.36].forEach((dt, k) => {
    const t = T(e, dt)
    const s = e.osc('sine', 340 - k * 30, false)
    s.frequency.setValueAtTime(340 - k * 30, t)
    s.frequency.exponentialRampToValueAtTime(190, t + 0.05)
    const g = e.ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(0.22 - k * 0.06, t + 0.003)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07)
    s.connect(g)
    I.route(e, g, e.sfx, 0, 0.2)
    s.start(t)
    s.stop(t + 0.08)
  })
}

export function tada(e) {
  const t = T(e)
  const s = e.osc('sine', 380, false)
  s.frequency.setValueAtTime(380, t)
  s.frequency.exponentialRampToValueAtTime(1300, t + 0.07)
  const g = e.ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(0.2, t + 0.004)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1)
  s.connect(g)
  I.route(e, g, e.sfx, 0, 0.2)
  s.start(t)
  s.stop(t + 0.12)
  ;[72, 76, 79, 84].forEach((m, k) => I.bell(e, e.sfx, t + 0.08 + k * 0.07, m, 0.6, 0.55, { glock: true }))
  const t2 = t + 0.38
  ;[65, 69, 72].forEach((m) => I.brass(e, e.sfx, t2, m, 0.5, 0.6))
  I.crash(e, e.sfx, t2, 0.3, 1.2)
}

// Satu suapan = satu nada melodi (ikut akor musik yang sedang jalan) + "nyam" kecil.
export function bite(e, n, chord) {
  const t = T(e)
  const tones = [...chord, ...chord.map((m) => m + 12)].sort((a, b) => a - b)
  const m = tones[n % tones.length] + 12
  I.bell(e, e.sfx, t, m, 0.6, 0.7, { wet: 0.4 })
  I.rhodes(e, e.sfx, t, m - 12, 0.5, 0.35, { wet: 0.3 })
  const s = e.osc('sine', 300, false)
  s.frequency.setValueAtTime(300, t)
  s.frequency.exponentialRampToValueAtTime(190, t + 0.09)
  const g = e.ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(0.13, t + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12)
  s.connect(g)
  I.route(e, g, e.sfx, 0, 0.05)
  s.start(t)
  s.stop(t + 0.14)
}

export function fanfare(e) {
  const t = T(e)
  const seq = [65, 69, 72, 77]
  seq.forEach((m, k) => I.brass(e, e.sfx, t + k * 0.13, m, k === 3 ? 1.3 : 0.12, 0.85, { level: 1.3 }))
  ;[69, 72].forEach((m) => I.brass(e, e.sfx, t + 0.39, m, 1.3, 0.7))
  ;[0, 0.065, 0.13, 0.195, 0.26, 0.325].forEach((dt, k) => I.snare(e, e.sfx, t + dt, 0.2 + k * 0.05))
  I.timpani(e, e.sfx, t + 0.39, 41, 0.9)
  I.crash(e, e.sfx, t + 0.39, 0.7, 2.2)
  ;[77, 81, 84, 89].forEach((m, k) => I.bell(e, e.sfx, t + 0.45 + k * 0.06, m, 0.6, 0.45, { glock: true }))
}

export function stamp(e) {
  const t = T(e)
  I.kick(e, e.sfx, t, 0.6, { from: 110, to: 50, len: 0.2 })
  const nz = e.noise(t, 0.08)
  const lp = I.filter(e, 'lowpass', 1700)
  const g = e.ctx.createGain()
  g.gain.setValueAtTime(0.25, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08)
  nz.connect(lp)
  lp.connect(g)
  I.route(e, g, e.sfx, 0, 0.2)
}

// Langit cerah: glissando berkilau naik + akor lega
export function clear(e) {
  const scale = [65, 67, 69, 72, 74, 77, 79, 81, 84, 86, 89]
  scale.forEach((m, k) => I.bell(e, e.sfx, T(e, k * 0.09), m, 0.8, 0.3 + k * 0.03, { glock: true, wet: 0.6 }))
  I.pad(e, { dry: e.sfx.dry, padIn: e.sfx.dry }, T(e, 0.4), [53, 60, 65, 69, 72, 76], 3, 1.5, { attack: 0.8, release: 2.5 })
}

// Suara "ngomong" per huruf, beda untuk Oncil dan kelinci
const VOICE = {
  happy: 1.12, laugh: 1.2, neutral: 1, worried: 0.9, sad: 0.82, tearful: 0.78, shock: 1.35, awe: 1.15, determined: 0.95, pout: 0.88,
}
export function blip(e, who, expr = 'neutral') {
  const t = T(e, 0)
  const bunny = who === 'bunny'
  const base = bunny ? 640 : 210 * (VOICE[expr] ?? 1)
  const f = base * (0.94 + Math.random() * 0.14)
  const s = e.osc(bunny ? 'sine' : 'triangle', f, false)
  const g = e.ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(bunny ? 0.5 : 0.7, t + 0.004)
  g.gain.exponentialRampToValueAtTime(0.0001, t + (bunny ? 0.045 : 0.055))
  const lp = I.filter(e, 'lowpass', bunny ? 3000 : 1400)
  s.connect(lp)
  lp.connect(g)
  g.connect(e.blipBus)
  s.start(t)
  s.stop(t + 0.07)
}

export function heartbeat(e) {
  const t = T(e)
  I.kick(e, e.sfx, t, 0.45, { from: 85, to: 40, len: 0.22 })
  I.kick(e, e.sfx, t + 0.28, 0.3, { from: 75, to: 38, len: 0.2 })
}
