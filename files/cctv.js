// CCTV: takes pictures from the shop's recorder (CP Plus / Dahua or Hikvision) over the shop network.
// Only addresses inside the shop network are allowed. The login is kept locked on this laptop.
'use strict';
const http = require('http');
const crypto = require('crypto');

const PRIVATE = /^(10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+|127\.0\.0\.1|localhost)$/;
const md5 = s => crypto.createHash('md5').update(s).digest('hex');

function paths(brand, ch) {
  if (brand === 'hik') return [`/ISAPI/Streaming/channels/${ch}02/picture`, `/ISAPI/Streaming/channels/${ch}01/picture`];
  if (brand === 'cpplus') return [`/cgi-bin/snapshot.cgi?channel=${ch}`, `/cgi-bin/snapshot.cgi?chn=${ch}`];
  return [...paths('cpplus', ch), ...paths('hik', ch)];
}

function get(cfg, p, auth, n = 0) {
  return new Promise((res, rej) => {
    const headers = { 'User-Agent': 'ShopCCTV/1' };
    if (auth) headers.Authorization = auth(p);
    const rq = http.get({ host: cfg.ip, port: +cfg.port || 80, path: p, headers, timeout: 5000 }, r => {
      const b = []; r.on('data', c => { b.push(c); if (b.reduce((a, x) => a + x.length, 0) > 8e6) rq.destroy(new Error('picture too big')); });
      r.on('end', () => res({ status: r.statusCode, head: r.headers, body: Buffer.concat(b) }));
    });
    rq.on('timeout', () => rq.destroy(new Error('The recorder did not answer. Check the IP address and that the laptop is on the shop network.')));
    rq.on('error', e => rej(e.code === 'ECONNREFUSED' ? new Error('The recorder refused the connection. Check the port number.') : e));
  });
}

function digest(cfg, www) {
  const f = {}; www.replace(/(\w+)="?([^",]*)"?/g, (_, k, v) => { f[k] = v; });
  let nc = 0;
  return p => {
    nc++; const cn = crypto.randomBytes(8).toString('hex'), ncs = nc.toString(16).padStart(8, '0');
    const ha1 = md5(`${cfg.user}:${f.realm}:${cfg.pass}`), ha2 = md5(`GET:${p}`);
    const qop = f.qop ? 'auth' : '';
    const resp = qop ? md5(`${ha1}:${f.nonce}:${ncs}:${cn}:${qop}:${ha2}`) : md5(`${ha1}:${f.nonce}:${ha2}`);
    return `Digest username="${cfg.user}", realm="${f.realm}", nonce="${f.nonce}", uri="${p}", response="${resp}"` + (qop ? `, qop=${qop}, nc=${ncs}, cnonce="${cn}"` : '') + (f.opaque ? `, opaque="${f.opaque}"` : '') + (f.algorithm ? `, algorithm=${f.algorithm}` : '');
  };
}

const authMemo = new Map();
async function fetchJpeg(cfg, p) {
  const key = cfg.ip + ':' + cfg.port + ':' + cfg.user;
  let a = authMemo.get(key), r = await get(cfg, p, a);
  if (r.status === 401) {
    const www = String(r.head['www-authenticate'] || '');
    if (/^digest/i.test(www)) a = digest(cfg, www);
    else a = () => 'Basic ' + Buffer.from(cfg.user + ':' + cfg.pass).toString('base64');
    authMemo.set(key, a); r = await get(cfg, p, a);
    if (r.status === 401) { authMemo.delete(key); throw new Error('The recorder did not accept the user name or password.'); }
  }
  if (r.status !== 200 || r.body[0] !== 0xFF || r.body[1] !== 0xD8) return null;
  return r.body;
}

const brandMemo = new Map();
async function snap(cfg, ch) {
  if (!cfg || !cfg.ip) throw new Error('Set up the recorder first');
  if (!PRIVATE.test(String(cfg.ip))) throw new Error('Only a recorder inside the shop network can be used (an address like 192.168.1.64).');
  ch = Math.max(1, Math.min(64, Math.round(+ch || 1)));
  const known = brandMemo.get(cfg.ip + ch);
  for (const p of known ? [known] : paths(cfg.brand, ch)) {
    const j = await fetchJpeg(cfg, p);
    if (j) { brandMemo.set(cfg.ip + ch, p); return j; }
  }
  brandMemo.delete(cfg.ip + ch);
  throw new Error(`Camera ${ch}: no picture. Ask the vendor to switch on "HTTP snapshot" on the recorder.`);
}

module.exports = { snap, PRIVATE };
