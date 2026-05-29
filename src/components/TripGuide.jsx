import { motion } from 'framer-motion'
import { Check, Footprints, MapPinned, Sparkles } from 'lucide-react'
import BunnyGuideCharacter from './BunnyGuideCharacter'

const defaultCopy = {
  stop: 'Stop',
  currentStop: 'Current stop',
  tripMap: 'Trip Map',
  finalUnlockedMessage:
    'You did it, Pricill. The final surprise is unlocked now.',
}

function TripGuide({
  copy = defaultCopy,
  currentIndex,
  finalUnlocked,
  stop,
  stops,
  totalStops,
  unlockedIndex,
}) {
  const bunnyMood = finalUnlocked
    ? 'surprise'
    : currentIndex === 4 && !finalUnlocked
      ? 'locked'
      : stop.key
  const message = finalUnlocked
    ? copy.finalUnlockedMessage
    : stop.guide

  return (
    <motion.aside
      key={stop.key}
      aria-live="polite"
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="pointer-events-none fixed inset-x-3 bottom-3 z-40 sm:inset-x-auto sm:right-5 sm:max-w-md"
    >
      <div className="rounded-[1.35rem] border border-purple-200/80 bg-white/84 p-2.5 shadow-lavender backdrop-blur-md sm:rounded-[1.5rem] sm:p-4">
        <div className="flex items-end gap-2.5 sm:gap-3">
          <BunnyGuideCharacter mood={bunnyMood} />

          <div className="min-w-0 flex-1 text-left">
            <div className="mb-1 flex items-center justify-between gap-3 sm:mb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-violet-500">
                <Footprints className="h-3.5 w-3.5" />
                {copy.stop} {currentIndex + 1}/{totalStops}
              </span>
              <Sparkles className="h-4 w-4 shrink-0 text-fuchsia-400" />
            </div>
            <p className="text-xs font-semibold leading-5 text-purple-800 sm:text-sm sm:leading-6">
              {message}
            </p>
            <p className="mt-1 hidden text-xs font-semibold text-purple-500 sm:block">
              {copy.currentStop}: {stop.label}
            </p>
          </div>
        </div>

        <div className="mt-2 flex items-center gap-1.5 px-2 sm:hidden">
          {stops.map((tripStop, index) => {
            const isCompleted = index < currentIndex
            const isCurrent = index === currentIndex
            const isUnlocked = index <= unlockedIndex

            return (
              <div
                key={tripStop.key}
                className="flex flex-1 items-center gap-1.5"
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[0.55rem] font-bold ${
                    isCurrent
                      ? 'border-violet-500 bg-violet-500 text-white'
                      : isCompleted
                        ? 'border-violet-300 bg-violet-100 text-violet-600'
                        : isUnlocked
                          ? 'border-purple-200 bg-white text-violet-500'
                          : 'border-purple-100 bg-purple-50 text-purple-200'
                  }`}
                >
                  {isCompleted ? <Check className="h-2.5 w-2.5" /> : index + 1}
                </span>
                {index < totalStops - 1 && (
                  <span
                    className={`h-0.5 flex-1 rounded-full ${
                      index < currentIndex ? 'bg-violet-400' : 'bg-purple-100'
                    }`}
                  />
                )}
              </div>
            )
          })}
        </div>

        <div className="mt-4 hidden rounded-2xl border border-purple-100/90 bg-white/62 p-3 sm:block">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-violet-500">
            <MapPinned className="h-3.5 w-3.5" />
            {copy.tripMap}
          </div>
          <div className="grid grid-cols-6 items-start gap-1">
            {stops.map((tripStop, index) => {
              const isCompleted = index < currentIndex
              const isCurrent = index === currentIndex
              const isUnlocked = index <= unlockedIndex

              return (
                <div
                  key={tripStop.key}
                  className="relative flex flex-col items-center gap-1.5"
                >
                  {index < totalStops - 1 && (
                    <span
                      className={`absolute left-[calc(50%+0.75rem)] top-3 h-0.5 w-[calc(100%-0.35rem)] ${
                        index < currentIndex ? 'bg-violet-400' : 'bg-purple-100'
                      }`}
                    />
                  )}
                  <span
                    className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full border text-[0.65rem] font-bold transition ${
                      isCurrent
                        ? 'border-violet-500 bg-violet-500 text-white shadow-md shadow-purple-200'
                        : isCompleted
                          ? 'border-violet-300 bg-violet-100 text-violet-600'
                          : isUnlocked
                            ? 'border-purple-200 bg-white text-violet-500'
                            : 'border-purple-100 bg-purple-50 text-purple-200'
                    }`}
                  >
                    {isCompleted ? <Check className="h-3.5 w-3.5" /> : index + 1}
                  </span>
                  <span
                    className={`hidden max-w-[4.5rem] text-center text-[0.63rem] font-semibold leading-3 sm:block ${
                      isCurrent ? 'text-purple-800' : 'text-purple-400'
                    }`}
                  >
                    {tripStop.label}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </motion.aside>
  )
}

export default TripGuide
