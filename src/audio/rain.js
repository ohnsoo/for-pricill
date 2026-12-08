import { filter, gain } from './instruments'

// Hujan sintesis berlapis, terdengar dari dalam kamar (sedikit teredam kaca):
//  - badan hujan (gemuruh rendah), tengah (desis air), atas (kilau)
//  - tetesan acak di kaca & talang (bunyi "tik" dan "plink")
//  - petir jauh untuk suasana badai
// Setelah hujan reda: jangkrik (malam) atau burung (siang).
export class Rain {
  constructor(e) {
    this.e = e
    const ctx = e.ctx
    this.out = gain(e, 0)
    this.muffle = filter(e, 'lowpass', 3400, 0.4)
    this.out.connect(this.muffle)
    this.muffle.connect(e.master)
    const bed = (type, f, q) => {
      const src = ctx.createBufferSource()
      src.buffer = e.noiseBuf
      src.loop = true
      src.loopStart = Math.random()
      const fl = filter(e, type, f, q)
      const g = gain(e, 0)
      src.connect(fl)
      fl.connect(g)
      g.connect(this.out)
      src.start()
      return { g, fl }
    }
    this.body = bed('lowpass', 520, 0.4)
    this.mid = bed('bandpass', 1900, 0.5)
    this.hiss = bed('highpass', 5200, 0.4)
    // gerak pelan di filter tengah, biar hujannya "bernapas"
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 0.09
    const lg = gain(e, 420)
    lfo.connect(lg)
    lg.connect(this.mid.fl.frequency)
    lfo.start()
    this.i = 0
    this.timer = null
    this.ambient = null
    this.ambTimer = null
  }

  set(i, secs = 3) {
    const t = this.e.ctx.currentTime
    const tau = Math.max(0.05, secs / 3)
    this.i = i
    this.out.gain.setTargetAtTime(i > 0.005 ? 1 : 0, t, tau)
    this.body.g.gain.setTargetAtTime(0.34 * Math.pow(i, 0.8), t, tau)
    this.mid.g.gain.setTargetAtTime(0.13 * i, t, tau)
    this.hiss.g.gain.setTargetAtTime(0.035 * Math.pow(i, 1.4), t, tau)
    if (!this.timer) this.loop()
  }

  loop() {
    const tick = () => {
      const i = this.i
      if (i > 0.02) {
        const now = this.e.ctx.currentTime
        const n = Math.round((3 + 34 * i) * 0.1 * (0.5 + Math.random()))
        for (let k = 0; k < n; k++) this.drop(now + 0.02 + Math.random() * 0.1, i)
        if (Math.random() < 0.05 + 0.08 * i) this.plink(now + Math.random() * 0.1, i)
      }
      this.timer = setTimeout(tick, 100)
    }
    tick()
  }

  drop(t, i) {
    const e = this.e
    const n = e.noise(t, 0.012)
    const bp = filter(e, 'bandpass', 1300 + Math.random() * 4200, 3 + Math.random() * 3)
    const g = e.ctx.createGain()
    g.gain.setValueAtTime((0.05 + Math.random() * 0.12) * (0.4 + i * 0.7), t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.012)
    const p = e.ctx.createStereoPanner()
    p.pan.value = Math.random() * 1.6 - 0.8
    n.connect(bp)
    bp.connect(g)
    g.connect(p)
    p.connect(this.out)
  }

  // tetes besar jatuh dari talang ke kaca
  plink(t, i) {
    const e = this.e
    const f = 1700 + Math.random() * 2200
    const s = e.osc('sine', f, false)
    s.frequency.setValueAtTime(f, t)
    s.frequency.exponentialRampToValueAtTime(f * 0.72, t + 0.05)
    const g = e.ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(0.018 * (0.5 + i), t + 0.002)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07)
    const p = e.ctx.createStereoPanner()
    p.pan.value = Math.random() * 1.2 - 0.6
    s.connect(g)
    g.connect(p)
    p.connect(this.out)
    s.start(t)
    s.stop(t + 0.1)
  }

  thunder(near = 0.5) {
    const e = this.e
    const t = e.ctx.currentTime + 0.05
    const len = 4 + Math.random() * 2
    const n = e.noise(t, len)
    const lp = filter(e, 'lowpass', 140 + near * 160, 0.7)
    const g = e.ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(0.5 * near + 0.25, t + 0.12 + (1 - near) * 0.4)
    // gemuruh bergulung: naik-turun beberapa kali
    let at = t + 0.5
    for (let k = 0; k < 4; k++) {
      g.gain.linearRampToValueAtTime((0.25 + Math.random() * 0.35) * (0.5 * near + 0.3), at)
      at += 0.5 + Math.random() * 0.6
    }
    g.gain.exponentialRampToValueAtTime(0.0001, t + len)
    n.connect(lp)
    lp.connect(g)
    g.connect(e.master)
    if (near > 0.6) {
      const c = e.noise(t, 0.6)
      const hp = filter(e, 'highpass', 700, 0.5)
      const cg = e.ctx.createGain()
      cg.gain.setValueAtTime(0.0001, t)
      cg.gain.linearRampToValueAtTime(0.09, t + 0.01)
      cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.6)
      c.connect(hp)
      hp.connect(cg)
      cg.connect(e.master)
    }
  }

  // Suara alam setelah hujan reda.
  setAmbient(kind) {
    this.ambient = kind
    if (this.ambTimer) clearTimeout(this.ambTimer)
    this.ambTimer = null
    if (!kind) return
    const loop = () => {
      if (this.ambient !== kind) return
      const now = this.e.ctx.currentTime
      if (kind === 'crickets') this.cricket(now + Math.random() * 0.3)
      else this.bird(now + Math.random() * 0.3)
      this.ambTimer = setTimeout(loop, kind === 'crickets' ? 700 + Math.random() * 900 : 1400 + Math.random() * 2600)
    }
    this.ambTimer = setTimeout(loop, 1200)
  }

  cricket(t) {
    const e = this.e
    const f = 4300 + Math.random() * 500
    const pan = Math.random() * 1.4 - 0.7
    const pulses = 3 + Math.floor(Math.random() * 3)
    for (let k = 0; k < pulses; k++) {
      const st = t + k * 0.055
      const s = e.osc('sine', f, false)
      const g = e.ctx.createGain()
      g.gain.setValueAtTime(0.0001, st)
      g.gain.linearRampToValueAtTime(0.012, st + 0.008)
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.035)
      const p = e.ctx.createStereoPanner()
      p.pan.value = pan
      s.connect(g)
      g.connect(p)
      p.connect(e.ambBus)
      s.start(st)
      s.stop(st + 0.05)
    }
  }

  bird(t) {
    const e = this.e
    const base = 2400 + Math.random() * 1400
    const notes = 2 + Math.floor(Math.random() * 3)
    const pan = Math.random() * 1.4 - 0.7
    for (let k = 0; k < notes; k++) {
      const st = t + k * (0.09 + Math.random() * 0.05)
      const s = e.osc('sine', base, false)
      const up = Math.random() > 0.4
      s.frequency.setValueAtTime(base * (up ? 0.85 : 1.15), st)
      s.frequency.exponentialRampToValueAtTime(base * (up ? 1.2 : 0.8), st + 0.07)
      const g = e.ctx.createGain()
      g.gain.setValueAtTime(0.0001, st)
      g.gain.linearRampToValueAtTime(0.018, st + 0.01)
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.08)
      const p = e.ctx.createStereoPanner()
      p.pan.value = pan
      s.connect(g)
      g.connect(p)
      p.connect(e.ambBus)
      s.start(st)
      s.stop(st + 0.1)
    }
  }
}
