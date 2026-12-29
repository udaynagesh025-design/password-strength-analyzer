import {
  ArrowUpRight,
  Check,
  Copy,
  RefreshCw,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { analyzePassword } from '../utils/passwordAnalyzer';
import {
  generatePassphrase,
  generateRandomPassword,
} from '../utils/passwordGenerator';
import type {
  GeneratorMode,
  PassphraseOptions,
  RandomGeneratorOptions,
} from '../types/security';

interface GeneratorViewProps {
  onSendToAnalyzer: (password: string) => void;
  onCopyText: (text: string, message: string) => void;
}

function renderColorizedPassword(pw: string) {
  return [...pw].map((ch, idx) => {
    let colorClass = 'text-slate-100';
    if (ch >= '0' && ch <= '9') colorClass = 'text-amber-300';
    else if (ch >= 'A' && ch <= 'Z') colorClass = 'text-sky-300';
    else if (!/[a-z]/.test(ch)) colorClass = 'text-emerald-300';
    return (
      <span key={idx} className={colorClass}>
        {ch}
      </span>
    );
  });
}

export function GeneratorView({
  onSendToAnalyzer,
  onCopyText,
}: GeneratorViewProps) {
  const [mode, setMode] = useState<GeneratorMode>('random');
  const [highlightClasses, setHighlightClasses] = useState(true);
  const [copiedMain, setCopiedMain] = useState(false);
  const [copiedBatchIdx, setCopiedBatchIdx] = useState<number | null>(null);

  const [randomOpts, setRandomOpts] = useState<RandomGeneratorOptions>({
    length: 20,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
    excludeAmbiguous: false,
    ensureAllClasses: true,
  });

  const [phraseOpts, setPhraseOpts] = useState<PassphraseOptions>({
    wordCount: 5,
    separator: '-',
    capitalize: true,
    includeNumber: true,
    includeSymbol: false,
  });

  const buildOne = useCallback(
    (
      targetMode: GeneratorMode,
      rOpts: RandomGeneratorOptions,
      pOpts: PassphraseOptions
    ) => {
      return targetMode === 'random'
        ? generateRandomPassword(rOpts)
        : generatePassphrase(pOpts);
    },
    []
  );

  const [generated, setGenerated] = useState<string>(() =>
    generateRandomPassword(randomOpts)
  );
  const [batch, setBatch] = useState<string[]>(() =>
    Array.from({ length: 5 }, () => generateRandomPassword(randomOpts))
  );

  const regenerateAll = useCallback(
    (
      nextMode: GeneratorMode = mode,
      nextRandom: RandomGeneratorOptions = randomOpts,
      nextPhrase: PassphraseOptions = phraseOpts
    ) => {
      setGenerated(buildOne(nextMode, nextRandom, nextPhrase));
      setBatch(
        Array.from({ length: 5 }, () =>
          buildOne(nextMode, nextRandom, nextPhrase)
        )
      );
    },
    [buildOne, mode, randomOpts, phraseOpts]
  );

  useEffect(() => {
    regenerateAll(mode, randomOpts, phraseOpts);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, randomOpts, phraseOpts]);

  const analysis = useMemo(() => analyzePassword(generated), [generated]);

  const toggleClass = (
    key: 'uppercase' | 'lowercase' | 'numbers' | 'symbols'
  ) => {
    setRandomOpts((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      const anyEnabled =
        next.uppercase || next.lowercase || next.numbers || next.symbols;
      if (!anyEnabled) return prev;
      return next;
    });
  };

  const applyPreset = (preset: 'balanced' | 'high' | 'max' | 'passphrase') => {
    if (preset === 'passphrase') {
      setMode('passphrase');
      setPhraseOpts({
        wordCount: 5,
        separator: '-',
        capitalize: true,
        includeNumber: true,
        includeSymbol: false,
      });
      return;
    }
    setMode('random');
    const length = preset === 'balanced' ? 16 : preset === 'high' ? 24 : 32;
    setRandomOpts({
      length,
      uppercase: true,
      lowercase: true,
      numbers: true,
      symbols: true,
      excludeAmbiguous: false,
      ensureAllClasses: true,
    });
  };

  const handleCopyMain = () => {
    onCopyText(generated, 'Generated password copied to clipboard');
    setCopiedMain(true);
    window.setTimeout(() => setCopiedMain(false), 1800);
  };

  const handleCopyBatch = (value: string, idx: number) => {
    onCopyText(value, 'Candidate password copied');
    setCopiedBatchIdx(idx);
    window.setTimeout(() => setCopiedBatchIdx(null), 1600);
  };

  return (
    <div className="space-y-6">
      {/* Header & Output Display */}
      <section className="rounded-xl border border-[#1C2A47] bg-[#0E1629] p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-100">
              Password Generator
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              Uses browser Web Crypto (<code className="font-mono text-slate-300">crypto.getRandomValues</code>)
              with unbiased rejection sampling — generated completely offline.
            </p>
          </div>

          <div className="inline-flex rounded-lg bg-[#080D1A] p-1 shrink-0">
            <button
              type="button"
              onClick={() => setMode('random')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                mode === 'random'
                  ? 'bg-[#1A2E54] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Random Characters
            </button>
            <button
              type="button"
              onClick={() => setMode('passphrase')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                mode === 'passphrase'
                  ? 'bg-[#1A2E54] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Passphrase
            </button>
          </div>
        </div>

        {/* Output Field */}
        <div className="mt-5 rounded-lg border border-[#24375C] bg-[#080D1A] p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <p
              className="break-all font-mono text-xl font-medium tracking-wide sm:text-2xl select-all"
              aria-live="polite"
            >
              {highlightClasses ? renderColorizedPassword(generated) : generated}
            </p>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => regenerateAll()}
                className="inline-flex items-center gap-2 rounded-lg border border-[#24375C] bg-[#121F3A] px-3.5 py-2.5 text-xs font-medium text-slate-100 transition-colors hover:border-[#4F97FF] hover:bg-[#17284A] whitespace-nowrap"
              >
                <RefreshCw className="h-3.5 w-3.5 text-[#4F97FF]" />
                Regenerate
              </button>
              <button
                type="button"
                onClick={handleCopyMain}
                className="inline-flex items-center gap-2 rounded-lg bg-[#2B7FFF] px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#1E6CE8] whitespace-nowrap"
              >
                {copiedMain ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => onSendToAnalyzer(generated)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#24375C] px-3.5 py-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-[#4F97FF] hover:text-white whitespace-nowrap"
              >
                Analyze
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Live Score Strip */}
          <div className="mt-4 flex flex-col gap-3 border-t border-[#182542] pt-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
              <span
                className="font-semibold"
                style={{ color: analysis.level.color }}
              >
                {analysis.level.label}
              </span>
              <span className="font-mono text-slate-300 tabular-nums">
                {analysis.score}/100
              </span>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="font-mono text-slate-300 tabular-nums">
                {analysis.effectiveEntropyBits} bits entropy
              </span>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-400">
                Offline GPU crack:{' '}
                <span className="font-mono text-slate-200 tabular-nums">
                  {analysis.crackTime.fastGpuHash}
                </span>
              </span>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-400 hover:text-slate-200 select-none">
              <input
                type="checkbox"
                checked={highlightClasses}
                onChange={(e) => setHighlightClasses(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-[#2B3F66] bg-[#0E1629] accent-[#2B7FFF]"
              />
              Colorize character types
            </label>
          </div>
        </div>

        {/* Presets */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs text-slate-500">Presets:</span>
          {[
            { id: 'balanced', label: 'Balanced (16)' },
            { id: 'high', label: 'High Security (24)' },
            { id: 'max', label: 'Maximum (32)' },
            { id: 'passphrase', label: 'Memorable Passphrase' },
          ].map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() =>
                applyPreset(preset.id as 'balanced' | 'high' | 'max' | 'passphrase')
              }
              className="rounded-md border border-[#1E2E4F] bg-[#0B1222] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-[#3A65B0] hover:text-white whitespace-nowrap"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </section>

      {/* Controls + Batch Candidates */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-stretch">
        {/* Options Panel */}
        <section className="xl:col-span-6 rounded-xl border border-[#1C2A47] bg-[#0E1629] p-6">
          <h2 className="text-base font-semibold text-slate-100">
            {mode === 'random'
              ? 'Character Configuration'
              : 'Passphrase Configuration'}
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Adjust parameters below — every change immediately generates fresh
            cryptographic output.
          </p>

          {mode === 'random' ? (
            <div className="mt-6 space-y-6">
              <div>
                <div className="flex items-center justify-between text-sm">
                  <label
                    htmlFor="gen-length"
                    className="font-medium text-slate-200"
                  >
                    Password length
                  </label>
                  <span className="font-mono text-base font-semibold text-[#4F97FF] tabular-nums">
                    {randomOpts.length}
                  </span>
                </div>
                <input
                  id="gen-length"
                  type="range"
                  min={8}
                  max={64}
                  value={randomOpts.length}
                  onChange={(e) =>
                    setRandomOpts((prev) => ({
                      ...prev,
                      length: Number(e.target.value),
                    }))
                  }
                  className="cyber-slider mt-3 w-full"
                />
                <div className="mt-1.5 flex justify-between font-mono text-[11px] text-slate-500 tabular-nums">
                  <span>8</span>
                  <span>16</span>
                  <span>32</span>
                  <span>48</span>
                  <span>64</span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 border-t border-[#1C2A47] pt-5 sm:grid-cols-2">
                {(
                  [
                    {
                      key: 'uppercase',
                      label: 'Uppercase letters',
                      sample: 'A–Z',
                    },
                    {
                      key: 'lowercase',
                      label: 'Lowercase letters',
                      sample: 'a–z',
                    },
                    {
                      key: 'numbers',
                      label: 'Numbers',
                      sample: '0–9',
                    },
                    {
                      key: 'symbols',
                      label: 'Special symbols',
                      sample: '!@#$%&*',
                    },
                  ] as const
                ).map((item) => (
                  <label
                    key={item.key}
                    className="flex cursor-pointer items-center justify-between rounded-lg border border-[#1C2A47] bg-[#0B1222] px-3.5 py-3 transition-colors hover:border-[#2E4878]"
                  >
                    <span className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={randomOpts[item.key]}
                        onChange={() => toggleClass(item.key)}
                        className="h-4 w-4 rounded accent-[#2B7FFF]"
                      />
                      <span className="text-sm font-medium text-slate-200">
                        {item.label}
                      </span>
                    </span>
                    <span className="font-mono text-xs text-slate-500">
                      {item.sample}
                    </span>
                  </label>
                ))}
              </div>

              <div className="space-y-3 border-t border-[#1C2A47] pt-5">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={randomOpts.excludeAmbiguous}
                    onChange={(e) =>
                      setRandomOpts((prev) => ({
                        ...prev,
                        excludeAmbiguous: e.target.checked,
                      }))
                    }
                    className="mt-0.5 h-4 w-4 rounded accent-[#2B7FFF]"
                  />
                  <span>
                    <span className="block text-sm font-medium text-slate-200">
                      Exclude ambiguous characters
                    </span>
                    <span className="block text-xs text-slate-400">
                      Omits look-alike characters (0, O, o, 1, l, I, |) for easier
                      manual typing.
                    </span>
                  </span>
                </label>

                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={randomOpts.ensureAllClasses}
                    onChange={(e) =>
                      setRandomOpts((prev) => ({
                        ...prev,
                        ensureAllClasses: e.target.checked,
                      }))
                    }
                    className="mt-0.5 h-4 w-4 rounded accent-[#2B7FFF]"
                  />
                  <span>
                    <span className="block text-sm font-medium text-slate-200">
                      Guarantee every selected class
                    </span>
                    <span className="block text-xs text-slate-400">
                      Includes at least one character from each enabled set, then
                      shuffles cryptographically.
                    </span>
                  </span>
                </label>
              </div>
            </div>
          ) : (
            <div className="mt-6 space-y-6">
              <div>
                <div className="flex items-center justify-between text-sm">
                  <label
                    htmlFor="phrase-words"
                    className="font-medium text-slate-200"
                  >
                    Word count
                  </label>
                  <span className="font-mono text-base font-semibold text-[#4F97FF] tabular-nums">
                    {phraseOpts.wordCount} words
                  </span>
                </div>
                <input
                  id="phrase-words"
                  type="range"
                  min={3}
                  max={8}
                  value={phraseOpts.wordCount}
                  onChange={(e) =>
                    setPhraseOpts((prev) => ({
                      ...prev,
                      wordCount: Number(e.target.value),
                    }))
                  }
                  className="cyber-slider mt-3 w-full"
                />
                <div className="mt-1.5 flex justify-between font-mono text-[11px] text-slate-500 tabular-nums">
                  <span>3</span>
                  <span>4</span>
                  <span>5</span>
                  <span>6</span>
                  <span>7</span>
                  <span>8</span>
                </div>
              </div>

              <div className="space-y-2 border-t border-[#1C2A47] pt-5">
                <p className="text-sm font-medium text-slate-200">
                  Word separator
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {(
                    [
                      { value: '-', label: 'Hyphen (-)' },
                      { value: '.', label: 'Period (.)' },
                      { value: '_', label: 'Underscore (_)' },
                      { value: ' ', label: 'Space' },
                    ] as const
                  ).map((sep) => (
                    <button
                      key={sep.value}
                      type="button"
                      onClick={() =>
                        setPhraseOpts((prev) => ({
                          ...prev,
                          separator: sep.value,
                        }))
                      }
                      className={`rounded-lg border px-2 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                        phraseOpts.separator === sep.value
                          ? 'border-[#4F97FF] bg-[#16294B] text-white'
                          : 'border-[#1C2A47] bg-[#0B1222] text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {sep.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3 border-t border-[#1C2A47] pt-5">
                <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-slate-200">
                  <input
                    type="checkbox"
                    checked={phraseOpts.capitalize}
                    onChange={(e) =>
                      setPhraseOpts((prev) => ({
                        ...prev,
                        capitalize: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 rounded accent-[#2B7FFF]"
                  />
                  Capitalize each word
                </label>
                <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-slate-200">
                  <input
                    type="checkbox"
                    checked={phraseOpts.includeNumber}
                    onChange={(e) =>
                      setPhraseOpts((prev) => ({
                        ...prev,
                        includeNumber: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 rounded accent-[#2B7FFF]"
                  />
                  Append a random 2-digit number
                </label>
                <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-slate-200">
                  <input
                    type="checkbox"
                    checked={phraseOpts.includeSymbol}
                    onChange={(e) =>
                      setPhraseOpts((prev) => ({
                        ...prev,
                        includeSymbol: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 rounded accent-[#2B7FFF]"
                  />
                  Append a random symbol (!@#$%&amp;*?)
                </label>
              </div>
            </div>
          )}
        </section>

        {/* Batch Candidate List */}
        <section className="xl:col-span-6 flex flex-col rounded-xl border border-[#1C2A47] bg-[#0E1629] p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-100">
                Additional Candidates
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Pick any alternative from the batch or copy directly.
              </p>
            </div>
            <button
              type="button"
              onClick={() => regenerateAll()}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4F97FF] hover:text-blue-300 whitespace-nowrap shrink-0"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh list
            </button>
          </div>

          <ul className="mt-5 flex-1 divide-y divide-[#182542]">
            {batch.map((item, idx) => {
              const itemAnalysis = analyzePassword(item);
              const isCopied = copiedBatchIdx === idx;
              return (
                <li
                  key={`${idx}-${item}`}
                  className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-mono text-sm text-slate-100">
                      {highlightClasses ? renderColorizedPassword(item) : item}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      <span style={{ color: itemAnalysis.level.color }}>
                        {itemAnalysis.level.label}
                      </span>
                      {' · '}
                      <span className="font-mono tabular-nums">
                        {itemAnalysis.score}/100
                      </span>
                      {' · '}
                      <span className="font-mono tabular-nums">
                        {itemAnalysis.effectiveEntropyBits} bits
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onSendToAnalyzer(item)}
                      className="rounded-md border border-[#223357] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-[#4F97FF] hover:text-white whitespace-nowrap"
                    >
                      Analyze
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyBatch(item, idx)}
                      className="inline-flex items-center gap-1 rounded-md border border-[#223357] bg-[#121F3A] px-2.5 py-1.5 text-xs font-medium text-slate-100 transition-colors hover:border-[#4F97FF] whitespace-nowrap"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-400" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
