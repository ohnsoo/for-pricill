// Instrumen sintesis untuk backsound (Web Audio, tanpa sampel → bebas hak cipta).
// Setiap fungsi menerima: e (engine), out ({dry, wet, padIn?}), t (detik ctx), m (MIDI), dur (detik), vel (0..1).

export const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12)

export function gain(e, v = 1) {
  const n = e.ctx.createGain()
  n.gain.value = v
  return n
}
export function filter(e, type, f, q = 0.7) {
  const n = e.ctx.createBiquadFilter()
  n.type = type
  n.frequency.value = f
  n.Q.value = q
  return n
}

// Sambungkan suara ke output (dry + kirim reverb), dengan panning stereo.
export function route(e, node, out, pan = 0, wet = 0.25) {
  let last = node
  if (pan && e.ctx.createStereoPanner) {
    const p = e.ctx.createStereoPanner()
    p.pan.value = Math.max(-0.9, Math.min(0.9, pan))
    node.connect(p)
    last = p
  }
  last.connect(out.dry)
  if (wet > 0 && out.wet) {
    const s = gain(e, wet)
    last.connect(s)
    s.connect(out.wet)
  }
}

const panOf = (m, spread = 0.5) => ((m - 66) / 24) * spread

// ---------- Electric piano (FM, ala Rhodes): hangat, lembut, sedikit "bel" di awal ----------
export function rhodes(e, out, t, m, dur, vel = 0.6, o = {}) {
  const ctx = e.ctx
  const f = mtof(m)
  const car = e.osc('sine', f)
  const mod = e.osc('sine', f)
  const mg = ctx.createGain()
  const idx = f * (0.5 + vel * 1.5)
  mg.gain.setValueAtTime(idx, t)
  mg.gain.exponentialRampToValueAtTime(Math.max(f * 0.12, 1), t + 0.8)
  mod.connect(mg)
  mg.connect(car.frequency)

  const tine = e.osc('sine', f * 4.01)
  const tg = ctx.createGain()
  tg.gain.setValueAtTime(0.0001, t)
  tg.gain.linearRampToValueAtTime(0.045 * vel, t + 0.003)
  tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.22)
  tine.connect(tg)

  const amp = ctx.createGain()
  const peak = 0.15 * vel * (o.level ?? 1)
  const ring = Math.max(0.5, 1.4 + (70 - m) * 0.045)
  amp.gain.setValueAtTime(0.0001, t)
  amp.gain.linearRampToValueAtTime(peak, t + 0.006)
  amp.gain.setTargetAtTime(0, t + 0.01, ring)
  amp.gain.setTargetAtTime(0, t + dur, 0.09)
  car.connect(amp)
  tg.connect(amp)

  const lp = filter(e, 'lowpass', 1900 + vel * 2400, 0.5)
  amp.connect(lp)
  route(e, lp, out, o.pan ?? panOf(m), o.wet ?? 0.3)
  const end = t + dur + 0.6
  car.start(t)
  mod.start(t)
  tine.start(t)
  car.stop(end)
  mod.stop(end)
  tine.stop(t + 0.3)
}

// ---------- Pad: 3 saw dirapatkan, lewat filter bersama (bisa dibuka-tutup) ----------
export function pad(e, out, t, notes, dur, vel = 0.5, o = {}) {
  const a = Math.min(o.attack ?? 0.8, dur * 0.6)
  const r = o.release ?? 1.4
  const lvl = 0.012 * vel
  const dest = out.padIn ?? out.dry
  for (const m of notes) {
    const f = mtof(m)
    const g = e.ctx.createGain()
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(lvl, t + a)
    g.gain.setValueAtTime(lvl, t + dur)
    g.gain.linearRampToValueAtTime(0, t + dur + r)
    for (const det of [-9, 1, 10]) {
      const s = e.osc('sawtooth', f)
      s.detune.value = det
      s.connect(g)
      s.start(t)
      s.stop(t + dur + r + 0.05)
    }
    g.connect(dest)
  }
}

// ---------- Kotak musik / celesta / glockenspiel ----------
const BOX = [
  [1, 1, 1.5],
  [2, 0.22, 0.55],
  [3.01, 0.08, 0.28],
  [5.8, 0.05, 0.08],
]
const GLOCK = [
  [1, 1, 1.9],
  [2.76, 0.3, 0.55],
  [5.4, 0.14, 0.22],
  [8.9, 0.05, 0.08],
]
export function bell(e, out, t, m, dur, vel = 0.6, o = {}) {
  const f = mtof(m)
  const amp = gain(e, 0.1 * vel * (o.level ?? 1))
  const parts = o.glock ? GLOCK : BOX
  const k = o.decay ?? 1
  for (const [ratio, lvl, dec] of parts) {
    if (f * ratio > 16000) continue
    const s = e.osc('sine', f * ratio)
    const g = e.ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(lvl, t + 0.002)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dec * k)
    s.connect(g)
    g.connect(amp)
    s.start(t)
    s.stop(t + dec * k + 0.05)
  }
  route(e, amp, out, o.pan ?? panOf(m, 0.7), o.wet ?? 0.45)
}

// ---------- Pizzicato (senar dipetik) ----------
export function pizz(e, out, t, m, dur, vel = 0.6, o = {}) {
  const ctx = e.ctx
  const f = mtof(m)
  const s = e.osc('sawtooth', f)
  const sub = e.osc('triangle', f)
  const subG = gain(e, 0.7)
  const lp = filter(e, 'lowpass', 400, 2.2)
  lp.frequency.setValueAtTime(Math.min(9000, 500 + f * 5 * vel), t)
  lp.frequency.exponentialRampToValueAtTime(Math.max(140, f * 1.3), t + 0.16)
  const amp = ctx.createGain()
  const len = Math.min(o.len ?? 0.5, 0.1 + dur)
  amp.gain.setValueAtTime(0.0001, t)
  amp.gain.linearRampToValueAtTime(0.17 * vel, t + 0.004)
  amp.gain.exponentialRampToValueAtTime(0.0001, t + len)
  s.connect(lp)
  sub.connect(subG)
  subG.connect(lp)
  lp.connect(amp)
  route(e, amp, out, o.pan ?? panOf(m, 0.4), o.wet ?? 0.18)
  s.start(t)
  sub.start(t)
  s.stop(t + len + 0.05)
  sub.stop(t + len + 0.05)
}

// ---------- Bass bulat ----------
export function bass(e, out, t, m, dur, vel = 0.6) {
  const ctx = e.ctx
  const f = mtof(m)
  const s = e.osc('sine', f)
  const tri = e.osc('triangle', f)
  const tg = gain(e, 0.35)
  const lp = filter(e, 'lowpass', 650, 0.6)
  const amp = ctx.createGain()
  const peak = 0.24 * vel
  amp.gain.setValueAtTime(0.0001, t)
  amp.gain.linearRampToValueAtTime(peak, t + 0.015)
  amp.gain.setTargetAtTime(peak * 0.55, t + 0.03, 0.35)
  amp.gain.setTargetAtTime(0, t + dur, 0.08)
  s.connect(amp)
  tri.connect(tg)
  tg.connect(lp)
  lp.connect(amp)
  route(e, amp, out, 0, 0.04)
  s.start(t)
  tri.start(t)
  s.stop(t + dur + 0.5)
  tri.stop(t + dur + 0.5)
}

// ---------- Biola / string lead (vibrato muncul pelan) ----------
export function strings(e, out, t, m, dur, vel = 0.6, o = {}) {
  const ctx = e.ctx
  const f = mtof(m)
  const lfo = e.osc('sine', 5.3, false)
  const lfoG = ctx.createGain()
  lfoG.gain.setValueAtTime(0, t)
  lfoG.gain.linearRampToValueAtTime(f * 0.007, t + Math.min(0.5, dur * 0.6))
  lfo.connect(lfoG)
  const lp = filter(e, 'lowpass', o.bright ?? 2400, 0.8)
  const amp = ctx.createGain()
  const peak = 0.075 * vel
  const a = Math.min(o.attack ?? 0.16, dur * 0.5)
  amp.gain.setValueAtTime(0.0001, t)
  amp.gain.linearRampToValueAtTime(peak, t + a)
  amp.gain.setValueAtTime(peak, t + dur)
  amp.gain.linearRampToValueAtTime(0.0001, t + dur + (o.release ?? 0.35))
  for (const det of [-6, 6]) {
    const s = e.osc('sawtooth', f)
    s.detune.value = det
    lfoG.connect(s.frequency)
    s.connect(lp)
    s.start(t)
    s.stop(t + dur + 0.5)
  }
  lp.connect(amp)
  route(e, amp, out, o.pan ?? panOf(m, 0.3), o.wet ?? 0.5)
  lfo.start(t)
  lfo.stop(t + dur + 0.5)
}

// ---------- Brass (stab & melodi gagah) ----------
export function brass(e, out, t, m, dur, vel = 0.7, o = {}) {
  const ctx = e.ctx
  const f = mtof(m)
  const lp = filter(e, 'lowpass', 300, 1.4)
  lp.frequency.setValueAtTime(300, t)
  lp.frequency.linearRampToValueAtTime(500 + 2800 * vel, t + 0.05)
  lp.frequency.setTargetAtTime(1100 + 600 * vel, t + 0.06, 0.15)
  const amp = ctx.createGain()
  const peak = 0.075 * vel * (o.level ?? 1)
  amp.gain.setValueAtTime(0.0001, t)
  amp.gain.linearRampToValueAtTime(peak, t + 0.025)
  amp.gain.setTargetAtTime(peak * 0.7, t + 0.05, 0.2)
  amp.gain.setTargetAtTime(0, t + dur, 0.07)
  for (const det of [-5, 5]) {
    const s = e.osc('sawtooth', f)
    s.detune.value = det
    s.connect(lp)
    s.start(t)
    s.stop(t + dur + 0.4)
  }
  lp.connect(amp)
  route(e, amp, out, o.pan ?? panOf(m, 0.4), o.wet ?? 0.3)
}

// ---------- Klarinet (kotak + filter, sedikit vibrato) ----------
export function clarinet(e, out, t, m, dur, vel = 0.6) {
  const ctx = e.ctx
  const f = mtof(m)
  const s = e.osc('square', f)
  const lfo = e.osc('sine', 4.8, false)
  const lfoG = ctx.createGain()
  lfoG.gain.setValueAtTime(0, t)
  lfoG.gain.linearRampToValueAtTime(f * 0.005, t + Math.min(0.6, dur))
  lfo.connect(lfoG)
  lfoG.connect(s.frequency)
  const lp = filter(e, 'lowpass', 1300, 0.9)
  const amp = ctx.createGain()
  const peak = 0.06 * vel
  amp.gain.setValueAtTime(0.0001, t)
  amp.gain.linearRampToValueAtTime(peak, t + 0.05)
  amp.gain.setValueAtTime(peak * 0.9, t + dur)
  amp.gain.linearRampToValueAtTime(0.0001, t + dur + 0.18)
  s.connect(lp)
  lp.connect(amp)
  route(e, amp, out, -0.15, 0.4)
  s.start(t)
  lfo.start(t)
  s.stop(t + dur + 0.25)
  lfo.stop(t + dur + 0.25)
}

// ---------- Drum lo-fi ----------
export function kick(e, out, t, vel = 0.7, o = {}) {
  const ctx = e.ctx
  const s = e.osc('sine', 140, false)
  s.frequency.setValueAtTime(o.from ?? 140, t)
  s.frequency.exponentialRampToValueAtTime(o.to ?? 44, t + 0.12)
  const amp = ctx.createGain()
  amp.gain.setValueAtTime(0.0001, t)
  amp.gain.linearRampToValueAtTime(0.55 * vel, t + 0.004)
  amp.gain.exponentialRampToValueAtTime(0.0001, t + (o.len ?? 0.36))
  s.connect(amp)
  route(e, amp, out, 0, 0.03)
  s.start(t)
  s.stop(t + 0.45)
  const c = e.noise(t, 0.012)
  const hp = filter(e, 'highpass', 2500)
  const cg = gain(e, 0.06 * vel)
  c.connect(hp)
  hp.connect(cg)
  route(e, cg, out, 0, 0)
}

export function snare(e, out, t, vel = 0.5, o = {}) {
  const ctx = e.ctx
  const n = e.noise(t, 0.3)
  const bp = filter(e, o.brush ? 'lowpass' : 'bandpass', o.brush ? 4200 : 1900, o.brush ? 0.5 : 0.7)
  const amp = ctx.createGain()
  const len = o.brush ? 0.24 : 0.16
  amp.gain.setValueAtTime(0.0001, t)
  amp.gain.linearRampToValueAtTime((o.brush ? 0.09 : 0.2) * vel, t + (o.brush ? 0.012 : 0.002))
  amp.gain.exponentialRampToValueAtTime(0.0001, t + len)
  n.connect(bp)
  bp.connect(amp)
  route(e, amp, out, o.pan ?? 0.05, o.wet ?? 0.22)
  if (!o.brush) {
    const tone = e.osc('triangle', 185, false)
    const tg = ctx.createGain()
    tg.gain.setValueAtTime(0.0001, t)
    tg.gain.linearRampToValueAtTime(0.12 * vel, t + 0.002)
    tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.09)
    tone.connect(tg)
    route(e, tg, out, 0, 0.1)
    tone.start(t)
    tone.stop(t + 0.12)
  }
}

export function rim(e, out, t, vel = 0.5) {
  const ctx = e.ctx
  const s = e.osc('triangle', 1650, false)
  const bp = filter(e, 'bandpass', 1650, 6)
  const amp = ctx.createGain()
  amp.gain.setValueAtTime(0.0001, t)
  amp.gain.linearRampToValueAtTime(0.22 * vel, t + 0.001)
  amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.05)
  s.connect(bp)
  bp.connect(amp)
  route(e, amp, out, 0.12, 0.25)
  s.start(t)
  s.stop(t + 0.07)
}

export function hat(e, out, t, vel = 0.3, open = false) {
  const n = e.noise(t, open ? 0.3 : 0.06)
  const hp = filter(e, 'highpass', 7200, 0.6)
  const amp = e.ctx.createGain()
  amp.gain.setValueAtTime(0.0001, t)
  amp.gain.linearRampToValueAtTime(0.07 * vel, t + 0.001)
  amp.gain.exponentialRampToValueAtTime(0.0001, t + (open ? 0.26 : 0.045))
  n.connect(hp)
  hp.connect(amp)
  route(e, amp, out, -0.25, 0.08)
}

export function shaker(e, out, t, vel = 0.3) {
  const n = e.noise(t, 0.1)
  const bp = filter(e, 'bandpass', 5600, 1.3)
  const amp = e.ctx.createGain()
  amp.gain.setValueAtTime(0.0001, t)
  amp.gain.linearRampToValueAtTime(0.09 * vel, t + 0.018)
  amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.08)
  n.connect(bp)
  bp.connect(amp)
  route(e, amp, out, 0.3, 0.1)
}

export function clap(e, out, t, vel = 0.5) {
  const n = e.noise(t, 0.3)
  const bp = filter(e, 'bandpass', 1300, 0.9)
  const amp = e.ctx.createGain()
  amp.gain.setValueAtTime(0.0001, t)
  for (let i = 0; i < 3; i++) {
    amp.gain.linearRampToValueAtTime(0.16 * vel, t + i * 0.011 + 0.001)
    amp.gain.linearRampToValueAtTime(0.02 * vel, t + i * 0.011 + 0.009)
  }
  amp.gain.linearRampToValueAtTime(0.12 * vel, t + 0.035)
  amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.22)
  n.connect(bp)
  bp.connect(amp)
  route(e, amp, out, -0.05, 0.35)
}

export function crash(e, out, t, vel = 0.5, len = 1.8) {
  const n = e.noise(t, len + 0.1)
  const hp = filter(e, 'highpass', 3600, 0.5)
  const amp = e.ctx.createGain()
  amp.gain.setValueAtTime(0.0001, t)
  amp.gain.linearRampToValueAtTime(0.12 * vel, t + 0.004)
  amp.gain.exponentialRampToValueAtTime(0.0001, t + len)
  n.connect(hp)
  hp.connect(amp)
  route(e, amp, out, 0.2, 0.35)
}

export function timpani(e, out, t, m, vel = 0.6) {
  const ctx = e.ctx
  const f = mtof(m)
  const s = e.osc('sine', f, false)
  s.frequency.setValueAtTime(f * 1.06, t)
  s.frequency.exponentialRampToValueAtTime(f, t + 0.08)
  const amp = ctx.createGain()
  amp.gain.setValueAtTime(0.0001, t)
  amp.gain.linearRampToValueAtTime(0.42 * vel, t + 0.006)
  amp.gain.exponentialRampToValueAtTime(0.0001, t + 1.1)
  s.connect(amp)
  const n = e.noise(t, 0.2)
  const lp = filter(e, 'lowpass', 500)
  const ng = ctx.createGain()
  ng.gain.setValueAtTime(0.12 * vel, t)
  ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.15)
  n.connect(lp)
  lp.connect(ng)
  route(e, amp, out, 0, 0.3)
  route(e, ng, out, 0, 0.2)
  s.start(t)
  s.stop(t + 1.2)
}

// Suara "angin naik" (reverse cymbal) untuk menuju momen besar.
export function swell(e, out, t, dur, vel = 0.5) {
  const n = e.noise(t, dur + 0.05)
  const hp = filter(e, 'highpass', 2200, 0.6)
  hp.frequency.setValueAtTime(1200, t)
  hp.frequency.exponentialRampToValueAtTime(6000, t + dur)
  const amp = e.ctx.createGain()
  amp.gain.setValueAtTime(0.0001, t)
  amp.gain.exponentialRampToValueAtTime(0.1 * vel, t + dur)
  amp.gain.linearRampToValueAtTime(0.0001, t + dur + 0.04)
  n.connect(hp)
  hp.connect(amp)
  route(e, amp, out, 0, 0.4)
}
