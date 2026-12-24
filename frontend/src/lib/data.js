export const SITE = 'https://www.phoneticedu.com'

export const LINKS = {
  register: `${SITE}/auth/register`,
  login: `${SITE}/auth/login`,
  pricing: `${SITE}/pricing`,
  gameZone: `${SITE}/game-zone`,
  explore: `${SITE}/explore`,
  team: `${SITE}/team`,
  privacy: `${SITE}/privacy`,
  terms: `${SITE}/terms`,
  dataRights: `${SITE}/privacy/data-rights`,
  instagram: 'https://www.instagram.com/phonetic1018',
  linkedin: 'https://www.linkedin.com/company/phoneticedu/',
}

export const CONTACT = {
  email: 'support@phoneticedu.com',
  phone: '+91 89852 29915',
  phoneHref: 'tel:+918985229915',
  city: 'Hyderabad, Telangana, India',
  hours: [
    ['Mon – Fri', '9:00 AM – 6:00 PM'],
    ['Saturday', '10:00 AM – 4:00 PM'],
  ],
}

// One question, and every line of working the usual method takes.
export const QUESTION = 'A can finish a job in 12 days. B can finish it in 18 days. Working together, how long do they take?'
export const LONG_WAY = [
  'A does 1/12 of the job in a day',
  'B does 1/18 of the job in a day',
  'together = 1/12 + 1/18',
  'LCM of 12 and 18 = ?',
  '12 = 2 × 2 × 3',
  '18 = 2 × 3 × 3',
  'LCM = 2 × 2 × 3 × 3 = 36',
  '1/12 = 3/36,  1/18 = 2/36',
  '3/36 + 2/36 = 5/36 in a day',
  'whole job = 36/5 days',
  '36 ÷ 5 = 7.2 days',
]

export const PROGRAMS = [
  {
    name: 'Aptitude',
    glyph: '%',
    blurb: 'Numbers, speed and accuracy for every placement test.',
    topics: ['Percentages', 'Time & Work', 'Profit & Loss', 'Probability'],
    href: `${SITE}/program/3`,
  },
  {
    name: 'Reasoning',
    glyph: '∴',
    blurb: 'Logical reasoning, patterns and puzzles — the rounds that test how you think under a timer.',
    topics: ['Logical reasoning', 'Puzzles', 'Arrangements', 'Data interpretation'],
    href: `${SITE}/program/1`,
  },
  {
    name: 'Verbal',
    glyph: 'Aa',
    blurb: 'The language rounds of a placement test: reading, grammar and vocabulary.',
    topics: ['Reading comprehension', 'Grammar', 'Vocabulary', 'Sentence correction'],
    href: `${SITE}/explore`,
  },
  {
    name: 'Game Based Aptitude',
    glyph: '◈',
    blurb: 'Aptitude practice built as games, so the daily rep feels like play.',
    topics: ['Aptitude games', 'Levels', 'Daily streaks'],
    href: `${SITE}/game-zone`,
  },
  {
    name: 'IdeaTok',
    glyph: '✦',
    blurb: 'Concepts in short, sharp bites you can pick up between classes.',
    topics: ['Concept bites', 'Shortcuts', 'Quick revision'],
    href: `${SITE}/explore`,
  },
  {
    name: 'Mock Tests',
    glyph: '✓',
    blurb: 'Full tests in Capgemini, Accenture and IBM patterns, with results you can learn from.',
    topics: ['Capgemini', 'Accenture', 'IBM', 'Detailed results'],
    href: `${SITE}/explore`,
  },
]

export const PILLARS = [
  {
    title: 'Aptitude Enhancement',
    body: 'Master quantitative analysis and logical reasoning with expert guidance.',
    tags: ['Quantitative', 'Logical Reasoning', 'Data Interpretation'],
    glyph: '÷',
  },
  {
    title: 'Technical Mastery',
    body: 'Technical tests and rounds, prepared with the same structure and timed practice as aptitude.',
    tags: ['Technical tests', 'Technical interviews', 'Structured practice'],
    glyph: '</>',
  },
  {
    title: 'Soft Skills',
    body: 'Speak up with clarity and confidence — in group discussions, in interviews, in the room.',
    tags: ['Communication', 'Group discussion', 'Confidence'],
    glyph: '“”',
  },
  {
    title: 'Interview Prep',
    body: 'Mock HR and technical interviews, group discussion practice and resume reviews.',
    tags: ['Mock HR', 'Mock technical', 'Resume review'],
    glyph: '✓',
  },
]

export const STAGES = [
  {
    verb: 'Learn',
    title: 'Learn the concept',
    body: 'Short lessons with shortcuts that hold up under a timer — from percentages to puzzles.',
  },
  {
    verb: 'Practise',
    title: 'Practise every day',
    body: 'Timed question sets and a streak to keep, on the web and in the app.',
  },
  {
    verb: 'Test',
    title: 'Take mock tests',
    body: 'Full tests in Capgemini, Accenture and IBM patterns, with results you can learn from.',
  },
  {
    verb: 'Interview',
    title: 'Get interview ready',
    body: 'Mock HR and technical interviews, group discussion practice and resume reviews.',
  },
]

export const COLLEGES = [
  { name: 'Aurora', logo: '/media/college/aurora.jpg' },
  { name: 'AVN Institute of Engineering & Technology', short: 'AVNIET', logo: '/media/college/avniet.jpg' },
  { name: 'HITAM', logo: '/media/college/hitam.png' },
  { name: 'Krishnaveni', logo: '/media/college/krishnaveni.png' },
  { name: 'Kshetra', logo: '/media/college/kshetra.png' },
]

export const COMPANIES = [
  ['Microsoft', 'microsoft'],
  ['Adobe', 'adobe'],
  ['Netflix', 'netflix'],
  ['Amazon', 'amazon'],
  ['Oracle', 'oracle'],
  ['Apple', 'apple'],
  ['Salesforce', 'salesforce'],
  ['Capgemini', 'capgemini'],
  ['TCS', 'tcs'],
  ['Cisco', 'cisco'],
  ['Uber', 'uber'],
  ['Cognizant', 'cognizant'],
  ['Wipro', 'wipro'],
  ['Deloitte', 'deloitte'],
  ['Accenture', 'accenture'],
  ['Goldman Sachs', 'goldman'],
].map(([name, file]) => ({ name, logo: `/media/company/${file}.webp` }))

export const GALLERY = Array.from({ length: 8 }, (_, i) => `/media/gallery/${i + 1}.webp`)
