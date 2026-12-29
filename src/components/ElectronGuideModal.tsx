import { Check, Copy, Terminal, X } from 'lucide-react';
import { useState } from 'react';

interface ElectronGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const INSTALL_CMD =
  'npm install --save-dev electron electron-builder concurrently cross-env';
const BUILD_CMD = 'npm run build && npx electron-builder --win nsis';

export function ElectronGuideModal({
  isOpen,
  onClose,
}: ElectronGuideModalProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!isOpen) return null;

  const copyCommand = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="electron-guide-title"
    >
      <div className="w-full max-w-2xl rounded-xl border border-[#24375C] bg-[#0E1629] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#1C2A47] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Terminal className="h-5 w-5 text-[#4F97FF]" />
            <h2
              id="electron-guide-title"
              className="text-base font-semibold text-slate-100"
            >
              Windows 10 / 11 Electron Packaging Guide
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-[#182542] hover:text-slate-100"
            aria-label="Close guide"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 px-6 py-5 text-sm text-slate-300">
          <p className="leading-relaxed text-slate-400">
            This project is already configured for desktop packaging with Electron.
            Relative asset paths (<code className="font-mono text-slate-200">base: &apos;./&apos;</code>),
            secure context isolation, and the NSIS installer config are included in the
            source repository.
          </p>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-slate-200">
              Included packaging files
            </h3>
            <div className="grid grid-cols-1 gap-2 font-mono text-xs text-slate-300 sm:grid-cols-2">
              <div className="rounded-lg border border-[#1C2A47] bg-[#0A1120] px-3 py-2">
                electron/main.cjs
              </div>
              <div className="rounded-lg border border-[#1C2A47] bg-[#0A1120] px-3 py-2">
                electron/preload.cjs
              </div>
              <div className="rounded-lg border border-[#1C2A47] bg-[#0A1120] px-3 py-2">
                electron-builder.json
              </div>
              <div className="rounded-lg border border-[#1C2A47] bg-[#0A1120] px-3 py-2">
                ELECTRON_WINDOWS_BUILD.md
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <p className="mb-1.5 text-xs font-medium text-slate-300">
                1. Install Electron build tooling locally
              </p>
              <div className="flex items-center justify-between gap-3 rounded-lg border border-[#1C2A47] bg-[#080D1A] px-3.5 py-2.5">
                <code className="overflow-x-auto font-mono text-xs text-sky-300 whitespace-nowrap">
                  {INSTALL_CMD}
                </code>
                <button
                  type="button"
                  onClick={() => copyCommand('install', INSTALL_CMD)}
                  className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-slate-300 hover:bg-[#182542] shrink-0"
                >
                  {copiedKey === 'install' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-medium text-slate-300">
                2. Build the production bundle and Windows .exe installer
              </p>
              <div className="flex items-center justify-between gap-3 rounded-lg border border-[#1C2A47] bg-[#080D1A] px-3.5 py-2.5">
                <code className="overflow-x-auto font-mono text-xs text-sky-300 whitespace-nowrap">
                  {BUILD_CMD}
                </code>
                <button
                  type="button"
                  onClick={() => copyCommand('build', BUILD_CMD)}
                  className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-slate-300 hover:bg-[#182542] shrink-0"
                >
                  {copiedKey === 'build' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-slate-500">
            The compiled installer will appear in{' '}
            <code className="font-mono text-slate-400">release/</code> targeting
            Windows 10 and Windows 11 (x64). See{' '}
            <code className="font-mono text-slate-400">
              ELECTRON_WINDOWS_BUILD.md
            </code>{' '}
            for adding an <code className="font-mono text-slate-400">.ico</code> app
            icon and optional dev scripts.
          </p>
        </div>

        <div className="flex justify-end border-t border-[#1C2A47] px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#2B7FFF] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1E6CE8]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
