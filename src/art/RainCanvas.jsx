import { useEffect, useRef } from 'react'
import { VB, WIN } from './stage'

// Hujan di balik kaca jendela: garis hujan, cipratan di ambang, dan tetesan yang merambat di kaca.
// Digambar di koordinat panggung (1600 x 1000), dicocokkan dengan potongan SVG (xMidYMax slice).

const MAX = 300
const GLASS = 70

const rnd = (a, b) => a + Math.random() * (b - a)

function makeStreak(fromTop) {
  return {
    x: rnd(WIN.x0 - 40, WIN.x1 + 120),
    y: fromTop ? rnd(WIN.top - 80, WIN.top - 10) : rnd(WIN.top - 80, WIN.bottom),
    len: rnd(18, 42),
    v: rnd(900, 1400),
    a: rnd(0.25, 0.6),
  }
}
function makeDrop() {
  return {
    x: rnd(WIN.x0 + 12, WIN.x1 - 12),
    y: rnd(WIN.top + 40, WIN.bottom - 20),
    r: rnd(1.6, 4.8),
    v: Math.random() < 0.3 ? rnd(8, 40) : 0,
    life: rnd(0, 1),
  }
}

// lengkung jendela sebagai klip
function clipWindow(ctx) {
  ctx.beginPath()
  ctx.moveTo(WIN.x0, WIN.bottom)
  ctx.lineTo(WIN.x0, WIN.spring)
  ctx.arc((WIN.x0 + WIN.x1) / 2, WIN.spring, (WIN.x1 - WIN.x0) / 2, Math.PI, 0)
  ctx.lineTo(WIN.x1, WIN.bottom)
  ctx.closePath()
  ctx.clip()
}

export default function RainCanvas({ intensity, reduced }) {
  const ref = useRef(null)
  const target = useRef(intensity)

  useEffect(() => {
    target.current = intensity
  }, [intensity])

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    let w = 0
    let h = 0
    let dpr = 1
    const resize = () => {
      const r = canvas.getBoundingClientRect()
      dpr = Math.min(2, window.devicePixelRatio || 1)
      w = r.width
      h = r.height
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const streaks = Array.from({ length: MAX }, () => makeStreak(false))
    const drops = Array.from({ length: GLASS }, makeDrop)
    const splashes = []
    let cur = target.current
    let last = performance.now()
    let raf = 0

    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      cur += (target.current - cur) * Math.min(1, dt * 0.7)
      const s = Math.max(w / VB.w, h / VB.h)
      const ox = (w - VB.w * s) / 2
      const oy = h - VB.h * s
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      if (cur > 0.01) {
        ctx.setTransform(s * dpr, 0, 0, s * dpr, ox * dpr, oy * dpr)
        ctx.save()
        clipWindow(ctx)

        // garis hujan
        const n = Math.floor(MAX * cur)
        ctx.lineCap = 'round'
        ctx.lineWidth = 1.8
        for (let i = 0; i < n; i++) {
          const p = streaks[i]
          if (!reduced) p.y += p.v * dt
          if (p.y > WIN.bottom + 10) {
            if (Math.random() < 0.5) splashes.push({ x: p.x - 0.18 * (WIN.bottom - p.y + p.len), y: WIN.bottom - 2, t: 0 })
            Object.assign(p, makeStreak(true))
          }
          ctx.strokeStyle = `rgba(222, 212, 255, ${p.a * (0.5 + cur * 0.5)})`
          ctx.beginPath()
          ctx.moveTo(p.x, p.y)
          ctx.lineTo(p.x - p.len * 0.18, p.y + p.len)
          ctx.stroke()
        }

        // cipratan kecil di ambang jendela
        ctx.lineWidth = 1.5
        for (let i = splashes.length - 1; i >= 0; i--) {
          const sp = splashes[i]
          sp.t += dt
          if (sp.t > 0.25) {
            splashes.splice(i, 1)
            continue
          }
          const k = sp.t / 0.25
          ctx.strokeStyle = `rgba(230, 222, 255, ${0.6 * (1 - k)})`
          ctx.beginPath()
          ctx.arc(sp.x, sp.y, 3 + k * 7, Math.PI * 1.15, Math.PI * 1.85)
          ctx.stroke()
        }
        if (splashes.length > 80) splashes.splice(0, splashes.length - 80)

        // tetes air di kaca
        const m = Math.floor(GLASS * Math.min(1, cur * 1.3))
        for (let i = 0; i < m; i++) {
          const d = drops[i]
          if (d.v && !reduced) {
            d.y += d.v * dt
            d.v = Math.min(70, d.v + dt * 10)
            if (d.y > WIN.bottom) Object.assign(d, makeDrop(), { y: WIN.top + 60 })
          }
          if (d.v) {
            ctx.strokeStyle = 'rgba(225, 218, 255, 0.16)'
            ctx.lineWidth = d.r * 0.9
            ctx.beginPath()
            ctx.moveTo(d.x, d.y - 30)
            ctx.lineTo(d.x, d.y)
            ctx.stroke()
          }
          ctx.fillStyle = 'rgba(232, 226, 255, 0.38)'
          ctx.beginPath()
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2)
          ctx.fill()
          ctx.fillStyle = 'rgba(255, 255, 255, 0.7)'
          ctx.beginPath()
          ctx.arc(d.x - d.r * 0.3, d.y - d.r * 0.35, d.r * 0.32, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [reduced])

  return <canvas ref={ref} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />
}
