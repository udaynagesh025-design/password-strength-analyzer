import { CheckCircle2, Search, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SECURITY_TIPS } from '../data/securityTips';
import { estimateCrackTimes } from '../utils/passwordAnalyzer';
import type { TipCategory } from '../types/security';

const CATEGORIES: readonly TipCategory[] = [
  'All',
  'Creation',
  'Hygiene',
  'Authentication',
  'Windows Security',
  'Breach Response',
];

const MATRIX_LENGTHS = [8, 10, 12, 14, 16, 20];

export function TipsView() {
  const [category, setCategory] = useState<TipCategory>('All');
  const [query, setQuery] = useState('');

  const filteredTips = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SECURITY_TIPS.filter((tip) => {
      const matchesCat = category === 'All' || tip.category === category;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        tip.title.toLowerCase().includes(q) ||
        tip.summary.toLowerCase().includes(q) ||
        tip.category.toLowerCase().includes(q) ||
        tip.actionSteps.some((step) => step.toLowerCase().includes(q))
      );
    });
  }, [category, query]);

  return (
    <div className="space-y-6">
      {/* Header & Filter Bar */}
      <section className="rounded-xl border border-[#1C2A47] bg-[#0E1629] p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-100">
              Security Tips &amp; Reference
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              Practical desktop security habits aligned with modern password guidance
              and Windows 10/11 hardening.
            </p>
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tips…"
              aria-label="Search security tips"
              className="h-10 w-full rounded-lg border border-[#24375C] bg-[#080D1A] pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#4F97FF] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-1.5 border-t border-[#1C2A47] pt-4">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-[#2B7FFF] text-white'
                  : 'bg-[#080D1A] text-slate-400 hover:bg-[#152038] hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Tips Grid */}
      {filteredTips.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#24375C] bg-[#0E1629] px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-200">
            No matching tips found
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Try clearing your search filter or choosing another category.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('All');
              setQuery('');
            }}
            className="mt-4 rounded-lg bg-[#2B7FFF] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E6CE8]"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {filteredTips.map((tip) => (
            <article
              key={tip.id}
              className="flex flex-col rounded-xl border border-[#1C2A47] bg-[#0E1629] p-6"
            >
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>{tip.category}</span>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    tip.priority === 'Essential'
                      ? 'text-sky-300 font-medium'
                      : tip.priority === 'Recommended'
                        ? 'text-emerald-300'
                        : 'text-slate-400'
                  }
                >
                  {tip.priority}
                </span>
              </div>

              <h2 className="mt-2 text-base font-semibold leading-snug text-slate-100">
                {tip.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {tip.summary}
              </p>

              <ul className="mt-4 space-y-2 border-t border-[#182542] pt-4 text-xs leading-relaxed text-slate-300">
                {tip.actionSteps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4F97FF]" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>

              {(tip.exampleGood || tip.exampleBad) && (
                <div className="mt-4 grid grid-cols-1 gap-2 border-t border-[#182542] pt-4 sm:grid-cols-2">
                  {tip.exampleBad && (
                    <div className="rounded-lg bg-[#161522] px-3 py-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-red-400">
                        <XCircle className="h-3.5 w-3.5" />
                        Weak example
                      </span>
                      <p className="mt-1 font-mono text-xs text-slate-200 truncate">
                        {tip.exampleBad}
                      </p>
                    </div>
                  )}
                  {tip.exampleGood && (
                    <div className="rounded-lg bg-[#0D1E26] px-3 py-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Stronger example
                      </span>
                      <p className="mt-1 font-mono text-xs text-slate-100 truncate">
                        {tip.exampleGood}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {/* Full Crack Time Comparison Matrix */}
      <section className="rounded-xl border border-[#1C2A47] bg-[#0E1629] p-6">
        <div>
          <h2 className="text-base font-semibold text-slate-100">
            Length vs. Character Set Resistance Matrix
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Average brute-force time for truly random strings against an offline
            attacker performing 10 billion guesses per second.
          </p>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#1C2A47] text-xs text-slate-400">
                <th className="py-2.5 pr-4 font-medium whitespace-nowrap">Length</th>
                <th className="py-2.5 px-3 font-medium whitespace-nowrap">
                  Digits Only (10)
                </th>
                <th className="py-2.5 px-3 font-medium whitespace-nowrap">
                  Lowercase (26)
                </th>
                <th className="py-2.5 px-3 font-medium whitespace-nowrap">
                  Upper + Lower (52)
                </th>
                <th className="py-2.5 px-3 font-medium whitespace-nowrap">
                  Letters + Digits (62)
                </th>
                <th className="py-2.5 pl-3 text-right font-medium whitespace-nowrap">
                  Full ASCII (95)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#182542] font-mono text-xs tabular-nums">
              {MATRIX_LENGTHS.map((len) => (
                <tr key={len} className="hover:bg-[#131F38] transition-colors">
                  <td className="py-3 pr-4 font-sans font-medium text-slate-200 whitespace-nowrap">
                    {len} characters
                  </td>
                  <td className="py-3 px-3 text-slate-400 whitespace-nowrap">
                    {estimateCrackTimes(len * Math.log2(10)).fastGpuHash}
                  </td>
                  <td className="py-3 px-3 text-slate-300 whitespace-nowrap">
                    {estimateCrackTimes(len * Math.log2(26)).fastGpuHash}
                  </td>
                  <td className="py-3 px-3 text-sky-300 whitespace-nowrap">
                    {estimateCrackTimes(len * Math.log2(52)).fastGpuHash}
                  </td>
                  <td className="py-3 px-3 text-sky-300 whitespace-nowrap">
                    {estimateCrackTimes(len * Math.log2(62)).fastGpuHash}
                  </td>
                  <td className="py-3 pl-3 text-right text-emerald-300 whitespace-nowrap">
                    {estimateCrackTimes(len * Math.log2(95)).fastGpuHash}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
