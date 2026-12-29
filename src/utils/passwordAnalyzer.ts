import type {
  CharacterBreakdown,
  CrackTimeEstimate,
  PasswordAnalysis,
  PatternWarning,
  RequirementCheck,
  ScoreFactor,
  StrengthLevelId,
  StrengthLevelMeta,
} from '../types/security';

export const STRENGTH_LEVELS: readonly StrengthLevelMeta[] = [
  {
    id: 'very-weak',
    index: 1,
    label: 'Very Weak',
    rangeLabel: '0–19',
    color: '#EF4444',
    trackBg: 'bg-red-500',
    textClass: 'text-red-400',
    summary: 'Vulnerable to immediate automated cracking. Replace right away.',
  },
  {
    id: 'weak',
    index: 2,
    label: 'Weak',
    rangeLabel: '20–39',
    color: '#F97316',
    trackBg: 'bg-orange-500',
    textClass: 'text-orange-400',
    summary: 'Easily guessed by modern dictionary or rule-based attacks.',
  },
  {
    id: 'fair',
    index: 3,
    label: 'Fair',
    rangeLabel: '40–59',
    color: '#EAB308',
    trackBg: 'bg-amber-400',
    textClass: 'text-amber-300',
    summary: 'Provides basic protection but falls short for important accounts.',
  },
  {
    id: 'strong',
    index: 4,
    label: 'Strong',
    rangeLabel: '60–79',
    color: '#38BDF8',
    trackBg: 'bg-sky-400',
    textClass: 'text-sky-300',
    summary: 'Solid resistance against standard attacks. Consider more length for maximum margin.',
  },
  {
    id: 'very-strong',
    index: 5,
    label: 'Very Strong',
    rangeLabel: '80–100',
    color: '#10B981',
    trackBg: 'bg-emerald-400',
    textClass: 'text-emerald-300',
    summary: 'High entropy and unpredictable structure suitable for critical accounts.',
  },
] as const;

export function getLevelMeta(score: number): StrengthLevelMeta {
  if (score < 20) return STRENGTH_LEVELS[0];
  if (score < 40) return STRENGTH_LEVELS[1];
  if (score < 60) return STRENGTH_LEVELS[2];
  if (score < 80) return STRENGTH_LEVELS[3];
  return STRENGTH_LEVELS[4];
}

export function getLevelMetaById(id: StrengthLevelId): StrengthLevelMeta {
  return STRENGTH_LEVELS.find((l) => l.id === id) ?? STRENGTH_LEVELS[0];
}

const COMMON_PASSWORDS = new Set([
  '123456',
  '1234567',
  '12345678',
  '123456789',
  '1234567890',
  '12345',
  '1234',
  '000000',
  '111111',
  '11111111',
  'password',
  'password1',
  'password123',
  'password1234',
  'pass1234',
  'passw0rd',
  'p@ssword',
  'p@ssw0rd',
  'qwerty',
  'qwerty123',
  'qwertyuiop',
  'asdfgh',
  'asdfghjkl',
  'zxcvbn',
  'zxcvbnm',
  'letmein',
  'welcome',
  'welcome1',
  'welcome123',
  'admin',
  'admin123',
  'administrator',
  'root',
  'toor',
  'iloveyou',
  'sunshine',
  'princess',
  'monkey',
  'dragon',
  'master',
  'shadow',
  'superman',
  'baseball',
  'football',
  'soccer',
  'trustno1',
  'freedom',
  'whatever',
  'abc123',
  'monkey123',
  'charlie',
  'donald',
  'michael',
  'jordan',
  'ashley',
  'jessica',
  'daniel',
  'starwars',
  'batman',
  'pokemon',
  'matrix',
  'secret',
  'login',
  'guest',
  'user',
  'test',
  'testing',
  'changeme',
  'default',
  'windows',
  'windows10',
  'windows11',
  'microsoft',
  'apple',
  'google',
  'amazon',
  'facebook',
  'instagram',
  'netflix',
  'summer2024',
  'winter2024',
  'summer2025',
  'winter2025',
  'spring2025',
  'summer2026',
  'winter2026',
  'qazwsx',
  '1q2w3e',
  '1q2w3e4r',
  '1qaz2wsx',
  'zaq12wsx',
  '654321',
  '987654321',
  '87654321',
  '7777777',
  '666666',
  '88888888',
  '0987654321',
  'pass',
  'pa$$w0rd',
  'loveyou',
  'access',
  'hunter2',
  'ninja',
  'mustang',
  'harley',
  'ranger',
  'buster',
  'ginger',
  'snoopy',
  'cheese',
  'coffee',
  'cookie',
  'butter',
  'purple',
  'orange',
  'silver',
  'golden',
  'killer',
  'killer123',
  'thomas',
  'robert',
  'andrew',
  'matthew',
  'joshua',
  'nicole',
  'chelsea',
  'biteme',
  'hello',
  'hello123',
  'monkey1',
  'dragon1',
  'shadow1',
  'master1',
  'football1',
  'baseball1',
  'abc12345',
  'abcd1234',
]);

const WEAK_WORDS = [
  'password',
  'passwrd',
  'qwerty',
  'asdfgh',
  'zxcvbn',
  'admin',
  'welcome',
  'letmein',
  'iloveyou',
  'dragon',
  'monkey',
  'sunshine',
  'football',
  'baseball',
  'princess',
  'superman',
  'shadow',
  'master',
  'windows',
  'microsoft',
  'security',
  'secret',
  'login',
  'summer',
  'winter',
  'spring',
  'autumn',
  'january',
  'february',
  'march',
  'april',
  'august',
  'september',
  'october',
  'november',
  'december',
];

const KEYBOARD_WALKS = [
  'qwertyuiop',
  'asdfghjkl',
  'zxcvbnm',
  '1234567890',
  '0987654321',
  'qazwsxedc',
  '1qaz2wsx3edc',
  'qweasdzxc',
  'poiuytrewq',
  'lkjhgfdsa',
  'mnbvcxz',
  '!@#$%^&*()',
];

function normalizeLeet(input: string): string {
  return input
    .toLowerCase()
    .replace(/@/g, 'a')
    .replace(/4/g, 'a')
    .replace(/8/g, 'b')
    .replace(/3/g, 'e')
    .replace(/1/g, 'i')
    .replace(/!/g, 'i')
    .replace(/0/g, 'o')
    .replace(/\$/g, 's')
    .replace(/5/g, 's')
    .replace(/7/g, 't')
    .replace(/\+/g, 't')
    .replace(/2/g, 'z');
}

function analyzeCharacters(password: string): CharacterBreakdown {
  let lowercase = 0;
  let uppercase = 0;
  let digits = 0;
  let symbols = 0;
  let spaces = 0;
  let other = 0;

  const unique = new Set<string>();

  for (const ch of password) {
    unique.add(ch);
    if (ch >= 'a' && ch <= 'z') {
      lowercase += 1;
    } else if (ch >= 'A' && ch <= 'Z') {
      uppercase += 1;
    } else if (ch >= '0' && ch <= '9') {
      digits += 1;
    } else if (ch === ' ') {
      spaces += 1;
    } else if (/^[\x21-\x2F\x3A-\x40\x5B-\x60\x7B-\x7E]$/.test(ch)) {
      symbols += 1;
    } else {
      other += 1;
    }
  }

  let poolSize = 0;
  if (lowercase > 0) poolSize += 26;
  if (uppercase > 0) poolSize += 26;
  if (digits > 0) poolSize += 10;
  if (symbols > 0) poolSize += 33;
  if (spaces > 0) poolSize += 1;
  if (other > 0) poolSize += 64; // conservative non-ASCII allowance

  return {
    lowercase,
    uppercase,
    digits,
    symbols,
    spaces,
    other,
    uniqueCount: unique.size,
    poolSize,
  };
}

function hasKeyboardWalk(password: string): string | null {
  const lower = password.toLowerCase();
  for (const walk of KEYBOARD_WALKS) {
    for (let i = 0; i <= walk.length - 4; i += 1) {
      const sub = walk.slice(i, i + 4);
      if (lower.includes(sub)) {
        return sub;
      }
    }
  }
  return null;
}

function hasSequentialRun(password: string): string | null {
  if (password.length < 4) return null;
  const lower = password.toLowerCase();
  for (let i = 0; i <= lower.length - 4; i += 1) {
    const c0 = lower.charCodeAt(i);
    const c1 = lower.charCodeAt(i + 1);
    const c2 = lower.charCodeAt(i + 2);
    const c3 = lower.charCodeAt(i + 3);
    const isAlphaNum =
      /[a-z0-9]/.test(lower[i]) &&
      /[a-z0-9]/.test(lower[i + 1]) &&
      /[a-z0-9]/.test(lower[i + 2]) &&
      /[a-z0-9]/.test(lower[i + 3]);
    if (!isAlphaNum) continue;
    const ascending = c1 === c0 + 1 && c2 === c1 + 1 && c3 === c2 + 1;
    const descending = c1 === c0 - 1 && c2 === c1 - 1 && c3 === c2 - 1;
    if (ascending || descending) {
      return password.slice(i, i + 4);
    }
  }
  return null;
}

function findRepeatedChars(password: string): string | null {
  const match = password.match(/(.)\1{2,}/);
  return match ? match[0] : null;
}

function findRepeatedChunk(password: string): string | null {
  const match = password.match(/(.{2,6})\1+/);
  return match ? match[1] : null;
}

function findYearPattern(password: string): string | null {
  const match = password.match(/(19[5-9]\d|20[0-3]\d)/);
  return match ? match[0] : null;
}

function findEmbeddedWeakWord(password: string): string | null {
  const lower = password.toLowerCase();
  const leet = normalizeLeet(password);
  for (const word of WEAK_WORDS) {
    if (word.length >= 4 && (lower.includes(word) || leet.includes(word))) {
      return word;
    }
  }
  return null;
}

export function formatDurationFromSeconds(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds > 3.15576e16) {
    return '1B+ years';
  }
  if (seconds < 0.001) return 'Instant';
  if (seconds < 1) return 'Under 1 second';
  if (seconds < 60) {
    const s = Math.round(seconds);
    return `${s} ${s === 1 ? 'second' : 'seconds'}`;
  }
  const minutes = seconds / 60;
  if (minutes < 60) {
    const m = Math.round(minutes);
    return `${m} ${m === 1 ? 'minute' : 'minutes'}`;
  }
  const hours = minutes / 60;
  if (hours < 24) {
    const h = Math.round(hours);
    return `${h} ${h === 1 ? 'hour' : 'hours'}`;
  }
  const days = hours / 24;
  if (days < 365.25) {
    const d = Math.round(days);
    return `${d} ${d === 1 ? 'day' : 'days'}`;
  }
  const years = days / 365.25;
  if (years < 1_000) {
    const y = Math.round(years);
    return `${y} ${y === 1 ? 'year' : 'years'}`;
  }
  if (years < 1_000_000) {
    return `${(years / 1_000).toFixed(1).replace(/\.0$/, '')}K years`;
  }
  if (years < 1_000_000_000) {
    return `${(years / 1_000_000).toFixed(1).replace(/\.0$/, '')}M years`;
  }
  return '1B+ years';
}

export function estimateCrackTimes(entropyBits: number): CrackTimeEstimate {
  if (entropyBits <= 0) {
    return {
      onlineRateLimited: 'Instant',
      slowHash: 'Instant',
      fastGpuHash: 'Instant',
      offlineCluster: 'Instant',
    };
  }
  // Average search space is 2^(entropy - 1)
  const avgGuesses = Math.pow(2, Math.max(0, entropyBits - 1));
  return {
    onlineRateLimited: formatDurationFromSeconds(avgGuesses / 100),
    slowHash: formatDurationFromSeconds(avgGuesses / 1e4),
    fastGpuHash: formatDurationFromSeconds(avgGuesses / 1e10),
    offlineCluster: formatDurationFromSeconds(avgGuesses / 1e12),
  };
}

export function analyzePassword(password: string): PasswordAnalysis {
  if (!password) {
    return {
      isEmpty: true,
      length: 0,
      score: 0,
      level: STRENGTH_LEVELS[0],
      rawEntropyBits: 0,
      effectiveEntropyBits: 0,
      breakdown: {
        lowercase: 0,
        uppercase: 0,
        digits: 0,
        symbols: 0,
        spaces: 0,
        other: 0,
        uniqueCount: 0,
        poolSize: 0,
      },
      requirements: [
        {
          id: 'min-length',
          label: 'At least 12 characters',
          detail: 'Shorter passwords fall quickly to modern offline cracking rigs.',
          met: false,
          critical: true,
          pointsLabel: '+25',
        },
        {
          id: 'rec-length',
          label: 'Recommended 16+ characters',
          detail: 'Extra length multiplies combinations exponentially.',
          met: false,
          critical: false,
          pointsLabel: '+15',
        },
        {
          id: 'lowercase',
          label: 'Lowercase letters (a–z)',
          detail: 'Adds 26 characters to the search pool.',
          met: false,
          critical: true,
          pointsLabel: '+10',
        },
        {
          id: 'uppercase',
          label: 'Uppercase letters (A–Z)',
          detail: 'Adds 26 characters to the search pool.',
          met: false,
          critical: true,
          pointsLabel: '+10',
        },
        {
          id: 'digits',
          label: 'Numbers (0–9)',
          detail: 'Adds numeric diversity beyond alphabetic strings.',
          met: false,
          critical: true,
          pointsLabel: '+10',
        },
        {
          id: 'symbols',
          label: 'Special symbols (!@#$…)',
          detail: 'Greatly expands the character pool to ~95 ASCII options.',
          met: false,
          critical: false,
          pointsLabel: '+12',
        },
        {
          id: 'no-common',
          label: 'Not a common or breached password',
          detail: 'Avoids known dictionary lists and obvious leetspeak variants.',
          met: false,
          critical: true,
          pointsLabel: 'Guard',
        },
        {
          id: 'no-patterns',
          label: 'No predictable sequences or repeats',
          detail: 'Free of keyboard walks, triples like aaa, or sequential runs.',
          met: false,
          critical: false,
          pointsLabel: 'Guard',
        },
      ],
      missingRequirements: [],
      warnings: [],
      suggestions: [
        'Enter or paste a password above to run a local, zero-network strength check.',
        'For new accounts, use at least 16 random characters or a 5-word passphrase.',
      ],
      scoreFactors: [],
      crackTime: estimateCrackTimes(0),
    };
  }

  const length = password.length;
  const breakdown = analyzeCharacters(password);
  const lower = password.toLowerCase();
  const leet = normalizeLeet(password);

  const hasLower = breakdown.lowercase > 0;
  const hasUpper = breakdown.uppercase > 0;
  const hasDigits = breakdown.digits > 0;
  const hasSymbols = breakdown.symbols > 0 || breakdown.spaces > 0 || breakdown.other > 0;

  const isExactCommon =
    COMMON_PASSWORDS.has(lower) || COMMON_PASSWORDS.has(leet);
  const embeddedWord = !isExactCommon ? findEmbeddedWeakWord(password) : null;
  const keyboardWalk = hasKeyboardWalk(password);
  const sequentialRun = hasSequentialRun(password);
  const repeatedChars = findRepeatedChars(password);
  const repeatedChunk = findRepeatedChunk(password);
  const yearPattern = findYearPattern(password);
  const predictableCapEnd =
    /^[A-Z][a-z]{3,}[\d!?.]{1,2}$/.test(password);
  const onlyDigits = /^\d+$/.test(password);
  const onlyLetters = /^[a-zA-Z]+$/.test(password);
  const isPassphraseLike =
    length >= 20 &&
    /[-\s._]/.test(password) &&
    password.split(/[-\s._]+/).filter((w) => w.length >= 3).length >= 4;

  // Raw combinatorial entropy
  const rawEntropyBits =
    breakdown.poolSize > 0 ? length * Math.log2(breakdown.poolSize) : 0;

  // Effective entropy adjusted for uniqueness and patterns
  const uniqueRatio = breakdown.uniqueCount / length;
  let effectiveEntropyBits =
    rawEntropyBits * (0.45 + 0.55 * Math.min(1, uniqueRatio * 1.15));

  if (isExactCommon) {
    effectiveEntropyBits = Math.min(effectiveEntropyBits, 14);
  } else if (embeddedWord) {
    effectiveEntropyBits -= Math.min(18, embeddedWord.length * 2.5);
  }
  if (keyboardWalk) effectiveEntropyBits -= 14;
  if (sequentialRun) effectiveEntropyBits -= 12;
  if (repeatedChars) effectiveEntropyBits -= 10;
  if (repeatedChunk) effectiveEntropyBits -= 12;
  if (yearPattern) effectiveEntropyBits -= 8;
  if (predictableCapEnd) effectiveEntropyBits -= 6;
  effectiveEntropyBits = Math.max(4, Math.min(256, effectiveEntropyBits));

  // Score calculation (0-100)
  const factors: ScoreFactor[] = [];
  let score = 0;

  // Length factor (up to 42 points)
  let lengthPoints = 0;
  if (length <= 5) lengthPoints = length * 1.5;
  else if (length <= 7) lengthPoints = 7 + (length - 5) * 3;
  else if (length <= 11) lengthPoints = 13 + (length - 7) * 3;
  else if (length <= 15) lengthPoints = 25 + (length - 11) * 3.5;
  else if (length <= 20) lengthPoints = 39 + (length - 15) * 0.6;
  else lengthPoints = 42;
  lengthPoints = Math.round(lengthPoints);
  score += lengthPoints;
  factors.push({
    id: 'length',
    label: `Length (${length} chars)`,
    points: lengthPoints,
    detail:
      length >= 16
        ? 'Meets or exceeds the 16-character benchmark.'
        : length >= 12
          ? 'Meets the minimum; 16+ adds stronger margin.'
          : 'Too short for reliable offline resistance.',
  });

  // Character diversity factor (up to 42 points)
  let varietyPoints = 0;
  if (hasLower) varietyPoints += 8;
  if (hasUpper) varietyPoints += 9;
  if (hasDigits) varietyPoints += 9;
  if (hasSymbols) varietyPoints += 12;
  const classCount = [hasLower, hasUpper, hasDigits, hasSymbols].filter(Boolean).length;
  if (classCount === 4) varietyPoints += 4;
  else if (isPassphraseLike && classCount >= 2) varietyPoints += 10;

  score += varietyPoints;
  factors.push({
    id: 'variety',
    label: `Character variety (${classCount}/4 classes)`,
    points: varietyPoints,
    detail: `Search pool spans ${breakdown.poolSize} possible characters.`,
  });

  // Uniqueness / entropy bonus (up to 16 points)
  const entropyBonus = Math.min(
    16,
    Math.round(Math.max(0, (effectiveEntropyBits - 35) / 4.2))
  );
  if (entropyBonus > 0) {
    score += entropyBonus;
    factors.push({
      id: 'entropy',
      label: 'Unpredictability bonus',
      points: entropyBonus,
      detail: `${breakdown.uniqueCount} unique characters with strong effective entropy.`,
    });
  }

  // Warnings & deductions
  const warnings: PatternWarning[] = [];
  const suggestions: string[] = [];

  if (isExactCommon) {
    const penalty = 55;
    score -= penalty;
    factors.push({
      id: 'common',
      label: 'Common password match',
      points: -penalty,
      detail: 'Matches a widely leaked dictionary password or simple substitution.',
    });
    warnings.push({
      id: 'common-pw',
      title: 'Appears in common password lists',
      description:
        'Attackers test this password (and leetspeak variants) in the first fraction of a second.',
      severity: 'high',
    });
    suggestions.push(
      'Replace this immediately with a freshly generated 16+ character password or unique passphrase.'
    );
  } else if (embeddedWord) {
    const penalty = 14;
    score -= penalty;
    factors.push({
      id: 'word',
      label: `Contains common word ("${embeddedWord}")`,
      points: -penalty,
      detail: 'Dictionary fragments sharply reduce effective guessing cost.',
    });
    warnings.push({
      id: 'weak-word',
      title: `Contains predictable word "${embeddedWord}"`,
      description:
        'Even with numbers or symbols added, common dictionary words are easily targeted by rule-based crackers.',
      severity: 'medium',
    });
    suggestions.push(
      `Avoid using "${embeddedWord}" as a base; mix unrelated random words or characters instead.`
    );
  }

  if (keyboardWalk) {
    const penalty = 15;
    score -= penalty;
    factors.push({
      id: 'keyboard',
      label: `Keyboard sequence ("${keyboardWalk}")`,
      points: -penalty,
      detail: 'Adjacent key paths are built into cracking dictionaries.',
    });
    warnings.push({
      id: 'keyboard-walk',
      title: `Keyboard pattern detected ("${keyboardWalk}")`,
      description:
        'Sequences of neighboring keys are tried early in automated attacks.',
      severity: 'high',
    });
    suggestions.push(
      'Break up adjacent keyboard runs like "qwerty", "asdf", or "1234" with random choices.'
    );
  }

  if (sequentialRun && !keyboardWalk) {
    const penalty = 12;
    score -= penalty;
    factors.push({
      id: 'sequence',
      label: `Sequential run ("${sequentialRun}")`,
      points: -penalty,
      detail: 'Alphabetical or numerical runs lower unpredictability.',
    });
    warnings.push({
      id: 'seq-run',
      title: `Sequential characters detected ("${sequentialRun}")`,
      description:
        'Consecutive letters or numbers reduce the effort required to guess the full string.',
      severity: 'medium',
    });
    suggestions.push(
      'Remove ascending or descending character runs such as "abcd" or "9876".'
    );
  }

  if (repeatedChars) {
    const penalty = 12;
    score -= penalty;
    factors.push({
      id: 'repeat-char',
      label: `Repeated character ("${repeatedChars}")`,
      points: -penalty,
      detail: 'Repeating the same key adds length without proportional security.',
    });
    warnings.push({
      id: 'repeated-char',
      title: `Repeated character run ("${repeatedChars}")`,
      description:
        'Three or more identical characters in a row dramatically reduce entropy.',
      severity: 'medium',
    });
    suggestions.push('Replace repeated characters with distinct letters, numbers, or symbols.');
  }

  if (repeatedChunk) {
    const penalty = 10;
    score -= penalty;
    factors.push({
      id: 'repeat-chunk',
      label: `Repeated segment ("${repeatedChunk}")`,
      points: -penalty,
      detail: 'Repeating a short pattern is easy for cracking rules to exploit.',
    });
    warnings.push({
      id: 'repeated-chunk',
      title: `Repeated segment detected ("${repeatedChunk}")`,
      description:
        'Duplicating a short block doubles visual length without doubling resistance.',
      severity: 'medium',
    });
    suggestions.push('Use non-repeating characters or distinct unrelated words.');
  }

  if (yearPattern && !isExactCommon) {
    const penalty = 8;
    score -= penalty;
    factors.push({
      id: 'year',
      label: `Calendar year ("${yearPattern}")`,
      points: -penalty,
      detail: 'Years (especially birth or current years) are heavily prioritized in wordlists.',
    });
    warnings.push({
      id: 'year-pattern',
      title: `Contains year pattern ("${yearPattern}")`,
      description:
        'Appending or embedding years provides minimal resistance against targeted guesses.',
      severity: 'low',
    });
    suggestions.push('Remove predictable years or dates and replace them with random digits or symbols.');
  }

  if (predictableCapEnd && !isExactCommon) {
    const penalty = 8;
    score -= penalty;
    factors.push({
      id: 'template',
      label: 'Predictable format (Word + digit/!)',
      points: -penalty,
      detail: 'A capitalized word followed by 1–2 digits or "!" is the most common human template.',
    });
    warnings.push({
      id: 'cap-end',
      title: 'Predictable human password format',
      description:
        'Starting with a single capital letter and ending with a digit or exclamation mark is tested first by modern crackers.',
      severity: 'low',
    });
    suggestions.push('Place uppercase letters, numbers, and symbols at unpredictable positions throughout.');
  }

  if (onlyDigits && length >= 4) {
    const penalty = 10;
    score -= penalty;
    factors.push({
      id: 'only-digits',
      label: 'Numeric characters only',
      points: -penalty,
      detail: 'A 10-character digit pool allows extremely fast brute-force sweeps.',
    });
    warnings.push({
      id: 'digits-only',
      title: 'Digits-only string',
      description:
        'Without letters or symbols, each position adds only 3.3 bits of entropy instead of 6+.',
      severity: 'high',
    });
  } else if (onlyLetters && length >= 4 && !isPassphraseLike) {
    const penalty = 5;
    score -= penalty;
    factors.push({
      id: 'only-letters',
      label: 'Alphabetic characters only',
      points: -penalty,
      detail: 'Adding digits or symbols broadens the search pool.',
    });
  }

  if (isExactCommon) {
    score = Math.min(score, 16);
  }
  if (length < 8) {
    score = Math.min(score, 34);
  }
  if (length < 5) {
    score = Math.min(score, 18);
  }

  score = Math.max(0, Math.min(100, Math.round(score)));

  const requirements: RequirementCheck[] = [
    {
      id: 'min-length',
      label: 'At least 12 characters',
      detail: `Currently ${length} character${length === 1 ? '' : 's'}.`,
      met: length >= 12,
      critical: true,
      pointsLabel: '+25',
    },
    {
      id: 'rec-length',
      label: 'Recommended 16+ characters',
      detail:
        length >= 16
          ? `Strong length (${length} characters).`
          : `Add ${16 - length} more character${16 - length === 1 ? '' : 's'} for ideal protection.`,
      met: length >= 16,
      critical: false,
      pointsLabel: '+15',
    },
    {
      id: 'lowercase',
      label: 'Lowercase letters (a–z)',
      detail: hasLower ? `${breakdown.lowercase} found.` : 'Include at least one lowercase letter.',
      met: hasLower,
      critical: true,
      pointsLabel: '+8',
    },
    {
      id: 'uppercase',
      label: 'Uppercase letters (A–Z)',
      detail: hasUpper ? `${breakdown.uppercase} found.` : 'Include at least one uppercase letter.',
      met: hasUpper,
      critical: true,
      pointsLabel: '+9',
    },
    {
      id: 'digits',
      label: 'Numbers (0–9)',
      detail: hasDigits ? `${breakdown.digits} found.` : 'Include at least one digit.',
      met: hasDigits,
      critical: true,
      pointsLabel: '+9',
    },
    {
      id: 'symbols',
      label: 'Special symbols (!@#$…)',
      detail: hasSymbols
        ? `${breakdown.symbols + breakdown.spaces + breakdown.other} found.`
        : 'Add punctuation or symbol characters.',
      met: hasSymbols,
      critical: false,
      pointsLabel: '+12',
    },
    {
      id: 'no-common',
      label: 'No common password or weak base word',
      detail:
        isExactCommon
          ? 'Exact match with a widely breached password.'
          : embeddedWord
            ? `Contains predictable word "${embeddedWord}".`
            : 'No known common password match found locally.',
      met: !isExactCommon && !embeddedWord,
      critical: true,
      pointsLabel: 'Guard',
    },
    {
      id: 'no-patterns',
      label: 'No keyboard walks, repeats, or sequences',
      detail:
        keyboardWalk || sequentialRun || repeatedChars || repeatedChunk
          ? 'One or more predictable patterns detected.'
          : 'No sequential or repeating patterns detected.',
      met: !keyboardWalk && !sequentialRun && !repeatedChars && !repeatedChunk,
      critical: false,
      pointsLabel: 'Guard',
    },
  ];

  const missingRequirements = requirements.filter((req) => !req.met);

  // Additional helpful suggestions for missing requirements
  if (length < 12) {
    suggestions.unshift(
      `Increase length from ${length} to at least 12–16 characters for the largest security gain.`
    );
  } else if (length < 16) {
    suggestions.push(
      `Adding ${16 - length} more random character${16 - length === 1 ? '' : 's'} boosts resistance significantly.`
    );
  }
  if (!hasUpper) suggestions.push('Mix in uppercase letters somewhere other than the first character.');
  if (!hasLower) suggestions.push('Include lowercase letters to broaden the character pool.');
  if (!hasDigits) suggestions.push('Add random digits inside the password rather than at the very end.');
  if (!hasSymbols) suggestions.push('Include special symbols (such as #, %, &, *, ? or ~) to widen the pool.');

  if (suggestions.length === 0) {
    suggestions.push(
      'This password meets every structural check. Store it in a trusted password manager and avoid reusing it across accounts.'
    );
  }

  return {
    isEmpty: false,
    length,
    score,
    level: getLevelMeta(score),
    rawEntropyBits: Math.round(rawEntropyBits * 10) / 10,
    effectiveEntropyBits: Math.round(effectiveEntropyBits * 10) / 10,
    breakdown,
    requirements,
    missingRequirements,
    warnings,
    suggestions: Array.from(new Set(suggestions)),
    scoreFactors: factors,
    crackTime: estimateCrackTimes(effectiveEntropyBits),
  };
}
