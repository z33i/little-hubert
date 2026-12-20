'use strict';
// The Windows window around the game in web/. The save is one text file:
// %APPDATA%\Little Hubert\save.json, the same format as on the Mac.
const { app, BrowserWindow, Menu, ipcMain } = require('electron');
const fs = require('fs'), path = require('path');

if (process.env.LITTLE_HUBERT_DATA) app.setPath('userData', process.env.LITTLE_HUBERT_DATA); // for tests
const file = name => path.join(app.getPath('userData'), name);
const readJson = name => { try { return JSON.parse(fs.readFileSync(file(name), 'utf8')); } catch { return null; } };
function write(name, text) { // first a new file, then swap, so a crash never leaves half a save
  try { fs.mkdirSync(app.getPath('userData'), { recursive: true }); fs.writeFileSync(file(name + '.new'), text); fs.renameSync(file(name + '.new'), file(name)); } catch (e) { console.error('Little Hubert could not save:', e.message); }
}

ipcMain.on('load', e => { e.returnValue = readJson('save.json'); });
ipcMain.on('save', (e, json) => { if (typeof json === 'string') write('save.json', json); e.returnValue = true; });

let win;
function open() {
  const b = readJson('window.json') || {};
  win = new BrowserWindow({
    width: b.width || 1280, height: b.height || 800, useContentSize: true, minWidth: 900, minHeight: 600, center: true,
    title: 'Little Hubert', backgroundColor: '#16505f', show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, autoplayPolicy: 'no-user-gesture-required', spellcheck: false, devTools: !app.isPackaged },
  });
  if (b.full) win.setFullScreen(true); else if (b.max) win.maximize();
  win.once('ready-to-show', () => win.show());
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', e => { if (!e.url.startsWith('file:')) e.preventDefault(); });
  win.webContents.on('before-input-event', (e, k) => {
    if (k.type === 'keyDown' && !k.isAutoRepeat && (k.key === 'F11' || (k.alt && k.key === 'Enter'))) { e.preventDefault(); win.setFullScreen(!win.isFullScreen()); }
  });
  let saved = false;
  win.on('close', e => { // save once more before closing
    if (saved) return; e.preventDefault(); saved = true;
    const [width, height] = win.getContentSize(), full = win.isFullScreen(), max = win.isMaximized(), old = readJson('window.json') || {};
    write('window.json', JSON.stringify(full || max ? { ...old, full, max } : { width, height, full, max }));
    const done = () => { if (!win.isDestroyed()) win.destroy(); };
    win.webContents.executeJavaScript('saveGame(); 1').then(done, done); setTimeout(done, 1500);
  });
  win.loadFile(path.join(__dirname, 'web', 'index.html'));
}

// Two windows would overwrite each other's save
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => { Menu.setApplicationMenu(null); open(); });
  app.on('window-all-closed', () => app.quit());
}
