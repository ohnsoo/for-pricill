import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import CustomCursor from './components/CustomCursor'
import Ending from './components/Ending'
import FloatingHearts from './components/FloatingHearts'
import Gallery from './components/Gallery'
import Hero from './components/Hero'
import LanguageToggle from './components/LanguageToggle'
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

const birthdayCountdownEnabled = true
const birthdayUnlockAt = birthdayCountdownEnabled
  ? new Date('2026-05-29T00:00:00+08:00')
  : new Date(0)
const birthdayUnlockLabel = '29 Mei 2026, 00:00 WITA'

const supportedLanguages = ['id', 'en']

const getInitialLanguage = () => {
  if (typeof window === 'undefined') {
    return 'id'
  }

  try {
    const savedLanguage = window.localStorage.getItem('birthday-language')

    return supportedLanguages.includes(savedLanguage) ? savedLanguage : 'id'
  } catch {
    return 'id'
  }
}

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

const createGalleryPhotos = (photoLabel) =>
  galleryPhotoUrls.map((src, index) => ({
    title: `${photoLabel} ${index + 1}`,
    caption: galleryCaptions[index] ?? `${photoLabel} ${index + 1}`,
    src,
  }))

const relationshipGameQuestions = {
  en: [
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
  ],
  id: [
    {
      question: 'Apa yang paling aku suka dari kamu?',
      answers: ['Senyummu', 'Kebaikan hatimu', 'Semua tentang kamu'],
      correctAnswer: 'Semua tentang kamu',
      correctText:
        'Iya. Aku bisa pilih satu hal, tapi hati aku selalu bilang semuanya.',
      wrongText:
        'Belum tepat, tapi jawaban itu tetap mengingatkan aku pada sesuatu yang aku suka dari kamu.',
    },
    {
      question: 'Apa yang bikin hari biasa terasa spesial buatku?',
      answers: ['Pagi yang cerah', 'Pesan dari kamu', 'Playlist yang tenang'],
      correctAnswer: 'Pesan dari kamu',
      correctText:
        'Iya. Satu pesan dari kamu bisa bikin hari biasa terasa lebih hangat.',
      wrongText:
        'Hampir, tapi jawaban sebenarnya adalah cara kecil kamu bikin hariku terasa lebih ringan.',
    },
    {
      question: 'Kalau aku kangen kamu, biasanya aku paling ingin apa?',
      answers: ['Perhatianmu', 'Camilan favoritmu', 'Tidur lama'],
      correctAnswer: 'Perhatianmu',
      correctText:
        'Benar. Aku tidak butuh banyak, cukup sedikit ruang di harimu.',
      wrongText:
        'Tebakan yang lucu, tapi saat aku kangen, aku paling ingin merasa dekat sama kamu.',
    },
    {
      question: 'Kenangan seperti apa yang paling lama tinggal di hatiku?',
      answers: [
        'Momen paling ramai',
        'Rencana paling mahal',
        'Momen sederhana dengan kamu',
      ],
      correctAnswer: 'Momen sederhana dengan kamu',
      correctText:
        'Iya. Momen sederhana dengan kamu adalah yang paling sering hatiku putar ulang.',
      wrongText:
        'Belum tepat, tapi momen sekecil apa pun dengan kamu tetap bisa jadi sesuatu yang aku ingat.',
    },
    {
      question: 'Apa yang aku harap kamu rasakan dari perjalanan ulang tahun ini?',
      answers: ['Dicintai', 'Ngantuk', 'Bingung'],
      correctAnswer: 'Dicintai',
      correctText:
        'Iya. Lebih dari apa pun, aku ingin kamu merasa dicintai dan dipilih.',
      wrongText:
        'Mungkin sedikit, tapi rasa yang paling ingin aku tinggalkan adalah cinta.',
    },
    {
      question: 'Kalau aku bisa menghentikan satu hal sebentar denganmu, apa itu?',
      answers: ['Momen sederhana', 'Notifikasi random', 'Cuaca'],
      correctAnswer: 'Momen sederhana',
      correctText:
        'Iya. Aku ingin menahan momen sederhana denganmu sedikit lebih lama.',
      wrongText:
        'Bukan itu, tapi aku tetap akan memilih momen apa pun yang ada kamu di dalamnya.',
    },
    {
      question: 'Si pemandu kecil ini membantu kamu menemukan apa?',
      answers: ['Kejutan terakhir', 'Menu tersembunyi', 'Misi yang sulit'],
      correctAnswer: 'Kejutan terakhir',
      correctText:
        'Benar. Ada satu pesan terakhir yang menunggu kamu di akhir.',
      wrongText:
        'Hampir. Pemandu kecil ini membawa kamu ke sesuatu yang dibuat hanya untuk kamu.',
    },
    {
      question: 'Di hatiku, kamu adalah...',
      answers: ['Sekadar seseorang', 'Orang favoritku', 'Bab yang random'],
      correctAnswer: 'Orang favoritku',
      correctText: 'Tepat. Orang favoritku, dengan cara paling tenang.',
      wrongText:
        'Bukan, kamu jauh lebih dari itu. Kamu orang favoritku.',
    },
    {
      question: 'Apa hadiah sebenarnya dari game ini?',
      answers: [
        'Skor sempurna',
        'Kode rahasia',
        'Tahu bahwa kamu spesial untukku',
      ],
      correctAnswer: 'Tahu bahwa kamu spesial untukku',
      correctText:
        'Itu inti semuanya. Aku harap kamu tidak pernah ragu kalau kamu spesial untukku.',
      wrongText:
        'Skor cuma buat seru-seruan. Hadiah sebenarnya adalah pengingat bahwa kamu berarti untukku.',
    },
    {
      question: 'Apa yang harus kamu ingat setelah perjalanan kecil ini?',
      answers: ['Kamu dicintai', 'Ini cuma kuis', 'Tidak ada yang penting'],
      correctAnswer: 'Kamu dicintai',
      correctText:
        'Iya. Itu pesan yang ingin aku titipkan setelah halaman ini selesai.',
      wrongText:
        'Jawaban sebenarnya sederhana, dan aku harap ini tinggal di hatimu: kamu dicintai.',
    },
  ],
}

const birthdayContent = {
  en: {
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
    galleryPhotos: createGalleryPhotos('Photo'),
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
      questions: relationshipGameQuestions.en,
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
  },
  id: {
    partnerName: 'Pricill',
    partnerFullName: 'Pricilla Selma Melinda Sumantra',
    hero: {
      title: 'Selamat Ulang Tahun, Pricill',
      subtitle: 'Aku bikin perjalanan kecil ini cuma untuk kamu.',
      note: 'Setiap bagiannya menyimpan sedikit rasa yang aku punya untuk kamu.',
    },
    timeline: [
      {
        title: 'Hari Kita Bertemu',
        text: 'Mungkin awalnya terlihat seperti hari biasa, tapi ternyata itu menjadi awal dari seseorang yang sangat aku pedulikan.',
      },
      {
        title: 'Kenangan Pertama Kita',
        text: 'Ada kenangan yang tidak perlu ramai untuk tinggal. Kenangan itu tetap tinggal karena ada kamu di dalamnya.',
      },
      {
        title: 'Hal-Hal Kecil',
        text: 'Senyummu, suaramu, reaksi kecilmu, dan caramu hadir bisa membuat semuanya terasa lebih hangat.',
      },
      {
        title: 'Hari Ini',
        text: 'Hari ini tentang kamu. Aku harap kamu merasa dirayakan, dijaga, dan dicintai sampai ke hati.',
      },
    ],
    galleryPhotos: createGalleryPhotos('Foto'),
    loveLetter: `Untuk Pricill,

Selamat ulang tahun. Aku tahu ini cuma website kecil, tapi aku membuatnya dengan hati yang ingin memberi sesuatu yang lebih personal dari kata-kata biasa.

Terima kasih sudah hadir di hidupku. Terima kasih untuk setiap senyum, setiap momen kecil, setiap kenangan random, dan setiap hal sederhana yang jadi spesial karena ada kamu di dalamnya.

Aku harap hari ini mengingatkan kamu bahwa kamu bukan cuma diingat. Kamu dipedulikan, dihargai, dan dicintai dengan cara yang mungkin tidak selalu sempurna aku ucapkan, tapi sungguh aku rasakan.

Kamu pantas punya ulang tahun yang terasa lembut, hangat, dan penuh cinta.

Dengan sayang,
Bocil`,
    relationshipGame: {
      title: 'Seberapa Kamu Kenal Kita?',
      intro:
        'Game kecil tentang kita, hal-hal yang aku ingat, dan perasaan yang aku harap bisa kamu rasakan dari halaman ini.',
      questions: relationshipGameQuestions.id,
      finalMessage:
        'Kamu tidak pernah butuh skor sempurna. Kamu sudah punya tempat di hatiku yang tidak bisa dijelaskan oleh angka apa pun.',
    },
    musicSrc,
    songTitle: 'love. - wave to earth',
    playerPhotos: playerPhotoUrls,
    finalSurprise: {
      title: 'Kamu Sampai di Sini, Pricill',
      subtitle: 'Ini perhentian terakhir dari perjalanan kecil ulang tahunmu.',
      message: `Aku harap perjalanan kecil ini membuat kamu tersenyum, walau sedikit saja. Aku harap setiap perhentian terasa seperti pengingat tenang bahwa kamu bukan seseorang yang biasa untukku.

Aku mungkin tidak selalu punya kata-kata yang sempurna, tapi aku tahu ini dengan jelas: hadirnya kamu di hidupku adalah sesuatu yang aku syukuri. Kehadiranmu, senyummu, suaramu, dan momen kecil yang kita bagi berarti lebih banyak dari yang bisa aku jelaskan.

Jadi di hari ulang tahunmu, aku ingin kamu ingat ini: kamu dicintai, kamu dihargai, dan kamu punya tempat spesial di hatiku yang cuma milikmu.`,
      closing:
        'Selamat ulang tahun, orang favoritku. Aku sayang kamu, dan aku harap hadiah kecil ini sampai ke hatimu.',
    },
  },
}

const tripStopsByLanguage = {
  en: [
    {
      key: 'welcome',
      label: 'Welcome',
      targetId: 'hero',
      guide:
        'Hi Pricill, I will walk with you through something made carefully for your heart.',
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
      guide:
        'This stop keeps small moments close, because even simple memories with you matter.',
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
      guide:
        'The final stop is still locked. Finish this tiny game, then one last message will open.',
    },
    {
      key: 'surprise',
      label: 'Surprise',
      targetId: 'surprise',
      guide:
        'You made it to the final stop. I saved the most honest message for here.',
    },
  ],
  id: [
    {
      key: 'welcome',
      label: 'Awal',
      targetId: 'hero',
      guide:
        'Hai Pricill, aku akan menemani kamu melewati sesuatu yang dibuat pelan-pelan untuk hatimu.',
    },
    {
      key: 'story',
      label: 'Cerita',
      targetId: 'story',
      guide:
        'Lewat sini. Beberapa kenangan memang tenang, tapi tetap punya arti besar.',
    },
    {
      key: 'moments',
      label: 'Momen',
      targetId: 'gallery',
      guide:
        'Perhentian ini menyimpan momen kecil, karena kenangan sederhana dengan kamu tetap berarti.',
    },
    {
      key: 'letter',
      label: 'Surat',
      targetId: 'letter',
      guide:
        'Pelan-pelan di bagian ini, Pricill. Ada kata-kata dari hatiku di sini.',
    },
    {
      key: 'game',
      label: 'Mini Game',
      targetId: 'game',
      guide:
        'Perhentian terakhir masih terkunci. Selesaikan game kecil ini, lalu pesan terakhir akan terbuka.',
    },
    {
      key: 'surprise',
      label: 'Kejutan',
      targetId: 'surprise',
      guide:
        'Kamu sampai di perhentian terakhir. Aku menyimpan pesan paling jujur di sini.',
    },
  ],
}

const uiCopy = {
  en: {
    languageToggle: {
      changeTo: 'Change language to',
    },
    opening: {
      countdownLabels: ['Days', 'Hours', 'Minutes', 'Seconds'],
      openText: 'open it!',
      lockedText: 'locked until birthday',
      lockedUntil: 'Can be opened on',
      lockedNote: 'The letter is still locked. Wait until the countdown reaches 00.',
      unlockedNote: 'It is time. This letter can be opened now.',
      ariaOpen: 'Open birthday letter',
      ariaLocked: 'Birthday letter is locked until',
      kicker: 'For Pricill',
      title: 'A Little Birthday Trip',
      paragraphs: [
        'Dear Pricill,',
        'I made a little birthday trip for you. You will not see everything at once, because I want every stop to feel like a small moment made only for you.',
        'There are memories, a letter from me, a tiny game about us, and one last message at the end. Take your time, follow the little guide, and let this page say the things my heart wants you to know.',
        'With love, Bocil',
      ],
      startButton: 'Start the Trip',
    },
    hero: {
      forLabel: 'For',
    },
    music: {
      memoryPhotoAlt: 'Memory photo',
      pauseMusic: 'Pause music',
      playMusic: 'Play music',
      playPauseTitle: 'Play or pause music',
      missingMusicTitle: 'Add love-wave-to-earth.mp3 first',
      playing: 'music is playing',
      tapToPlay: 'tap vinyl to play',
      missingMusic: 'add the music file first',
      rewind: 'Go back 10 seconds',
      forward: 'Go forward 10 seconds',
      seek: 'Set song position',
    },
    timeline: {
      kicker: 'Our Story',
      title: 'Our Little Story',
    },
    gallery: {
      kicker: 'Sweet Moments',
      title: 'Moments With You',
    },
    loveLetter: {
      kicker: 'From Me',
      title: 'A Letter For You',
      label: 'Love Letter',
      imageAlt: 'Funny memory photo',
    },
    tripContinue: {
      welcome: {
        buttonLabel: 'Continue the Trip',
        note: 'When you are ready, the next stop will open.',
      },
      story: {
        buttonLabel: 'Next Memory',
        note: 'There are more little pieces of this trip.',
      },
      moments: {
        buttonLabel: 'Read the Letter',
        note: 'The next stop is a little more personal.',
      },
      letter: {
        buttonLabel: 'Play the Game',
        note: 'A tiny game about us is waiting next.',
      },
      game: {
        buttonLabel: 'Open the Final Surprise',
        note: 'The last stop is unlocked now.',
      },
    },
    tripGuide: {
      stop: 'Stop',
      currentStop: 'Current stop',
      tripMap: 'Trip Map',
      finalUnlockedMessage:
        'You did it, Pricill. The final surprise is unlocked now.',
    },
    game: {
      sectionKicker: 'Mini Game',
      panelKicker: 'Our Little Quiz',
      panelTitle: 'Every answer is still about you.',
      questionsLabel: 'Questions',
      heartsLabel: 'Hearts',
      readyTitle: 'Ready, Pricill?',
      readyText:
        'A few tiny questions, a few sweet answers, and one little reminder from me.',
      startButton: 'Start the Game',
      finalScore: 'Final Score',
      heartsSuffix: 'hearts',
      playAgain: 'Play Again',
      questionLabel: 'Question',
      ofLabel: 'of',
      seeResult: 'See Result',
      nextQuestion: 'Next Question',
    },
    tripLockedStop: {
      kicker: 'Final Stop Locked',
      title: 'The Last Message Is Waiting',
      text:
        'Finish the mini game first. After that, the final stop will open and the last message will be yours.',
      badge: 'Locked by the game',
    },
    surprise: {
      sectionKicker: 'One More Thing',
      sectionTitle: 'One More Surprise',
      lockedKicker: 'Locked',
      lockedText: 'Finish the mini game to unlock this surprise.',
      openButton: 'Open the Last Message',
      finalStopNote: 'This is the final stop of the trip.',
      finalMessageLabel: 'Final Message',
      badges: ['Loved', 'Celebrated', 'Special'],
    },
    ending: {
      title: 'Happy Birthday, Sayang',
      text:
        'Thank you for being you, for existing in my days, and for becoming someone my heart is grateful for. I hope this birthday feels as gentle and special as you are to me.',
      button: 'Back to Top',
    },
  },
  id: {
    languageToggle: {
      changeTo: 'Ubah bahasa ke',
    },
    opening: {
      countdownLabels: ['Hari', 'Jam', 'Menit', 'Detik'],
      openText: 'buka!',
      lockedText: 'terkunci sampai ulang tahun',
      lockedUntil: 'Bisa dibuka pada',
      lockedNote: 'Suratnya belum bisa dibuka. Tunggu countdown ini sampai 00.',
      unlockedNote: 'Sekarang waktunya. Surat ini sudah bisa dibuka.',
      ariaOpen: 'Buka surat ulang tahun',
      ariaLocked: 'Surat ulang tahun terkunci sampai',
      kicker: 'Untuk Pricill',
      title: 'Perjalanan Kecil Ulang Tahun',
      paragraphs: [
        'Untuk Pricill,',
        'Aku membuat perjalanan kecil ulang tahun untuk kamu. Kamu tidak akan melihat semuanya sekaligus, karena aku ingin setiap perhentian terasa seperti momen kecil yang dibuat hanya untuk kamu.',
        'Ada kenangan, surat dariku, game kecil tentang kita, dan satu pesan terakhir di akhir. Nikmati pelan-pelan, ikuti pemandu kecilnya, dan biarkan halaman ini menyampaikan hal-hal yang ingin hatiku katakan.',
        'Dengan sayang, Bocil',
      ],
      startButton: 'Mulai Perjalanan',
    },
    hero: {
      forLabel: 'Untuk',
    },
    music: {
      memoryPhotoAlt: 'Foto kenangan',
      pauseMusic: 'Jeda musik',
      playMusic: 'Putar musik',
      playPauseTitle: 'Putar atau jeda musik',
      missingMusicTitle: 'Tambahkan love-wave-to-earth.mp3 dulu',
      playing: 'musik sedang diputar',
      tapToPlay: 'ketuk vinyl untuk memutar',
      missingMusic: 'tambahkan file musik dulu',
      rewind: 'Mundur 10 detik',
      forward: 'Maju 10 detik',
      seek: 'Atur posisi lagu',
    },
    timeline: {
      kicker: 'Cerita Kita',
      title: 'Cerita Kecil Kita',
    },
    gallery: {
      kicker: 'Momen Manis',
      title: 'Momen Dengan Kamu',
    },
    loveLetter: {
      kicker: 'Dari Aku',
      title: 'Surat Untuk Kamu',
      label: 'Surat Cinta',
      imageAlt: 'Foto kenangan lucu',
    },
    tripContinue: {
      welcome: {
        buttonLabel: 'Lanjutkan Perjalanan',
        note: 'Kalau kamu sudah siap, perhentian berikutnya akan terbuka.',
      },
      story: {
        buttonLabel: 'Kenangan Berikutnya',
        note: 'Masih ada beberapa bagian kecil dari perjalanan ini.',
      },
      moments: {
        buttonLabel: 'Baca Suratnya',
        note: 'Perhentian berikutnya sedikit lebih personal.',
      },
      letter: {
        buttonLabel: 'Mainkan Game',
        note: 'Game kecil tentang kita sudah menunggu.',
      },
      game: {
        buttonLabel: 'Buka Kejutan Terakhir',
        note: 'Perhentian terakhir sudah terbuka sekarang.',
      },
    },
    tripGuide: {
      stop: 'Stop',
      currentStop: 'Perhentian saat ini',
      tripMap: 'Peta Perjalanan',
      finalUnlockedMessage:
        'Kamu berhasil, Pricill. Kejutan terakhir sudah terbuka sekarang.',
    },
    game: {
      sectionKicker: 'Mini Game',
      panelKicker: 'Kuis Kecil Kita',
      panelTitle: 'Setiap jawaban tetap tentang kamu.',
      questionsLabel: 'Pertanyaan',
      heartsLabel: 'Hati',
      readyTitle: 'Siap, Pricill?',
      readyText:
        'Beberapa pertanyaan kecil, beberapa jawaban manis, dan satu pengingat kecil dariku.',
      startButton: 'Mulai Game',
      finalScore: 'Skor Akhir',
      heartsSuffix: 'hati',
      playAgain: 'Main Lagi',
      questionLabel: 'Pertanyaan',
      ofLabel: 'dari',
      seeResult: 'Lihat Hasil',
      nextQuestion: 'Pertanyaan Berikutnya',
    },
    tripLockedStop: {
      kicker: 'Perhentian Terakhir Terkunci',
      title: 'Pesan Terakhir Sedang Menunggu',
      text:
        'Selesaikan mini game dulu. Setelah itu, perhentian terakhir akan terbuka dan pesan terakhir akan jadi milikmu.',
      badge: 'Dikunci oleh game',
    },
    surprise: {
      sectionKicker: 'Satu Hal Lagi',
      sectionTitle: 'Satu Kejutan Lagi',
      lockedKicker: 'Terkunci',
      lockedText: 'Selesaikan mini game untuk membuka kejutan ini.',
      openButton: 'Buka Pesan Terakhir',
      finalStopNote: 'Ini perhentian terakhir dari perjalanan ini.',
      finalMessageLabel: 'Pesan Terakhir',
      badges: ['Dicintai', 'Dirayakan', 'Spesial'],
    },
    ending: {
      title: 'Selamat Ulang Tahun, Sayang',
      text:
        'Terima kasih sudah menjadi dirimu, hadir di hari-hariku, dan menjadi seseorang yang membuat hatiku bersyukur. Aku harap ulang tahun ini terasa selembut dan seistimewa kamu untukku.',
      button: 'Kembali ke Atas',
    },
  },
}

function App() {
  const [language, setLanguage] = useState(getInitialLanguage)
  const [heroAudio, setHeroAudio] = useState(null)
  const [isGiftOpen, setIsGiftOpen] = useState(false)
  const [openingEffectKey, setOpeningEffectKey] = useState(0)
  const [isGameCompleted, setIsGameCompleted] = useState(false)
  const [unlockedTripStep, setUnlockedTripStep] = useState(0)
  const [currentTripStep, setCurrentTripStep] = useState(0)
  const [showEnding, setShowEnding] = useState(false)

  const copy = uiCopy[language]
  const birthdayGift = birthdayContent[language]
  const tripStops = tripStopsByLanguage[language]

  useEffect(() => {
    try {
      window.localStorage.setItem('birthday-language', language)
    } catch {
      // The language switch still works even if storage is unavailable.
    }
    document.documentElement.lang = language
  }, [language])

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
      <LanguageToggle
        language={language}
        labels={copy.languageToggle}
        onChange={setLanguage}
      />
      <AnimatePresence mode="wait">
        {!isGiftOpen ? (
          <OpeningLetter
            key="opening"
            copy={copy.opening}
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
                copy={copy.tripGuide}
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
                labels={copy.hero}
                music={{
                  audioSrc: birthdayGift.musicSrc,
                  songTitle: birthdayGift.songTitle,
                  photos: birthdayGift.playerPhotos,
                  audioElement: heroAudio,
                  labels: copy.music,
                }}
              />
              {unlockedTripStep === 0 && (
                <TripContinue
                  buttonLabel={copy.tripContinue.welcome.buttonLabel}
                  note={copy.tripContinue.welcome.note}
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
                  <Timeline
                    copy={copy.timeline}
                    items={birthdayGift.timeline}
                  />
                  {unlockedTripStep === 1 && (
                    <TripContinue
                      buttonLabel={copy.tripContinue.story.buttonLabel}
                      note={copy.tripContinue.story.note}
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
                  <Gallery
                    copy={copy.gallery}
                    photos={birthdayGift.galleryPhotos}
                  />
                  {unlockedTripStep === 2 && (
                    <TripContinue
                      buttonLabel={copy.tripContinue.moments.buttonLabel}
                      note={copy.tripContinue.moments.note}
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
                  <LoveLetter
                    copy={copy.loveLetter}
                    letter={birthdayGift.loveLetter}
                  />
                  {unlockedTripStep === 3 && (
                    <TripContinue
                      buttonLabel={copy.tripContinue.letter.buttonLabel}
                      note={copy.tripContinue.letter.note}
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
                    copy={copy.game}
                    game={birthdayGift.relationshipGame}
                    onComplete={completeGame}
                  />
                  {unlockedTripStep === 4 && !isGameCompleted && (
                    <TripLockedStop copy={copy.tripLockedStop} />
                  )}
                  {unlockedTripStep === 4 && isGameCompleted && (
                    <TripContinue
                      buttonLabel={copy.tripContinue.game.buttonLabel}
                      note={copy.tripContinue.game.note}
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
                    copy={copy.surprise}
                    finalSurprise={birthdayGift.finalSurprise}
                    onRevealEnding={() => setShowEnding(true)}
                  />
                  <AnimatePresence>
                    {showEnding && <Ending copy={copy.ending} />}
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
