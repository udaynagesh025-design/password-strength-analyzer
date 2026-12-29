import {
  ArrowRight,
  KeyRound,
  Lock,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  estimateCrackTimes,
  getLevelMetaById,
  STRENGTH_LEVELS,
} from '../utils/passwordAnalyzer';
import type {
  AuditSnapshot,
  NavSection,
  PasswordAnalysis,
} from '../types/security';

interface DashboardViewProps {
  currentAnalysis: PasswordAnalysis;
  snapshots: AuditSnapshot[];
  onNavigate: (section: NavSection) => void;
  onDeleteSnapshot: (id: string) => void;
  onClearSnapshots: () => void;
}

const BENCHMARK_LENGTHS = [8, 12, 16, 20];

function formatRelativeTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const diffSec = Math.round((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHrs = Math.round(diffMin / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function DashboardView({
  currentAnalysis,
  snapshots,
  onNavigate,
  onDeleteSnapshot,
  onClearSnapshots,
}: DashboardViewProps) {
  const totalChecks = snapshots.length;
  const averageScore =
    totalChecks > 0
      ? Math.round(
          snapshots.reduce((sum, item) => sum + item.score, 0) / totalChecks
        )
      : currentAnalysis.isEmpty
        ? null
        : currentAnalysis.score;

  const strongCount = snapshots.filter((s) => s.score >= 60).length;
  const weakCount = snapshots.filter((s) => s.score < 40).length;

  const distribution = STRENGTH_LEVELS.map((level) => {
    const count = snapshots.filter((s) => s.levelId === level.id).length;
    const pct = totalChecks > 0 ? Math.round((count / totalChecks) * 100) : 0;
    return { level, count, pct };
  });

  const activeAverageLevel =
    averageScore !== null
      ? averageScore < 20
        ? STRENGTH_LEVELS[0]
        : averageScore < 40
          ? STRENGTH_LEVELS[1]
          : averageScore < 60
            ? STRENGTH_LEVELS[2]
            : averageScore < 80
              ? STRENGTH_LEVELS[3]
              : STRENGTH_LEVELS[4]
      : null;

  return (
    <div className="space-y-8">
      {/* Intro Banner */}
      <div className="flex flex-col justify-between gap-6 border-b border-[#1C2A47] pb-8 xl:flex-row xl:items-end">
        <div className="max-w-2xl space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-100 sm:text-3xl">
            Local Security Overview
          </h1>
          <p className="text-sm leading-relaxed text-slate-400">
            Test password resilience, generate unbiased cryptographic strings, and
            track masked score snapshots on this device. Raw passwords never leave
            memory and are never written to disk.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('generator')}
            className="inline-flex items-center gap-2 rounded-lg border border-[#24375C] bg-[#0E1629] px-4 py-2.5 text-sm font-medium text-slate-100 transition-colors hover:border-[#3A65B0] hover:bg-[#14223D] whitespace-nowrap"
          >
            <KeyRound className="h-4 w-4 text-[#4F97FF]" />
            Generate Password
          </button>
          <button
            type="button"
            onClick={() => onNavigate('analyzer')}
            className="inline-flex items-center gap-2 rounded-lg bg-[#2B7FFF] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1E6CE8] whitespace-nowrap"
          >
            <ShieldCheck className="h-4 w-4" />
            Analyze Password
          </button>
        </div>
      </div>

      {/* Primary KPI Row (4 equal columns) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[#1C2A47] bg-[#0E1629] p-5">
          <p className="text-xs font-medium text-slate-400">
            {totalChecks > 0 ? 'Average Snapshot Score' : 'Active Input Score'}
          </p>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-semibold text-slate-100 tabular-nums">
              {averageScore !== null ? averageScore : '—'}
            </span>
            <span className="text-xs text-slate-500">/ 100</span>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            {activeAverageLevel ? (
              <span style={{ color: activeAverageLevel.color }}>
                {activeAverageLevel.label}
              </span>
            ) : (
              'Analyze a password to begin'
            )}
          </p>
        </div>

        <div className="rounded-xl border border-[#1C2A47] bg-[#0E1629] p-5">
          <p className="text-xs font-medium text-slate-400">Recorded Snapshots</p>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-semibold text-slate-100 tabular-nums">
              {totalChecks}
            </span>
            <span className="text-xs text-slate-500">masked entries</span>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Scores only · zero plaintext saved
          </p>
        </div>

        <div className="rounded-xl border border-[#1C2A47] bg-[#0E1629] p-5">
          <p className="text-xs font-medium text-slate-400">Strong or Very Strong</p>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-semibold text-emerald-300 tabular-nums">
              {strongCount}
            </span>
            <span className="text-xs text-slate-500">
              of {totalChecks} logged
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-400">Score 60 and above</p>
        </div>

        <div className="rounded-xl border border-[#1C2A47] bg-[#0E1629] p-5">
          <p className="text-xs font-medium text-slate-400">Needs Attention</p>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-semibold text-orange-300 tabular-nums">
              {weakCount}
            </span>
            <span className="text-xs text-slate-500">
              weak entries
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-400">Score below 40</p>
        </div>
      </div>

      {/* Distribution + Crack Time Benchmark Split */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-stretch">
        {/* Five-Level Distribution */}
        <section className="xl:col-span-5 flex flex-col rounded-xl border border-[#1C2A47] bg-[#0E1629] p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-100">
                Strength Level Distribution
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Breakdown of your locally recorded masked snapshots.
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
              {totalChecks} total
            </span>
          </div>

          <div className="mt-6 flex-1 space-y-4">
            {distribution.map(({ level, count, pct }) => (
              <div key={level.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-200">
                    {level.label}
                    <span className="ml-2 font-mono text-slate-500 tabular-nums">
                      ({level.rangeLabel})
                    </span>
                  </span>
                  <span className="font-mono text-slate-300 tabular-nums">
                    {count}
                    <span className="ml-1.5 text-slate-500">({pct}%)</span>
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#182542]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: level.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          {!currentAnalysis.isEmpty && (
            <div className="mt-6 flex items-center justify-between border-t border-[#1C2A47] pt-4 text-xs">
              <span className="text-slate-400">
                Current password in analyzer:{' '}
                <strong
                  className="font-medium"
                  style={{ color: currentAnalysis.level.color }}
                >
                  {currentAnalysis.level.label}
                </strong>
                {' · '}
                <span className="font-mono text-slate-200 tabular-nums">
                  {currentAnalysis.score}/100
                </span>
              </span>
              <button
                type="button"
                onClick={() => onNavigate('analyzer')}
                className="inline-flex items-center gap-1 font-medium text-[#4F97FF] hover:text-blue-300 whitespace-nowrap"
              >
                Open
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </section>

        {/* Computed Offline Crack-Time Reference Table */}
        <section className="xl:col-span-7 flex flex-col rounded-xl border border-[#1C2A47] bg-[#0E1629] p-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
            <div>
              <h2 className="text-base font-semibold text-slate-100">
                Brute-Force Resistance Reference
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Average crack time against a fast offline GPU rig (10B guesses/sec) for
                random passwords.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('tips')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#4F97FF] hover:text-blue-300 whitespace-nowrap shrink-0"
            >
              Full matrix & tips
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-5 overflow-x-auto flex-1">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#1C2A47] text-xs text-slate-400">
                  <th className="py-2.5 pr-4 font-medium whitespace-nowrap">Length</th>
                  <th className="py-2.5 px-3 font-medium whitespace-nowrap">Digits (10)</th>
                  <th className="py-2.5 px-3 font-medium whitespace-nowrap">Lowercase (26)</th>
                  <th className="py-2.5 px-3 font-medium whitespace-nowrap">Mixed + Digits (62)</th>
                  <th className="py-2.5 pl-3 font-medium text-right whitespace-nowrap">
                    Full ASCII (95)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#182542] font-mono text-xs tabular-nums">
                {BENCHMARK_LENGTHS.map((len) => {
                  const digits = estimateCrackTimes(len * Math.log2(10)).fastGpuHash;
                  const lower = estimateCrackTimes(len * Math.log2(26)).fastGpuHash;
                  const mixed = estimateCrackTimes(len * Math.log2(62)).fastGpuHash;
                  const full = estimateCrackTimes(len * Math.log2(95)).fastGpuHash;
                  return (
                    <tr key={len} className="hover:bg-[#131F38] transition-colors">
                      <td className="py-3 pr-4 font-sans font-medium text-slate-200 whitespace-nowrap">
                        {len} characters
                      </td>
                      <td className="py-3 px-3 text-slate-400 whitespace-nowrap">{digits}</td>
                      <td className="py-3 px-3 text-slate-300 whitespace-nowrap">{lower}</td>
                      <td className="py-3 px-3 text-sky-300 whitespace-nowrap">{mixed}</td>
                      <td className="py-3 pl-3 text-right text-emerald-300 whitespace-nowrap">
                        {full}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex items-center gap-2 border-t border-[#1C2A47] pt-3 text-xs text-slate-500">
            <Lock className="h-3.5 w-3.5 shrink-0 text-slate-500" />
            <span>
              Dictionary words and keyboard walks reduce real-world crack time sharply
              compared to truly random strings.
            </span>
          </div>
        </section>
      </div>

      {/* Masked Audit History Table */}
      <section className="rounded-xl border border-[#1C2A47] bg-[#0E1629] p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              Recent Masked Score Snapshots
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Saved locally in your browser/app profile with labels and scores only —
              never actual password text.
            </p>
          </div>
          {snapshots.length > 0 && (
            <button
              type="button"
              onClick={onClearSnapshots}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2A3B5E] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-red-500/50 hover:bg-red-500/10 hover:text-red-300 whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear history
            </button>
          )}
        </div>

        {snapshots.length === 0 ? (
          <div className="mt-6 flex flex-col items-center justify-center rounded-lg border border-dashed border-[#24375C] bg-[#0B1222] px-6 py-12 text-center">
            <ShieldCheck className="h-8 w-8 text-slate-600" />
            <h3 className="mt-3 text-sm font-medium text-slate-200">
              No snapshots recorded yet
            </h3>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-400">
              Test a password in the analyzer and click &ldquo;Save Score Snapshot&rdquo;
              with a short label (like &ldquo;Primary Email&rdquo; or &ldquo;Windows
              Login&rdquo;) to compare strengths over time.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('analyzer')}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#2B7FFF] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1E6CE8]"
            >
              Open Password Analyzer
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#1C2A47] text-xs text-slate-400">
                  <th className="py-2.5 pr-4 font-medium whitespace-nowrap">Label</th>
                  <th className="py-2.5 px-3 font-medium whitespace-nowrap">Strength</th>
                  <th className="py-2.5 px-3 font-medium text-right whitespace-nowrap">Score</th>
                  <th className="py-2.5 px-3 font-medium text-right whitespace-nowrap">Length</th>
                  <th className="py-2.5 px-3 font-medium text-right whitespace-nowrap">Entropy</th>
                  <th className="py-2.5 px-3 font-medium text-right whitespace-nowrap">Missing</th>
                  <th className="py-2.5 px-3 font-medium text-right whitespace-nowrap">Saved</th>
                  <th className="py-2.5 pl-3 font-medium text-right whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#182542] text-xs">
                {snapshots.map((item) => {
                  const meta = getLevelMetaById(item.levelId);
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-[#131F38] transition-colors"
                    >
                      <td className="py-3 pr-4 font-medium text-slate-100 whitespace-nowrap">
                        {item.label}
                      </td>
                      <td
                        className="py-3 px-3 font-medium whitespace-nowrap"
                        style={{ color: meta.color }}
                      >
                        {item.levelLabel}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-slate-100 tabular-nums whitespace-nowrap">
                        {item.score}/100
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-slate-300 tabular-nums whitespace-nowrap">
                        {item.length} ch
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-slate-300 tabular-nums whitespace-nowrap">
                        {item.effectiveEntropyBits} bits
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-slate-400 tabular-nums whitespace-nowrap">
                        {item.missingCount}
                      </td>
                      <td className="py-3 px-3 text-right text-slate-500 tabular-nums whitespace-nowrap">
                        {formatRelativeTime(item.timestamp)}
                      </td>
                      <td className="py-3 pl-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onDeleteSnapshot(item.id)}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-red-500/10 hover:text-red-300"
                          aria-label={`Remove ${item.label} snapshot`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
