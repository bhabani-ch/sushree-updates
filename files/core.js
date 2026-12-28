// Sushree Ceramics shop software: the main program that opens the window and saves data on this laptop.
// Loaded by main.js, either from the installed app or from a newer downloaded update.
const { app, BrowserWindow, ipcMain, dialog, shell, Menu, protocol, net } = require('electron');
const { pathToFileURL } = require('url');

// Serve the app's own files from app://shop/ so the product-photo engine can load its model files.
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const ROOT = global.APP_ROOT || __dirname;
const VERSION = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;
const UPD = path.join(app.getPath('userData'), 'update');

const DATA_DIR = path.join(app.getPath('documents'), 'Sushree Ceramics');
const DATA_FILE = path.join(DATA_DIR, 'shop-data.json');
const BACKUP_DIR = path.join(DATA_DIR, 'Backups');
const EXPORT_DIR = path.join(DATA_DIR, 'Reports');

function ensureDirs() {
  for (const d of [DATA_DIR, BACKUP_DIR, EXPORT_DIR]) fs.mkdirSync(d, { recursive: true });
}

function stamp() {
  const d = new Date(), p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// One automatic backup copy per day, keeping the last 60 days.
function dailyBackup() {
  try {
    if (!fs.existsSync(DATA_FILE)) return;
    const target = path.join(BACKUP_DIR, `shop-data-${stamp()}.json`);
    fs.copyFileSync(DATA_FILE, target);
    const files = fs.readdirSync(BACKUP_DIR).filter(f => f.startsWith('shop-data-')).sort();
    while (files.length > 60) fs.unlinkSync(path.join(BACKUP_DIR, files.shift()));
  } catch (e) { console.error('backup failed', e); }
}

let win;
function createWindow() {
  win = new BrowserWindow({
    width: 1366, height: 820, minWidth: 1024, minHeight: 640,
    title: 'Sushree Ceramics',
    backgroundColor: '#f6f5f2',
    icon: path.join(ROOT, 'icon.png'),
    webPreferences: { preload: path.join(ROOT, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  Menu.setApplicationMenu(null);
  win.maximize();
  win.loadURL('app://shop/ui/index.html');
  win.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith('https://')) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', e => e.preventDefault());
  win.webContents.session.setPermissionRequestHandler((_wc, perm, cb) => cb(perm === 'media'));
}

app.whenReady().then(() => {
  protocol.handle('app', req => {
    const rel = decodeURIComponent(new URL(req.url).pathname);
    const file = path.normalize(path.join(ROOT, rel));
    if (!file.startsWith(ROOT)) return new Response('Not found', { status: 404 });
    return net.fetch(pathToFileURL(file).toString());
  });
  ensureDirs();
  dailyBackup();

  ipcMain.handle('data:load', () => {
    try { return fs.existsSync(DATA_FILE) ? fs.readFileSync(DATA_FILE, 'utf8') : null; } catch { return null; }
  });

  // Safe save: write a temporary file first, then swap it in, so a power cut never leaves a broken file.
  ipcMain.handle('data:save', (_e, text) => {
    const tmp = DATA_FILE + '.tmp';
    fs.writeFileSync(tmp, text, 'utf8');
    fs.renameSync(tmp, DATA_FILE);
    return true;
  });

  ipcMain.handle('file:saveExcel', async (_e, { name, bytes }) => {
    const r = await dialog.showSaveDialog(win, {
      title: 'Save Excel file', defaultPath: path.join(EXPORT_DIR, name),
      filters: [{ name: 'Excel', extensions: ['xlsx'] }]
    });
    if (r.canceled || !r.filePath) return null;
    fs.writeFileSync(r.filePath, Buffer.from(bytes));
    shell.showItemInFolder(r.filePath);
    return r.filePath;
  });

  ipcMain.handle('backup:toFolder', async () => {
    const r = await dialog.showOpenDialog(win, { title: 'Choose your pen drive or backup folder', properties: ['openDirectory', 'createDirectory'] });
    if (r.canceled || !r.filePaths[0]) return null;
    const target = path.join(r.filePaths[0], `Sushree-Ceramics-backup-${stamp()}.json`);
    fs.copyFileSync(DATA_FILE, target);
    return target;
  });

  ipcMain.handle('backup:restore', async () => {
    const r = await dialog.showOpenDialog(win, { title: 'Choose a backup file to restore', filters: [{ name: 'Backup', extensions: ['json'] }], properties: ['openFile'] });
    if (r.canceled || !r.filePaths[0]) return null;
    const text = fs.readFileSync(r.filePaths[0], 'utf8');
    JSON.parse(text); // refuse a broken file
    if (fs.existsSync(DATA_FILE)) fs.copyFileSync(DATA_FILE, path.join(BACKUP_DIR, `before-restore-${Date.now()}.json`));
    return text;
  });

  ipcMain.handle('folder:open', () => shell.openPath(DATA_DIR));

  // Print a receipt or labels from a small hidden window.
  ipcMain.handle('print:html', async (_e, { html, silent, size }) => {
    const pw = new BrowserWindow({ show: false, webPreferences: { sandbox: true } });
    await pw.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
    return new Promise(res => {
      const pageSize = { a4: 'A4', a5: 'A5' }[size];
      pw.webContents.print({ silent: !!silent, printBackground: true, ...(pageSize ? { pageSize } : {}) }, (ok, reason) => { pw.close(); res(ok ? true : reason || false); });
    });
  });

  // Small settings files kept outside the shop data: the online sign-in and the home view's copy of the shop.
  const KV = { cloud: path.join(app.getPath('userData'), 'cloud.json'), 'home-cache': path.join(app.getPath('userData'), 'home-cache.json') };
  ipcMain.handle('kv:get', (_e, name) => { try { return KV[name] && fs.existsSync(KV[name]) ? fs.readFileSync(KV[name], 'utf8') : null; } catch { return null; } });
  ipcMain.handle('kv:set', (_e, { name, text }) => {
    if (!KV[name]) return false;
    if (text == null) { try { fs.unlinkSync(KV[name]); } catch { } return true; }
    fs.writeFileSync(KV[name] + '.tmp', text, 'utf8'); fs.renameSync(KV[name] + '.tmp', KV[name]); return true;
  });
  ipcMain.handle('data:keepCopy', () => { if (fs.existsSync(DATA_FILE)) fs.copyFileSync(DATA_FILE, path.join(BACKUP_DIR, `before-restore-${Date.now()}.json`)); return true; });

  ipcMain.handle('app:info', () => ({ version: VERSION, dataFolder: DATA_DIR }));

  ipcMain.handle('update:check', () => checkUpdate(true));
  ipcMain.handle('update:restart', () => { app.relaunch(); app.exit(0); });

  createWindow();
  cleanOldUpdates();
  setTimeout(() => checkUpdate(false), 20000);
  setInterval(() => checkUpdate(false), 6 * 3600 * 1000);
});

// ----- one-click updates -----
// The update address holds manifest.json (version + a fingerprint of every file) and a files/ folder.
// Only changed files are downloaded, each one is checked against its fingerprint, and the new version
// is used from the next start. If anything goes wrong the current version keeps running.
const newer = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; };
const sha = buf => crypto.createHash('sha256').update(buf).digest('hex');
const DEFAULT_UPDATES = 'https://raw.githubusercontent.com/bhabani-ch/sushree-updates/main/';
function updateBase() { try { const c = JSON.parse(fs.readFileSync(path.join(app.getPath('userData'), 'cloud.json'), 'utf8')); return (c.updateBase || DEFAULT_UPDATES).replace(/\/*$/, '/'); } catch { return DEFAULT_UPDATES; } }
let updating = null, ready = null;
function checkUpdate(manual) {
  if (ready) return Promise.resolve({ ready });
  if (!updating) updating = doUpdate().catch(e => ({ error: String(e.message || e) })).finally(() => { updating = null; });
  return updating.then(r => { if (r.ready && win) win.webContents.send('update:ready', r.ready); return r; });
}
async function doUpdate() {
  const base = updateBase(); if (!/^(https:\/\/|http:\/\/localhost[:/])/.test(base)) return { none: true };
  const res = await net.fetch(base + 'manifest.json?t=' + Date.now()); if (!res.ok) throw new Error('update list ' + res.status);
  const man = await res.json();
  if (!man.version || !newer(man.version, VERSION)) return { latest: VERSION };
  const target = path.join(UPD, 'v' + man.version), stage = target + '.part';
  fs.rmSync(stage, { recursive: true, force: true });
  for (const [rel, f] of Object.entries(man.files)) {
    if (rel.includes('..') || path.isAbsolute(rel)) throw new Error('bad file name');
    const dest = path.join(stage, rel), have = path.join(ROOT, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    if (fs.existsSync(have)) { const b = fs.readFileSync(have); if (sha(b) === f.sha) { fs.writeFileSync(dest, b); continue; } }
    const r = await net.fetch(base + 'files/' + rel.split('/').map(encodeURIComponent).join('/'));
    if (!r.ok) throw new Error('download ' + rel + ' ' + r.status);
    const b = Buffer.from(await r.arrayBuffer());
    if (sha(b) !== f.sha) throw new Error('file check failed for ' + rel);
    fs.writeFileSync(dest, b);
  }
  fs.rmSync(target, { recursive: true, force: true });
  fs.renameSync(stage, target);
  fs.writeFileSync(path.join(UPD, 'current.txt'), 'v' + man.version);
  ready = { version: man.version, notes: man.notes || '' };
  return { ready };
}
function cleanOldUpdates() {
  try { const cur = fs.readFileSync(path.join(UPD, 'current.txt'), 'utf8').trim(); for (const d of fs.readdirSync(UPD)) if (d.startsWith('v') && d !== cur && path.join(UPD, d) !== ROOT) fs.rmSync(path.join(UPD, d), { recursive: true, force: true }); } catch { }
}

app.on('window-all-closed', () => app.quit());
