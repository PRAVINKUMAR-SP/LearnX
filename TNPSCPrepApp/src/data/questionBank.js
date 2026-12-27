import rawData from './questions.json';

const bank = rawData;

const UNIT_STYLE = {
  'Unit I': {
    shortName: 'General Science',
    color: '#1F7A61',
    softBg: '#DCECE7',
    softBgDark: '#16352C',
  },
  'Unit II': {
    shortName: 'Current Events',
    color: '#C85017',
    softBg: '#FBE6DA',
    softBgDark: '#3A2317',
  },
  'Unit III': {
    shortName: 'Geography & Env.',
    color: '#2B7A57',
    softBg: '#DDF0E6',
    softBgDark: '#153426',
  },
  'Unit IV': {
    shortName: 'Indian History',
    color: '#5B52A3',
    softBg: '#E9E6F7',
    softBgDark: '#292447',
  },
  'Unit V': {
    shortName: 'Indian Polity',
    color: '#5B52A3',
    softBg: '#E9E6F7',
    softBgDark: '#292447',
  },
  'Unit VI': {
    shortName: 'Indian Economy',
    color: '#A97510',
    softBg: '#FBF1D4',
    softBgDark: '#3B2E13',
  },
  'Unit VII': {
    shortName: 'National Movement',
    color: '#B84434',
    softBg: '#F9E1DD',
    softBgDark: '#3E1C19',
  },
  'Unit VIII': {
    shortName: 'TN History & Culture',
    color: '#DE5B18',
    softBg: '#FCEBE0',
    softBgDark: '#3D2315',
  },
  'Unit IX': {
    shortName: 'TN Dev. Admin',
    color: '#1F7A61',
    softBg: '#DCECE7',
    softBgDark: '#16352C',
  },
  'Unit X': {
    shortName: 'Aptitude & Reasoning',
    color: '#A97510',
    softBg: '#FBF1D4',
    softBgDark: '#3B2E13',
  },
};

export const BANK_METADATA = bank.metadata;
export const EXAM_YEARS = bank.metadata.years;
export const REPEATED_CONCEPTS = bank.important_repeated_concepts;
export const ALL_QUESTIONS = [];
export const QUESTIONS_BY_ID = {};
export const QUESTIONS_BY_UNIT = {};

export const UNITS = Object.entries(bank.topics).map(([key, items]) => {
  const unitCode = key.split(' - ')[0];
  const topicName = key.split(' - ').slice(1).join(' - ');
  const style = UNIT_STYLE[unitCode] || {
    shortName: topicName,
    color: '#DE5B18',
    softBg: '#FCEBE0',
    softBgDark: '#3D2315',
  };
  QUESTIONS_BY_UNIT[unitCode] = items;
  let important = 0;
  let critical = 0;
  for (const q of items) {
    ALL_QUESTIONS.push(q);
    QUESTIONS_BY_ID[q.id] = q;
    if (q.important) {
      important++;
    }
    if (q.importance_level === 'CRITICAL') {
      critical++;
    }
  }
  return {
    unit: unitCode,
    topic: topicName,
    shortName: style.shortName,
    color: style.color,
    softBg: style.softBg,
    softBgDark: style.softBgDark,
    total: items.length,
    important,
    critical,
  };
});

export const UNIT_MAP = UNITS.reduce((acc, u) => {
  acc[u.unit] = u;
  return acc;
}, {});

export const CRITICAL_IDS = bank.important_question_ids.CRITICAL;
export const HIGH_IDS = bank.important_question_ids.HIGH;
export const IMPORTANT_IDS = ALL_QUESTIONS.filter(q => q.important).map(
  q => q.id,
);

export function getQuestionsByIds(ids) {
  const res = [];
  for (const id of ids) {
    const q = QUESTIONS_BY_ID[id];
    if (q) {
      res.push(q);
    }
  }
  return res;
}

export function getSubtopicsForUnit(unitCode) {
  const qs = QUESTIONS_BY_UNIT[unitCode] || [];
  const counts = {};
  for (const q of qs) {
    const st = q.subtopic || 'General';
    counts[st] = (counts[st] || 0) + 1;
  }
  return Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
}

export function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getLevelInfo(xp) {
  if (xp < 150) return { level: 1, stage: 'Seed' };
  if (xp < 400) return { level: 2, stage: 'Sprout' };
  if (xp < 800) return { level: 3, stage: 'Seedling' };
  if (xp < 1300) return { level: 4, stage: 'Bud' };
  if (xp < 1900) return { level: 5, stage: 'Leaf' };
  if (xp < 2500) return { level: 6, stage: 'Branch' };
  if (xp < 3200) return { level: 7, stage: 'Sapling' };
  return { level: 8, stage: 'Banyan' };
}
