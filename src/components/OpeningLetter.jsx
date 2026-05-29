import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Heart, Lock } from 'lucide-react'

const getRemainingMs = (unlockAt) =>
  Math.max(unlockAt.getTime() - Date.now(), 0)

const defaultCopy = {
  countdownLabels: ['Hari', 'Jam', 'Menit', 'Detik'],
  openText: 'open it!',
  lockedText: 'locked until birthday',
  lockedUntil: 'Bisa dibuka pada',
  lockedNote: 'Suratnya belum bisa dibuka. Tunggu countdown ini sampai 00.',
  unlockedNote: 'Sekarang waktunya. Surat ini sudah bisa dibuka.',
  ariaOpen: 'Open birthday letter',
  ariaLocked: 'Birthday letter is locked until',
  kicker: 'For Pricill',
  title: 'A Little Birthday Trip',
  paragraphs: [
    'Dear Pricill,',
    'I made a little birthday trip for you.',
    'Take your time, follow the little guide, and let this page say the things my heart wants you to know.',
    'With love, Bocil',
  ],
  startButton: 'Start the Trip',
}

const formatCountdown = (remainingMs, labels) => {
  const totalSeconds = Math.ceil(remainingMs / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return [
    { label: labels[0], value: days },
    { label: labels[1], value: hours },
    { label: labels[2], value: minutes },
    { label: labels[3], value: seconds },
  ]
}

function OpeningLetter({ copy = defaultCopy, onOpen, unlockAt, unlockLabel }) {
  const [isInvitationOpen, setIsInvitationOpen] = useState(false)
  const [remainingMs, setRemainingMs] = useState(() => getRemainingMs(unlockAt))
  const isUnlocked = remainingMs <= 0
  const countdown = formatCountdown(remainingMs, copy.countdownLabels)

  useEffect(() => {
    const updateRemainingTime = () => {
      setRemainingMs(getRemainingMs(unlockAt))
    }

    updateRemainingTime()
    const timer = window.setInterval(updateRemainingTime, 1000)

    return () => window.clearInterval(timer)
  }, [unlockAt])

  const openInvitation = () => {
    if (!isUnlocked) {
      return
    }

    setIsInvitationOpen(true)
  }

  return (
    <motion.section
      key="opening-letter"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f1e7ff] px-5 text-purple-900"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.65, ease: 'easeOut' }}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.72),transparent_48%),radial-gradient(circle_at_20%_18%,rgba(196,181,253,0.38),transparent_30%),radial-gradient(circle_at_80%_76%,rgba(244,193,218,0.24),transparent_34%)]" />

      <AnimatePresence mode="wait">
        {!isInvitationOpen ? (
          <motion.button
            key="sealed-letter"
            type="button"
            onClick={openInvitation}
            className="group relative z-10 flex flex-col items-center gap-5 rounded-[2rem] p-4 outline-none focus-visible:ring-4 focus-visible:ring-violet-300/70"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.96 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            whileTap={isUnlocked ? { scale: 0.98 } : undefined}
            aria-disabled={!isUnlocked}
            aria-label={
              isUnlocked
                ? copy.ariaOpen
                : `${copy.ariaLocked} ${unlockLabel}`
            }
          >
            <motion.div
              className="relative h-48 w-72 drop-shadow-[0_22px_42px_rgba(167,139,250,0.28)] sm:h-56 sm:w-[22rem]"
              animate={{
                y: [0, -10, 0],
                rotate: [-1.4, 1.4, -1.4],
              }}
              transition={{
                duration: 3.2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              <svg
                className="h-full w-full overflow-visible"
                viewBox="0 0 360 230"
                role="img"
                aria-hidden="true"
              >
                <defs>
                  <filter
                    id="letterSoftShadow"
                    x="-20%"
                    y="-30%"
                    width="140%"
                    height="160%"
                  >
                    <feDropShadow
                      dx="0"
                      dy="16"
                      stdDeviation="14"
                      floodColor="#c4b5fd"
                      floodOpacity="0.38"
                    />
                  </filter>
                  <linearGradient id="heartSeal" x1="0" x2="1" y1="0" y2="1">
                    <stop offset="0%" stopColor="#f0abfc" />
                    <stop offset="100%" stopColor="#c084fc" />
                  </linearGradient>
                </defs>
                <g filter="url(#letterSoftShadow)">
                  <path
                    d="M38 66 C38 55 47 48 58 48 H302 C313 48 322 55 322 66 V168 C322 179 313 186 302 186 H58 C47 186 38 179 38 168 Z"
                    fill="white"
                  />
                  <path
                    d="M44 60 L180 143 L316 60"
                    fill="none"
                    stroke="#efe4ff"
                    strokeWidth="13"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M44 178 L142 104"
                    fill="none"
                    stroke="#efe4ff"
                    strokeWidth="13"
                    strokeLinecap="round"
                  />
                  <path
                    d="M316 178 L218 104"
                    fill="none"
                    stroke="#efe4ff"
                    strokeWidth="13"
                    strokeLinecap="round"
                  />
                  <path
                    d="M48 61 C48 53 55 48 64 48 H296 C305 48 312 53 312 61"
                    fill="none"
                    stroke="white"
                    strokeWidth="14"
                    strokeLinecap="round"
                  />
                </g>
                <motion.path
                  d="M180 158 C159 139 137 125 137 101 C137 86 149 75 163 75 C172 75 178 80 180 87 C183 80 190 75 199 75 C213 75 224 86 224 101 C224 125 202 139 180 158 Z"
                  fill="url(#heartSeal)"
                  animate={{ scale: [1, 1.08, 1] }}
                  transition={{
                    duration: 1.7,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  style={{ transformOrigin: '180px 116px' }}
                />
              </svg>
            </motion.div>
            <motion.p
              className="text-lg font-semibold lowercase tracking-wide text-violet-500 drop-shadow-sm sm:text-xl"
              animate={{ opacity: [0.55, 1, 0.55], y: [0, -2, 0] }}
              transition={{
                duration: 1.8,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              {isUnlocked ? copy.openText : copy.lockedText}
            </motion.p>
            {!isUnlocked && (
              <motion.div
                className="w-full max-w-md rounded-[1.5rem] border border-white/80 bg-white/60 p-4 shadow-lavender backdrop-blur-md sm:p-5"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.15 }}
              >
                <div className="mb-3 flex items-center justify-center gap-2 text-sm font-semibold text-violet-500">
                  <Lock className="h-4 w-4" />
                  {copy.lockedUntil} {unlockLabel}
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {countdown.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-2xl border border-purple-100 bg-white/70 px-2 py-3 text-center shadow-sm"
                    >
                      <div className="text-2xl font-bold tabular-nums text-purple-800 sm:text-3xl">
                        {String(item.value).padStart(2, '0')}
                      </div>
                      <div className="mt-1 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-violet-400 sm:text-xs">
                        {item.label}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-sm font-medium leading-6 text-purple-600">
                  {copy.lockedNote}
                </p>
              </motion.div>
            )}
            {isUnlocked && (
              <p className="max-w-xs text-sm font-medium text-purple-500">
                {copy.unlockedNote}
              </p>
            )}
          </motion.button>
        ) : (
          <motion.div
            key="invitation-note"
            initial={{ opacity: 0, y: 22, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="relative z-10 mx-auto w-full max-w-2xl rounded-[2rem] border border-purple-200/80 bg-white/72 p-6 text-center shadow-lavender backdrop-blur-md sm:p-9"
          >
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-violet-100 text-violet-500 shadow-lg shadow-purple-200/45">
              <Heart className="h-8 w-8 fill-violet-200" />
            </div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-violet-500">
              {copy.kicker}
            </p>
            <h1 className="mt-3 text-3xl font-bold text-purple-800 sm:text-4xl">
              {copy.title}
            </h1>
            <div className="mx-auto mt-6 max-w-xl space-y-4 text-left text-base leading-8 text-purple-700 sm:text-lg">
              {copy.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <motion.button
              type="button"
              onClick={onOpen}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.98 }}
              className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-violet-400 to-purple-500 px-8 py-3 text-base font-semibold text-white shadow-glow transition hover:from-violet-500 hover:to-purple-600 focus:outline-none focus:ring-4 focus:ring-violet-200"
            >
              {copy.startButton}
              <ArrowRight className="h-5 w-5" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  )
}

export default OpeningLetter
