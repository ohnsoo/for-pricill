import { Score } from './score'
import { Rain } from './rain'
import * as S from './sfx'

// Lagu penutup dari Onco: taruh satu file audio di src/assets/lagu/ (mp3/m4a/ogg/wav).
// Kalau belum ada, penutupnya memakai tema "cerah" buatan sendiri.
const songFiles = import.meta.glob('../assets/lagu/*.{mp3,m4a,ogg,wav}', { eager: true, query: '?url', import: 'default' })
const SONG_URL = Object.keys(songFiles).sort().map((k) => songFiles[k])[0] ?? null

function makeNoise(ctx, secs) {
  const len = Math.floor(ctx.sampleRate * secs)
  const buf = ctx.createBuffer(2, len, ctx.sampleRate)
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c)
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
  }
  return buf
}

// Ruang gema buatan: derau stereo yang meluruh, sedikit diredam di frekuensi tinggi.
function makeImpulse(ctx, secs = 3, decay = 2.6) {
  const len = Math.floor(ctx.sampleRate * secs)
  const buf = ctx.createBuffer(2, len, ctx.sampleRate)
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c)
    let lp = 0
    for (let i = 0; i < len; i++) {
      const x = i / len
      const white = Math.random() * 2 - 1
      lp += (white - lp) * (0.5 - 0.42 * x)
      d[i] = lp * Math.pow(1 - x, decay) * (i < 90 ? i / 90 : 1)
    }
  }
  return buf
}

// Derak piringan hitam yang sangat tipis (rasa lo-fi).
function makeCrackle(ctx, secs = 4) {
  const len = Math.floor(ctx.sampleRate * secs)
  const buf = ctx.createBuffer(1, len, ctx.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) {
    if (Math.random() < 0.0006) {
      const amp = Math.random() * 0.8 + 0.2
      for (let k = 0; k < 24 && i + k < len; k++) d[i + k] += amp * (Math.random() * 2 - 1) * (1 - k / 24)
    }
  }
  return buf
}

class Engine {
  constructor() {
    this.ctx = null
    this.muted = false
    this.timer = null
    this.song = null
    this.songListeners = new Set()
    this.listeners = new Set()
  }

  get ready() {
    return !!this.ctx
  }
  get hasSong() {
    return !!SONG_URL
  }

  // Bangun seluruh jalur audio. Bisa dipakai dengan OfflineAudioContext untuk uji.
  setup(ctx) {
    this.ctx = ctx
    this.master = ctx.createGain()
    this.master.gain.value = this.muted ? 0 : 0.9
    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -14
    comp.knee.value = 10
    comp.ratio.value = 3
    comp.attack.value = 0.008
    comp.release.value = 0.25
    this.master.connect(comp)
    comp.connect(ctx.destination)

    this.reverb = ctx.createConvolver()
    this.reverb.buffer = makeImpulse(ctx, 3.2, 2.4)
    const revOut = ctx.createGain()
    revOut.gain.value = 0.55
    this.reverb.connect(revOut)
    revOut.connect(this.master)

    // musik: sedikit dihangatkan (lowpass), plus filter yang bisa "membekap" musik saat tegang
    this.musicBus = ctx.createGain()
    this.musicBus.gain.value = 0.62
    this.musicFilter = ctx.createBiquadFilter()
    this.musicFilter.type = 'lowpass'
    this.musicFilter.frequency.value = 16000
    this.musicFilter.Q.value = 0.8
    const warm = ctx.createBiquadFilter()
    warm.type = 'lowpass'
    warm.frequency.value = 9500
    this.musicBus.connect(this.musicFilter)
    this.musicFilter.connect(warm)
    warm.connect(this.master)

    const sfxDry = ctx.createGain()
    sfxDry.gain.value = 0.7
    sfxDry.connect(this.master)
    const sfxWet = ctx.createGain()
    sfxWet.gain.value = 0.7
    sfxWet.connect(this.reverb)
    this.sfx = { dry: sfxDry, wet: sfxWet }

    this.blipBus = ctx.createGain()
    this.blipBus.gain.value = 0.08
    this.blipBus.connect(this.master)

    this.ambBus = ctx.createGain()
    this.ambBus.gain.value = 1
    this.ambBus.connect(this.master)

    // pita kaset sedikit "goyang" (wow) + dipakai untuk efek tape-stop
    this.detuneBus = ctx.createConstantSource()
    this.detuneBus.offset.value = 0
    this.detuneBus.start()
    const wow = ctx.createOscillator()
    wow.frequency.value = 0.5
    const wowG = ctx.createGain()
    wowG.gain.value = 5
    wow.connect(wowG)
    wowG.connect(this.detuneBus.offset)
    wow.start()

    this.noiseBuf = makeNoise(ctx, 3)

    const crackle = ctx.createBufferSource()
    crackle.buffer = makeCrackle(ctx)
    crackle.loop = true
    const cHp = ctx.createBiquadFilter()
    cHp.type = 'highpass'
    cHp.frequency.value = 1800
    this.crackleGain = ctx.createGain()
    this.crackleGain.gain.value = 0
    crackle.connect(cHp)
    cHp.connect(this.crackleGain)
    this.crackleGain.connect(this.musicBus)
    crackle.start()

    this.score = new Score(this)
    this.rain = new Rain(this)
    return this
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume()
      return
    }
    try {
      // supaya tetap bunyi walau iPhone dalam mode senyap
      if (navigator.audioSession) navigator.audioSession.type = 'playback'
    } catch {
      /* tidak didukung, abaikan */
    }
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return
    this.setup(new AC({ latencyHint: 'interactive' }))
    this.ctx.resume()
    this.crackleGain.gain.value = 0.22
    this.timer = setInterval(() => this.score.tick(), 30)
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return
      if (document.hidden) {
        this.ctx.suspend()
        this.song?.el.pause()
      } else {
        this.ctx.resume()
        if (this.song?.playing) this.song.el.play().catch(() => {})
      }
    })
    if (import.meta.env.DEV) window.__makanAudio = this
  }

  // ---------- bahan dasar untuk instrumen ----------
  osc(type, freq, tape = true) {
    const o = this.ctx.createOscillator()
    o.type = type
    o.frequency.value = freq
    if (tape) {
      this.detuneBus.connect(o.detune)
      o.onended = () => {
        try {
          this.detuneBus.disconnect(o.detune)
        } catch {
          /* sudah lepas */
        }
        o.disconnect()
      }
    }
    return o
  }

  noise(t, dur) {
    const s = this.ctx.createBufferSource()
    s.buffer = this.noiseBuf
    const off = Math.random() * Math.max(0, this.noiseBuf.duration - dur - 0.05)
    s.start(t, off, dur)
    return s
  }

  // Output untuk satu section musik (bisa di-fade sendiri tanpa ganggu yang lain)
  makeOut() {
    const ctx = this.ctx
    const fader = ctx.createGain()
    fader.connect(this.musicBus)
    const wetFader = ctx.createGain()
    wetFader.connect(this.reverb)
    const dry = ctx.createGain()
    dry.connect(fader)
    const wet = ctx.createGain()
    wet.gain.value = 0.8
    wet.connect(wetFader)
    const padIn = ctx.createBiquadFilter()
    padIn.type = 'lowpass'
    padIn.frequency.value = 1500
    padIn.Q.value = 0.6
    const padWet = ctx.createGain()
    padWet.gain.value = 0.6
    padIn.connect(dry)
    padIn.connect(padWet)
    padWet.connect(wet)
    const gateNode = ctx.createGain()
    gateNode.gain.value = 0
    gateNode.connect(dry)
    const gateWet = ctx.createGain()
    gateWet.gain.value = 0
    gateWet.connect(wet)
    return {
      fader,
      wetFader,
      dry,
      wet,
      padIn,
      gateNode,
      gate: { dry: gateNode, wet: gateWet },
      gateWet,
      dispose() {
        try {
          fader.disconnect()
          wetFader.disconnect()
        } catch {
          /* sudah lepas */
        }
      },
    }
  }

  // ---------- API yang dipakai halaman ----------
  music(name) {
    if (!this.ctx) return
    this.score.play(name)
  }

  cut(name, opts) {
    if (!this.ctx) return
    this.score.cut(name, opts)
  }

  setMood(level) {
    if (this.score) this.score.params.mood = level
  }

  // 0..1: seberapa lama tombol peluk ditahan → arpeggio + detak + pad makin terbuka
  setHug(p) {
    const out = this.score?.out
    if (!out) return
    const t = this.ctx.currentTime
    out.gateNode.gain.setTargetAtTime(p * 0.9, t, 0.08)
    out.gateWet.gain.setTargetAtTime(p * 0.5, t, 0.08)
    out.padIn.frequency.setTargetAtTime(1500 + p * 4500, t, 0.15)
  }

  muffle(on) {
    if (!this.ctx) return
    this.musicFilter.frequency.setTargetAtTime(on ? 650 : 16000, this.ctx.currentTime, on ? 0.15 : 0.4)
  }

  rainTo(i, secs = 3) {
    if (!this.ctx) return
    this.rain.set(i, secs)
  }

  thunder(near) {
    if (this.ctx) this.rain.thunder(near)
  }

  ambient(kind) {
    if (this.ctx) this.rain.setAmbient(kind)
  }

  cue(name, ...args) {
    if (!this.ctx || !S[name]) return
    S[name](this, ...args)
  }

  blip(who, expr) {
    if (this.ctx && !this.muted) S.blip(this, who, expr)
  }

  bite(n) {
    if (!this.ctx) return
    S.bite(this, n, this.score.chordNow())
  }

  // Lagu penutup dari Onco (kalau file-nya sudah ditaruh).
  // prepareSong() dipanggil lebih awal supaya file-nya sudah termuat waktu ending.
  prepareSong() {
    if (!this.ctx || !SONG_URL) return null
    if (!this.song) {
      const el = new Audio(SONG_URL)
      el.preload = 'auto'
      el.loop = false
      const src = this.ctx.createMediaElementSource(el)
      const g = this.ctx.createGain()
      g.gain.value = 0
      src.connect(g)
      g.connect(this.master)
      this.song = { el, g, playing: false }
      const emit = () => this.songListeners.forEach((fn) => fn(!el.paused && this.song.playing))
      el.addEventListener('play', emit)
      el.addEventListener('pause', emit)
      el.addEventListener('ended', () => {
        this.song.playing = false
        emit()
      })
      el.load()
    }
    return this.song
  }

  onSong(fn) {
    this.songListeners.add(fn)
    return () => this.songListeners.delete(fn)
  }

  // ketuk label lagu: jeda / lanjut (tanpa mengulang dari awal)
  toggleSong() {
    if (!this.song) return
    const { el, g } = this.song
    const t = this.ctx.currentTime
    if (!el.paused) {
      g.gain.setTargetAtTime(0, t, 0.12)
      this.song.playing = false
      setTimeout(() => el.pause(), 400)
    } else {
      if (el.ended) el.currentTime = 0
      g.gain.cancelScheduledValues(t)
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(0.85, t + 0.8)
      this.song.playing = true
      el.play().catch(() => {})
    }
  }

  playSong() {
    if (!this.prepareSong()) return false
    const { el, g } = this.song
    this.score.stop(2.5)
    const t = this.ctx.currentTime
    g.gain.cancelScheduledValues(t)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(0.85, t + 2.5)
    el.currentTime = 0
    el.play().catch(() => {})
    this.song.playing = true
    return true
  }

  stopSong() {
    if (!this.song) return
    const t = this.ctx.currentTime
    this.song.g.gain.setTargetAtTime(0, t, 0.3)
    const el = this.song.el
    setTimeout(() => el.pause(), 1500)
    this.song.playing = false
  }

  setMuted(m) {
    this.muted = m
    if (this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 0.9, this.ctx.currentTime, 0.08)
    this.listeners.forEach((fn) => fn(m))
  }
}

export const engine = new Engine()
