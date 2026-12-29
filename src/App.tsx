import { Check, KeyRound, Menu, ShieldCheck } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { AnalyzerView } from './components/AnalyzerView';
import { DashboardView } from './components/DashboardView';
import { ElectronGuideModal } from './components/ElectronGuideModal';
import { GeneratorView } from './components/GeneratorView';
import { Sidebar } from './components/Sidebar';
import { TipsView } from './components/TipsView';
import type { AuditSnapshot, NavSection } from './types/security';
import {
  clearAuditSnapshots,
  loadAuditSnapshots,
  saveAuditSnapshots,
} from './utils/auditStorage';
import { analyzePassword } from './utils/passwordAnalyzer';
import { generateRandomPassword } from './utils/passwordGenerator';

const SECTION_META: Record<NavSection, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Local overview',
  },
  analyzer: {
    title: 'Password Analyzer',
    subtitle: 'Real-time local check',
  },
  generator: {
    title: 'Password Generator',
    subtitle: 'Cryptographic builder',
  },
  tips: {
    title: 'Security Tips',
    subtitle: 'Best practices guide',
  },
};

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('analyzer');
  const [sidebarOpenMobile, setSidebarOpenMobile] = useState(false);
  const [electronGuideOpen, setElectronGuideOpen] = useState(false);

  // Kept strictly in memory — never persisted to localStorage or transmitted
  const [password, setPassword] = useState('');

  // Stores only non-sensitive masked metadata (score, level, entropy, length, label, time)
  const [snapshots, setSnapshots] = useState<AuditSnapshot[]>(() =>
    loadAuditSnapshots()
  );

  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2400);
  }, []);

  const analysis = useMemo(() => analyzePassword(password), [password]);

  const handleCopyText = useCallback(
    async (text: string, message: string) => {
      try {
        await navigator.clipboard.writeText(text);
        showToast(message);
      } catch {
        // Fallback for restricted clipboard contexts
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        try {
          document.execCommand('copy');
          showToast(message);
        } catch {
          showToast('Copy blocked by browser permissions');
        } finally {
          document.body.removeChild(textarea);
        }
      }
    },
    [showToast]
  );

  const handleGenerateQuick = useCallback(() => {
    const next = generateRandomPassword({
      length: 20,
      uppercase: true,
      lowercase: true,
      numbers: true,
      symbols: true,
      excludeAmbiguous: false,
      ensureAllClasses: true,
    });
    setPassword(next);
    showToast('Generated 20-character strong password');
  }, [showToast]);

  const handleSendToAnalyzer = useCallback(
    (generatedPassword: string) => {
      setPassword(generatedPassword);
      setActiveSection('analyzer');
      showToast('Loaded generated password into Analyzer');
    },
    [showToast]
  );

  const handleSaveSnapshot = useCallback(
    (label: string) => {
      if (analysis.isEmpty) return;
      const entry: AuditSnapshot = {
        id:
          typeof crypto !== 'undefined' && 'randomUUID' in crypto
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        label,
        length: analysis.length,
        score: analysis.score,
        levelId: analysis.level.id,
        levelLabel: analysis.level.label,
        effectiveEntropyBits: analysis.effectiveEntropyBits,
        missingCount: analysis.missingRequirements.length,
        timestamp: new Date().toISOString(),
      };
      setSnapshots((prev) => {
        const updated = [entry, ...prev].slice(0, 40);
        saveAuditSnapshots(updated);
        return updated;
      });
      showToast(`Saved masked score snapshot "${label}"`);
    },
    [analysis, showToast]
  );

  const handleDeleteSnapshot = useCallback(
    (id: string) => {
      setSnapshots((prev) => {
        const updated = prev.filter((item) => item.id !== id);
        saveAuditSnapshots(updated);
        return updated;
      });
      showToast('Snapshot removed');
    },
    [showToast]
  );

  const handleClearSnapshots = useCallback(() => {
    setSnapshots([]);
    clearAuditSnapshots();
    showToast('All masked score snapshots cleared');
  }, [showToast]);

  const currentMeta = SECTION_META[activeSection];

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#080D1A] text-slate-100">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        isOpenMobile={sidebarOpenMobile}
        onCloseMobile={() => setSidebarOpenMobile(false)}
        onOpenElectronGuide={() => setElectronGuideOpen(true)}
        snapshotCount={snapshots.length}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Desktop Top Header */}
        <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[#1C2A47] bg-[#0B1222]/90 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpenMobile(true)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#1C2A47] text-slate-300 hover:bg-[#152038] lg:hidden shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 min-w-0 text-sm">
              <span className="hidden text-slate-500 sm:inline whitespace-nowrap">
                Password Strength Analyzer
              </span>
              <span
                className="hidden text-slate-600 sm:inline"
                aria-hidden="true"
              >
                /
              </span>
              <span className="truncate font-semibold text-slate-100 whitespace-nowrap">
                {currentMeta.title}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {activeSection !== 'generator' && (
              <button
                type="button"
                onClick={() => setActiveSection('generator')}
                className="hidden items-center gap-2 rounded-lg border border-[#24375C] bg-[#0E1629] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-[#3A65B0] hover:bg-[#14223D] sm:inline-flex whitespace-nowrap"
              >
                <KeyRound className="h-3.5 w-3.5 text-[#4F97FF]" />
                Generator
              </button>
            )}
            {activeSection !== 'analyzer' && (
              <button
                type="button"
                onClick={() => setActiveSection('analyzer')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#2B7FFF] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1E6CE8] whitespace-nowrap"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Analyzer
              </button>
            )}
          </div>
        </header>

        {/* Scrollable Workspace Content */}
        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-[1320px]">
            {activeSection === 'dashboard' && (
              <DashboardView
                currentAnalysis={analysis}
                snapshots={snapshots}
                onNavigate={setActiveSection}
                onDeleteSnapshot={handleDeleteSnapshot}
                onClearSnapshots={handleClearSnapshots}
              />
            )}

            {activeSection === 'analyzer' && (
              <AnalyzerView
                password={password}
                onChangePassword={setPassword}
                analysis={analysis}
                onGenerateQuick={handleGenerateQuick}
                onCopyText={handleCopyText}
                onSaveSnapshot={handleSaveSnapshot}
              />
            )}

            {activeSection === 'generator' && (
              <GeneratorView
                onSendToAnalyzer={handleSendToAnalyzer}
                onCopyText={handleCopyText}
              />
            )}

            {activeSection === 'tips' && <TipsView />}
          </div>
        </main>
      </div>

      {/* Inline Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-lg border border-[#2C4775] bg-[#101C36] px-4 py-2.5 text-xs font-medium text-slate-100 shadow-xl"
        >
          <Check className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <ElectronGuideModal
        isOpen={electronGuideOpen}
        onClose={() => setElectronGuideOpen(false)}
      />
    </div>
  );
}
