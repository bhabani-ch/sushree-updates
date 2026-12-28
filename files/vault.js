// Keeps the shop data locked. Nobody can read a copied data file or backup without the keys.
//  - Data key: a random key that locks the shop file on this laptop. Windows or macOS keeps it safe
//    (safeStorage), so the software opens without asking anything.
//  - Recovery key: 20 letters the owner writes down once. It locks pen drive and online backups and
//    can also open this laptop's file, so a new laptop can always bring the shop back.
const { app, safeStorage } = require('electron');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const zlib = require('zlib');

const KEYS = path.join(app.getPath('userData'), 'keys.json');
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const ITER = 300000;
let K = null, REC = null, NOCREATE = false;
const noCreate = () => { NOCREATE = true; }; // REC: copy of the locked data key kept next to the shop file
function setRecoveryFile(f) { REC = f; } // { dk: Buffer, bk: Buffer, salt: Buffer, code?: string, confirmed }

const wrap = b => safeStorage.isEncryptionAvailable() ? 'os:' + safeStorage.encryptString(b.toString('base64')).toString('base64') : 'raw:' + b.toString('base64');
const unwrap = s => s.startsWith('os:') ? Buffer.from(safeStorage.decryptString(Buffer.from(s.slice(3), 'base64')), 'base64') : Buffer.from(s.slice(4), 'base64');
function seal(key, data) { const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(data), c.final()]); return Buffer.concat([iv, c.getAuthTag(), ct]); }
function open(key, buf) { const d = crypto.createDecipheriv('aes-256-gcm', key, buf.subarray(0, 12)); d.setAuthTag(buf.subarray(12, 28)); return Buffer.concat([d.update(buf.subarray(28)), d.final()]); }
const cleanCode = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/O/g, '0');
const fromCode = (code, salt) => crypto.pbkdf2Sync(cleanCode(code), salt, ITER, 32, 'sha256');
function newCode() { const b = crypto.randomBytes(20); let s = ''; for (let i = 0; i < 20; i++) s += ABC[b[i] % ABC.length]; return s.match(/.{4}/g).join('-'); }
const check = bk => seal(bk, Buffer.from('sushree-ok')).toString('base64');

function persist() {
  const o = { v: 1, dk: wrap(K.dk), bk: wrap(K.bk), salt: K.salt.toString('base64'), dkRec: seal(K.bk, K.dk).toString('base64'), check: check(K.bk), confirmed: !!K.confirmed };
  if (K.code && !K.confirmed) o.code = wrap(Buffer.from(K.code));
  fs.writeFileSync(KEYS + '.tmp', JSON.stringify(o)); fs.renameSync(KEYS + '.tmp', KEYS);
  if (REC) { try { fs.writeFileSync(REC + '.tmp', JSON.stringify({ v: 1, salt: o.salt, dkRec: o.dkRec, check: o.check })); fs.renameSync(REC + '.tmp', REC); } catch (e) { } }
}
// This laptop lost its keys (for example Windows was reinstalled) but the shop file is still there:
// the recovery key opens the copy of the data key kept next to it.
function recover(code) {
  const r = JSON.parse(fs.readFileSync(REC, 'utf8')), salt = Buffer.from(r.salt, 'base64'), bk = fromCode(code, salt);
  let dk; try { dk = open(bk, Buffer.from(r.dkRec, 'base64')); } catch { throw new Error('That recovery key is not right'); }
  K = { dk, bk, salt, confirmed: true }; NOCREATE = false; persist(); return true;
}
const canRecover = () => !!(REC && fs.existsSync(REC));
function load() {
  if (K) return K;
  if (fs.existsSync(KEYS)) {
    const o = JSON.parse(fs.readFileSync(KEYS, 'utf8'));
    K = { dk: unwrap(o.dk), bk: unwrap(o.bk), salt: Buffer.from(o.salt, 'base64'), confirmed: o.confirmed, dkRec: o.dkRec, chk: o.check };
    if (o.code) K.code = unwrap(o.code).toString();
    return K;
  }
  if (NOCREATE) throw new Error('This laptop needs the recovery key first');
  const code = newCode(), salt = crypto.randomBytes(16);
  K = { dk: crypto.randomBytes(32), bk: fromCode(code, salt), salt, code, confirmed: false };
  persist(); return K;
}
// Laptop file: "SCE1" + sealed(data key, text)
const isLocked = b => b.length > 4 && b.subarray(0, 4).toString() === 'SCE1';
const lockFile = text => Buffer.concat([Buffer.from('SCE1'), seal(load().dk, Buffer.from(text))]);
function openFile(buf) {
  if (!isLocked(buf)) return buf.toString('utf8'); // older unlocked file
  try { return open(load().dk, buf.subarray(4)).toString('utf8'); }
  catch (e) { // data key lost (e.g. Windows reinstalled): fall back to the recovery copy of it
    if (K.dkRec) { const dk = open(K.bk, Buffer.from(K.dkRec, 'base64')); return open(dk, buf.subarray(4)).toString('utf8'); }
    throw e;
  }
}
// Backup: "SCB1" + flags(1, 1 = gzip) + salt(16) + sealed(recovery key, gzip(text))
function packBackup(text) { const k = load(); return Buffer.concat([Buffer.from('SCB1'), Buffer.from([1]), k.salt, seal(k.bk, zlib.gzipSync(Buffer.from(text)))]); }
const isBackup = b => b.length > 21 && b.subarray(0, 4).toString() === 'SCB1';
function unpackBackup(buf, code) {
  if (isLocked(buf)) return openFile(buf);
  if (!isBackup(buf)) { const t = buf.toString('utf8'); JSON.parse(t); return t; }
  const salt = buf.subarray(5, 21), k = load();
  const key = code ? fromCode(code, salt) : (salt.equals(k.salt) ? k.bk : null);
  if (!key) { const e = new Error('needs recovery key'); e.needCode = true; throw e; }
  let out; try { out = open(key, buf.subarray(21)); } catch (e) { const x = new Error(code ? 'That recovery key is not right' : 'needs recovery key'); x.needCode = true; throw x; }
  return (buf[4] & 1 ? zlib.gunzipSync(out) : out).toString('utf8');
}
// Take over an old shop's recovery key (new laptop, or the home laptop), checked against the online check value.
function adopt(code, saltB64, chk) {
  const salt = Buffer.from(saltB64, 'base64'), bk = fromCode(code, salt);
  if (chk) { try { if (open(bk, Buffer.from(chk, 'base64')).toString() !== 'sushree-ok') throw 0; } catch { throw new Error('That recovery key is not right'); } }
  load(); K.bk = bk; K.salt = salt; K.confirmed = true; delete K.code; persist(); return true;
}
function info() { const k = load(); return { salt: k.salt.toString('base64'), check: check(k.bk), confirmed: !!k.confirmed, code: k.confirmed ? null : k.code || null }; }
function confirm(last) { const k = load(); if (!k.code || cleanCode(k.code).slice(-4) !== cleanCode(last)) return false; k.confirmed = true; delete k.code; persist(); return true; }
const cloudKey = () => load().bk; // the same recovery key locks the online copy end-to-end
const hashPin = s => crypto.pbkdf2Sync(String(s), 'sushree-pin', 20000, 24, 'sha256').toString('hex');
module.exports = { noCreate, setRecoveryFile, recover, canRecover, load, lockFile, openFile, isLocked, packBackup, unpackBackup, adopt, info, confirm, cloudKey, hashPin };
