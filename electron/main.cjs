/**
 * @file main.cjs
 * @description Electron Main Process for Sthira.
 * Enforces strict sandboxing, context isolation, zero-telemetry air-gap firewall,
 * local model asset protocol (sthira-asset://), camera permissions, and atomic JSON storage.
 */

const { app, BrowserWindow, ipcMain, session, protocol, net } = require('electron');

const path = require('path');
const url = require('url');
const fs = require('fs');
const { StorageEngine } = require('./storage.cjs');

// Register custom privileged scheme for offline local assets BEFORE app ready
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'sthira-asset',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true,
      bypassCSP: true
    }
  }
]);

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
let mainWindow = null;
let storage = null;

function setupAirGapFirewall(ses) {
  // 1. Strict outbound request filter: DROP all external network traffic
  ses.webRequest.onBeforeRequest((details, callback) => {
    const parsedUrl = new URL(details.url);
    const proto = parsedUrl.protocol;
    const hostname = parsedUrl.hostname;

    // Allowed protocols
    if (proto === 'file:' || proto === 'devtools:' || proto === 'data:' || proto === 'blob:' || proto === 'sthira-asset:') {
      return callback({ cancel: false });
    }

    // Allowed local dev server traffic in development
    if (isDev && (hostname === 'localhost' || hostname === '127.0.0.1')) {
      return callback({ cancel: false });
    }

    // BLOCK everything else (e.g. https://, external IPs, CDNs, analytics)
    console.warn(`[AIR-GAP FIREWALL] Blocked forbidden outbound request: ${details.url}`);
    return callback({ cancel: true });
  });

  // 2. Set strict CSP headers on all responses
  ses.webRequest.onHeadersReceived((details, callback) => {
    const csp = [
      "default-src 'self' sthira-asset: blob: data:",
      "script-src 'self' 'wasm-unsafe-eval' 'unsafe-inline' sthira-asset: blob: data:",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: sthira-asset:",
      "media-src 'self' blob:",
      isDev
        ? "connect-src 'self' sthira-asset: ws://localhost:* ws://127.0.0.1:* blob: data:"
        : "connect-src 'self' sthira-asset: blob: data:"
    ].join('; ');

    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [csp]
      }
    });
  });

  // 3. Camera permission handler (explicit local-only grant)
  ses.setPermissionRequestHandler((webContents, permission, callback) => {
    if (permission === 'media') {
      // Grant webcam/microphone access exclusively for local app
      return callback(true);
    }
    // Deny geolocation, notifications, external devices, etc.
    return callback(false);
  });
}

function getMimeType(filePath) {
  if (filePath.endsWith('.wasm')) return 'application/wasm';
  if (filePath.endsWith('.js')) return 'application/javascript';
  if (filePath.endsWith('.json')) return 'application/json';
  if (filePath.endsWith('.task') || filePath.endsWith('.binarypb')) return 'application/octet-stream';
  if (filePath.endsWith('.data')) return 'application/octet-stream';
  return 'application/octet-stream';
}

function resolveModelFilePath(safePath) {
  const candidates = [
    path.join(__dirname, '..', 'resources', 'models', safePath),
    path.join(process.resourcesPath, 'app.asar.unpacked', 'resources', 'models', safePath),
    path.join(process.resourcesPath, 'resources', 'models', safePath),
    path.join(process.resourcesPath, 'models', safePath),
    path.join(app.getAppPath(), 'resources', 'models', safePath)
  ];

  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) {
        return candidate;
      }
    } catch {
      // Ignore
    }
  }
  return null;
}

function setupAssetProtocol() {
  protocol.handle('sthira-asset', async (request) => {
    try {
      // Extract the relative path after sthira-asset://
      let relativePath = request.url.replace(/^sthira-asset:\/\//, '').replace(/^\/+/, '');
      relativePath = relativePath.split('?')[0].split('#')[0];
      const safePath = path.normalize(decodeURIComponent(relativePath)).replace(/^(\.\.[/\\])+/, '');

      const filePath = resolveModelFilePath(safePath);

      if (!filePath) {
        console.warn(`[sthira-asset] File not found: safePath=${safePath}, url=${request.url}`);
        return new Response('Asset not found', { status: 404 });
      }

      const mimeType = getMimeType(filePath);
      const data = fs.readFileSync(filePath);

      return new Response(data, {
        status: 200,
        headers: {
          'Content-Type': mimeType,
          'Content-Length': data.length.toString(),
          'Access-Control-Allow-Origin': '*'
        }
      });
    } catch (err) {
      console.error('[sthira-asset] Error serving asset:', err);
      return new Response('Internal error', { status: 500 });
    }
  });
}

function setupIpcHandlers() {
  const dataDir = path.join(app.getPath('userData'), 'storage');
  storage = new StorageEngine(dataDir);

  ipcMain.handle('storage:get', async (_, key) => {
    return storage.read(key);
  });

  ipcMain.handle('storage:set', async (_, { key, data }) => {
    storage.write(key, data);
    return true;
  });

  ipcMain.handle('storage:reset', async (_, key) => {
    return storage.reset(key);
  });
}

function createWindow() {
  const iconPath = path.join(__dirname, '..', 'resources', 'icon.png');

  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    backgroundColor: '#0b0f17',
    show: false,
    title: 'Sthira: Discrete-Mathematical Coach',
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      preload: path.join(__dirname, 'preload.cjs')
    }
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  const prodFile = path.join(__dirname, '..', 'dist', 'index.html');

  if (isDev && process.env.NODE_ENV !== 'test') {
    mainWindow.loadURL('http://localhost:5173').catch(() => {
      console.log('[Electron] Dev server not reachable, falling back to dist/index.html');
      mainWindow.loadFile(prodFile);
    });
  } else {
    mainWindow.loadFile(prodFile);
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  setupAirGapFirewall(session.defaultSession);
  setupAssetProtocol();
  setupIpcHandlers();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
