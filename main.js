const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('node:path');
const fs = require('node:fs');

let mainWindow;
const LIMITS = { minWidth: 40, minHeight: 40, maxWidth: 1200, maxHeight: 1200 };

function isPortable() {
  return !!process.env.PORTABLE_EXECUTABLE_DIR;
}
function configureDataPaths() {
  if (isPortable()) {
    const dataDir = path.join(process.env.PORTABLE_EXECUTABLE_DIR, 'data');
    fs.mkdirSync(dataDir, { recursive: true });
    app.setPath('userData', dataDir);
    app.setPath('sessionData', path.join(dataDir, 'session'));
    app.setPath('cache', path.join(dataDir, 'cache'));
    app.setPath('temp', path.join(dataDir, 'temp'));
  }
}
configureDataPaths();

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, Math.round(Number(value) || min)));
}
function settingsFile() {
  return path.join(app.getPath('userData'), 'settings.json');
}
function readSettings() {
  try { return JSON.parse(fs.readFileSync(settingsFile(), 'utf8')); }
  catch { return {}; }
}
function writeSettings(data) {
  const safe = {
    x: Number.isFinite(data?.x) ? Math.round(data.x) : undefined,
    y: Number.isFinite(data?.y) ? Math.round(data.y) : undefined,
    width: clamp(data?.width, LIMITS.minWidth, LIMITS.maxWidth),
    height: clamp(data?.height, LIMITS.minHeight, LIMITS.maxHeight),
    cameraDeviceId: typeof data?.cameraDeviceId === 'string' ? data.cameraDeviceId : ''
  };
  fs.mkdirSync(path.dirname(settingsFile()), { recursive: true });
  fs.writeFileSync(settingsFile(), JSON.stringify(safe, null, 2), 'utf8');
}
function createWindow() {
  const saved = readSettings();
  const options = {
    width: clamp(saved.width || 420, LIMITS.minWidth, LIMITS.maxWidth),
    height: clamp(saved.height || 420, LIMITS.minHeight, LIMITS.maxHeight),
    minWidth: LIMITS.minWidth, minHeight: LIMITS.minHeight,
    maxWidth: LIMITS.maxWidth, maxHeight: LIMITS.maxHeight,
    frame: false, transparent: true, backgroundColor: '#00000000',
    resizable: false, maximizable: false, minimizable: true,
    show: false, alwaysOnTop: true, autoHideMenuBar: true, hasShadow: false,
    ...(Number.isFinite(saved.x) && Number.isFinite(saved.y) ? { x: saved.x, y: saved.y } : {}),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: true, webSecurity: true
    }
  };
  mainWindow = new BrowserWindow(options);
  mainWindow.setAlwaysOnTop(true, 'screen-saver');
  mainWindow.loadFile('index.html');
  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('closed', () => { mainWindow = null; });
  let saveTimer;
  const persistBounds = () => {
    if (!mainWindow) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      const b = mainWindow.getBounds();
      const old = readSettings();
      writeSettings({ ...old, ...b });
    }, 300);
  };
  mainWindow.on('move', persistBounds);
  mainWindow.on('resize', persistBounds);
}
app.whenReady().then(() => {
  app.commandLine.appendSwitch('disable-features', 'HardwareMediaKeyHandling');
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
ipcMain.handle('circlecam:get-settings', () => readSettings());
ipcMain.on('circlecam:save-camera', (event, cameraDeviceId) => {
  if (!mainWindow || event.sender !== mainWindow.webContents) return;
  writeSettings({ ...readSettings(), cameraDeviceId: typeof cameraDeviceId === 'string' ? cameraDeviceId : '' });
});
ipcMain.on('circlecam:set-bounds', (event, requested) => {
  if (!mainWindow || event.sender !== mainWindow.webContents || !requested || typeof requested !== 'object') return;
  const bounds = mainWindow.getBounds();
  const width = clamp(requested.width, LIMITS.minWidth, LIMITS.maxWidth);
  const height = clamp(requested.height, LIMITS.minHeight, LIMITS.maxHeight);
  const x = Number.isFinite(requested.x) ? Math.round(requested.x) : bounds.x;
  const y = Number.isFinite(requested.y) ? Math.round(requested.y) : bounds.y;
  mainWindow.setBounds({ x, y, width, height }, true);
});
ipcMain.on('circlecam:minimize', (event) => {
  if (mainWindow && event.sender === mainWindow.webContents) mainWindow.minimize();
});
ipcMain.on('circlecam:quit', (event) => {
  if (mainWindow && event.sender === mainWindow.webContents) app.quit();
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
