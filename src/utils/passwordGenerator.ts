import type {
  PassphraseOptions,
  RandomGeneratorOptions,
} from '../types/security';

const UPPERCASE_FULL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWERCASE_FULL = 'abcdefghijklmnopqrstuvwxyz';
const NUMBERS_FULL = '0123456789';
const SYMBOLS_POOL = '!@#$%^&*()-_=+[]{}|;:,.<>?/~';

const AMBIGUOUS = new Set(['0', 'O', 'o', '1', 'l', 'I', '|']);

const WORDLIST = [
  'anchor', 'apricot', 'arctic', 'arrow', 'aspen', 'atlas', 'aurora', 'badge',
  'bamboo', 'beacon', 'breeze', 'bridge', 'bronze', 'brook', 'canyon', 'canvas',
  'castle', 'cedar', 'cinder', 'cipher', 'citadel', 'clover', 'cobalt', 'comet',
  'compass', 'copper', 'coral', 'crater', 'crystal', 'current', 'cypress', 'dagger',
  'delta', 'desert', 'diamond', 'drift', 'ember', 'emerald', 'engine', 'falcon',
  'fathom', 'feather', 'fjord', 'flint', 'forest', 'fossil', 'frost', 'galaxy',
  'garden', 'garnet', 'geyser', 'glacier', 'granite', 'gravel', 'grove', 'harbor',
  'harvest', 'haven', 'hawk', 'hazel', 'hearth', 'helix', 'horizon', 'hunter',
  'icicle', 'indigo', 'island', 'ivory', 'jacket', 'jasper', 'jigsaw', 'jungle',
  'juniper', 'kayak', 'kettle', 'kindle', 'kingdom', 'lagoon', 'lantern', 'laurel',
  'ledger', 'legacy', 'lichen', 'linden', 'lotus', 'lunar', 'magnet', 'maple',
  'marble', 'meadow', 'meteor', 'mirror', 'mosaic', 'nectar', 'nebula', 'needle',
  'nickel', 'nimbus', 'nomad', 'nugget', 'nutmeg', 'oasis', 'obsidian', 'ocean',
  'olive', 'onyx', 'oracle', 'orchid', 'origin', 'osprey', 'otter', 'oxygen',
  'paddle', 'palace', 'panther', 'pebble', 'pencil', 'pepper', 'petal', 'phantom',
  'phoenix', 'photon', 'pioneer', 'planet', 'plasma', 'plaza', 'pocket', 'polaris',
  'poplar', 'portal', 'prairie', 'prism', 'pulse', 'quartz', 'quiver', 'radar',
  'radius', 'raven', 'redwood', 'reef', 'relic', 'ridge', 'ripple', 'river',
  'rocket', 'saddle', 'saffron', 'sailor', 'salmon', 'sapphire', 'saturn', 'scarf',
  'scroll', 'sentry', 'sequoia', 'shadow', 'shield', 'signal', 'silver', 'slate',
  'solace', 'sonar', 'spark', 'sparrow', 'spruce', 'statue', 'stellar', 'stone',
  'stream', 'summit', 'sunset', 'symbol', 'talisman', 'tango', 'temple', 'thimble',
  'thistle', 'thunder', 'ticket', 'timber', 'topaz', 'torrent', 'tower', 'trail',
  'trench', 'tundra', 'tunnel', 'turbine', 'turtle', 'valley', 'vault', 'vector',
  'velvet', 'vessel', 'violet', 'voyage', 'walnut', 'warden', 'willow', 'window',
  'winter', 'wizard', 'zenith', 'zephyr',
];

/**
 * Unbiased cryptographic random integer in [0, max) using rejection sampling.
 */
function cryptoRandomInt(max: number): number {
  if (max <= 0) throw new Error('max must be positive');
  const range = 0x100000000;
  const limit = range - (range % max);
  const buffer = new Uint32Array(1);
  let value = 0;
  do {
    window.crypto.getRandomValues(buffer);
    value = buffer[0];
  } while (value >= limit);
  return value % max;
}

function cryptoShuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = cryptoRandomInt(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function filterAmbiguous(chars: string, exclude: boolean): string {
  if (!exclude) return chars;
  return [...chars].filter((c) => !AMBIGUOUS.has(c)).join('');
}

export function generateRandomPassword(options: RandomGeneratorOptions): string {
  const classes: string[] = [];
  if (options.uppercase) {
    classes.push(filterAmbiguous(UPPERCASE_FULL, options.excludeAmbiguous));
  }
  if (options.lowercase) {
    classes.push(filterAmbiguous(LOWERCASE_FULL, options.excludeAmbiguous));
  }
  if (options.numbers) {
    classes.push(filterAmbiguous(NUMBERS_FULL, options.excludeAmbiguous));
  }
  if (options.symbols) {
    classes.push(filterAmbiguous(SYMBOLS_POOL, options.excludeAmbiguous));
  }

  const activeClasses = classes.filter((c) => c.length > 0);
  if (activeClasses.length === 0) {
    return generateRandomPassword({
      ...options,
      lowercase: true,
    });
  }

  const fullPool = activeClasses.join('');
  const length = Math.max(8, Math.min(64, Math.round(options.length)));
  const chars: string[] = [];

  if (options.ensureAllClasses) {
    for (const cls of activeClasses) {
      if (chars.length < length) {
        chars.push(cls[cryptoRandomInt(cls.length)]);
      }
    }
  }

  while (chars.length < length) {
    chars.push(fullPool[cryptoRandomInt(fullPool.length)]);
  }

  return cryptoShuffle(chars).join('');
}

export function generatePassphrase(options: PassphraseOptions): string {
  const count = Math.max(3, Math.min(8, Math.round(options.wordCount)));
  const selected: string[] = [];
  const usedIndices = new Set<number>();

  while (selected.length < count) {
    const idx = cryptoRandomInt(WORDLIST.length);
    if (usedIndices.has(idx) && usedIndices.size < WORDLIST.length) {
      continue;
    }
    usedIndices.add(idx);
    const word = WORDLIST[idx];
    selected.push(
      options.capitalize ? word.charAt(0).toUpperCase() + word.slice(1) : word
    );
  }

  let result = selected.join(options.separator);
  if (options.includeNumber) {
    const num = 10 + cryptoRandomInt(90);
    result = `${result}${options.separator}${num}`;
  }
  if (options.includeSymbol) {
    const safeSymbols = '!@#$%&*?';
    const sym = safeSymbols[cryptoRandomInt(safeSymbols.length)];
    result = `${result}${sym}`;
  }
  return result;
}
