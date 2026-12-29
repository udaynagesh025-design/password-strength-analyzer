const { contextBridge } = require('electron');

// Minimal, zero-privilege bridge for desktop environment detection.
// All password analysis and generation remain strictly inside the renderer.
contextBridge.exposeInMainWorld('desktopInfo', {
  isElectron: true,
  platform: process.platform,
});
