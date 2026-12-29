# Packaging for Windows 10 & Windows 11 (.exe)

This application is built as a standard offline-capable React + TypeScript + Vite web app and is pre-configured to package cleanly into an installable Windows `.exe` via Electron.

## Included Files
- `electron/main.cjs` — Secure Electron main process (`contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, dark navy startup background `#080D1A`).
- `electron/preload.cjs` — Minimal read-only desktop bridge.
- `electron-builder.json` — Windows 10/11 (x64) NSIS installer configuration.
- `vite.config.ts` — Already configured with `base: './'` so `dist/index.html` loads cleanly via `file://`.

## Step 1: Install Electron tooling
Run locally on Windows (or CI):

```bash
npm install --save-dev electron electron-builder concurrently cross-env
```

## Step 2: Build the Windows installer (.exe)
```bash
npm run build && npx electron-builder --win nsis
```

The installer will be generated inside the `release/` folder as:
`Password Strength Analyzer-Setup-<version>.exe`

## Optional: Run in Electron dev mode
Add these scripts to `package.json` on your local machine:

```json
"electron:dev": "concurrently \"npm run dev\" \"cross-env ELECTRON_DEV=true electron electron/main.cjs\"",
"electron:build": "npm run build && electron-builder --win nsis"
```

## Optional: Custom Windows Icon
Place a 256×256 `.ico` file at `build/icon.ico` — `electron-builder` detects it automatically for the `.exe` installer, desktop shortcut, and taskbar icon.
