// =====================================================================
// SEMUA TEKS ADA DI SINI. Silakan Onco ubah sesukanya.
// Pembicara: 'oncil' | 'bunny' | 'narasi'
// =====================================================================

export function timeInfo(d = new Date()) {
  const h = d.getHours()
  const meal = h >= 4 && h < 10 ? 'sarapan' : h >= 10 && h < 15 ? 'makan siang' : h >= 15 && h < 18 ? 'makan sore' : 'makan malam'
  const day = h >= 6 && h < 18
  const clock = `${String(h).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}`
  return { meal, day, clock }
}

export const TITLE = {
  kicker: 'buat Pricill',
  title: 'Ada yang mau mampir.',
  note: 'nyalain suaranya ya',
  start: 'Mulai',
}

export const DOOR = {
  narration: (ti) => `Jam ${ti.clock}. Hujan masih turun di luar... terus ada yang ngetuk pintu kamarmu.`,
  open: 'Buka pintunya',
}

export const ARRIVE = [
  { who: 'oncil', text: 'Eh... hai, Pricill.', expr: 'worried', pose: 'bowl' },
  { who: 'oncil', text: 'Aku denger hari ini kamu lagi nggak baik-baik aja.', expr: 'sad', pose: 'bowl' },
  { who: 'oncil', text: 'Jadi aku mampir. Bawain yang anget-anget.', expr: 'happy', pose: 'bowl' },
  { who: 'oncil', text: 'Tapi sebelum ngomongin makanan... cuaca hatimu sekarang gimana?', expr: 'neutral', pose: 'bowl' },
]

export const MOODS = [
  {
    id: 'badai',
    label: 'Badai',
    note: 'berat banget',
    level: 4,
    say: [
      { who: 'oncil', text: 'Berat banget ya hari ini.', expr: 'sad' },
      { who: 'oncil', text: 'Nggak usah cerita sekarang juga nggak apa-apa. Aku nggak ke mana-mana kok.', expr: 'worried' },
    ],
  },
  {
    id: 'hujan',
    label: 'Hujan deras',
    note: 'pengen nangis',
    level: 3.2,
    say: [
      { who: 'oncil', text: 'Nggak apa-apa kalau mau nangis.', expr: 'sad' },
      { who: 'oncil', text: 'Hujan juga harus turun dulu, baru bisa reda. Aku temenin di sini.', expr: 'worried' },
    ],
  },
  {
    id: 'mendung',
    label: 'Mendung',
    note: 'bete, males semua',
    level: 2.2,
    say: [
      { who: 'oncil', text: 'Hari yang bikin males ngapa-ngapain, ya.', expr: 'worried' },
      { who: 'oncil', text: 'Nggak harus semangat hari ini. Cukup jangan lupa diisi perutnya.', expr: 'neutral' },
    ],
  },
  {
    id: 'gerimis',
    label: 'Gerimis',
    note: 'sedih dikit',
    level: 1.4,
    say: [
      { who: 'oncil', text: 'Gerimis dikit doang... tapi tetep bikin basah, ya.', expr: 'worried' },
      { who: 'oncil', text: 'Untung aku dateng bawa payung. Sama makanan.', expr: 'happy' },
    ],
  },
]

export const CHARM = [
  { who: 'oncil', text: 'Eh?', expr: 'shock', look: 'down' },
  { who: 'oncil', text: 'Kelincinya... kok nyala?', expr: 'awe' },
]

export const BUNNY_HELLO = [
  { who: 'bunny', text: 'Pricill! Akhirnya aku bisa ngomong langsung!', expr: 'sparkle' },
  { who: 'bunny', text: 'Aku kelinci yang selalu nempel di sabuk Oncil. Tugasku biasanya jagain dia.', expr: 'happy' },
  { who: 'bunny', text: 'Tapi hari ini, giliran kamu yang dijagain. Sini, peluk dulu.', expr: 'love' },
]

export const HUG = {
  hold: 'Tahan buat peluk',
  holding: 'lagi meluk...',
  cancel: 'Eh, kok udahan? Pelukannya belum selesai.',
  done: [
    { who: 'bunny', text: 'Pelukan terkirim. Baterai hati: 100%.', expr: 'love' },
    { who: 'oncil', text: 'Aku sebenernya juga mau dipeluk. Tapi nanti aja, gantian.', expr: 'happy' },
  ],
}

// Negosiasi porsi. Tiap "nggak mau" → tawaran turun, ekspresi Oncil berubah, musik ikut berubah.
export const OFFERS = [
  {
    label: 'Sepiring penuh',
    bites: 10,
    portion: 1,
    music: 'bujuk',
    sign: 'sepiring?',
    say: [
      { who: 'oncil', text: 'Nah. Sekarang...', expr: 'happy' },
      { who: 'oncil', text: 'Makan yuk? Sepiring penuh, ya?', expr: 'happy' },
    ],
  },
  {
    label: 'Setengah piring',
    bites: 6,
    portion: 0.6,
    music: 'kaget',
    sfx: 'HAH?!',
    sign: '½ piring?',
    say: [
      { who: 'oncil', text: 'HAH? Nggak mau?', expr: 'shock' },
      { who: 'oncil', text: 'Oke oke oke. Setengah piring aja deh?', expr: 'worried' },
    ],
  },
  {
    label: '5 suap',
    bites: 5,
    portion: 0.35,
    music: 'cemas',
    sfx: 'KRUCUK...',
    sign: '5 suap?',
    say: [
      { who: 'narasi', text: '(perutmu bunyi)' },
      { who: 'oncil', text: 'Tuh kan. Perutmu aja setuju sama aku.', expr: 'worried' },
      { who: 'oncil', text: 'Lima suap aja. Aku yang hitungin.', expr: 'worried' },
    ],
  },
  {
    label: '3 suap + cerita lucu',
    bites: 3,
    portion: 0.2,
    music: 'tekad',
    sign: '3 suap + bonus',
    say: [
      { who: 'oncil', text: 'Oke. Ini penawaran terakhir.', expr: 'determined' },
      { who: 'oncil', text: 'Tiga suap. Plus nanti aku ceritain hal lucu. Deal?', expr: 'determined' },
    ],
  },
  {
    label: '1 suap',
    bites: 1,
    portion: 0.07,
    music: 'nangis',
    sign: '1 suap :(',
    say: [
      { who: 'oncil', text: 'Satu suap...', expr: 'tearful', kneel: true },
      { who: 'oncil', text: 'Yang kecil... seukuran kuping kelinci...', expr: 'tearful', kneel: true },
      { who: 'bunny', text: '(kok kupingku dibawa-bawa)', expr: 'pout' },
    ],
  },
  {
    label: 'Makan bareng',
    bites: 3,
    portion: 0.5,
    music: 'ngambek',
    sign: 'ngambek.',
    say: [
      { who: 'oncil', text: '...yaudah.', expr: 'pout', sit: true },
      { who: 'oncil', text: 'Kalau kamu nggak makan, aku juga nggak makan.', expr: 'pout', sit: true },
      { who: 'bunny', text: 'Aku juga! Hmph.', expr: 'pout' },
    ],
  },
]

export const DEAL_BUTTONS = {
  yes: 'Iya, deh',
  no: 'Nggak mau',
  lastYes: 'Iya, iya, aku makan',
  lastNo: 'Eh, jangan dong!',
}

export const ACCEPT = (offer) => [
  { who: 'oncil', text: 'YES!', expr: 'laugh', pose: 'armsUp' },
  { who: 'oncil', text: `Deal: ${offer.label.toLowerCase()}. Udah aku catet, nggak bisa ditarik lagi.`, expr: 'happy', pose: 'idle' },
  ...(offer.bites === 1 ? [{ who: 'bunny', text: 'Satu suap, tapi sendoknya yang gede ya.', expr: 'laugh' }] : []),
  { who: 'bunny', text: 'Terus mau makan apa? Bingung? Biar aku kocokin!', expr: 'sparkle' },
]

export const FOODS = [
  { name: 'Mie ayam', line: 'Mie ayam! Pilihan aman, nggak pernah salah.' },
  { name: 'Nasi goreng', line: 'Nasi goreng. Klasik, kayak aku yang setia nungguin kamu makan.' },
  { name: 'Bakso', line: 'Bakso anget pas banget buat hati yang lagi hujan.' },
  { name: 'Seblak', line: 'Seblak boleh... tapi levelnya yang manusiawi ya. Lambungmu juga sayang kamu.' },
  { name: 'Ayam geprek', line: 'Ayam geprek. Yang digeprek ayamnya ya, bukan hatimu.' },
  { name: 'Bubur ayam', line: 'Bubur ayam. Lembut, anget, cocok buat hari yang berat.' },
  { name: 'Indomie telur', line: 'Indomie, tapi pakai telur ya. Biar ada gizinya dikit.' },
  { name: 'Nasi padang', line: 'Nasi padang! Kuahnya banjir, sedihnya ikut hanyut.' },
  { name: 'Soto ayam', line: 'Soto anget. Kuahnya kayak pelukan versi makanan.' },
  { name: 'Martabak manis', line: 'Martabak manis... boleh. Tapi abis itu tetep makan nasi ya.' },
  { name: 'Dimsum', line: 'Dimsum kecil-kecil, gampang masuknya. Pinter.' },
  { name: 'Roti bakar + susu anget', line: 'Roti bakar sama susu anget. Ringan tapi ngisi.' },
  { name: 'Sate ayam', line: 'Sate ayam. Bumbunya dibanyakin ya.' },
  { name: 'Ramen', line: 'Ramen! Semangkuk anget buat hati yang dingin.' },
  { name: 'Ayam goreng', line: 'Ayam goreng. Sederhana, tapi selalu berhasil.' },
  { name: 'Nasi uduk', line: 'Nasi uduk. Gurih, kenyang, beres.' },
]

export const GACHA = {
  spin: 'Putar!',
  again: 'Kocok lagi',
  ok: 'Oke, ini aja',
  own: 'Aku mau yang lain',
  whatever: 'Makan yang ada aja',
  ownPlaceholder: 'mau makan apa?',
  ownOk: 'Ini',
  whateverName: 'yang ada di rumah',
  ownLine: (name) => `${name}? Oke, aku setuju. Yang penting kamu makan.`,
  whateverLine: 'Makan yang ada juga nggak apa-apa. Yang penting perutnya keisi.',
}

export const EAT = {
  ask: (food) => [{ who: 'oncil', text: `Oke. ${food}. Udah ada di depan kamu?`, expr: 'happy' }],
  ready: 'Udah ada',
  notYet: 'Belum, bentar',
  wait: [{ who: 'oncil', text: 'Aku tungguin. Ambil atau pesen dulu sana, aku nggak ke mana-mana.', expr: 'happy', pose: 'phone' }],
  waitDone: 'Udah ada!',
  howTo: [
    { who: 'oncil', text: 'Oke, ini serius ya: makan beneran dulu.', expr: 'determined' },
    { who: 'oncil', text: 'Tiap kamu nyuap, ketuk piringnya. Aku hitungin.', expr: 'happy' },
  ],
  tap: 'ketuk tiap nyuap',
  cheers: ['Pinter!', 'Satu lagi!', 'Kunyah pelan-pelan ya.', 'Enak kan?', 'Aku bangga banget.', 'Lihat, hujannya mulai reda.', 'Mantap.', 'Jangan lupa minum juga.', 'Pelan-pelan aja, nggak usah buru-buru.', 'Hebat!'],
  extraCheers: ['Bonus suapan!', 'Masih muat? Keren.', 'Waduh, nambah!', 'Kelinci terharu.'],
  dealDone: [
    { who: 'oncil', text: 'DEAL TERPENUHI! Kamu hebat. Beneran.', expr: 'laugh', pose: 'armsUp' },
    { who: 'oncil', text: 'Kalau masih muat, lanjut aja. Aku masih ngitung kok.', expr: 'happy', pose: 'idle' },
  ],
  finish: 'Udah selesai makan',
  counter: (n, target) => `${n} / ${target} suap`,
}

export const END = {
  // lagu penutup (file-nya di src/assets/lagu/)
  song: { title: 'love.', artist: 'wave to earth' },
  // nomor WA Onco, format internasional tanpa + dan tanpa 0 di depan (0895... -> 62895...)
  waNumber: '62895397354939',
  say: [
    { who: 'oncil', text: 'Lihat deh, Pricill. Hujannya udah berhenti.', expr: 'awe', pose: 'idle' },
    { who: 'bunny', text: 'Tugasku selesai. Aku balik jagain Oncil lagi ya.', expr: 'love' },
    { who: 'oncil', text: 'Makasih udah mau makan. Sedihnya boleh lanjut nanti, tapi perutmu udah aman.', expr: 'happy', pose: 'wave' },
  ],
  note: {
    to: 'Halo sayangku,',
    // tiap item = satu paragraf
    body: [
      'Maaf ya, karena diriku, Pricill jadi malas dan tambah kepikiran. Diriku sadar sama kesalahanku, dan diriku minta maaf banget ya :)',
      'Mungkin benar, diriku harus banyak tobat dan harus lebih banyak ingat sama dirimu.',
      "I promise I won't make the same mistake again, and I really want to apologize to you, Pricill 💜",
      'Yuk makan bareng! Kalau mau, nanti langsung lapor ke WA ya, sayangkuu!!!',
    ],
    from: 'Onco',
  },
  report: 'Lapor ke Onco',
  again: 'Ulang dari awal',
  count: (n) => (n > 1 ? `Laporan makan ke-${n} lewat sini.` : 'Laporan makan pertama lewat sini.'),
  wa: ({ food, bites, deal, mood }) =>
    [
      'Onco, lapor!',
      `Aku udah makan ${food.toLowerCase()}, ${bites} suap (deal-nya: ${deal.toLowerCase()}).`,
      `Tadi cuaca hatiku ${mood.toLowerCase()}, sekarang udah agak cerah.`,
      'Oncil sama kelincinya udah nemenin aku makan.',
    ].join('\n'),
}
