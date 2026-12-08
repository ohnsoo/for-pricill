import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { engine } from '../audio/engine'
import { DEAL_BUTTONS, EAT, END, GACHA, HUG, MOODS, OFFERS, TITLE } from '../content'

const INK = '#21162E'

// ------------------------------------------------------------ Tombol bergaya kartu komik Oncil
const TONES = {
  violet: 'bg-violet text-white',
  paper: 'bg-white text-ink',
  lilac: 'bg-lilac-light text-ink',
  gold: 'bg-gold text-ink',
  wa: 'bg-wa text-white',
}
export function Btn({ tone = 'violet', className = '', children, onClick, disabled, style, sound = true, ...rest }) {
  return (
    <motion.button
      type="button"
      whileTap={{ y: 3, boxShadow: '0 0px 0 #21162E' }}
      whileHover={{ y: -2 }}
      transition={{ type: 'spring', stiffness: 600, damping: 22 }}
      disabled={disabled}
      onClick={(ev) => {
        if (sound) engine.cue('pop')
        onClick?.(ev)
      }}
      style={style}
      className={`no-select rounded-full border-[3px] border-ink px-5 py-2.5 text-[15px] font-extrabold shadow-pop outline-none focus-visible:ring-4 focus-visible:ring-gold disabled:opacity-50 ${TONES[tone]} ${className}`}
      {...rest}
    >
      {children}
    </motion.button>
  )
}

const pop = {
  initial: { opacity: 0, y: 10, scale: 0.96 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: 6, transition: { duration: 0.15 } },
  transition: { type: 'spring', stiffness: 420, damping: 28 },
}

// ------------------------------------------------------------ Kartu pembuka
export function TitleCard({ onStart }) {
  return (
    <motion.div
      className="absolute inset-0 z-30 flex items-center justify-center bg-plum-deep/55 px-4 backdrop-blur-[2px]"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.6 } }}
    >
      <motion.div
        initial={{ y: 30, rotate: -4, opacity: 0 }}
        animate={{ y: 0, rotate: -1.5, opacity: 1 }}
        exit={{ y: -30, rotate: 4, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 160, damping: 16, delay: 0.25 }}
        className="relative w-full max-w-[360px] rounded-[26px] border-[3px] border-ink bg-paper px-6 pb-6 pt-8 text-center shadow-card"
      >
        <div className="absolute -top-4 left-1/2 h-8 w-28 -translate-x-1/2 rotate-[-3deg] rounded-sm bg-lilac/80" aria-hidden="true" />
        <p className="text-[12px] font-extrabold uppercase tracking-[0.24em] text-violet">{TITLE.kicker}</p>
        <h1 className="mt-1 font-hand text-[52px] leading-[0.9] text-ink">{TITLE.title}</h1>
        <svg viewBox="-60 -150 120 156" className="mx-auto mt-1 h-24 w-24" aria-hidden="true">
          <g stroke={INK} strokeWidth="4.5">
            <ellipse cx="-18" cy="-112" rx="13" ry="34" fill="#fff" transform="rotate(-10 -18 -84)" />
            <ellipse cx="18" cy="-112" rx="13" ry="34" fill="#fff" transform="rotate(10 18 -84)" />
            <circle cx="0" cy="-48" r="40" fill="#fff" />
          </g>
          <ellipse cx="-19" cy="-110" rx="5" ry="22" fill="#F2A3B6" transform="rotate(-10 -18 -84)" />
          <ellipse cx="19" cy="-110" rx="5" ry="22" fill="#F2A3B6" transform="rotate(10 18 -84)" />
          <circle cx="-14" cy="-52" r="5" fill={INK} />
          <circle cx="14" cy="-52" r="5" fill={INK} />
          <ellipse cx="0" cy="-40" rx="4" ry="3" fill="#F2A3B6" />
          <ellipse cx="-26" cy="-36" rx="8" ry="5" fill="#F2A3B6" opacity="0.7" />
          <ellipse cx="26" cy="-36" rx="8" ry="5" fill="#F2A3B6" opacity="0.7" />
        </svg>
        <p className="mt-1 flex items-center justify-center gap-2 text-sm font-semibold text-ink-soft">
          <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
            <path d="M4 9 H8 L13 5 V19 L8 15 H4 Z" fill="currentColor" />
            <path d="M16 9 Q18.5 12 16 15 M18.5 6.5 Q23 12 18.5 17.5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
          </svg>
          {TITLE.note}
        </p>
        <Btn className="mt-4 w-full py-3 text-lg" onClick={onStart} sound={false}>
          {TITLE.start}
        </Btn>
      </motion.div>
    </motion.div>
  )
}

export function SoundToggle({ muted, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}
      className="no-select grid h-11 w-11 place-items-center rounded-full border-[3px] border-ink bg-paper text-ink shadow-pop-sm active:translate-y-[2px] active:shadow-none"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path d="M4 9 H8 L13 5 V19 L8 15 H4 Z" fill="currentColor" />
        {muted ? (
          <path d="M16 9 L21 15 M21 9 L16 15" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        ) : (
          <path d="M16 9 Q18.5 12 16 15 M18.5 6.5 Q23 12 18.5 17.5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
        )}
      </svg>
    </button>
  )
}

// ------------------------------------------------------------ Pintu
export function DoorPanel({ label, onOpen }) {
  return (
    <motion.div {...pop} className="mt-3">
      <Btn className="w-full py-3 text-base" onClick={onOpen} sound={false}>
        {label}
      </Btn>
    </motion.div>
  )
}

// ------------------------------------------------------------ Cuaca hati
function WeatherIcon({ id }) {
  const cloud = 'M8,30 Q2,30 3,23 Q4,17 11,18 Q13,9 22,10 Q30,10 32,18 Q40,17 40,24 Q40,30 33,30 Z'
  return (
    <svg viewBox="0 0 44 48" className="h-10 w-10" aria-hidden="true">
      <path d={cloud} fill={id === 'gerimis' ? '#DDD0F4' : id === 'mendung' ? '#B4ACC8' : '#7F7799'} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      {id === 'badai' && <path d="M22,30 L17,39 L22,39 L18,47 L28,35 L23,35 L26,30 Z" fill="#FFE27A" stroke={INK} strokeWidth="2" strokeLinejoin="round" />}
      {(id === 'badai' || id === 'hujan') && <path d="M12,34 l-2,6 M30,34 l-2,6 M14,42 l-2,5" stroke="#6A8FD8" strokeWidth="2.6" strokeLinecap="round" />}
      {id === 'hujan' && <path d="M21,34 l-2,6 M24,42 l-2,5" stroke="#6A8FD8" strokeWidth="2.6" strokeLinecap="round" />}
      {id === 'gerimis' && <path d="M14,35 l-1,4 M28,37 l-1,4" stroke="#6A8FD8" strokeWidth="2.4" strokeLinecap="round" />}
    </svg>
  )
}
export function MoodPanel({ onPick }) {
  return (
    <motion.div {...pop} className="mt-3 grid grid-cols-2 gap-2">
      {MOODS.map((m, i) => (
        <motion.button
          key={m.id}
          type="button"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 * i, type: 'spring', stiffness: 400, damping: 26 }}
          whileTap={{ y: 3, boxShadow: '0 0px 0 #21162E' }}
          onClick={() => {
            engine.cue('pop', 0.8 + i * 0.12)
            onPick(m)
          }}
          className="no-select flex items-center gap-2 rounded-2xl border-[3px] border-ink bg-white px-2.5 py-2 text-left shadow-pop-sm outline-none focus-visible:ring-4 focus-visible:ring-gold"
        >
          <WeatherIcon id={m.id} />
          <span className="leading-tight">
            <span className="block text-[15px] font-extrabold text-ink">{m.label}</span>
            <span className="block text-[12px] font-medium text-ink-soft">{m.note}</span>
          </span>
        </motion.button>
      ))}
    </motion.div>
  )
}

// ------------------------------------------------------------ Tahan untuk peluk
export function HugPanel({ onStart, onCancel, onDone }) {
  const [p, setP] = useState(0)
  const [state, setState] = useState('idle') // idle | holding | cancelled | done
  const raf = useRef(0)
  const beat = useRef(0)
  const holdRef = useRef({ holding: false, p: 0, last: 0 })
  const DURATION = 3.2

  useEffect(() => () => {
    cancelAnimationFrame(raf.current)
    clearInterval(beat.current)
  }, [])

  const tick = (now) => {
    const h = holdRef.current
    const dt = Math.min(0.05, (now - h.last) / 1000)
    h.last = now
    h.p = Math.max(0, Math.min(1, h.p + (h.holding ? dt / DURATION : -dt / 0.8)))
    engine.setHug(h.p)
    setP(h.p)
    if (h.p >= 1) {
      h.holding = false
      clearInterval(beat.current)
      setState('done')
      onDone()
      return
    }
    if (h.holding || h.p > 0) raf.current = requestAnimationFrame(tick)
  }

  const down = (ev) => {
    ev.preventDefault()
    if (state === 'done') return
    const h = holdRef.current
    h.holding = true
    h.last = performance.now()
    setState('holding')
    onStart()
    engine.cue('heartbeat')
    clearInterval(beat.current)
    beat.current = setInterval(() => engine.cue('heartbeat'), 820)
    cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(tick)
  }
  const up = () => {
    const h = holdRef.current
    if (!h.holding) return
    h.holding = false
    clearInterval(beat.current)
    if (h.p < 1) {
      setState('cancelled')
      onCancel()
      engine.cue('aww')
    }
  }

  const R = 46
  const C = 2 * Math.PI * R
  return (
    <motion.div {...pop} className="mt-2 flex flex-col items-center">
      <button
        type="button"
        onPointerDown={down}
        onPointerUp={up}
        onPointerLeave={up}
        onPointerCancel={up}
        onKeyDown={(ev) => {
          if ((ev.key === ' ' || ev.key === 'Enter') && !ev.repeat) down(ev)
        }}
        onKeyUp={(ev) => {
          if (ev.key === ' ' || ev.key === 'Enter') up()
        }}
        onContextMenu={(ev) => ev.preventDefault()}
        aria-label={HUG.hold}
        className="no-select relative grid h-[118px] w-[118px] touch-none place-items-center rounded-full outline-none focus-visible:ring-4 focus-visible:ring-gold"
      >
        <svg viewBox="0 0 110 110" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
          <circle cx="55" cy="55" r={R} fill="#FBF3F7" stroke={INK} strokeWidth="3" />
          <circle cx="55" cy="55" r={R} fill="none" stroke="#E46A8C" strokeWidth="9" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - p)} />
          <circle cx="55" cy="55" r={R + 5} fill="none" stroke={INK} strokeWidth="3" />
        </svg>
        <motion.svg
          viewBox="-12 -12 24 22"
          className="relative h-12 w-12"
          animate={state === 'holding' ? { scale: [1, 1.18, 1, 1.12, 1] } : { scale: 1 }}
          transition={state === 'holding' ? { duration: 0.82, repeat: Infinity } : { duration: 0.2 }}
          aria-hidden="true"
        >
          <path d="M0 6 C -8 0 -10 -6 -5 -9 C -2 -11 0 -8 0 -6 C 0 -8 2 -11 5 -9 C 10 -6 8 0 0 6 Z" fill="#E46A8C" stroke={INK} strokeWidth="1.6" />
        </motion.svg>
      </button>
      <p className="mt-2 h-5 text-center text-[13px] font-bold text-ink-soft">
        {state === 'holding' ? `${HUG.holding} ${Math.round(p * 100)}%` : state === 'cancelled' ? HUG.cancel : state === 'done' ? '100%' : HUG.hold}
      </p>
    </motion.div>
  )
}

// ------------------------------------------------------------ Negosiasi porsi
export function DealPanel({ refusals, onYes, onNo }) {
  const last = refusals >= OFFERS.length - 1
  const yesScale = 1 + Math.min(refusals, 5) * 0.07
  const noScale = Math.max(0.68, 1 - refusals * 0.07)
  return (
    <motion.div {...pop} className="mt-3">
      {/* struk tawar-menawar */}
      <div className="relative mb-3 rounded-xl border-[2.5px] border-dashed border-ink/50 bg-[#FFFBEF] px-3 py-2 font-hand text-[22px] leading-[1.05] text-ink">
        <span className="absolute -top-2.5 right-3 rounded bg-gold px-1.5 font-sans text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink">penawaran</span>
        {OFFERS.slice(0, refusals + 1).map((o, i) => (
          <div key={o.label} className="flex items-baseline justify-between gap-2">
            <span className="relative">
              #{i + 1} {o.label}
              {i < refusals && (
                <motion.span
                  className="absolute left-0 top-1/2 h-[2.5px] w-full origin-left bg-[#C2416B]"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.35, delay: 0.1 }}
                />
              )}
            </span>
            <span className={i < refusals ? 'text-[#C2416B]' : 'text-violet'}>{i < refusals ? 'ditolak' : '?'}</span>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-center gap-3">
        <Btn
          tone="violet"
          onClick={onYes}
          style={{ transform: `scale(${yesScale})` }}
          className="origin-center"
          sound={false}
        >
          {last ? DEAL_BUTTONS.lastYes : DEAL_BUTTONS.yes}
        </Btn>
        <Btn
          tone={last ? 'gold' : 'paper'}
          onClick={last ? onYes : onNo}
          style={{ transform: `scale(${noScale})` }}
          className={refusals >= 3 && !last ? 'anim-wiggle' : ''}
          sound={false}
        >
          {last ? DEAL_BUTTONS.lastNo : DEAL_BUTTONS.no}
        </Btn>
      </div>
    </motion.div>
  )
}

// ------------------------------------------------------------ Gacha
export function GachaPanel({ stage, food, onSpin, onOk, onOwn, onWhatever }) {
  const [typing, setTyping] = useState(false)
  const [own, setOwn] = useState('')
  if (stage === 'spinning') {
    return (
      <motion.p {...pop} className="mt-3 text-center font-comic text-2xl tracking-wider text-violet">
        dikocok...
      </motion.p>
    )
  }
  if (stage === 'result' && food) {
    return (
      <motion.div {...pop} className="mt-3">
        <motion.div
          initial={{ rotate: -8, scale: 0.6 }}
          animate={{ rotate: -2, scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 14 }}
          className="relative mx-auto mb-3 w-fit rounded-lg border-[3px] border-ink bg-[#FFFBEF] px-5 py-1.5 text-center shadow-pop-sm"
        >
          <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-ink-soft">tiket makan hari ini</p>
          <p className="font-comic text-[30px] leading-none tracking-wide text-violet">{food.name}</p>
          <span className="absolute -right-4 -top-3 rotate-12 rounded-full border-2 border-[#C2416B] px-1.5 font-comic text-sm tracking-wide text-[#C2416B]">TAKDIR</span>
        </motion.div>
        {typing ? (
          <form
            className="flex gap-2"
            onSubmit={(ev) => {
              ev.preventDefault()
              if (own.trim()) onOwn(own.trim())
            }}
          >
            <input
              autoFocus
              value={own}
              onChange={(ev) => setOwn(ev.target.value.slice(0, 40))}
              placeholder={GACHA.ownPlaceholder}
              className="min-w-0 flex-1 rounded-full border-[3px] border-ink bg-white px-4 py-2 font-hand text-[24px] leading-none text-ink outline-none focus:ring-4 focus:ring-lilac"
            />
            <Btn type="submit" onClick={() => {}} disabled={!own.trim()}>
              {GACHA.ownOk}
            </Btn>
          </form>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Btn onClick={onOk}>{GACHA.ok}</Btn>
            <Btn tone="lilac" onClick={onSpin}>
              {GACHA.again}
            </Btn>
            <div className="flex w-full justify-center gap-4 pt-1 text-[13px] font-bold text-violet">
              <button type="button" className="underline decoration-2 underline-offset-4" onClick={() => setTyping(true)}>
                {GACHA.own}
              </button>
              <button type="button" className="underline decoration-2 underline-offset-4" onClick={onWhatever}>
                {GACHA.whatever}
              </button>
            </div>
          </div>
        )}
      </motion.div>
    )
  }
  return (
    <motion.div {...pop} className="mt-3 flex justify-center">
      <Btn tone="gold" className="px-8 py-3 font-comic text-[24px] tracking-wider" onClick={onSpin} sound={false}>
        {GACHA.spin}
      </Btn>
    </motion.div>
  )
}

// ------------------------------------------------------------ Makan: piring yang diketuk tiap suapan
const BITE_SPOTS = [
  [38, -6], [-34, 10], [12, 30], [-20, -30], [44, 22], [-44, -14], [20, -34], [-6, 6], [30, 2], [-28, 30], [6, -16], [-12, 20],
]
function Plate({ bites, target, food }) {
  const eaten = Math.min(1, bites / Math.max(target, 1))
  const scale = bites > target ? Math.max(0.35, 1 - (bites - target) * 0.12) : 1 - eaten * 0.25
  const shown = BITE_SPOTS.slice(0, Math.min(bites, BITE_SPOTS.length))
  const label = food.length > 18 ? `${food.slice(0, 17)}…` : food
  return (
    <svg viewBox="-110 -110 220 220" className="h-full w-full" aria-hidden="true">
      <defs>
        <mask id="bitten">
          <rect x="-110" y="-110" width="220" height="220" fill="#fff" />
          {shown.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={17} fill="#000" />
          ))}
        </mask>
      </defs>
      <ellipse cx="4" cy="10" rx="100" ry="94" fill="#0E0618" opacity="0.25" />
      <circle r="98" fill="#FBF8FD" stroke={INK} strokeWidth="4" />
      <circle r="78" fill="none" stroke="#B9A2E4" strokeWidth="5" />
      <circle r="70" fill="#F3EEF7" />
      <g transform={`scale(${scale})`} style={{ transition: 'transform .35s ease' }}>
        <g mask="url(#bitten)">
          <path d="M-60,-8 C-62,-44 -20,-62 8,-58 C46,-56 66,-28 62,4 C58,40 26,60 -6,58 C-42,56 -58,28 -60,-8 Z" fill="#F6E2B3" stroke={INK} strokeWidth="3.5" />
          <path d="M-40,-20 q12,-14 24,0 q12,14 24,0 q12,-14 24,0 M-44,10 q12,-14 24,0 q12,14 24,0 q12,-14 24,0 M-30,36 q12,-12 24,0 q12,12 24,0" stroke="#D9B26A" strokeWidth="4" fill="none" strokeLinecap="round" />
          <circle cx="-22" cy="-36" r="6" fill="#7FB069" />
          <circle cx="30" cy="-20" r="5" fill="#7FB069" />
          <circle cx="12" cy="40" r="5" fill="#7FB069" />
          <ellipse cx="18" cy="6" rx="16" ry="11" fill="#fff" stroke={INK} strokeWidth="2.5" />
          <circle cx="18" cy="5" r="6.5" fill="#F2B33D" />
        </g>
      </g>
      <text y="92" textAnchor="middle" fontFamily='"Nanum Pen Script", cursive' fontSize="22" fill={INK} opacity="0.75">
        {label}
      </text>
    </svg>
  )
}

export function EatPanel({ bites, target, food, cheer, dealDone, onBite, onFinish }) {
  const [spoon, setSpoon] = useState(0)
  const [plus, setPlus] = useState([])
  return (
    <motion.div {...pop} className="mt-2">
      <div className="flex items-center gap-3">
        <motion.button
          type="button"
          onClick={() => {
            setSpoon((s) => s + 1)
            const id = Date.now()
            setPlus((p) => [...p.slice(-3), id])
            onBite()
          }}
          whileTap={{ scale: 0.94, rotate: -3 }}
          className="no-select relative h-[132px] w-[132px] shrink-0 rounded-full outline-none focus-visible:ring-4 focus-visible:ring-gold sm:h-[148px] sm:w-[148px]"
          aria-label={`Ketuk tiap nyuap. Sekarang ${bites} suap.`}
        >
          <Plate bites={bites} target={target} food={food} />
          {/* sendok yang menyendok */}
          <AnimatePresence>
            {spoon > 0 && (
              <motion.svg
                key={spoon}
                viewBox="0 0 40 120"
                className="pointer-events-none absolute -right-3 top-2 h-24 w-8"
                initial={{ x: 30, y: 40, rotate: 30, opacity: 0 }}
                animate={{ x: [30, -6, 20], y: [40, 6, -60], rotate: [30, 10, -10], opacity: [0, 1, 0] }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
                aria-hidden="true"
              >
                <ellipse cx="20" cy="18" rx="14" ry="17" fill="#D8D6E2" stroke={INK} strokeWidth="3" />
                <rect x="16" y="32" width="8" height="84" rx="4" fill="#D8D6E2" stroke={INK} strokeWidth="3" />
              </motion.svg>
            )}
          </AnimatePresence>
          <AnimatePresence>
            {plus.map((id) => (
              <motion.span
                key={id}
                className="pointer-events-none absolute left-1/2 top-1/3 font-comic text-3xl text-violet"
                style={{ WebkitTextStroke: '1.5px #21162E' }}
                initial={{ y: 0, opacity: 1, x: '-50%' }}
                animate={{ y: -70, opacity: 0 }}
                transition={{ duration: 0.9 }}
                onAnimationComplete={() => setPlus((p) => p.filter((x) => x !== id))}
              >
                +1
              </motion.span>
            ))}
          </AnimatePresence>
        </motion.button>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">{EAT.tap}</p>
          <p className="font-comic text-[34px] leading-none tracking-wide text-violet">{EAT.counter(bites, target)}</p>
          <div className="mt-1.5 flex flex-wrap gap-1" aria-hidden="true">
            {Array.from({ length: target }, (_, i) => (
              <motion.svg
                key={i}
                viewBox="-12 -12 24 22"
                className="h-4 w-4"
                animate={i < bites ? { scale: [1, 1.5, 1] } : { scale: 1 }}
                transition={{ duration: 0.35 }}
              >
                <path d="M0 6 C -8 0 -10 -6 -5 -9 C -2 -11 0 -8 0 -6 C 0 -8 2 -11 5 -9 C 10 -6 8 0 0 6 Z" fill={i < bites ? '#E46A8C' : '#fff'} stroke={INK} strokeWidth="2" />
              </motion.svg>
            ))}
          </div>
          <AnimatePresence mode="wait">
            {cheer && (
              <motion.p
                key={cheer.id}
                initial={{ opacity: 0, y: 6, rotate: -3 }}
                animate={{ opacity: 1, y: 0, rotate: -1 }}
                exit={{ opacity: 0 }}
                className="mt-1 font-hand text-[24px] leading-none text-ink"
              >
                {cheer.text}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
      <AnimatePresence>
        {dealDone && (
          <motion.div {...pop} className="mt-3 flex justify-center">
            <Btn tone="violet" className="w-full py-3" onClick={onFinish}>
              {EAT.finish}
            </Btn>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export function ChoicePanel({ options }) {
  return (
    <motion.div {...pop} className="mt-3 flex flex-wrap justify-center gap-2">
      {options.map((o, i) => (
        <Btn key={o.label} tone={i === 0 ? 'violet' : 'paper'} onClick={o.onClick}>
          {o.label}
        </Btn>
      ))}
    </motion.div>
  )
}

// ------------------------------------------------------------ Penutup
// Label lagu penutup: equalizer kecil yang ikut bergoyang; ketuk buat jeda/lanjut.
function SongChip() {
  const [playing, setPlaying] = useState(false)
  useEffect(() => engine.onSong(setPlaying), [])
  if (!engine.hasSong) return null
  return (
    <motion.button
      type="button"
      onClick={() => engine.toggleSong()}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.9 }}
      className="no-select mx-auto mb-3 flex items-center gap-2.5 rounded-full border-[2.5px] border-ink bg-plum px-3.5 py-1.5 text-left text-paper shadow-pop-sm active:translate-y-[2px] active:shadow-none"
      aria-label={playing ? `Jeda lagu ${END.song.title}` : `Putar lagu ${END.song.title}`}
    >
      <span className="flex h-4 items-end gap-[3px]" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <motion.span
            key={i}
            className="w-[3px] rounded-full bg-gold"
            animate={playing ? { height: ['30%', '100%', '45%', '80%', '30%'] } : { height: '30%' }}
            transition={playing ? { duration: 0.9 + i * 0.17, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.3 }}
          />
        ))}
      </span>
      <span className="text-[13px] leading-tight">
        <span className="font-extrabold">{END.song.title}</span>
        <span className="text-lilac"> · {END.song.artist}</span>
      </span>
      <span className="ml-1 text-[11px] font-bold text-lilac">{playing ? 'II' : '▶'}</span>
    </motion.button>
  )
}

export function ReportPanel({ count, waText, onAgain }) {
  return (
    <motion.div {...pop} className="mt-2">
      <motion.div
        initial={{ rotate: -6, y: 20, opacity: 0 }}
        animate={{ rotate: -1.2, y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 160, damping: 15, delay: 0.15 }}
        className="relative mb-3 rounded-md border-[2.5px] border-ink bg-[#FFFBEF] px-4 pb-3 pt-4 shadow-pop-sm"
        style={{ backgroundImage: 'repeating-linear-gradient(transparent 0 25px, rgba(141,98,216,.18) 25px 26px)' }}
      >
        <span className="absolute -top-3 left-6 h-6 w-20 -rotate-6 bg-lilac/80" aria-hidden="true" />
        <span className="absolute -top-3 right-6 h-6 w-16 rotate-6 bg-gold/70" aria-hidden="true" />
        <p className="font-hand text-[26px] leading-[1] text-ink">{END.note.to}</p>
        {[].concat(END.note.body).map((para, i) => (
          <p key={i} className="mt-1.5 font-hand text-[21px] leading-[1.04] text-ink sm:text-[23px]">
            {para}
          </p>
        ))}
        <p className="mt-1 text-right font-hand text-[26px] leading-none text-violet">- {END.note.from}</p>
      </motion.div>
      <SongChip />
      <a
        href={`https://wa.me/${END.waNumber}?text=${encodeURIComponent(waText)}`}
        target="_blank"
        rel="noreferrer"
        onClick={() => engine.cue('tada')}
        className="no-select flex w-full items-center justify-center gap-2 rounded-full border-[3px] border-ink bg-wa px-5 py-3 text-[16px] font-extrabold text-white shadow-pop active:translate-y-[3px] active:shadow-none"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <path d="M12 3 A9 9 0 0 0 4.2 16.5 L3 21 L7.6 19.8 A9 9 0 1 0 12 3 Z" fill="#fff" />
          <path d="M9 8 Q8 8.5 8.2 10 Q9 13 12.5 15 Q14 15.8 15 15 L15.6 14 L13.8 13 L13 13.8 Q11.2 13 10.3 11.2 L11 10.4 L10.1 8.4 Z" fill="#2DB36B" />
        </svg>
        {END.report}
      </a>
      <div className="mt-2 flex items-center justify-between px-1 text-[12px] font-semibold text-ink-soft">
        <span>{END.count(count)}</span>
        <button type="button" onClick={onAgain} className="font-bold text-violet underline decoration-2 underline-offset-4">
          {END.again}
        </button>
      </div>
    </motion.div>
  )
}
