// Sushree Ceramics: starts the newest version available. A downloaded update (in the app's own folder
// under update/) is used when it is newer than the installed one; if it fails to start, the installed one runs.
const { app } = require('electron');
const path = require('path');
const fs = require('fs');
const newer = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; };
function pick() {
  try {
    const upd = path.join(app.getPath('userData'), 'update');
    const dir = path.join(upd, fs.readFileSync(path.join(upd, 'current.txt'), 'utf8').trim());
    const v = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8')).version;
    if (newer(v, require('./package.json').version) && fs.existsSync(path.join(dir, 'core.js'))) return dir;
  } catch { }
  return __dirname;
}
global.APP_ROOT = pick();
try { require(path.join(global.APP_ROOT, 'core.js')); }
catch (e) { if (global.APP_ROOT === __dirname) throw e; console.error('update failed to start, using installed version', e); global.APP_ROOT = __dirname; require('./core.js'); }
