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

// Sections the nav tracks; ids match section ids.
export const CHAPTERS = [
  { id: 'top', label: 'Start' },
  { id: 'test', label: 'The test' },
  { id: 'score', label: 'Your score' },
  { id: 'programs', label: 'Programs' },
  { id: 'story', label: 'Our story' },
  { id: 'method', label: 'Method' },
  { id: 'syllabus', label: 'Syllabus' },
  { id: 'campus', label: 'Campus' },
  { id: 'gallery', label: 'Sessions' },
  { id: 'app', label: 'App' },
  { id: 'offer', label: 'Your offer' },
]

// The three playable rounds on the page.
export const ROUND_APTITUDE = {
  topic: 'Time & Work',
  pattern: 'Capgemini pattern',
  q: 'A can finish a job in 12 days. B can finish it in 18 days. Working together, how long do they take?',
  options: ['6 days', '7.2 days', '8 days', '9.5 days'],
  answer: 1,
  shortcut: ['Together = (a × b) ÷ (a + b)', '(12 × 18) ÷ (12 + 18)', '216 ÷ 30 = 7.2 days'],
  seconds: 45,
}

export const ROUND_REASONING = {
  topic: 'Number series',
  q: 'What comes next?',
  series: [2, 6, 12, 20, 30],
  options: [36, 40, 42, 44],
  answer: 42,
  gaps: [4, 6, 8, 10, 12],
}

export const ROUND_VERBAL = {
  topic: 'Spot the error',
  q: 'One word in this sentence is wrong. Tap it.',
  words: ['Neither', 'of', 'the', 'candidates', 'have', 'cleared', 'the', 'final', 'round.'],
  wrong: 4,
  fix: 'has',
  why: '“Neither” takes a singular verb, so it is “has”, not “have”.',
}

export const QUESTIONS = [
  {
    no: 7,
    topic: 'Time & Work',
    pattern: 'Capgemini pattern',
    q: 'A can finish a job in 12 days and B can finish it in 18 days. Working together, how long will they take?',
    options: ['6 days', '7.2 days', '8 days', '9.5 days'],
    answer: 1,
    shortcut: '(12 × 18) ÷ (12 + 18) = 216 ÷ 30 = 7.2 days',
  },
  {
    no: 8,
    topic: 'Percentages',
    pattern: 'Accenture pattern',
    q: 'A price rises by 20% and then falls by 20%. What is the net change?',
    options: ['No change', '4% decrease', '4% increase', '2% decrease'],
    answer: 1,
    shortcut: 'a + b + ab⁄100 = 20 − 20 − 4 = −4%',
  },
  {
    no: 9,
    topic: 'Profit & Loss',
    pattern: 'IBM pattern',
    q: 'An item bought for ₹800 is sold for ₹1,000. What is the profit percentage?',
    options: ['20%', '22.5%', '25%', '30%'],
    answer: 2,
    shortcut: 'Profit ÷ Cost × 100 = 200 ÷ 800 × 100 = 25%',
  },
  {
    no: 10,
    topic: 'Probability',
    pattern: 'Capgemini pattern',
    q: 'Two fair coins are tossed. What is the probability of getting at least one head?',
    options: ['1⁄2', '1⁄4', '3⁄4', '2⁄3'],
    answer: 2,
    shortcut: '1 − P(no heads) = 1 − 1⁄4 = 3⁄4',
  },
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
