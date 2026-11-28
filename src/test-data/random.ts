/**
 * Seeded random test data.
 *
 * Fixed values exercise one input per field; random data raises the chance of hitting validation,
 * encoding or boundary bugs. Keep control-flow fields (the ones a test asserts a branch on) fixed
 * in the caller.
 *
 * Every run gets a seed (from TEST_SEED, or the test title plus run time) recorded as a `test-seed`
 * annotation. Replay a failing run with TEST_SEED=<seed>.
 */

const WORDS = [
  'intake',
  'review',
  'governance',
  'data',
  'model',
  'vendor',
  'integration',
  'budget',
  'metric',
  'outcome',
  'risk',
  'policy',
  'team',
  'portal',
  'request',
  'measure',
  'benefit',
  'forecast',
  'process',
  'screen',
] as const;

const LETTERS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const DIGITS = '0123456789';
const PUNCTUATION = ' .,;:-_/()';
const UNICODE = ['é', 'ü', 'ß', 'ñ', 'ø', '中', 'あ', 'Ж', '€', '£', '–', '’', '“', '”', '😀'];

const hashSeed = (seed: string): number => {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i += 1) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
};

export interface TextOptions {
  min?: number;
  max?: number;
  unicode?: boolean;
}

export interface DateParts {
  month: string;
  day: string;
  year: string;
}

const defaultSeed = (): string => process.env.TEST_SEED?.trim() || `${Date.now()}-${Math.random()}`;

export class RandomSource {
  readonly seed: string;
  private state: number;

  constructor(seed: string | number = defaultSeed()) {
    this.seed = String(seed);
    this.state = hashSeed(this.seed);
  }

  private nextFloat(): number {
    this.state = (this.state + 0x6d2b79f5) | 0;
    let t = Math.imul(this.state ^ (this.state >>> 15), 1 | this.state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  int(min: number, max: number): number {
    if (max < min) throw new Error(`int(${min}, ${max}): max is less than min.`);
    return Math.floor(this.nextFloat() * (max - min + 1)) + min;
  }

  bool(): boolean {
    return this.nextFloat() < 0.5;
  }

  pick<T>(items: readonly T[]): T {
    if (items.length === 0) throw new Error('pick() needs at least one item.');
    return items[this.int(0, items.length - 1)] as T;
  }

  pickMany<T>(items: readonly T[], min = 1, max = items.length): T[] {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = this.int(0, i);
      [copy[i], copy[j]] = [copy[j] as T, copy[i] as T];
    }
    const upper = Math.max(min, Math.min(max, copy.length));
    return copy.slice(0, this.int(Math.max(0, min), upper));
  }

  word(): string {
    return this.pick(WORDS);
  }

  words(count: number): string {
    return Array.from({ length: count }, () => this.word()).join(' ');
  }

  sentence(): string {
    const text = this.words(this.int(4, 12));
    return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
  }

  paragraph(minSentences = 1, maxSentences = 3): string {
    return Array.from({ length: this.int(minSentences, maxSentences) }, () => this.sentence()).join(
      ' '
    );
  }

  text(options: TextOptions = {}): string {
    const length = this.int(options.min ?? 1, options.max ?? 24);
    const unicode = options.unicode ?? (length > 8 && this.bool());
    const pools = [LETTERS, DIGITS, PUNCTUATION, ...(unicode ? [UNICODE.join('')] : [])];
    return Array.from({ length }, () => this.pick([...this.pick(pools)])).join('');
  }

  digits(length: number): string {
    return Array.from({ length }, () => this.pick([...DIGITS])).join('');
  }

  dateBetween(start: Date, end: Date): Date {
    const from = start.getTime();
    const to = end.getTime();
    return new Date(this.int(Math.min(from, to), Math.max(from, to)));
  }

  futureDate(minDays = 1, maxDays = 365): Date {
    const today = startOfDay(new Date());
    return this.dateBetween(addDays(today, minDays), addDays(today, maxDays));
  }

  dateAfter(date: Date, minDays = 1, maxDays = 365): Date {
    return this.dateBetween(addDays(date, minDays), addDays(date, maxDays));
  }

  requestName(label: string): string {
    return `[test] ${label} ${this.digits(6)}-${this.int(100, 999)}`;
  }
}

export const startOfDay = (date: Date): Date =>
  new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));

export const addDays = (date: Date, days: number): Date => {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
};

export const dateParts = (date: Date): DateParts => ({
  month: String(date.getUTCMonth() + 1).padStart(2, '0'),
  day: String(date.getUTCDate()).padStart(2, '0'),
  year: String(date.getUTCFullYear()),
});

export const createRandom = (seed?: string | number): RandomSource => new RandomSource(seed);
