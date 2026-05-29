import { useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import { AnimatePresence, motion } from 'framer-motion'
import { Gift, Heart, Lock, Sparkles } from 'lucide-react'
import BirthdayCake from './BirthdayCake'
import SurpriseBalloons from './SurpriseBalloons'

const defaultCopy = {
  sectionKicker: 'One More Thing',
  sectionTitle: 'One More Surprise',
  lockedKicker: 'Locked',
  lockedText: 'Finish the mini game to unlock this surprise.',
  openButton: 'Open the Last Message',
  finalStopNote: 'This is the final stop of the trip.',
  finalMessageLabel: 'Final Message',
  badges: ['Loved', 'Celebrated', 'Special'],
}

function Surprise({
  copy = defaultCopy,
  isLocked = false,
  finalSurprise,
  message,
  onRevealEnding,
}) {
  const [isOpen, setIsOpen] = useState(false)
  const revealedMessageRef = useRef(null)
  const content = finalSurprise ?? {
    title: 'You Made It',
    subtitle: 'This is the last stop.',
    message,
    closing: 'Happy birthday, my favorite person.',
  }

  const launchSurprise = () => {
    if (isLocked) {
      return
    }

    setIsOpen(true)
    onRevealEnding?.()

    window.setTimeout(() => {
      revealedMessageRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })
    }, 180)

    const colors = ['#C4B5FD', '#DDD6FE', '#F5D0FE', '#FFFFFF', '#E9D5FF']

    confetti({
      particleCount: 90,
      spread: 72,
      startVelocity: 32,
      scalar: 0.88,
      origin: { y: 0.68 },
      colors,
    })

    window.setTimeout(() => {
      confetti({
        particleCount: 55,
        angle: 60,
        spread: 55,
        origin: { x: 0.15, y: 0.76 },
        colors,
      })
      confetti({
        particleCount: 55,
        angle: 120,
        spread: 55,
        origin: { x: 0.85, y: 0.76 },
        colors,
      })
    }, 180)
  }

  return (
    <section id="surprise" className="section-shell scroll-mt-8">
      <p className="section-kicker">{copy.sectionKicker}</p>
      <h2 className="section-title">{copy.sectionTitle}</h2>

      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6 }}
        className="glass-card mx-auto mt-12 max-w-4xl overflow-hidden rounded-[2rem] p-7 text-center sm:p-10"
      >
        <AnimatePresence>
          {isLocked ? (
            <motion.div
              key="locked"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="mx-auto max-w-2xl rounded-[1.5rem] border border-purple-200/70 bg-white/60 p-7 shadow-lg shadow-purple-200/35 sm:p-9"
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-violet-100 text-violet-500 shadow-lg shadow-purple-200/45">
                <Lock className="h-8 w-8" />
              </div>
              <p className="mt-5 text-sm font-semibold uppercase tracking-[0.22em] text-violet-500">
                {copy.lockedKicker}
              </p>
              <p className="mx-auto mt-3 max-w-md text-balance text-xl font-semibold leading-8 text-purple-800 sm:text-2xl">
                {copy.lockedText}
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="unlocked"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
            >
              <motion.button
                type="button"
                onClick={launchSurprise}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-violet-400 to-purple-500 px-8 py-3 text-base font-semibold text-white shadow-glow transition hover:from-violet-500 hover:to-purple-600 focus:outline-none focus:ring-4 focus:ring-violet-200"
              >
                {copy.openButton}
                <Sparkles className="h-5 w-5" />
              </motion.button>
              <p className="mx-auto mt-5 max-w-md text-sm font-semibold leading-6 text-purple-600">
                {copy.finalStopNote}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {!isLocked && isOpen && (
            <motion.div
              ref={revealedMessageRef}
              initial={{ opacity: 0, y: 22, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              className="relative mt-10 overflow-hidden rounded-[1.5rem] border border-purple-200/70 bg-white/60 p-7 shadow-lg shadow-purple-200/40 sm:p-9"
            >
              <SurpriseBalloons />
              <div className="relative z-10">
                <BirthdayCake />
                <motion.div
                  aria-hidden="true"
                  animate={{ scale: [1, 1.15, 1], rotate: [0, 5, 0] }}
                  transition={{ duration: 1.6, repeat: Infinity }}
                  className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-violet-100 text-violet-500"
                >
                  <Gift className="h-7 w-7" />
                </motion.div>
                <p className="text-sm font-semibold uppercase tracking-[0.22em] text-violet-500">
                  {copy.finalMessageLabel}
                </p>
                <h3 className="mt-3 text-balance text-3xl font-bold text-purple-800 sm:text-4xl">
                  {content.title}
                </h3>
                <p className="mx-auto mt-3 max-w-xl text-base font-semibold leading-7 text-violet-600">
                  {content.subtitle}
                </p>
                <div className="mx-auto mt-7 max-w-2xl rounded-[1.25rem] border border-purple-200/70 bg-white/78 p-5 text-left shadow-sm sm:p-7">
                  <p className="whitespace-pre-line text-sm leading-7 text-purple-800 sm:text-lg sm:leading-8">
                    {content.message}
                  </p>
                  <div className="mt-6 border-t border-purple-200/70 pt-5">
                    <p className="text-balance text-base font-bold leading-7 text-purple-800 sm:text-xl sm:leading-8">
                      {content.closing}
                    </p>
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {copy.badges.map((label) => (
                    <span
                      key={label}
                      className="inline-flex items-center gap-1.5 rounded-full border border-purple-200/80 bg-white/70 px-3 py-1.5 text-sm font-semibold text-violet-600"
                    >
                      <Heart className="h-4 w-4 fill-violet-200" />
                      {label}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  )
}

export default Surprise
