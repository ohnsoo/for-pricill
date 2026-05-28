import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import CustomCursor from './components/CustomCursor'
import Ending from './components/Ending'
import FloatingHearts from './components/FloatingHearts'
import Gallery from './components/Gallery'
import Hero from './components/Hero'
import LoveLetter from './components/LoveLetter'
import MemoryBackground from './components/MemoryBackground'
import OpeningLetter from './components/OpeningLetter'
import OpeningRevealEffect from './components/OpeningRevealEffect'
import RelationshipGame from './components/RelationshipGame'
import Surprise from './components/Surprise'
import Timeline from './components/Timeline'
import TripContinue from './components/TripContinue'
import TripGuide from './components/TripGuide'
import TripLockedStop from './components/TripLockedStop'

const imageModules = import.meta.glob('./assets/images/*.{jpg,jpeg,png,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
})

const galleryModules = import.meta.glob(
  './assets/images/gallery/*.{jpg,jpeg,png,webp}',
  {
    eager: true,
    query: '?url',
    import: 'default',
  },
)

const playerPhotoModules = import.meta.glob(
  './assets/images/player/*.{jpg,jpeg,png,webp}',
  {
    eager: true,
    query: '?url',
    import: 'default',
  },
)

// ganti musik di sini: taruh file musik lokal di src/assets/music/love-wave-to-earth.mp3
const musicModules = import.meta.glob('./assets/music/*.{mp3,wav,ogg,m4a}', {
  eager: true,
  query: '?url',
  import: 'default',
})

const sortedAssetUrls = (modules) =>
  Object.entries(modules)
    .sort(([firstPath], [secondPath]) => firstPath.localeCompare(secondPath))
    .map(([, url]) => url)

const memoryPhotoUrls = sortedAssetUrls(imageModules)
const galleryPhotoUrls = sortedAssetUrls(galleryModules)
const playerPhotoUrls = sortedAssetUrls(playerPhotoModules)
const musicSrc =
  musicModules['./assets/music/love-wave-to-earth.mp3'] ??
  musicModules['./assets/music/birthday-song.mp3'] ??
  sortedAssetUrls(musicModules)[0] ??
  ''

const birthdayUnlockAt = new Date('2026-05-29T00:00:00+08:00')
const birthdayUnlockLabel = '29 Mei 2026, 00:00 WITA'

const galleryCaptions = [
  '05-04-2026',
  '09-04-2026',
  '12-03-2026',
  '25-04-2026',
  'nd tau kapan:)',
  '25-04-2026',
  '14-05-2026',
  '16-05-2026',
  '15-05-2026',
  '16-05-2026',
  '16-05-2026',
]

const galleryPhotos = galleryPhotoUrls.map((src, index) => ({
  title: `Photo ${index + 1}`,
  caption: galleryCaptions[index] ?? `Photo ${index + 1}`,
  src,
}))

// ganti pertanyaan game di sini
// correctAnswer harus sama persis dengan salah satu text di answers
const relationshipGameQuestions = [
  {
    question: 'What do I love most about you?',
    answers: ['Your smile', 'Your kindness', 'Everything about you'],
    correctAnswer: 'Everything about you',
    correctText:
      'Exactly. I could choose one thing, but my heart always says everything.',
    wrongText:
      'Not quite, but even the wrong answer still reminds me of something I love about you.',
  },
  {
    question: 'What makes an ordinary day feel special to me?',
    answers: ['A sunny morning', 'A message from you', 'A quiet playlist'],
    correctAnswer: 'A message from you',
    correctText:
      'Yes. One message from you can make a normal day feel softer.',
    wrongText:
      'Close, but the real answer is the small way you make my day feel lighter.',
  },
  {
    question: 'If I miss you, what do I probably want most?',
    answers: ['Your attention', 'Your favorite snack', 'A long nap'],
    correctAnswer: 'Your attention',
    correctText:
      'Correct. I do not need much, just a little space in your day.',
    wrongText:
      'That is a cute guess, but when I miss you, I mostly just want to feel close to you.',
  },
  {
    question: 'What kind of memory stays in my heart the longest?',
    answers: [
      'The loudest moment',
      'The most expensive plan',
      'The simple moments with you',
    ],
    correctAnswer: 'The simple moments with you',
    correctText:
      'Yes. The simple moments with you are the ones my heart keeps replaying.',
    wrongText:
      'Not exactly, but even the smallest moment with you can become something I remember.',
  },
  {
    question: 'What do I hope this birthday trip makes you feel?',
    answers: ['Loved', 'Sleepy', 'Confused'],
    correctAnswer: 'Loved',
    correctText:
      'Yes. More than anything, I want you to feel loved and chosen.',
    wrongText:
      'Maybe a little, but the feeling I really want to leave with you is love.',
  },
  {
    question: 'If I could pause one thing with you, what would it be?',
    answers: ['A simple moment', 'A random notification', 'The weather'],
    correctAnswer: 'A simple moment',
    correctText:
      'Yes. I would hold a simple moment with you a little longer if I could.',
    wrongText:
      'Not that one, but I would still choose any moment that has you in it.',
  },
  {
    question: 'What is the bunny guide helping you find?',
    answers: ['A final surprise', 'A hidden menu', 'A difficult mission'],
    correctAnswer: 'A final surprise',
    correctText:
      'Correct. There is one last message waiting for you at the end.',
    wrongText:
      'Almost. The little guide is taking you somewhere made only for you.',
  },
  {
    question: 'In my heart, you are...',
    answers: ['Just someone I know', 'My favorite person', 'A random chapter'],
    correctAnswer: 'My favorite person',
    correctText: 'Exactly. My favorite person, in the quietest way.',
    wrongText:
      'Nope, you are much more than that. You are my favorite person.',
  },
  {
    question: 'What is the real prize of this game?',
    answers: [
      'A perfect score',
      'A secret code',
      'Knowing you are special to me',
    ],
    correctAnswer: 'Knowing you are special to me',
    correctText:
      'That is the whole point. I hope you never doubt how special you are to me.',
    wrongText:
      'The score is only for fun. The real prize is the reminder that you matter to me.',
  },
  {
    question: 'What should you remember after this little trip?',
    answers: ['You are loved', 'This was only a quiz', 'Nothing important'],
    correctAnswer: 'You are loved',
    correctText:
      'Yes. That is the message I want you to carry after this page ends.',
    wrongText:
      'The real answer is simple, and I hope it stays with you: you are loved.',
  },
]

// ganti nama di sini
const birthdayGift = {
  partnerName: 'Pricill',
  partnerFullName: 'Pricilla Selma Melinda Sumantra',
  hero: {
    title: 'Happy Birthday, Pricill',
    subtitle: 'I made this little journey only for you.',
    note: 'Every part of it carries a small piece of what I feel for you.',
  },
  timeline: [
    {
      title: 'The Day We Met',
      text: 'Maybe it looked like an ordinary day, but it became the start of someone I would care about so deeply.',
    },
    {
      title: 'Our First Memory',
      text: 'Some memories do not need to be loud to stay. They stay because they have you in them.',
    },
    {
      title: 'The Little Things',
      text: 'Your smile, your voice, your little reactions, and the way your presence can make everything feel warmer.',
    },
    {
      title: 'Today',
      text: 'Today is about you. I hope you feel celebrated, cared for, and loved in a way that reaches your heart.',
    },
  ],
  // ganti foto di src/assets/images/gallery, urutan mengikuti nama file
  galleryPhotos,
  // ganti isi surat di sini
  loveLetter: `Dear Pricill,

Happy birthday. I know this is only a small website, but I made it with a heart that wanted to give you something more personal than ordinary words.

Thank you for being present in my life. Thank you for every smile, every little moment, every random memory, and every simple thing that somehow becomes special because it has you in it.

I hope today reminds you that you are not just remembered. You are cared for, appreciated, and loved in a way I may not always be perfect at saying, but I truly feel.

You deserve a birthday that feels gentle, warm, and full of love.

With love,
Bocil`,
  relationshipGame: {
    title: 'How Well Do You Know Us?',
    intro:
      'A tiny game about us, the little things I remember, and the feelings I hope you can feel through this page.',
    questions: relationshipGameQuestions,
    finalMessage:
      'You never needed a perfect score. You already have a place in my heart that no score could explain.',
  },
  musicSrc,
  songTitle: 'love. - wave to earth',
  playerPhotos: playerPhotoUrls,
  finalSurprise: {
    title: 'You Made It, Pricill',
    subtitle: 'This is the last stop of your little birthday trip.',
    message: `I hope this small journey made you smile, even just a little. I hope every stop felt like a quiet reminder that you are not ordinary to me.

I may not always have the perfect words, but I know this clearly: having you in my life is something I am thankful for. Your presence, your smile, your voice, and the little moments we share mean more to me than I can fully explain.

So on your birthday, I want you to remember this: you are loved, you are appreciated, and you have a special place in my heart that is only yours.`,
    closing:
      'Happy birthday, my favorite person. I love you, and I hope this little gift reaches your heart.',
  },
}

const tripStops = [
  {
    key: 'welcome',
    label: 'Welcome',
    targetId: 'hero',
    guide: 'Hi Pricill, I will walk with you through something made carefully for your heart.',
  },
  {
    key: 'story',
    label: 'Story',
    targetId: 'story',
    guide: 'This way. Some memories are quiet, but they still mean a lot.',
  },
  {
    key: 'moments',
    label: 'Moments',
    targetId: 'gallery',
    guide: 'This stop keeps small moments close, because even simple memories with you matter.',
  },
  {
    key: 'letter',
    label: 'Letter',
    targetId: 'letter',
    guide: 'Go slowly here, Pricill. This part carries words from my heart.',
  },
  {
    key: 'game',
    label: 'Mini Game',
    targetId: 'game',
    guide: 'The final stop is still locked. Finish this tiny game, then one last message will open.',
  },
  {
    key: 'surprise',
    label: 'Surprise',
    targetId: 'surprise',
    guide: 'You made it to the final stop. I saved the most honest message for here.',
  },
]

function App() {
  const [heroAudio, setHeroAudio] = useState(null)
  const [isGiftOpen, setIsGiftOpen] = useState(false)
  const [openingEffectKey, setOpeningEffectKey] = useState(0)
  const [isGameCompleted, setIsGameCompleted] = useState(false)
  const [unlockedTripStep, setUnlockedTripStep] = useState(0)
  const [currentTripStep, setCurrentTripStep] = useState(0)
  const [showEnding, setShowEnding] = useState(false)

  const scrollToTripStop = (stepIndex) => {
    const targetId = tripStops[stepIndex]?.targetId

    window.setTimeout(() => {
      document
        .getElementById(targetId)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 130)
  }

  const unlockTripStep = (stepIndex) => {
    const nextStep = Math.min(stepIndex, tripStops.length - 1)

    setUnlockedTripStep((currentStep) => Math.max(currentStep, nextStep))
    setCurrentTripStep(nextStep)

    confetti({
      particleCount: 34,
      spread: 60,
      startVelocity: 24,
      scalar: 0.72,
      origin: { x: 0.5, y: 0.72 },
      colors: ['#A78BFA', '#F0ABFC', '#FDE68A', '#FFFFFF'],
    })

    scrollToTripStop(nextStep)
  }

  const completeGame = () => {
    setIsGameCompleted(true)
  }

  const openGift = () => {
    if (Date.now() < birthdayUnlockAt.getTime()) {
      return
    }

    let audio = heroAudio

    if (!audio && birthdayGift.musicSrc) {
      audio = new Audio(birthdayGift.musicSrc)
      audio.loop = true
      audio.volume = 0.45
      setHeroAudio(audio)
    }

    audio?.play().catch(() => {
      // Browser can still block autoplay; the visible player remains usable.
    })

    confetti({
      particleCount: 72,
      spread: 78,
      startVelocity: 30,
      origin: { x: 0.5, y: 0.56 },
      colors: ['#A78BFA', '#C4B5FD', '#DDD6FE', '#F5D0FE', '#FFFFFF'],
      ticks: 180,
      scalar: 0.9,
    })
    confetti({
      particleCount: 34,
      spread: 112,
      startVelocity: 22,
      origin: { x: 0.5, y: 0.46 },
      colors: ['#C084FC', '#E9D5FF', '#FFFFFF'],
      ticks: 150,
      scalar: 0.65,
    })

    setOpeningEffectKey(Date.now())
    setUnlockedTripStep(0)
    setCurrentTripStep(0)
    setIsGameCompleted(false)
    setShowEnding(false)
    setIsGiftOpen(true)
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'auto' })
    })
  }

  return (
    <div className="custom-cursor-enabled min-h-screen bg-gradient-to-br from-purple-100 via-violet-100 to-pink-50 font-sans text-purple-950">
      <CustomCursor />
      <AnimatePresence mode="wait">
        {!isGiftOpen ? (
          <OpeningLetter
            key="opening"
            onOpen={openGift}
            unlockAt={birthdayUnlockAt}
            unlockLabel={birthdayUnlockLabel}
          />
        ) : (
          <motion.div
            key="birthday-page"
            className="relative min-h-screen overflow-hidden"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: 'easeOut' }}
          >
            <MemoryBackground photos={memoryPhotoUrls} />
            <FloatingHearts />
            {!showEnding && (
              <TripGuide
                currentIndex={currentTripStep}
                finalUnlocked={isGameCompleted && unlockedTripStep < 5}
                stop={tripStops[currentTripStep]}
                stops={tripStops}
                totalStops={tripStops.length}
                unlockedIndex={
                  isGameCompleted
                    ? Math.max(unlockedTripStep, 5)
                    : unlockedTripStep
                }
              />
            )}
            <main className="relative z-10 pb-36 sm:pb-28">
              <Hero
                fullName={birthdayGift.partnerFullName}
                hero={birthdayGift.hero}
                music={{
                  audioSrc: birthdayGift.musicSrc,
                  songTitle: birthdayGift.songTitle,
                  photos: birthdayGift.playerPhotos,
                  audioElement: heroAudio,
                }}
              />
              {unlockedTripStep === 0 && (
                <TripContinue
                  buttonLabel="Continue the Trip"
                  note="When you are ready, the next stop will open."
                  onContinue={() => unlockTripStep(1)}
                />
              )}

              {unlockedTripStep >= 1 && (
                <motion.div
                  key="story-stop"
                  initial={{ opacity: 0, y: 36 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, ease: 'easeOut' }}
                >
                  <Timeline items={birthdayGift.timeline} />
                  {unlockedTripStep === 1 && (
                    <TripContinue
                      buttonLabel="Next Memory"
                      note="There are more little pieces of this trip."
                      onContinue={() => unlockTripStep(2)}
                    />
                  )}
                </motion.div>
              )}

              {unlockedTripStep >= 2 && (
                <motion.div
                  key="moments-stop"
                  initial={{ opacity: 0, y: 36 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, ease: 'easeOut' }}
                >
                  <Gallery photos={birthdayGift.galleryPhotos} />
                  {unlockedTripStep === 2 && (
                    <TripContinue
                      buttonLabel="Read the Letter"
                      note="The next stop is a little more personal."
                      onContinue={() => unlockTripStep(3)}
                    />
                  )}
                </motion.div>
              )}

              {unlockedTripStep >= 3 && (
                <motion.div
                  key="letter-stop"
                  initial={{ opacity: 0, y: 36 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, ease: 'easeOut' }}
                >
                  <LoveLetter letter={birthdayGift.loveLetter} />
                  {unlockedTripStep === 3 && (
                    <TripContinue
                      buttonLabel="Play the Game"
                      note="A tiny game about us is waiting next."
                      onContinue={() => unlockTripStep(4)}
                    />
                  )}
                </motion.div>
              )}

              {unlockedTripStep >= 4 && (
                <motion.div
                  key="game-stop"
                  initial={{ opacity: 0, y: 36 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, ease: 'easeOut' }}
                >
                  <RelationshipGame
                    game={birthdayGift.relationshipGame}
                    onComplete={completeGame}
                  />
                  {unlockedTripStep === 4 && !isGameCompleted && (
                    <TripLockedStop />
                  )}
                  {unlockedTripStep === 4 && isGameCompleted && (
                    <TripContinue
                      buttonLabel="Open the Final Surprise"
                      note="The last stop is unlocked now."
                      onContinue={() => unlockTripStep(5)}
                    />
                  )}
                </motion.div>
              )}

              {unlockedTripStep >= 5 && (
                <motion.div
                  key="surprise-stop"
                  initial={{ opacity: 0, y: 36 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, ease: 'easeOut' }}
                >
                  <Surprise
                    finalSurprise={birthdayGift.finalSurprise}
                    onRevealEnding={() => setShowEnding(true)}
                  />
                  <AnimatePresence>
                    {showEnding && <Ending />}
                  </AnimatePresence>
                </motion.div>
              )}
            </main>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {openingEffectKey > 0 && (
          <OpeningRevealEffect
            key={openingEffectKey}
            onComplete={() => setOpeningEffectKey(0)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

export default App
