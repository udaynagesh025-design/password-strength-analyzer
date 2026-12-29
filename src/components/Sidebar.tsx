import {
  BookOpen,
  KeyRound,
  LayoutDashboard,
  MonitorDown,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { NavSection } from '../types/security';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onOpenElectronGuide: () => void;
  snapshotCount: number;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  description: string;
  icon: typeof LayoutDashboard;
}> = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    description: 'Overview & audit log',
    icon: LayoutDashboard,
  },
  {
    id: 'analyzer',
    label: 'Password Analyzer',
    description: 'Real-time strength check',
    icon: ShieldCheck,
  },
  {
    id: 'generator',
    label: 'Password Generator',
    description: 'Local CSPRNG builder',
    icon: KeyRound,
  },
  {
    id: 'tips',
    label: 'Security Tips',
    description: 'Best practices guide',
    icon: BookOpen,
  },
];

function BrandShieldMark() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M16 3L5 7.5V15.4C5 22.1 9.7 28.2 16 30C22.3 28.2 27 22.1 27 15.4V7.5L16 3Z"
        fill="#132240"
        stroke="#4F97FF"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <rect
        x="11.5"
        y="14.5"
        width="9"
        height="7.5"
        rx="1.6"
        fill="#2B7FFF"
      />
      <path
        d="M13 14.5V12.2C13 10.54 14.34 9.2 16 9.2C17.66 9.2 19 10.54 19 12.2V14.5"
        stroke="#E6EDF7"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle cx="16" cy="18.2" r="1.15" fill="#080D1A" />
    </svg>
  );
}

export function Sidebar({
  activeSection,
  onSelectSection,
  isOpenMobile,
  onCloseMobile,
  onOpenElectronGuide,
  snapshotCount,
}: SidebarProps) {
  const handleSelect = (section: NavSection) => {
    onSelectSection(section);
    onCloseMobile();
  };

  return (
    <>
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-[2px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[256px] shrink-0 flex-col border-r border-[#1C2A47] bg-[#0B1222] transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Primary navigation"
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-[#1C2A47] px-5">
          <button
            type="button"
            onClick={() => handleSelect('dashboard')}
            className="flex items-center gap-3 text-left focus-visible:rounded-md"
          >
            <BrandShieldMark />
            <span className="text-[15px] font-semibold tracking-tight text-slate-100 whitespace-nowrap leading-tight">
              Password Analyzer
            </span>
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            className="flex h-9 w-9 items-center justify-center rounded-md text-slate-400 hover:bg-[#152038] hover:text-slate-100 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 px-3 py-5">
          <p className="px-3 pb-2 text-xs font-medium text-slate-500">
            Workspace
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors duration-150 ${
                  isActive
                    ? 'bg-[#16294B] text-white'
                    : 'text-slate-400 hover:bg-[#111C33] hover:text-slate-100'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                    isActive
                      ? 'text-[#4F97FF]'
                      : 'text-slate-500 group-hover:text-slate-300'
                  }`}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium whitespace-nowrap">
                    {item.label}
                  </span>
                </span>
                {item.id === 'dashboard' && snapshotCount > 0 && (
                  <span className="font-mono text-xs text-slate-400 tabular-nums">
                    {snapshotCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Desktop Packaging Action & Privacy Note */}
        <div className="border-t border-[#1C2A47] p-4 space-y-3">
          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onOpenElectronGuide();
            }}
            className="flex w-full items-center gap-2.5 rounded-lg border border-[#223357] bg-[#0E1629] px-3 py-2.5 text-left text-sm font-medium text-slate-200 transition-colors hover:border-[#3A65B0] hover:bg-[#14223D] whitespace-nowrap"
          >
            <MonitorDown className="h-4 w-4 shrink-0 text-[#4F97FF]" />
            <span className="truncate">Windows .exe Guide</span>
          </button>

          <p className="px-1 text-xs leading-relaxed text-slate-500">
            All checks run locally in memory. Zero uploads, zero external APIs.
          </p>
        </div>
      </aside>
    </>
  );
}
