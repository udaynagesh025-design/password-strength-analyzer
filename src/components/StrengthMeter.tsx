import { STRENGTH_LEVELS } from '../utils/passwordAnalyzer';
import type { StrengthLevelMeta } from '../types/security';

interface ScoreRingProps {
  score: number;
  level: StrengthLevelMeta;
  isEmpty: boolean;
  size?: number;
}

export function ScoreRing({
  score,
  level,
  isEmpty,
  size = 152,
}: ScoreRingProps) {
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = isEmpty ? 0 : Math.max(0, Math.min(100, score));
  const dashOffset = circumference * (1 - clamped / 100);
  const strokeColor = isEmpty ? '#223357' : level.color;

  return (
    <div
      className="relative flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      role="meter"
      aria-label="Password strength score"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#192642"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{
            transition: 'stroke-dashoffset 220ms cubic-bezier(0.16, 1, 0.3, 1), stroke 200ms ease',
          }}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-mono text-4xl font-semibold tracking-tight text-slate-100 tabular-nums">
          {isEmpty ? '—' : clamped}
        </span>
        <span className="mt-0.5 text-xs text-slate-400">
          {isEmpty ? 'No input' : 'out of 100'}
        </span>
      </div>
    </div>
  );
}

interface StrengthLevelBarProps {
  level: StrengthLevelMeta;
  isEmpty: boolean;
}

export function StrengthLevelBar({ level, isEmpty }: StrengthLevelBarProps) {
  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-5 gap-2">
        {STRENGTH_LEVELS.map((item) => {
          const isReached = !isEmpty && item.index <= level.index;
          const isCurrent = !isEmpty && item.id === level.id;
          return (
            <div key={item.id} className="space-y-1.5">
              <div
                className="h-2 w-full rounded-full transition-colors duration-200"
                style={{
                  backgroundColor: isReached ? level.color : '#1A2744',
                  opacity: isReached ? (isCurrent ? 1 : 0.72) : 1,
                }}
              />
              <div className="flex flex-col">
                <span
                  className={`truncate text-xs font-medium ${
                    isCurrent ? 'text-slate-100' : 'text-slate-500'
                  }`}
                >
                  {item.label}
                </span>
                <span className="font-mono text-[11px] text-slate-600 tabular-nums">
                  {item.rangeLabel}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
