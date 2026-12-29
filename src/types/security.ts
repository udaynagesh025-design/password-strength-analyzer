export type NavSection = 'dashboard' | 'analyzer' | 'generator' | 'tips';

export type StrengthLevelId =
  | 'very-weak'
  | 'weak'
  | 'fair'
  | 'strong'
  | 'very-strong';

export interface StrengthLevelMeta {
  id: StrengthLevelId;
  index: number; // 1..5
  label: string;
  rangeLabel: string;
  color: string;
  trackBg: string;
  textClass: string;
  summary: string;
}

export interface RequirementCheck {
  id: string;
  label: string;
  detail: string;
  met: boolean;
  critical: boolean;
  pointsLabel: string;
}

export interface ScoreFactor {
  id: string;
  label: string;
  points: number; // positive bonus or negative penalty
  detail: string;
}

export interface CrackTimeEstimate {
  onlineRateLimited: string; // 100 guesses/sec
  slowHash: string; // 10,000 guesses/sec (bcrypt/Argon2 style)
  fastGpuHash: string; // 10 billion guesses/sec (MD5/SHA-256 style)
  offlineCluster: string; // 1 trillion guesses/sec
}

export interface CharacterBreakdown {
  lowercase: number;
  uppercase: number;
  digits: number;
  symbols: number;
  spaces: number;
  other: number;
  uniqueCount: number;
  poolSize: number;
}

export interface PatternWarning {
  id: string;
  title: string;
  description: string;
  severity: 'high' | 'medium' | 'low';
}

export interface PasswordAnalysis {
  isEmpty: boolean;
  length: number;
  score: number; // 0..100
  level: StrengthLevelMeta;
  rawEntropyBits: number;
  effectiveEntropyBits: number;
  breakdown: CharacterBreakdown;
  requirements: RequirementCheck[];
  missingRequirements: RequirementCheck[];
  warnings: PatternWarning[];
  suggestions: string[];
  scoreFactors: ScoreFactor[];
  crackTime: CrackTimeEstimate;
}

export type GeneratorMode = 'random' | 'passphrase';

export interface RandomGeneratorOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
  ensureAllClasses: boolean;
}

export interface PassphraseOptions {
  wordCount: number;
  separator: '-' | '.' | '_' | ' ';
  capitalize: boolean;
  includeNumber: boolean;
  includeSymbol: boolean;
}

export interface AuditSnapshot {
  id: string;
  label: string;
  length: number;
  score: number;
  levelId: StrengthLevelId;
  levelLabel: string;
  effectiveEntropyBits: number;
  missingCount: number;
  timestamp: string; // ISO string
}

export type TipCategory =
  | 'All'
  | 'Creation'
  | 'Hygiene'
  | 'Authentication'
  | 'Windows Security'
  | 'Breach Response';

export interface SecurityTip {
  id: string;
  title: string;
  category: Exclude<TipCategory, 'All'>;
  priority: 'Essential' | 'Recommended' | 'Advanced';
  summary: string;
  actionSteps: string[];
  exampleGood?: string;
  exampleBad?: string;
}
