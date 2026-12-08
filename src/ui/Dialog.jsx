import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { engine } from '../audio/engine'

const NAMES = { oncil: 'Oncil', bunny: 'Kelinci' }

function Typer({ line, onDone, finishRef }) {
  const [n, setN] = useState(0)
  const doneRef = useRef(false)
  const len = line.text.length

  useEffect(() => {
    const finish = () => {
      if (doneRef.current) return
      doneRef.current = true
      setN(len)
      onDone()
    }
    finishRef.current = finish
    let i = 0
    const id = setInterval(() => {
      i += 1
      const ch = line.text[i - 1]
      if (line.who !== 'narasi' && i % 2 === 1 && ch && ch.trim()) engine.blip(line.who, line.expr)
      if (i >= len) {
        clearInterval(id)
        finish()
      } else {
        setN(i)
      }
    }, line.who === 'narasi' ? 30 : 24)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      <span>{line.text.slice(0, n)}</span>
      <span className="opacity-0">{line.text.slice(n)}</span>
    </>
  )
}

function SpeakerTag({ who }) {
  if (!NAMES[who]) return null
  const bunny = who === 'bunny'
  return (
    <div
      className={`absolute -top-4 left-4 flex items-center gap-1.5 rounded-full border-[3px] border-ink px-3 py-0.5 text-[13px] font-extrabold uppercase tracking-[0.14em] shadow-pop-sm ${
        bunny ? 'bg-white text-ink' : 'bg-violet text-white'
      }`}
    >
      <svg viewBox="-20 -24 40 40" className="h-4 w-4" aria-hidden="true">
        {bunny ? (
          <g stroke="#21162E" strokeWidth="2.5">
            <ellipse cx="-6" cy="-12" rx="4" ry="10" fill="#fff" />
            <ellipse cx="6" cy="-12" rx="4" ry="10" fill="#fff" />
            <circle cx="0" cy="4" r="11" fill="#fff" />
          </g>
        ) : (
          <g>
            <circle cx="0" cy="2" r="12" fill="#F1C79E" stroke="#21162E" strokeWidth="2.5" />
            <path d="M-12,-2 L-12,-8 L-4,-14 L2,-18 L4,-12 L10,-14 L12,-4 L6,-8 L0,-4 L-6,-8 Z" fill="#1A1820" stroke="#21162E" strokeWidth="2" />
          </g>
        )}
      </svg>
      {NAMES[who]}
    </div>
  )
}

// Kotak dialog: ketuk untuk mempercepat / lanjut.
export default function Dialog({ line, canAdvance, onAdvance, onTyped, holdUi = false, children }) {
  const [typed, setTyped] = useState(false)
  const finishRef = useRef(() => {})
  const [lineKey, setLineKey] = useState(line?.key)
  if (line?.key !== lineKey) {
    setLineKey(line?.key)
    setTyped(false)
  }

  const tap = () => {
    if (!line) return
    if (!typed) finishRef.current()
    else if (canAdvance) {
      engine.cue('pop', 1.4)
      onAdvance()
    }
  }

  useEffect(() => {
    const onKey = (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        if (ev.target instanceof HTMLButtonElement || ev.target instanceof HTMLInputElement) return
        ev.preventDefault()
        tap()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const narasi = line?.who === 'narasi'

  return (
    <motion.div
      layout
      transition={{ layout: { type: 'spring', stiffness: 380, damping: 32 } }}
      className="relative rounded-[24px] border-[3px] border-ink bg-paper px-4 pb-4 pt-5 shadow-card sm:px-5"
    >
      {line && <SpeakerTag who={line.who} />}
      {line && (
        <button
          type="button"
          onClick={tap}
          className="no-select block w-full cursor-pointer text-left outline-none"
          aria-label={canAdvance ? 'Lanjut' : 'Tampilkan semua teks'}
        >
          <p
            aria-live="polite"
            className={`min-h-[2.1em] font-hand leading-[1.02] ${narasi ? 'text-[26px] text-ink-soft sm:text-[28px]' : 'text-[29px] text-ink sm:text-[32px]'}`}
          >
            <Typer
              key={line.key}
              line={line}
              finishRef={finishRef}
              onDone={() => {
                setTyped(true)
                onTyped?.()
              }}
            />
          </p>
          {typed && canAdvance && (
            <span className="mt-1 flex items-center justify-end gap-1 text-[11px] font-bold uppercase tracking-[0.16em] text-violet">
              ketuk
              <svg viewBox="0 0 12 12" className="anim-nudge h-3 w-3" aria-hidden="true">
                <path d="M2 3 L6 8 L10 3 Z" fill="currentColor" />
              </svg>
            </span>
          )}
        </button>
      )}
      {typed || !line || holdUi ? children : null}
    </motion.div>
  )
}
