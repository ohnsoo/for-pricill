import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { engine } from './audio/engine'
import Oncil from './art/Oncil'
import Bunny from './art/Bunny'
import RainCanvas from './art/RainCanvas'
import { Mood, Room, Sky } from './art/World'
import { FLOOR, VB } from './art/stage'
import { Burst, Gacha, SfxText } from './art/Props'
import Dialog from './ui/Dialog'
import { ChoicePanel, DealPanel, DoorPanel, EatPanel, GachaPanel, HugPanel, MoodPanel, ReportPanel, SoundToggle, TitleCard } from './ui/Panels'
import { ACCEPT, ARRIVE, BUNNY_HELLO, CHARM, DOOR, EAT, END, FOODS, GACHA, HUG, OFFERS, timeInfo } from './content'

const ONCIL_SCALE = 0.5
const HOME = { oncil: 905, bunny: 690 }
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const rainOf = (w) => clamp((w - 0.5) / 3.5)
const CONFETTI = ['#8D62D8', '#B9A2E4', '#E3BE72', '#F2A3B6', '#FFFFFF']

const INITIAL = {
  oncil: { show: false, x: 520, expr: 'worried', pose: 'bowl', walk: false, portion: 1, glow: 0, charm: true, kneel: false, gaze: [0, 0] },
  bunny: { show: false, x: HOME.bunny, y: FLOOR, s: 0.9, pose: 'idle', expr: 'happy', sign: null },
  gacha: { show: false, spinning: false, drop: 0 },
}

function readCount() {
  try {
    return Number(localStorage.getItem('bujuk-makan-count') || 0)
  } catch {
    return 0
  }
}
function saveCount(n) {
  try {
    localStorage.setItem('bujuk-makan-count', String(n))
  } catch {
    /* mode privat: abaikan */
  }
}

export default function App() {
  const reduced = useReducedMotion()
  const [ti] = useState(() => timeInfo())
  const [phase, setPhase] = useState('title')
  const [line, setLine] = useState(null)
  const [ui, setUi] = useState(null)
  const [holdUi, setHoldUi] = useState(false)
  const [oncil, setOncil] = useState(INITIAL.oncil)
  const [bunny, setBunny] = useState(INITIAL.bunny)
  const [gacha, setGacha] = useState(INITIAL.gacha)
  const [weather, setWeather] = useState(3)
  const [warmth, setWarmth] = useState(0.25)
  const [doorOpen, setDoorOpen] = useState(false)
  const [fx, setFx] = useState([])
  const [flash, setFlash] = useState(0)
  const [refusals, setRefusals] = useState(0)
  const [food, setFood] = useState(null)
  const [bites, setBites] = useState(0)
  const [cheer, setCheer] = useState(null)
  const [dealDone, setDealDone] = useState(false)
  const [muted, setMuted] = useState(false)
  const [count, setCount] = useState(0)
  const [offer, setOffer] = useState(OFFERS[0])
  const [mood, setMood] = useState(null)
  const [canAdvance, setCanAdvance] = useState(false)
  // kamera: titik fokus (koordinat panggung) — di HP layar sempit, jadi kamera geser ke pintu dulu
  const [cam, setCam] = useState(800)
  const [stageSize, setStageSize] = useState({ w: 0, h: 0 })

  const story = useRef({ mood: null, refusals: 0, offer: OFFERS[0], food: null, bites: 0, eatW: 1, lastFood: -1 })
  const rest = useRef([])
  const after = useRef(null)
  const autoAfter = useRef(true)
  const timers = useRef([])
  const uid = useRef(0)
  const stageRef = useRef(null)
  const uiRef = useRef(null)
  useEffect(() => {
    uiRef.current = ui
  }, [ui])
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setStageSize({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const camPx = (() => {
    const { w, h } = stageSize
    if (!w || !h) return 0
    const sc = Math.max(w / VB.w, h / VB.h)
    const room = Math.max(0, (VB.w * sc - w) / 2)
    return Math.max(-room, Math.min(room, (VB.w / 2 - cam) * sc))
  })()

  const later = useCallback((ms, fn) => {
    const id = setTimeout(fn, ms)
    timers.current.push(id)
    return id
  }, [])

  // ---------------------------------------------------------- dialog
  const show = useCallback((l) => {
    if (l.who === 'oncil') {
      setOncil((o) => ({
        ...o,
        expr: l.expr ?? o.expr,
        pose: l.sit ? 'sit' : (l.pose ?? (o.pose === 'sit' ? 'idle' : o.pose)),
        kneel: !!l.kneel,
        gaze: l.look === 'down' ? [0.3, 1] : [0, 0],
      }))
    }
    if (l.who === 'bunny' && l.expr) setBunny((b) => ({ ...b, expr: l.expr }))
    l.do?.()
    uid.current += 1
    setLine({ ...l, key: uid.current })
  }, [])

  const say = useCallback(
    (lines, then, { auto = true, keepUi = false } = {}) => {
      if (!keepUi) setUi(null)
      setHoldUi(keepUi)
      rest.current = lines.slice(1)
      after.current = then ?? null
      autoAfter.current = auto
      setCanAdvance(lines.length > 1 || (!!then && !auto))
      show(lines[0])
    },
    [show],
  )

  const advance = useCallback(() => {
    if (rest.current.length) {
      show(rest.current.shift())
      setCanAdvance(rest.current.length > 0 || (!!after.current && !autoAfter.current))
      return
    }
    const fn = after.current
    after.current = null
    setCanAdvance(false)
    fn?.()
  }, [show])

  const onTyped = useCallback(() => {
    if (!rest.current.length && after.current && autoAfter.current) {
      const fn = after.current
      after.current = null
      later(380, fn)
    }
  }, [later])

  // ---------------------------------------------------------- efek visual
  const pushFx = useCallback(
    (item, ms = 1500) => {
      uid.current += 1
      const id = uid.current
      setFx((f) => [...f, { ...item, id }])
      later(ms, () => setFx((f) => f.filter((x) => x.id !== id)))
    },
    [later],
  )

  const party = useCallback(
    (power = 1) => {
      confetti({
        particleCount: Math.round(90 * power),
        spread: 75,
        startVelocity: 38,
        origin: { y: 0.55 },
        colors: CONFETTI,
        shapes: ['circle', 'square'],
        scalar: 0.9,
        disableForReducedMotion: true,
      })
    },
    [],
  )

  // hujan & suasana mengikuti cuaca hati
  useEffect(() => {
    engine.rainTo(rainOf(weather), 3)
  }, [weather])

  // petir saat badai
  const storm = weather >= 3.6 && phase !== 'title'
  useEffect(() => {
    if (!storm) return undefined
    let id
    const loop = () => {
      id = setTimeout(() => {
        setFlash((f) => f + 1)
        engine.thunder(0.35 + Math.random() * 0.55)
        loop()
      }, 6500 + Math.random() * 8000)
    }
    loop()
    return () => clearTimeout(id)
  }, [storm])

  // parallax: langit bergeser mengikuti kursor (kesan dalam di balik jendela)
  const onMove = (ev) => {
    const el = stageRef.current
    if (!el || reduced || ev.pointerType === 'touch') return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--px', ((ev.clientX - r.left) / r.width - 0.5).toFixed(3))
    el.style.setProperty('--py', ((ev.clientY - r.top) / r.height - 0.5).toFixed(3))
  }

  // ---------------------------------------------------------- ALUR CERITA
  const knock = useCallback(() => {
    engine.cue('knock')
    pushFx({ type: 'text', text: 'TOK TOK TOK', x: 500, y: 380, size: 54, rot: -5 }, 1300)
  }, [pushFx])

  const enter = useCallback(() => {
    setPhase('play')
    setCam(560)
    setWeather(3)
    setWarmth(0.25)
    engine.setMood(3)
    engine.music('hujan')
    say([{ who: 'narasi', text: DOOR.narration(ti) }], () => setUi('door'))
    later(1500, knock)
    later(4600, () => {
      if (uiRef.current === 'door') knock()
    })
  }, [knock, later, say, ti])

  const start = useCallback(() => {
    engine.init()
    engine.rainTo(rainOf(3), 2)
    enter()
  }, [enter])

  const openDoor = useCallback(() => {
    setUi(null)
    engine.cue('door')
    setDoorOpen(true)
    later(1100, () => setCam(800))
    later(650, () => {
      setOncil({ ...INITIAL.oncil, show: true, x: HOME.oncil, walk: true })
      engine.cue('steps', 4, 0.42)
    })
    later(2500, () => {
      setOncil((o) => ({ ...o, walk: false }))
      setDoorOpen(false)
    })
    later(2700, () =>
      say(ARRIVE, () => setUi('mood')),
    )
  }, [later, say])

  const bunnyAppear = useCallback(() => {
    setOncil((o) => ({ ...o, glow: 1 }))
    later(650, () => {
      engine.cue('poof')
      setOncil((o) => ({ ...o, charm: false, glow: 0, expr: 'awe', gaze: [0, 0] }))
      setBunny({ ...INITIAL.bunny, show: true, pose: 'cheer', expr: 'sparkle' })
      pushFx({ type: 'burst', kind: 'star', x: HOME.oncil + 20, y: FLOOR - 110, n: 9 }, 1600)
      pushFx({ type: 'text', text: 'POF!', x: HOME.oncil - 40, y: FLOOR - 200, size: 58, rot: 8 }, 1200)
      later(1000, () => setBunny((b) => ({ ...b, pose: 'idle' })))
      later(900, () =>
        say(BUNNY_HELLO, () => {
          engine.music('peluk')
          setBunny((b) => ({ ...b, pose: 'hug', expr: 'love' }))
          setUi('hug')
        }),
      )
    })
  }, [later, pushFx, say])

  const pickMood = useCallback(
    (m) => {
      story.current.mood = m
      setMood(m)
      setWeather(m.level)
      setWarmth(clamp(0.5 - m.level / 10))
      engine.setMood(m.level)
      if (m.id === 'badai') engine.cut('badai', { tape: false, delay: 0.6 })
      const charm = CHARM.map((l, i) => (i === 0 ? { ...l, do: () => { setOncil((o) => ({ ...o, glow: 0.55 })); engine.cue('shimmer') } } : l))
      say([...m.say, ...charm], bunnyAppear)
    },
    [bunnyAppear, say],
  )

  const startDeal = useCallback(() => {
    engine.music('bujuk')
    const o = OFFERS[0]
    story.current.refusals = 0
    setRefusals(0)
    setOncil((c) => ({ ...c, pose: 'bowl', portion: o.portion, expr: 'happy', kneel: false }))
    setBunny((b) => ({ ...b, x: HOME.bunny, y: FLOOR, s: 0.9, pose: 'sign', sign: o.sign, expr: 'happy' }))
    say(o.say, () => setUi('deal'))
  }, [say])

  const hugStart = useCallback(() => {
    setBunny((b) => ({ ...b, x: 800, y: 1075, s: 2.3, pose: 'hug', expr: 'love' }))
  }, [])
  const hugCancel = useCallback(() => {
    setBunny((b) => ({ ...b, x: HOME.bunny, y: FLOOR, s: 0.9, pose: 'hug', expr: 'teary' }))
  }, [])
  const hugDone = useCallback(() => {
    engine.cue('hugDone')
    pushFx({ type: 'burst', kind: 'heart', x: 800, y: 640, n: 10, spread: 1.8 }, 1800)
    later(250, () => pushFx({ type: 'burst', kind: 'heart', x: 620, y: 720, n: 7, spread: 1.2 }, 1700))
    later(450, () => pushFx({ type: 'burst', kind: 'heart', x: 980, y: 700, n: 7, spread: 1.2 }, 1700))
    setWeather((w) => Math.max(0.9, w - 0.7))
    setWarmth((w) => Math.min(1, w + 0.2))
    later(1300, () => {
      setBunny((b) => ({ ...b, x: HOME.bunny, y: FLOOR, s: 0.9, pose: 'cheer', expr: 'love' }))
      say(HUG.done, startDeal)
    })
  }, [later, pushFx, say, startDeal])

  const refuse = useCallback(() => {
    const r = Math.min(story.current.refusals + 1, OFFERS.length - 1)
    story.current.refusals = r
    setRefusals(r)
    const o = OFFERS[r]
    const bunnyExpr = ['happy', 'shock', 'worried', 'sparkle', 'teary', 'pout'][r]
    setBunny((b) => ({ ...b, sign: o.sign, expr: bunnyExpr, pose: r === 5 ? 'sit' : 'sign' }))
    setOncil((c) => ({ ...c, portion: o.portion }))
    if (r === 1) {
      engine.cue('scratch')
      engine.cue('hit')
      engine.cut('kaget', { delay: 1.15 })
      pushFx({ type: 'text', text: o.sfx, x: HOME.oncil, y: FLOOR - 470, size: 76, rot: -8, fill: '#FFE27A' }, 1500)
    } else if (r === 2) {
      engine.cue('growl')
      engine.cut('cemas', { tape: false, delay: 1.3 })
      pushFx({ type: 'text', text: o.sfx, x: 800, y: 980, size: 60, rot: 4, fill: '#F2A3B6' }, 1800)
    } else if (r === 3) {
      engine.cue('snareRoll', 0.9)
      engine.cut('tekad', { tape: false, delay: 0.95 })
    } else if (r === 4) {
      engine.cut('nangis', { tape: false, delay: 0.5 })
    } else {
      engine.cut('ngambek', { tape: false, delay: 0.4 })
      engine.cue('sadTrombone')
    }
    say(o.say, () => setUi('deal'))
  }, [pushFx, say])

  const startGacha = useCallback(() => {
    setGacha({ show: true, spinning: false, drop: 0 })
    setBunny((b) => ({ ...b, x: 735, pose: 'idle', expr: 'sparkle', sign: null }))
    setOncil((c) => ({ ...c, x: 990, walk: true, pose: 'idle', portion: null }))
    later(900, () => setOncil((c) => ({ ...c, walk: false })))
    setUi('gacha')
  }, [later])

  const accept = useCallback(() => {
    const o = OFFERS[story.current.refusals]
    story.current.offer = o
    setOffer(o)
    setUi(null)
    engine.cue('yes')
    engine.cut('bujuk', { tape: false, delay: 1.3 })
    setOncil((c) => ({ ...c, kneel: false, pose: 'armsUp', expr: 'laugh', portion: null }))
    setBunny((b) => ({ ...b, pose: 'cheer', expr: 'laugh', sign: null }))
    pushFx({ type: 'text', text: 'YES!', x: HOME.oncil - 20, y: FLOOR - 500, size: 84, rot: -6 }, 1500)
    later(420, () => party(1))
    setWeather((w) => Math.max(0.8, w - 0.6))
    setWarmth((w) => Math.min(1, w + 0.15))
    say(ACCEPT(o), startGacha)
  }, [later, party, pushFx, say, startGacha])

  const spin = useCallback(() => {
    setUi('spinning')
    setGacha((g) => ({ ...g, spinning: true, drop: 0 }))
    setBunny((b) => ({ ...b, pose: 'crank', expr: 'sparkle' }))
    engine.cue('crank', 1.5)
    engine.muffle(true)
    later(1550, () => {
      setGacha((g) => ({ ...g, spinning: false, drop: Date.now() }))
      setBunny((b) => ({ ...b, pose: 'idle' }))
      engine.cue('capsule')
    })
    later(2650, () => {
      engine.muffle(false)
      engine.cue('tada')
      let idx = Math.floor(Math.random() * FOODS.length)
      if (idx === story.current.lastFood) idx = (idx + 1) % FOODS.length
      story.current.lastFood = idx
      const f = FOODS[idx]
      story.current.food = f.name
      setFood(f)
      setGacha((g) => ({ ...g, drop: 0 }))
      pushFx({ type: 'burst', kind: 'star', x: 750, y: FLOOR - 20, n: 8 }, 1500)
      setBunny((b) => ({ ...b, pose: 'cheer', expr: 'laugh' }))
      later(900, () => setBunny((b) => ({ ...b, pose: 'idle' })))
      say([{ who: 'oncil', text: f.line, expr: 'happy' }], () => setUi('gachaResult'))
    })
  }, [later, pushFx, say])

  const goEat = useCallback(
    (name) => {
      setGacha((g) => ({ ...g, show: false }))
      engine.music('makan')
      setBunny((b) => ({ ...b, x: HOME.bunny, pose: 'idle', expr: 'happy' }))
      setOncil((c) => ({ ...c, x: HOME.oncil, walk: true, pose: 'idle' }))
      later(900, () => setOncil((c) => ({ ...c, walk: false })))
      say(EAT.ask(name), () => setUi('eatAsk'))
    },
    [later, say],
  )

  const chooseFood = useCallback(
    (kind, value) => {
      if (kind === 'ok') {
        goEat(story.current.food)
        return
      }
      const name = kind === 'own' ? value : GACHA.whateverName
      story.current.food = name
      setFood({ name })
      say([{ who: 'oncil', text: kind === 'own' ? GACHA.ownLine(value) : GACHA.whateverLine, expr: 'happy' }], () => goEat(name))
    },
    [goEat, say],
  )

  const eatReady = useCallback(() => {
    story.current.bites = 0
    story.current.eatW = Math.max(1, weather)
    setBites(0)
    setDealDone(false)
    setCheer(null)
    setOncil((c) => ({ ...c, pose: 'idle', expr: 'happy' }))
    setBunny((b) => ({ ...b, pose: 'idle', expr: 'happy' }))
    say(EAT.howTo, () => setUi('eat'))
  }, [say, weather])

  const eatWait = useCallback(() => {
    setBunny((b) => ({ ...b, pose: 'sit', expr: 'happy' }))
    say(EAT.wait, () => setUi('eatWait'))
  }, [say])

  const bite = useCallback(() => {
    const s = story.current
    const target = s.offer.bites
    s.bites += 1
    const n = s.bites
    setBites(n)
    engine.bite(n - 1)
    const exprs = ['happy', 'laugh', 'awe', 'happy']
    setOncil((c) => ({ ...c, expr: exprs[n % exprs.length], pose: n % 2 ? 'armsUp' : 'idle' }))
    setBunny((b) => ({ ...b, pose: 'cheer', expr: n % 2 ? 'laugh' : 'sparkle' }))
    later(700, () => setBunny((b) => ({ ...b, pose: 'idle' })))
    pushFx({ type: 'burst', kind: n % 3 === 0 ? 'star' : 'heart', x: HOME.bunny, y: FLOOR - 160, n: 5, spread: 0.7 }, 1300)
    // hujan mereda pelan-pelan tiap suapan
    setWeather(Math.max(0.35, s.eatW * (1 - Math.min(1, n / target))))
    setWarmth(clamp(0.55 + (n / target) * 0.4))
    if (n === target) {
      setCheer(null)
      engine.cue('fanfare')
      later(500, () => engine.cue('stamp'))
      later(300, () => party(1.4))
      pushFx({ type: 'text', text: 'DEAL!', x: 800, y: 420, size: 96, rot: -7, fill: '#B9A2E4' }, 1700)
      setDealDone(true)
      say(EAT.dealDone, () => setUi('eat'), { keepUi: true })
      setUi('eat')
    } else {
      const list = n < target ? EAT.cheers : EAT.extraCheers
      setCheer({ id: n, text: list[(n - 1) % list.length] })
    }
  }, [later, party, pushFx, say])

  const finish = useCallback(() => {
    setUi(null)
    setCheer(null)
    setWeather(0)
    setWarmth(1)
    engine.prepareSong()
    engine.rainTo(0, 4)
    engine.cue('clear')
    engine.ambient(ti.day ? 'birds' : 'crickets')
    engine.music('cerah')
    const n = readCount() + 1
    saveCount(n)
    setCount(n)
    setOncil((c) => ({ ...c, expr: 'awe', pose: 'idle' }))
    later(600, () => pushFx({ type: 'burst', kind: 'star', x: 1010, y: 260, n: 9, spread: 1.4 }, 1600))
    const lines = END.say.map((l, i) =>
      i === 1
        ? {
            ...l,
            do: () => {
              setBunny((b) => ({ ...b, pose: 'cheer', expr: 'love' }))
              later(1400, () => {
                setBunny((b) => ({ ...b, x: HOME.oncil + 20, y: FLOOR - 100, s: 0.1, pose: 'idle' }))
                engine.cue('shimmer', 0.9)
              })
              later(2100, () => {
                setBunny((b) => ({ ...b, show: false }))
                setOncil((c) => ({ ...c, charm: true, glow: 1 }))
              })
              later(3400, () => setOncil((c) => ({ ...c, glow: 0.25 })))
            },
          }
        : l,
    )
    say(lines, () => {
      setUi('report')
      later(600, () => engine.playSong())
    })
  }, [later, pushFx, say, ti.day])

  const restart = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    engine.stopSong()
    engine.ambient(null)
    engine.cut('hujan', { tape: true, delay: 1 })
    engine.rainTo(rainOf(3), 3)
    story.current = { mood: null, refusals: 0, offer: OFFERS[0], food: null, bites: 0, eatW: 1, lastFood: -1 }
    setOncil(INITIAL.oncil)
    setBunny(INITIAL.bunny)
    setGacha(INITIAL.gacha)
    setFood(null)
    setBites(0)
    setDealDone(false)
    setRefusals(0)
    setFx([])
    setDoorOpen(false)
    setOffer(OFFERS[0])
    setMood(null)
    enter()
  }, [enter])

  const toggleMute = () => {
    const m = !muted
    setMuted(m)
    engine.setMuted(m)
  }

  // ---------------------------------------------------------- tampilan
  const panel = (() => {
    switch (ui) {
      case 'door':
        return <DoorPanel label={DOOR.open} onOpen={openDoor} />
      case 'mood':
        return <MoodPanel onPick={pickMood} />
      case 'hug':
        return <HugPanel onStart={hugStart} onCancel={hugCancel} onDone={hugDone} />
      case 'deal':
        return <DealPanel refusals={refusals} onYes={accept} onNo={refuse} />
      case 'gacha':
        return <GachaPanel stage="idle" onSpin={spin} />
      case 'spinning':
        return <GachaPanel stage="spinning" />
      case 'gachaResult':
        return (
          <GachaPanel
            stage="result"
            food={food}
            onSpin={spin}
            onOk={() => chooseFood('ok')}
            onOwn={(v) => chooseFood('own', v)}
            onWhatever={() => chooseFood('whatever')}
          />
        )
      case 'eatAsk':
        return <ChoicePanel options={[{ label: EAT.ready, onClick: eatReady }, { label: EAT.notYet, onClick: eatWait }]} />
      case 'eatWait':
        return <ChoicePanel options={[{ label: EAT.waitDone, onClick: eatReady }]} />
      case 'eat':
        return (
          <EatPanel
            bites={bites}
            target={offer.bites}
            food={food?.name ?? ''}
            cheer={cheer}
            dealDone={dealDone}
            onBite={bite}
            onFinish={finish}
          />
        )
      case 'report':
        return (
          <ReportPanel
            count={count}
            waText={END.wa({
              food: food?.name ?? 'makanan',
              bites,
              deal: offer.label,
              mood: mood?.label ?? 'mendung',
            })}
            onAgain={restart}
          />
        )
      default:
        return null
    }
  })()

  return (
    <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-plum-deep lg:block">
      {/* ---------------- PANGGUNG ---------------- */}
      <div
        ref={stageRef}
        onPointerMove={onMove}
        className="relative min-h-[240px] flex-1 overflow-hidden lg:absolute lg:inset-0"
        style={{ '--px': 0, '--py': 0 }}
      >
        <div className="absolute inset-0" style={{ transform: `translate3d(${camPx}px,0,0)`, transition: reduced ? 'none' : 'transform 1.6s cubic-bezier(.45,.05,.25,1)' }}>
        <div className="absolute inset-[-24px]" style={{ transform: 'translate3d(calc(var(--px) * -22px), calc(var(--py) * -12px), 0)', transition: 'transform .4s ease-out' }}>
          <Sky weather={weather} day={ti.day} flash={flash} />
          <RainCanvas intensity={phase === 'title' ? rainOf(3) : rainOf(weather)} reduced={!!reduced} />
        </div>
        <svg viewBox={`0 0 ${VB.w} ${VB.h}`} preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full overflow-visible" role="img" aria-label="Kamar Pricill, hujan di luar jendela">
          <Room doorOpen={doorOpen} warmth={warmth} />

          <AnimatePresence>
            {gacha.show && (
              <motion.g
                key="gacha"
                initial={{ x: 600, y: FLOOR + 40, scale: 0, opacity: 0 }}
                animate={{ x: 600, y: FLOOR, scale: 0.9, opacity: 1 }}
                exit={{ y: FLOOR + 60, scale: 0, opacity: 0, transition: { duration: 0.35 } }}
                transition={{ type: 'spring', stiffness: 220, damping: 15 }}
                style={{ originY: 1 }}
              >
                <Gacha spinning={gacha.spinning} dropKey={gacha.drop} />
              </motion.g>
            )}
          </AnimatePresence>

          {oncil.show && (
            <motion.g initial={{ x: 520, y: FLOOR }} animate={{ x: oncil.x, y: FLOOR }} transition={{ duration: oncil.walk ? 1.8 : 0.9, ease: 'easeInOut' }}>
              <g transform={`scale(${ONCIL_SCALE})`}>
                <Oncil
                  expr={oncil.expr}
                  pose={oncil.pose}
                  walk={oncil.walk}
                  portion={oncil.portion}
                  glow={oncil.glow}
                  charm={oncil.charm}
                  kneel={oncil.kneel}
                  gaze={oncil.gaze}
                  phoneLit
                />
              </g>
            </motion.g>
          )}

          <AnimatePresence>
            {bunny.show && (
              <motion.g
                key="bunny"
                initial={{ x: HOME.oncil + 20, y: FLOOR - 100, scale: 0.1 }}
                animate={{ x: bunny.x, y: bunny.y, scale: bunny.s }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
                transition={{ type: 'spring', stiffness: 120, damping: 14 }}
                style={{ originX: 0.5, originY: 1 }}
              >
                <Bunny pose={bunny.pose} expr={bunny.expr} sign={bunny.sign} />
              </motion.g>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {fx.map((f) =>
              f.type === 'text' ? (
                <SfxText key={f.id} text={f.text} x={f.x} y={f.y} size={f.size} rot={f.rot} fill={f.fill} />
              ) : (
                <Burst key={f.id} x={f.x} y={f.y} kind={f.kind} n={f.n} spread={f.spread} />
              ),
            )}
          </AnimatePresence>

          <Mood warmth={warmth} />
        </svg>
        </div>

        {flash > 0 && <div key={flash} className="flash pointer-events-none absolute inset-0 bg-[#EDE6FF] mix-blend-screen" />}

        {phase !== 'title' && (
          <div className="absolute right-3 top-3 z-20 lg:right-5 lg:top-5">
            <SoundToggle muted={muted} onToggle={toggleMute} />
          </div>
        )}
      </div>

      {/* ---------------- DIALOG ---------------- */}
      <div className="relative z-10 shrink-0 px-4 pb-[max(14px,env(safe-area-inset-bottom))] lg:absolute lg:bottom-[6vh] lg:right-[4vw] lg:w-[440px] lg:p-0">
        {/* kalau isinya panjang (mis. surat penutup), kotak dialog bisa di-scroll */}
        <div className="mx-auto max-h-[calc(100dvh-230px)] max-w-[520px] overflow-y-auto overscroll-contain pb-1.5 pr-1 pt-4 lg:max-h-[86vh]">
          {phase !== 'title' && (
            <Dialog line={line} canAdvance={canAdvance} onAdvance={advance} onTyped={onTyped} holdUi={holdUi}>
              <AnimatePresence mode="wait">{panel && <motion.div key={ui}>{panel}</motion.div>}</AnimatePresence>
            </Dialog>
          )}
        </div>
      </div>

      <AnimatePresence>{phase === 'title' && <TitleCard key="title" onStart={start} />}</AnimatePresence>
    </div>
  )
}
