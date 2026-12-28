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
const vault = require(path.join(ROOT, 'vault.js'));

const DATA_DIR = path.join(app.getPath('documents'), 'Sushree Ceramics');
const OLD_FILE = path.join(DATA_DIR, 'shop-data.json'); // before version 2.1 (not locked)
const DATA_FILE = path.join(DATA_DIR, 'shop-data.sce');
const PREV_FILE = path.join(DATA_DIR, 'shop-data.prev.sce');
const BACKUP_DIR = path.join(DATA_DIR, 'Backups');
const EXPORT_DIR = path.join(DATA_DIR, 'Reports');

function ensureDirs() {
  for (const d of [DATA_DIR, BACKUP_DIR, EXPORT_DIR]) fs.mkdirSync(d, { recursive: true });
}

function stamp() {
  const d = new Date(), p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// Read the shop file; returns the text only if it opens and is valid.
function readShop(file) { try { const t = vault.openFile(fs.readFileSync(file)); const j = JSON.parse(t); return j && j.settings ? t : null; } catch { return null; } }

// One automatic backup copy per day, keeping the last 60 days. A file that cannot be read is never copied.
function dailyBackup() {
  try {
    if (!fs.existsSync(DATA_FILE) || !readShop(DATA_FILE)) return;
    fs.copyFileSync(DATA_FILE, path.join(BACKUP_DIR, `shop-data-${stamp()}.sce`));
    const files = fs.readdirSync(BACKUP_DIR).filter(f => /^shop-data-\d{4}-\d{2}-\d{2}\.sce$/.test(f)).sort();
    while (files.length > 60) fs.unlinkSync(path.join(BACKUP_DIR, files.shift()));
  } catch (e) { console.error('backup failed', e); }
}
// Version 2.1 locks the data: convert the old open file and its daily copies once, then remove the open copies.
function lockOldFiles() {
  try {
    if (fs.existsSync(OLD_FILE) && !fs.existsSync(DATA_FILE)) {
      const t = fs.readFileSync(OLD_FILE, 'utf8'); JSON.parse(t);
      fs.writeFileSync(DATA_FILE, vault.lockFile(t)); if (readShop(DATA_FILE)) fs.unlinkSync(OLD_FILE);
    }
    for (const f of fs.readdirSync(BACKUP_DIR)) if (f.endsWith('.json')) {
      const p = path.join(BACKUP_DIR, f);
      try { const t = fs.readFileSync(p, 'utf8'); JSON.parse(t); fs.writeFileSync(p.replace(/\.json$/, '.sce'), vault.lockFile(t)); fs.unlinkSync(p); } catch { }
    }
  } catch (e) { console.error('lock old files failed', e); }
}
function writeLocked(file, text) { fs.writeFileSync(file + '.tmp', vault.lockFile(text)); fs.renameSync(file + '.tmp', file); }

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
  vault.setRecoveryFile(path.join(DATA_DIR, 'recovery-copy.json'));
  // If this laptop's keys are missing but a locked shop file exists, do not make new keys over it: ask for the recovery key.
  const needRecovery = !fs.existsSync(path.join(app.getPath('userData'), 'keys.json')) && fs.existsSync(DATA_FILE) && vault.canRecover();
  if (needRecovery) vault.noCreate(); else { vault.load(); lockOldFiles(); dailyBackup(); }

  // Load: the main file, else the copy from just before the last save. If neither opens, the screen offers
  // the daily backups instead of starting a new shop over the old one.
  let locked = needRecovery;
  ipcMain.handle('keys:recover', (_e, code) => { try { vault.recover(code); locked = false; return true; } catch (e) { return { error: e.message }; } });
  ipcMain.handle('data:load', () => {
    if (locked) return { text: null, needRecovery: true };
    if (!fs.existsSync(DATA_FILE) && !fs.existsSync(PREV_FILE)) return { text: null };
    const t = readShop(DATA_FILE) || readShop(PREV_FILE);
    if (t) return { text: t };
    return { text: null, broken: true, backups: fs.readdirSync(BACKUP_DIR).filter(f => f.endsWith('.sce')).sort().reverse().slice(0, 30) };
  });
  ipcMain.handle('backup:openDaily', (_e, name) => { if (!/^[\w.-]+\.sce$/.test(name)) return null; return readShop(path.join(BACKUP_DIR, name)); });

  // Safe save: lock, write a temporary file, keep the previous version, then swap in. A power cut never breaks it.
  ipcMain.handle('data:save', (_e, text) => {
    const tmp = DATA_FILE + '.tmp';
    fs.writeFileSync(tmp, vault.lockFile(text));
    if (fs.existsSync(DATA_FILE)) { try { fs.rmSync(PREV_FILE, { force: true }); fs.renameSync(DATA_FILE, PREV_FILE); } catch { } }
    fs.renameSync(tmp, DATA_FILE);
    if (!fs.existsSync(path.join(BACKUP_DIR, `shop-data-${stamp()}.sce`))) dailyBackup(); // first save of the day also keeps a daily copy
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

  // Pen drive backup: locked with the recovery key, so it opens on any laptop with that key and nowhere else.
  ipcMain.handle('backup:toFolder', async () => {
    const r = await dialog.showOpenDialog(win, { title: 'Choose your pen drive or backup folder', properties: ['openDirectory', 'createDirectory'] });
    if (r.canceled || !r.filePaths[0]) return null;
    const text = readShop(DATA_FILE); if (!text) return null;
    const target = path.join(r.filePaths[0], `Sushree-Ceramics-backup-${stamp()}.scbak`);
    fs.writeFileSync(target, vault.packBackup(text));
    return target;
  });

  // Hard drive backup: the owner picks the drive once; a locked copy goes there whenever a backup is due and the drive is plugged in.
  ipcMain.handle('backup:pickDir', async () => { const r = await dialog.showOpenDialog(win, { title: 'Choose your hard drive (or a folder on it)', properties: ['openDirectory', 'createDirectory'] }); return r.canceled ? null : r.filePaths[0] || null; });
  ipcMain.handle('backup:dirReady', (_e, dir) => { try { return !!dir && fs.statSync(dir).isDirectory(); } catch { return false; } });
  ipcMain.handle('backup:toDir', (_e, dir) => {
    const text = readShop(DATA_FILE); if (!text || !dir) return null;
    const sub = path.join(dir, 'Sushree Ceramics backups'); fs.mkdirSync(sub, { recursive: true });
    const target = path.join(sub, `Sushree-Ceramics-backup-${stamp()}.scbak`); fs.writeFileSync(target + '.tmp', vault.packBackup(text)); fs.renameSync(target + '.tmp', target);
    return target;
  });
  const tryUnpack = (buf, code) => { try { const t = vault.unpackBackup(buf, code); const j = JSON.parse(t); if (!j.settings) throw new Error('This is not a shop backup'); return { text: t }; } catch (e) { return { error: e.message, needCode: !!e.needCode }; } };
  ipcMain.handle('backup:restore', async () => {
    const r = await dialog.showOpenDialog(win, { title: 'Choose a backup file to restore', filters: [{ name: 'Backup', extensions: ['scbak', 'sce', 'json'] }], properties: ['openFile'] });
    if (r.canceled || !r.filePaths[0]) return null;
    const res = tryUnpack(fs.readFileSync(r.filePaths[0]));
    if (res.text && fs.existsSync(DATA_FILE)) fs.copyFileSync(DATA_FILE, path.join(BACKUP_DIR, `before-restore-${Date.now()}.sce`));
    return { ...res, file: r.filePaths[0] };
  });
  ipcMain.handle('backup:restoreCode', (_e, { file, code }) => {
    const buf = fs.readFileSync(file), res = tryUnpack(buf, code);
    if (res.text && buf.subarray(0, 4).toString() === 'SCB1') { vault.adopt(code, buf.subarray(5, 21).toString('base64')); if (fs.existsSync(DATA_FILE)) fs.copyFileSync(DATA_FILE, path.join(BACKUP_DIR, `before-restore-${Date.now()}.sce`)); }
    return res;
  });
  // Online backup uses the same locked format; the online account only ever sees locked bytes.
  ipcMain.handle('backup:pack', (_e, text) => vault.packBackup(text));
  ipcMain.handle('backup:unpack', (_e, { bytes, code }) => { const buf = Buffer.from(bytes), res = tryUnpack(buf, code); if (res.text && code && buf.subarray(0, 4).toString() === 'SCB1') vault.adopt(code, buf.subarray(5, 21).toString('base64')); return res; });
  ipcMain.handle('keys:info', () => vault.info());
  ipcMain.handle('keys:confirm', (_e, last) => vault.confirm(last));
  ipcMain.handle('keys:adopt', (_e, { code, salt, check }) => { try { return vault.adopt(code, salt, check); } catch (e) { return { error: e.message }; } });
  ipcMain.handle('keys:cloud', () => new Uint8Array(vault.cloudKey()));
  ipcMain.on('pin:hash', (e, s) => { e.returnValue = vault.hashPin(s); });

  ipcMain.handle('folder:open', () => shell.openPath(DATA_DIR));

  // Printers on this laptop, and printing a bill or labels from a small hidden window.
  ipcMain.handle('print:list', async () => (await win.webContents.getPrintersAsync()).map(p => ({ name: p.name, label: p.displayName || p.name, isDefault: !!p.isDefault })));
  ipcMain.handle('print:html', async (_e, { html, silent, size, printer }) => {
    const pw = new BrowserWindow({ show: false, webPreferences: { sandbox: true } });
    await pw.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
    return new Promise(res => {
      const pageSize = { a4: 'A4', a5: 'A5' }[size];
      pw.webContents.print({ silent: !!silent, printBackground: true, ...(printer ? { deviceName: printer } : {}), ...(pageSize ? { pageSize } : {}) }, (ok, reason) => { pw.close(); res(ok ? true : reason || false); });
    });
  });

  // Small files kept outside the shop data, also locked: the online sign-in and the home view's copy of the shop.
  const KV = { cloud: path.join(app.getPath('userData'), 'cloud.json'), 'home-cache': path.join(app.getPath('userData'), 'home-cache.json'), cctv: path.join(app.getPath('userData'), 'cctv.json') };
  // CCTV: pictures from the shop's recorder. The recorder login never leaves this laptop.
  const cctv = require(path.join(ROOT, 'cctv.js'));
  ipcMain.handle('cctv:snap', async (_e, ch, test) => {
    try {
      const cfg = test || JSON.parse(vault.openFile(fs.readFileSync(KV.cctv)));
      return { jpg: new Uint8Array(await cctv.snap(cfg, ch)) };
    } catch (e) { return { error: e.code === 'ENOENT' ? 'Set up the recorder first' : (e.message || String(e)) }; }
  });
  ipcMain.handle('kv:get', (_e, name) => { try { return KV[name] && fs.existsSync(KV[name]) ? vault.openFile(fs.readFileSync(KV[name])) : null; } catch { return null; } });
  ipcMain.handle('kv:set', (_e, { name, text }) => {
    if (!KV[name]) return false;
    if (text == null) { try { fs.unlinkSync(KV[name]); } catch { } return true; }
    writeLocked(KV[name], text); return true;
  });
  ipcMain.handle('data:keepCopy', () => { if (fs.existsSync(DATA_FILE)) fs.copyFileSync(DATA_FILE, path.join(BACKUP_DIR, `before-restore-${Date.now()}.sce`)); return true; });

  ipcMain.handle('app:reload', () => { if (win) win.webContents.reload(); return true; });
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
const UPDATE_KEY = crypto.createPublicKey('-----BEGIN PUBLIC KEY-----\nMCowBQYDK2VwAyEA1xCNhXPYNAUTmcqEuTF9TvzmHHhrLBFsr1CakqZTwEc=\n-----END PUBLIC KEY-----');
const DEFAULT_UPDATES = 'https://raw.githubusercontent.com/bhabani-ch/sushree-updates/main/';
function updateBase() { try { const c = JSON.parse(vault.openFile(fs.readFileSync(path.join(app.getPath('userData'), 'cloud.json')))); return (c.updateBase || DEFAULT_UPDATES).replace(/\/*$/, '/'); } catch { return DEFAULT_UPDATES; } }
let updating = null, ready = null;
function checkUpdate(manual) {
  if (ready) return Promise.resolve({ ready });
  if (!updating) updating = doUpdate().catch(e => ({ error: String(e.message || e) })).finally(() => { updating = null; });
  return updating.then(r => { if (r.ready && win) win.webContents.send('update:ready', r.ready); return r; });
}
async function doUpdate() {
  const base = updateBase(); if (!/^(https:\/\/|http:\/\/localhost[:/])/.test(base)) return { none: true };
  const res = await net.fetch(base + 'manifest.json?t=' + Date.now()); if (!res.ok) throw new Error('update list ' + res.status);
  const text = await res.text();
  const sr = await net.fetch(base + 'manifest.sig?t=' + Date.now()); if (!sr.ok) throw new Error('update is not signed');
  // Only updates signed with the Sushree Ceramics update key are accepted, wherever they are downloaded from.
  if (!crypto.verify(null, Buffer.from(text), UPDATE_KEY, Buffer.from((await sr.text()).trim(), 'base64'))) throw new Error('update signature is not valid');
  const man = JSON.parse(text);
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
