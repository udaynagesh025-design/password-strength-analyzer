import {
  AlertTriangle,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  Eye,
  EyeOff,
  Lightbulb,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { ScoreRing, StrengthLevelBar } from './StrengthMeter';
import type { PasswordAnalysis } from '../types/security';

interface AnalyzerViewProps {
  password: string;
  onChangePassword: (value: string) => void;
  analysis: PasswordAnalysis;
  onGenerateQuick: () => void;
  onCopyText: (text: string, message: string) => void;
  onSaveSnapshot: (label: string) => void;
}

type AttackModel = 'fastGpuHash' | 'slowHash' | 'onlineRateLimited' | 'offlineCluster';

const ATTACK_MODELS: Array<{ id: AttackModel; label: string; rate: string }> = [
  { id: 'fastGpuHash', label: 'Offline GPU', rate: '10B guesses/s' },
  { id: 'offlineCluster', label: 'Cluster Rig', rate: '1T guesses/s' },
  { id: 'slowHash', label: 'Argon2 / bcrypt', rate: '10K guesses/s' },
  { id: 'onlineRateLimited', label: 'Online Form', rate: '100 guesses/s' },
];

export function AnalyzerView({
  password,
  onChangePassword,
  analysis,
  onGenerateQuick,
  onCopyText,
  onSaveSnapshot,
}: AnalyzerViewProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);
  const [attackModel, setAttackModel] = useState<AttackModel>('fastGpuHash');
  const [snapshotOpen, setSnapshotOpen] = useState(false);
  const [snapshotLabel, setSnapshotLabel] = useState('');

  const handleCopy = () => {
    if (!password) return;
    onCopyText(password, 'Password copied to clipboard');
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (analysis.isEmpty) return;
    const trimmed = snapshotLabel.trim() || 'Unlabeled Check';
    onSaveSnapshot(trimmed);
    setSnapshotLabel('');
    setSnapshotOpen(false);
  };

  const selectedModel =
    ATTACK_MODELS.find((m) => m.id === attackModel) ?? ATTACK_MODELS[0];

  const totalChars = analysis.length || 1;
  const composition = [
    {
      label: 'Lowercase',
      count: analysis.breakdown.lowercase,
      pct: Math.round((analysis.breakdown.lowercase / totalChars) * 100),
      color: '#4F97FF',
    },
    {
      label: 'Uppercase',
      count: analysis.breakdown.uppercase,
      pct: Math.round((analysis.breakdown.uppercase / totalChars) * 100),
      color: '#38BDF8',
    },
    {
      label: 'Digits',
      count: analysis.breakdown.digits,
      pct: Math.round((analysis.breakdown.digits / totalChars) * 100),
      color: '#F59E0B',
    },
    {
      label: 'Symbols',
      count:
        analysis.breakdown.symbols +
        analysis.breakdown.spaces +
        analysis.breakdown.other,
      pct: Math.round(
        ((analysis.breakdown.symbols +
          analysis.breakdown.spaces +
          analysis.breakdown.other) /
          totalChars) *
          100
      ),
      color: '#10B981',
    },
  ];

  const metCount = analysis.requirements.filter((r) => r.met).length;

  return (
    <div className="space-y-6">
      {/* Input Card */}
      <section className="rounded-xl border border-[#1C2A47] bg-[#0E1629] p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-100">
              Password Strength Analyzer
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              Real-time local inspection for length, entropy, character diversity,
              dictionary matches, and predictable patterns.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onGenerateQuick}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#263A61] bg-[#121F3A] px-3 py-2 text-xs font-medium text-slate-100 transition-colors hover:border-[#4F97FF] hover:bg-[#17284A] whitespace-nowrap"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#4F97FF]" />
              Generate Strong
            </button>
            <button
              type="button"
              disabled={analysis.isEmpty}
              onClick={() => setSnapshotOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2B7FFF] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1E6CE8] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
            >
              <BookmarkPlus className="h-3.5 w-3.5" />
              Save Score Snapshot
            </button>
          </div>
        </div>

        {/* Password Field */}
        <div className="mt-5">
          <label htmlFor="password-analyzer-input" className="sr-only">
            Password to analyze
          </label>
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-stretch">
            <div className="relative flex-1">
              <input
                id="password-analyzer-input"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => onChangePassword(e.target.value)}
                placeholder="Type or paste a password to analyze locally…"
                autoComplete="off"
                spellCheck={false}
                className="h-14 w-full rounded-lg border border-[#24375C] bg-[#080D1A] pl-4 pr-28 font-mono text-lg text-slate-100 placeholder:font-sans placeholder:text-sm placeholder:text-slate-500 transition-colors focus:border-[#4F97FF] focus:outline-none"
              />
              <div className="absolute inset-y-0 right-2 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-[#162442] hover:text-slate-100"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  disabled={!password}
                  onClick={() => onChangePassword('')}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-[#162442] hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-35"
                  aria-label="Clear password input"
                  title="Clear"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <button
              type="button"
              disabled={!password}
              onClick={handleCopy}
              className="inline-flex h-14 items-center justify-center gap-2 rounded-lg border border-[#24375C] bg-[#121F3A] px-5 text-sm font-medium text-slate-100 transition-colors hover:border-[#4F97FF] hover:bg-[#18294C] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-[#4F97FF]" />
                  Copy
                </>
              )}
            </button>
          </div>
        </div>

        {/* Optional Snapshot Label Form */}
        {snapshotOpen && !analysis.isEmpty && (
          <form
            onSubmit={handleSaveSubmit}
            className="mt-4 flex flex-col gap-3 rounded-lg border border-[#24375C] bg-[#0B1222] p-4 sm:flex-row sm:items-end"
          >
            <div className="flex-1">
              <label
                htmlFor="snapshot-label"
                className="block text-xs font-medium text-slate-300"
              >
                Snapshot label (only score &amp; metrics are stored — never the password)
              </label>
              <input
                id="snapshot-label"
                type="text"
                maxLength={48}
                value={snapshotLabel}
                onChange={(e) => setSnapshotLabel(e.target.value)}
                placeholder="e.g., Primary Email, Windows Admin, Banking"
                className="mt-1.5 h-10 w-full rounded-md border border-[#24375C] bg-[#080D1A] px-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#4F97FF] focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSnapshotOpen(false)}
                className="h-10 rounded-md border border-[#24375C] px-3.5 text-xs font-medium text-slate-300 hover:bg-[#152038]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 rounded-md bg-[#2B7FFF] px-4 text-xs font-medium text-white hover:bg-[#1E6CE8]"
              >
                Save Snapshot
              </button>
            </div>
          </form>
        )}

        {/* Score Ring + 5 Strength Levels */}
        <div className="mt-7 grid grid-cols-1 gap-8 border-t border-[#1C2A47] pt-7 lg:grid-cols-12 lg:items-center">
          <div className="flex items-center gap-6 lg:col-span-5">
            <ScoreRing
              score={analysis.score}
              level={analysis.level}
              isEmpty={analysis.isEmpty}
            />
            <div className="min-w-0 space-y-1.5">
              <p className="text-xs font-medium text-slate-400">Strength Rating</p>
              <p
                className="text-2xl font-semibold tracking-tight"
                style={{
                  color: analysis.isEmpty ? '#64748B' : analysis.level.color,
                }}
              >
                {analysis.isEmpty ? 'Waiting for input' : analysis.level.label}
              </p>
              <p className="text-xs leading-relaxed text-slate-400">
                {analysis.isEmpty
                  ? 'Type a password or generate a random string to view live scoring across five security tiers.'
                  : analysis.level.summary}
              </p>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-7">
            <StrengthLevelBar
              level={analysis.level}
              isEmpty={analysis.isEmpty}
            />

            {/* Metrics Strip */}
            <div className="grid grid-cols-2 gap-4 border-t border-[#1C2A47] pt-4 sm:grid-cols-4">
              <div>
                <p className="text-xs text-slate-500">Effective Entropy</p>
                <p className="mt-1 font-mono text-base font-semibold text-slate-100 tabular-nums">
                  {analysis.isEmpty ? '—' : `${analysis.effectiveEntropyBits} bits`}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Length / Unique</p>
                <p className="mt-1 font-mono text-base font-semibold text-slate-100 tabular-nums">
                  {analysis.isEmpty
                    ? '—'
                    : `${analysis.length} / ${analysis.breakdown.uniqueCount}`}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Character Pool</p>
                <p className="mt-1 font-mono text-base font-semibold text-slate-100 tabular-nums">
                  {analysis.isEmpty ? '—' : `${analysis.breakdown.poolSize} chars`}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Checks Passed</p>
                <p className="mt-1 font-mono text-base font-semibold text-slate-100 tabular-nums">
                  {analysis.isEmpty
                    ? `0 / ${analysis.requirements.length}`
                    : `${metCount} / ${analysis.requirements.length}`}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Crack Time Scenario Bar */}
      <section className="rounded-xl border border-[#1C2A47] bg-[#0E1629] p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              Estimated Time to Crack
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Estimated average brute-force duration using effective entropy (
              {analysis.isEmpty ? '0' : analysis.effectiveEntropyBits} bits).
            </p>
          </div>
          <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-[#080D1A] p-1">
            {ATTACK_MODELS.map((model) => (
              <button
                key={model.id}
                type="button"
                onClick={() => setAttackModel(model.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  attackModel === model.id
                    ? 'bg-[#1A2E54] text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {model.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 border-t border-[#1C2A47] pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <p className="text-xs text-slate-400">
              {selectedModel.label} scenario ({selectedModel.rate})
            </p>
            <p
              className="mt-1 font-mono text-3xl font-semibold tabular-nums"
              style={{
                color: analysis.isEmpty ? '#64748B' : analysis.level.color,
              }}
            >
              {analysis.isEmpty ? '—' : analysis.crackTime[attackModel]}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">Slow Hash (Argon2/bcrypt)</p>
            <p className="mt-1.5 font-mono text-base font-medium text-slate-200 tabular-nums">
              {analysis.isEmpty ? '—' : analysis.crackTime.slowHash}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">Online Rate-Limited</p>
            <p className="mt-1.5 font-mono text-base font-medium text-slate-200 tabular-nums">
              {analysis.isEmpty ? '—' : analysis.crackTime.onlineRateLimited}
            </p>
          </div>
        </div>
      </section>

      {/* Requirements + Suggestions Split */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-stretch">
        {/* Requirements Checklist */}
        <section className="xl:col-span-6 flex flex-col rounded-xl border border-[#1C2A47] bg-[#0E1629] p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-100">
                Requirements Checklist
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                {analysis.isEmpty
                  ? 'Security criteria evaluated automatically as you type.'
                  : analysis.missingRequirements.length === 0
                    ? 'All core and recommended requirements are satisfied.'
                    : `${analysis.missingRequirements.length} missing requirement${
                        analysis.missingRequirements.length === 1 ? '' : 's'
                      } remaining.`}
              </p>
            </div>
            <span className="font-mono text-xs text-slate-400 tabular-nums whitespace-nowrap">
              {analysis.isEmpty ? 0 : metCount}/{analysis.requirements.length} met
            </span>
          </div>

          <ul className="mt-5 divide-y divide-[#182542]">
            {analysis.requirements.map((req) => (
              <li
                key={req.id}
                className="flex items-start justify-between gap-4 py-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  {analysis.isEmpty ? (
                    <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-600" />
                  ) : req.met ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <AlertTriangle
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        req.critical ? 'text-red-400' : 'text-amber-400'
                      }`}
                    />
                  )}
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-medium ${
                        analysis.isEmpty
                          ? 'text-slate-300'
                          : req.met
                            ? 'text-slate-100'
                            : 'text-slate-200'
                      }`}
                    >
                      {req.label}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">{req.detail}</p>
                  </div>
                </div>
                <span
                  className={`font-mono text-xs tabular-nums whitespace-nowrap shrink-0 ${
                    analysis.isEmpty
                      ? 'text-slate-600'
                      : req.met
                        ? 'text-emerald-400'
                        : req.critical
                          ? 'text-red-400'
                          : 'text-amber-400'
                  }`}
                >
                  {analysis.isEmpty ? req.pointsLabel : req.met ? 'Met' : 'Missing'}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Suggestions, Warnings & Composition */}
        <div className="xl:col-span-6 flex flex-col gap-6">
          <section className="rounded-xl border border-[#1C2A47] bg-[#0E1629] p-6">
            <h2 className="text-base font-semibold text-slate-100">
              Diagnostics &amp; Suggestions
            </h2>

            {analysis.warnings.length > 0 && (
              <div className="mt-4 space-y-2.5 border-b border-[#1C2A47] pb-4">
                {analysis.warnings.map((w) => (
                  <div
                    key={w.id}
                    className="flex items-start gap-3 rounded-lg bg-[#161D2F] p-3"
                  >
                    <AlertTriangle
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        w.severity === 'high'
                          ? 'text-red-400'
                          : w.severity === 'medium'
                            ? 'text-orange-400'
                            : 'text-amber-300'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-100">
                        {w.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                        {w.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <ul className="mt-4 space-y-2.5">
              {analysis.suggestions.map((tip, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-sm leading-relaxed text-slate-300"
                >
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#4F97FF]" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="flex-1 rounded-xl border border-[#1C2A47] bg-[#0E1629] p-6">
            <h2 className="text-base font-semibold text-slate-100">
              Character Composition
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Distribution of character classes inside the current password.
            </p>

            {/* Stacked Composition Bar */}
            <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-[#182542]">
              {!analysis.isEmpty &&
                composition.map((item) =>
                  item.count > 0 ? (
                    <div
                      key={item.label}
                      className="h-full transition-all duration-200"
                      style={{
                        width: `${(item.count / totalChars) * 100}%`,
                        backgroundColor: item.color,
                      }}
                      title={`${item.label}: ${item.count}`}
                    />
                  ) : null
                )}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
              {composition.map((item) => (
                <div key={item.label} className="space-y-0.5">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span
                      className="h-2.5 w-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: item.color }}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </div>
                  <p className="font-mono text-sm font-semibold text-slate-100 tabular-nums">
                    {analysis.isEmpty ? 0 : item.count}
                    <span className="ml-1.5 text-xs font-normal text-slate-500">
                      ({analysis.isEmpty ? 0 : item.pct}%)
                    </span>
                  </p>
                </div>
              ))}
            </div>

            {/* Score Factors */}
            {analysis.scoreFactors.length > 0 && (
              <div className="mt-5 border-t border-[#1C2A47] pt-4">
                <p className="text-xs font-medium text-slate-400">Score Breakdown</p>
                <div className="mt-2.5 space-y-1.5">
                  {analysis.scoreFactors.map((factor) => (
                    <div
                      key={factor.id}
                      className="flex items-center justify-between gap-4 text-xs"
                    >
                      <span className="text-slate-300 truncate">{factor.label}</span>
                      <span
                        className={`font-mono font-medium tabular-nums shrink-0 ${
                          factor.points >= 0 ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {factor.points >= 0 ? `+${factor.points}` : factor.points}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
