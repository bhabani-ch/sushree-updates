/* Sushree Ceramics shop software — screens and business rules.
   All data lives in one file on the laptop (Documents\Sushree Ceramics\shop-data.json). */
'use strict';
{
// ---------- small helpers ----------
const $ = s => document.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const dstr = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => dstr(new Date());
const tstr = d => pad(d.getHours()) + ':' + pad(d.getMinutes());
const r2 = n => Math.round(n * 100) / 100;
const inr = (n, dec) => (n < 0 ? '−' : '') + '₹' + Math.abs(n).toLocaleString('en-IN', { maximumFractionDigits: dec ? 2 : 0, minimumFractionDigits: dec ? 2 : 0 });
const niceDate = s => new Date(s + 'T12:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const monthName = m => new Date(m + '-01T12:00').toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
const sum = (a, k) => a.reduce((x, b) => x + (typeof k === 'function' ? k(b) : b[k]), 0);
const API = window.shop || null; let APPVER = 'web';
const reloadApp = () => API && API.reload ? API.reload() : location.reload(); // the installed software blocks page navigation, so it reloads through the main program
// PINs are stored only as a one-way fingerprint (never the PIN itself) when running as installed software.
const HM = new Map(), H = p => { if (!(API && API.hashPin)) return p; const k = (S?.settings?.pinSalt || '') + ':' + p; if (!HM.has(k)) { if (HM.size > 50) HM.clear(); HM.set(k, 'h$' + API.hashPin(k)); } return HM.get(k); };
const pinIs = (stored, p) => !!stored && !!p && (String(stored).startsWith('h$') ? stored === H(p) : stored === p);
function hashPins() {
  if (!API || !API.hashPin || !S || HOME) return;
  const st = S.settings; let ch = false;
  if (!st.pinSalt) { st.pinSalt = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join(''); }
  if (st.ownerPin && !st.ownerPin.startsWith('h$')) { st.ownerPin = H(st.ownerPin); ch = true; }
  for (const s of S.staff) if (s.pin && !s.pin.startsWith('h$')) { s.pin = H(s.pin); ch = true; }
  if (ch) save();
} // null when opened in a plain browser for testing

// ---------- icons (simple line drawings) ----------
const P = {
  home: 'M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z',
  cart: 'M3 4h2l2.4 11.2a1 1 0 001 .8h9.2a1 1 0 001-.8L20 8H6.2M9 20.5a1 1 0 100-2 1 1 0 000 2zm8 0a1 1 0 100-2 1 1 0 000 2z',
  receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3',
  ret: 'M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3',
  clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2',
  box: 'M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8',
  tag: 'M3 12V4a1 1 0 011-1h8l9 9-9 9zM7.5 7.5h.01',
  truck: 'M3 6h11v10H3zM14 9h4l3 3v4h-7M7 19a2 2 0 100-4 2 2 0 000 4zm10 0a2 2 0 100-4 2 2 0 000 4z',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  file: 'M14 3H6a1 1 0 00-1 1v16a1 1 0 001 1h12a1 1 0 001-1V8zM14 3v5h5M9 13h6M9 17h6',
  scale: 'M12 3v18M5 7h14M5 7l-3 7a4 4 0 006 0zM19 7l-3 7a4 4 0 006 0zM8 21h8',
  wallet: 'M3 7a2 2 0 012-2h13v4M3 7v11a2 2 0 002 2h15V9H5a2 2 0 01-2-2zM16 14.5h.01',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  gear: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z',
  lock: 'M6 11h12v10H6zM8 11V7a4 4 0 018 0v4',
  search: 'M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3',
  plus: 'M12 5v14M5 12h14',
  x: 'M6 6l12 12M18 6L6 18',
  check: 'M5 12l5 5L20 7',
  alert: 'M12 9v4M12 17h.01M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z',
  print: 'M6 9V3h12v6M6 18H4a1 1 0 01-1-1v-6a2 2 0 012-2h14a2 2 0 012 2v6a1 1 0 01-1 1h-2M6 14h12v7H6z',
  download: 'M12 3v12M7 10l5 5 5-5M4 21h16',
  cash: 'M2 6h20v12H2zM12 15a3 3 0 100-6 3 3 0 000 6zM6 12h.01M18 12h.01',
  upi: 'M5 3h14v18H5zM10 18h4',
  card: 'M2 5h20v14H2zM2 10h20',
  credit: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v10M9 10h4.5a1.5 1.5 0 010 3H9h5',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0',
  camera: 'M3 7h4l2-3h6l2 3h4v13H3zM12 17a4 4 0 100-8 4 4 0 000 8z',
  edit: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  trash: 'M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3',
  tile: 'M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z',
  sink: 'M3 11h18a6 6 0 01-6 6H9a6 6 0 01-6-6zM12 11V5a2 2 0 014 0M9 21h6M12 17v4',
  cup: 'M4 8h13v6a5 5 0 01-5 5H9a5 5 0 01-5-5zM17 10h1.5a2.5 2.5 0 010 5H17M8 2v3M12 2v3',
  vase: 'M9 3h6M10 3v3c-3 2-5 5-5 9a6 6 0 0014 0c0-4-2-7-5-9V3',
  tool: 'M14.7 6.3a4 4 0 00-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 005.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z',
  folder: 'M3 6a1 1 0 011-1h5l2 2h9a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1z',
  up: 'M12 19V5M5 12l7-7 7 7',
  sun: 'M12 17a5 5 0 100-10 5 5 0 000 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
  moon: 'M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z',
  qr: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM20 14v3M14 20h3M20 20h1',
  glass: 'M6 3h12l-1.5 16a2 2 0 01-2 2h-5a2 2 0 01-2-2zM6.5 8h11',
  plate: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 16a4 4 0 100-8 4 4 0 000 8z',
  pot: 'M4 10h16v6a4 4 0 01-4 4H8a4 4 0 01-4-4zM2 10h20M9 6h6M12 6V4',
  lamp: 'M12 3c-2 3-2 5 0 6 2-1 2-3 0-6zM5 13h14l-2 5H7zM9 21h6M12 18v3',
  spoon: 'M7 3c2 0 3 2 3 4s-1 3-3 3-3-1-3-3 1-4 3-4zM7 10v11M17 3v18M14 3v5a3 3 0 006 0V3',
  bag: 'M5 8h14l-1 13H6zM9 8V6a3 3 0 016 0v2',
  help: 'M12 21a9 9 0 100-18 9 9 0 000 18zM9.5 9a2.5 2.5 0 015 .5c0 1.5-2.5 2-2.5 3.5M12 17h.01'
};
const ic = (n, sz) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"${sz ? ` width="${sz}" height="${sz}"` : ''}><path d="${P[n] || ''}"/></svg>`;
// Categories by material, with HSN code and GST rate. Rates as notified from 22 Sep 2025 (Notification 9/2025-CT(Rate)).
// The owner can change any rate in Settings; every item in that category then follows.
const DEFAULT_CATS = [
  { name: 'Porcelain & bone china', hsn: '6911', gst: 5, icon: 'cup', bg: '#e7ecfb', fg: '#2453d4' },
  { name: 'Ceramic & stoneware', hsn: '6912', gst: 5, icon: 'cup', bg: '#fbefe4', fg: '#b4570f' },
  { name: 'Glassware', hsn: '7013', gst: 18, icon: 'glass', bg: '#e3f3f5', fg: '#0f7c8c' },
  { name: 'Melamine & plastic', hsn: '3924', gst: 18, icon: 'plate', bg: '#f6e9f3', fg: '#9b2c7e' },
  { name: 'Steel utensils', hsn: '7323', gst: 5, icon: 'pot', bg: '#eceef1', fg: '#46505e' },
  { name: 'Brass & copper', hsn: '7418', gst: 5, icon: 'lamp', bg: '#fbf2d9', fg: '#9a6b00' },
  { name: 'Aluminium', hsn: '7615', gst: 5, icon: 'pot', bg: '#eef0f3', fg: '#6b7280' },
  { name: 'Wooden', hsn: '4419', gst: 5, icon: 'spoon', bg: '#f3eadf', fg: '#7c4a1e' },
  { name: 'Spoons, forks & ladles', hsn: '8215', gst: 18, icon: 'spoon', bg: '#eceef1', fg: '#46505e' },
  { name: 'Knives', hsn: '8211', gst: 18, icon: 'tool', bg: '#eceef1', fg: '#46505e' },
  { name: 'Other', hsn: '', gst: 18, icon: 'box', bg: '#eeeeea', fg: '#555b63' }
];
const cats = () => S.settings.cats || DEFAULT_CATS;
const catInfo = c => cats().find(x => x.name === c) || { name: c, hsn: '', gst: 18, icon: 'box', bg: '#eeeeea', fg: '#555b63' };
const catOf = c => { const k = catInfo(c); return [k.icon, k.bg, k.fg]; };
const LOGO_SVG = `<svg width="38" height="38" viewBox="0 0 40 40"><rect width="40" height="40" rx="11" fill="#2453d4"/><path d="M14 9h12M15.5 9v4c-4 2.5-6.5 6-6.5 10.5a11 11 0 0022 0c0-4.5-2.5-8-6.5-10.5V9" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 23.5c3 2 6 2 9 0s6-2 9 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>`;
const logo = (sz = 38) => S?.settings?.logo ? `<img src="${S.settings.logo}" alt="Logo" style="width:${sz}px;height:${sz}px;object-fit:contain;border-radius:10px;background:#fff;flex:none">` : (sz === 38 ? LOGO_SVG : LOGO_SVG.replace('width="38" height="38"', `width="${sz}" height="${sz}"`));

// ---------- data ----------
let S = null;
const blank = () => ({
  ver: 1, items: [], staff: [], sales: [], purchases: [], returns: [], att: [], log: [], expenses: [], closings: [], adjustments: [], vouchers: [], enquiries: [], contacts: [],
  seq: { inv: 1, pur: 1, ret: 1 }, cart: [],
  settings: { cats: DEFAULT_CATS.map(c => ({ ...c })), shop: 'Sushree Ceramics', address: '', phone: '', gstin: '', state: 'Odisha', ownerName: 'Owner', ownerPin: '', maxDisc: 5, capital: 0, cash0: 0, openStock: 0, footer: 'Thank you! Goods once sold can be returned within 7 days with the bill.', website: 'sushree.org', instagram: '', facebook: '', whatsapp: '', email: '' }
});

function lineGross(l) { return l.qty * l.rate * (1 - (l.disc || 0) / 100); }
function calc(lines) {
  let taxable = 0, tax = 0;
  for (const l of lines) { const g = (l.gst ?? item(l.id)?.gst ?? 18) / 100; const gross = lineGross(l); const tv = gross / (1 + g); taxable += tv; tax += gross - tv; }
  return { taxable: r2(taxable), tax: r2(tax), total: r2(taxable + tax) };
}
function mkBill(kind, lines, extra) {
  const key = { INV: 'inv', PUR: 'pur', RET: 'ret' }[kind];
  const no = kind + '-' + String(S.seq[key]++).padStart(5, '0');
  const at = extra.at || new Date();
  lines = lines.map(l => { const it = item(l.id); return { ...l, name: it.name, hsn: it.hsn, gst: it.gst, unit: it.unit }; });
  const b = { no, date: dstr(at), time: tstr(at), lines, ...calc(lines), ...extra };
  if ((kind === 'INV' || kind === 'PUR' || kind === 'RET') && otherState(b.gstin)) b.igst = true; // other state: IGST instead of CGST + SGST
  delete b.at; return b;
}

function sample() {
  const st = blank();
  S = st;
  st.settings.ownerPin = '9999'; st.settings.ownerName = 'Owner'; st.settings.cash0 = 150000;
  st.settings.cats = DEFAULT_CATS.map(c => ({ ...c }));
  st.items = [
    ['8901001', 'Bone china dinner set 32 pcs', 'Porcelain & bone china', 'set', 4850, 3400, 9, 4],
    ['8901002', 'Porcelain coffee mug set of 6', 'Porcelain & bone china', 'set', 690, 430, 28, 10],
    ['8901003', 'Stoneware serving bowl large', 'Ceramic & stoneware', 'pc', 450, 260, 18, 8],
    ['8901004', 'Ceramic quarter plates set of 6', 'Ceramic & stoneware', 'set', 780, 480, 3, 6],
    ['8901005', 'Glass tumbler set of 6', 'Glassware', 'set', 360, 210, 40, 12],
    ['8901006', 'Borosilicate glass bowl 1 L', 'Glassware', 'pc', 520, 330, 14, 6],
    ['8901007', 'Melamine dinner plate', 'Melamine & plastic', 'pc', 120, 62, 96, 30],
    ['8901008', 'Plastic storage container 3 pc', 'Melamine & plastic', 'set', 299, 165, 25, 10],
    ['8901009', 'Steel pressure cooker 5 L', 'Steel utensils', 'pc', 2450, 1780, 6, 3],
    ['8901010', 'Steel thali set 6 pcs', 'Steel utensils', 'set', 1350, 920, 11, 5],
    ['8901011', 'Brass puja diya pair', 'Brass & copper', 'pair', 650, 410, 2, 5],
    ['8901012', 'Copper water bottle 1 L', 'Brass & copper', 'pc', 899, 560, 15, 6],
    ['8901013', 'Aluminium kadhai 2 L', 'Aluminium', 'pc', 540, 360, 12, 5],
    ['8901014', 'Wooden spatula set of 3', 'Wooden', 'set', 249, 120, 30, 10],
    ['8901015', 'Steel spoon set of 12', 'Spoons, forks & ladles', 'set', 399, 230, 22, 8]
  ].map(a => { const k = catInfo(a[2]); return { id: a[0], code: a[0], name: a[1], cat: a[2], hsn: k.hsn, gst: k.gst, unit: a[3], price: a[4], cost: a[5], stock: a[6], reorder: a[7], batch: '', sqftPerBox: 0, sample: true }; });
  st.staff = [
    { id: 'S1', sample: true, name: 'Ravi', role: 'Sales', code: 'EMP-001', pin: '1111' },
    { id: 'S2', sample: true, name: 'Priya', role: 'Sales', code: 'EMP-002', pin: '2222' },
    { id: 'S3', sample: true, name: 'Manoj', role: 'Store helper', code: 'EMP-003', pin: '3333' }];
  let r = 7; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  const now = new Date();
  for (let d = 24; d >= 1; d--) {
    const day = new Date(now); day.setDate(now.getDate() - d);
    const n = 2 + Math.floor(rnd() * 5);
    for (let k = 0; k < n; k++) {
      const lines = []; const m = 1 + Math.floor(rnd() * 3);
      for (let j = 0; j < m; j++) {
        const it = st.items[Math.floor(rnd() * st.items.length)];
        if (lines.some(l => l.id === it.id)) continue;
        lines.push({ id: it.id, qty: 1 + Math.floor(rnd() * (it.price < 400 ? 6 : 2)), rate: it.price, disc: rnd() < .2 ? 5 : 0 });
      }
      const t = new Date(day); t.setHours(10 + Math.floor(rnd() * 9), Math.floor(rnd() * 60));
      st.sales.push(mkBill('INV', lines, { customer: k === 0 && d % 5 === 0 ? 'Hotel Sample Inn' : 'Walk-in customer', phone: '', gstin: k === 0 && d % 5 === 0 ? '21ABCDE1234F1Z5' : '', mode: ['UPI', 'Cash', 'UPI', 'Card', 'Cash'][Math.floor(rnd() * 5)], by: st.staff[Math.floor(rnd() * 2)].name, at: t }));
    }
    for (const s of st.staff) if (rnd() < .88) {
      const a = new Date(day); a.setHours(9, 40 + Math.floor(rnd() * 30)); const b = new Date(day); b.setHours(20, 5 + Math.floor(rnd() * 40));
      const lo = new Date(day); lo.setHours(13, 30 + Math.floor(rnd() * 20)); const li = new Date(lo); li.setMinutes(lo.getMinutes() + 35 + Math.floor(rnd() * 40));
      st.att.push({ staff: s.id, date: dstr(day), in: tstr(a), lunchOut: tstr(lo), lunchIn: tstr(li), out: tstr(b), pics: {}, face: {} });
    }
  }
  const pd = new Date(now); pd.setDate(now.getDate() - 20);
  st.purchases.push(mkBill('PUR', st.items.slice(0, 8).map(it => ({ id: it.id, qty: it.price < 600 ? 40 : 8, rate: r2(it.cost), disc: 0 })), { supplier: 'Sample Crockery Traders', gstin: '21AAACS1234Q1Z2', invNo: 'ST/26/0912', paid: true, by: 'Owner', at: pd }));
  st.expenses.push({ date: dstr(pd), head: 'Shop rent', amount: 25000, mode: 'Bank' }, { date: dstr(pd), head: 'Electricity', amount: 3200, mode: 'UPI' });
  const q = {}; st.sales.forEach(b => b.lines.forEach(l => q[l.id] = (q[l.id] || 0) + l.qty)); st.purchases.forEach(b => b.lines.forEach(l => q[l.id] = (q[l.id] || 0) - l.qty));
  st.settings.openStock = r2(st.items.reduce((x, i) => x + (i.stock + (q[i.id] || 0)) * i.cost / (1 + i.gst / 100), 0));
  st.settings.capital = r2(st.settings.cash0 + st.settings.openStock);
  st.sample = true;
  st.log.push({ t: new Date().toISOString(), u: 'System', m: 'Practice data loaded' });
  return st;
}

let saveTimer = null, saving = false;
function save() { if (HOME) return; clearTimeout(saveTimer); saveTimer = setTimeout(flush, 250); cloudSoon(); }
async function flush() {
  if (HOME) return;
  const text = JSON.stringify(S);
  try { saving = true; if (API) await API.save(text); else localStorage.setItem('sushree-shop', text); }
  catch (e) { toast('Could not save. Please check the laptop storage.', 'bad'); }
  finally { saving = false; }
}
function log(m) { S.log.unshift({ t: new Date().toISOString(), u: user ? user.name : 'System', m }); if (S.log.length > 5000) S.log.length = 5000; save(); }

const item = id => S.items.find(i => i.id === id || i.code === id);
const low = () => S.items.filter(i => i.stock <= i.reorder);
const salesOn = d => S.sales.filter(s => s.date === d);
const retOn = d => S.returns.filter(s => s.date === d);

// ---------- UI plumbing ----------
let user = null, view = 'dash';
function toast(m, kind) {
  const d = document.createElement('div'); d.className = 'toast ' + (kind || '');
  d.innerHTML = ic(kind === 'bad' ? 'alert' : 'check') + '<span></span>'; d.querySelector('span').textContent = m;
  $('#toasts').append(d); setTimeout(() => d.remove(), 3200);
}
function modal({ title, body, foot, wide, onOpen }) {
  $('#pop').innerHTML = `<div class="modal"><div class="box ${wide ? 'wide' : ''}"><div class="mh"><h2>${title}</h2><button class="btn ghost s" data-close aria-label="Close">${ic('x')}</button></div><div class="mb">${body}</div>${foot ? `<div class="mf">${foot}</div>` : ''}</div></div>`;
  $$('[data-close]', $('#pop')).forEach(b => b.onclick = closeModal);
  $('#pop .modal').onclick = e => { if (e.target.classList.contains('modal')) closeModal(); };
  onOpen && onOpen($('#pop'));
}
function closeModal() { stopCam(); $('#pop').innerHTML = ''; }
function ask(title, text, yes, fn, danger) {
  modal({ title, body: `<p>${text}</p>`, foot: `<button class="btn" data-close>Cancel</button><button class="btn ${danger ? 'danger' : 'pri'}" id="yes">${yes}</button>`, onOpen: p => { p.querySelector('#yes').onclick = () => { closeModal(); fn(); }; $$('[data-close]', p).forEach(b => b.onclick = closeModal); } });
}
function ownerCheck(reason, fn) {
  if (user.role === 'owner') return fn();
  modal({ title: 'Owner approval needed', body: `<p class="mut">${esc(reason)}</p><label class="f">Owner PIN<input class="in" id="op" type="password" inputmode="numeric" autocomplete="off"></label>`,
    foot: `<button class="btn" data-close>Cancel</button><button class="btn pri" id="opok">Approve</button>`,
    onOpen: p => { const go = () => { if (pinIs(S.settings.ownerPin, $('#op').value)) { closeModal(); log('Owner approved: ' + reason); fn(); } else { toast('Wrong owner PIN', 'bad'); } }; $('#opok').onclick = go; $('#op').onkeydown = e => e.key === 'Enter' && go(); $('#op').focus(); } });
}

const NAV = [
  ['Shop floor', [['pos', 'New bill', 'cart', 'all', 'F2'], ['bills', 'Bills', 'receipt', 'all'], ['returns', 'Returns', 'ret', 'all'], ['att', 'Attendance', 'clock', 'all'], ['close', 'Day close', 'wallet', 'all']]],
  ['Owner', [['dash', 'Dashboard', 'home', 'owner'], ['items', 'Items', 'box', 'owner'], ['labels', 'Labels', 'tag', 'owner'], ['quote', 'Budget list', 'bag', 'owner'], ['purchase', 'Purchases', 'truck', 'owner'], ['stock', 'Stock report', 'chart', 'owner'], ['summary', 'Daily summary', 'sun', 'owner'], ['enquiries', 'Enquiries', 'help', 'owner'], ['market', 'Marketing list', 'user', 'owner'], ['cctv', 'CCTV live', 'camera', 'owner']]],
  ['Accounts', [['gst', 'GST files', 'file', 'owner'], ['vouchers', 'Vouchers & day book', 'edit', 'owner'], ['ledgers', 'Ledgers & dues', 'list', 'owner'], ['books', 'Profit & balance sheet', 'scale', 'owner'], ['expenses', 'Expenses', 'wallet', 'owner'], ['audit', 'Activity log', 'list', 'owner'], ['design', 'Bill design', 'receipt', 'owner'], ['online', 'Online and home', 'up', 'owner'], ['settings', 'Settings', 'gear', 'owner']]]
];
const HOME_HIDE = ['pos', 'returns', 'labels', 'purchase', 'design', 'settings', 'close'];
const TITLES = Object.fromEntries(NAV.flatMap(g => g[1]).map(n => [n[0], n[1]]));

function render() {
  stopCam(); if (view !== 'cctv') try { camStop(); } catch (e) { }
  if (HOME) user = user || { name: S.settings.ownerName || 'Owner', role: 'owner' };
  if (!S.settings.ownerPin) return setup();
  hashPins();
  if (!user) return lock();
  if (user.role === 'staff') return staffShell();
  const allowed = NAV.flatMap(g => g[1]).filter(n => (n[3] === 'all' || user.role === 'owner') && !(HOME && HOME_HIDE.includes(n[0]))).map(n => n[0]);
  if (!allowed.includes(view)) view = allowed[0];
  const L = low().length;
  $('#app').innerHTML = `<div class="shell"><aside class="side">
    <div class="brand">${logo()}<div><b>${esc(S.settings.shop)}</b><small>${HOME ? 'Home view' : S.sample ? 'Practice mode' : 'Shop software'}</small></div></div>
    ${NAV.map(([g, list]) => { const vis = list.filter(n => allowed.includes(n[0])); return vis.length ? `<div class="grp">${g}</div>` + vis.map(n => `<button class="nav ${n[0] === view ? 'on' : ''}" data-v="${n[0]}">${ic(n[2])}<span>${n[1]}</span>${n[0] === 'dash' && L ? `<span class="badge">${L}</span>` : ''}</button>`).join('') : ''; }).join('')}
    <button class="nav" id="tourb" style="margin-top:8px">${ic('help')}<span>Guided tour</span></button>
    <div class="foot"><div class="avatar">${esc(user.name[0] || '?')}</div><div><b>${esc(user.name)}</b><small>${user.role === 'owner' ? 'Owner' : 'Staff'}</small></div>${HOME ? '' : `<button class="lockbtn" id="lockb" title="Lock">${ic('lock', 17)}</button>`}</div>
  </aside><main class="main"><div class="top"><div><h1>${TITLES[view]}</h1><div class="date">${new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div></div><div class="status">${S.sample ? '<span class="tag warn">Practice data, not real</span>' : ''}<span id="cloudst">${cloudLabel()}</span></div></div><div class="page" id="page"></div></main></div>`;
  $$('.nav').forEach(b => b.onclick = () => { view = b.dataset.v; render(); });
  if ($('#lockb')) $('#lockb').onclick = () => { log('Locked the screen'); user = null; render(); };
  $('#tourb').onclick = () => tour(0);
  if (user.role === 'owner' && !S.settings.tourDone && !$('#tour')) setTimeout(() => tour(0), 600);
  else if (user.role === 'owner' && !HOME) setTimeout(() => recoveryKeyPrompt(), 900);
  if (view === 'pos') $('.top').style.display = 'none';
  V[view]();
}


// ---------- guided tour ----------
const TOUR = [
  [null, 'Welcome to your shop software', 'This short tour shows what each part does. Click Next to continue, or Close to stop. You can start it again any time from “Guided tour” at the bottom of the menu.'],
  ['[data-v=dash]', 'Dashboard', 'Your daily summary: today’s sales, items running low, top sellers and recent activity. Check it every evening.'],
  ['[data-v=pos]', 'New bill', 'Staff make bills here. Scan a barcode, tap a product, or use the camera. Press F2 from anywhere to jump here, and F9 to save the bill.'],
  ['[data-v=bills]', 'Bills', 'Every bill ever made. Search by bill number, customer or phone, open it and reprint it. Mark credit bills as paid here.'],
  ['[data-v=returns]', 'Returns', 'Type the bill number and choose what came back. Stock goes back on the shelf and a credit note is made. Big returns need your PIN.'],
  ['[data-v=att]', 'Attendance', 'Staff scan the QR on their ID card when they arrive and leave. The time comes from the laptop, so nobody can change it.'],
  ['[data-v=close]', 'Day close', 'At closing time staff count the cash. The software compares it with the bills and records any shortage.'],
  ['[data-v=items]', 'Items', 'Add your products, prices and photos. Choosing a category fills the HSN code and GST rate for you.'],
  ['[data-v=labels]', 'Labels', 'Print barcode stickers for your products, so billing is one scan.'],
  ['[data-v=quote]', 'Budget list', 'When someone has a budget, such as ₹40,000 or ₹70,000, enter it here. The software picks items and quantities that fit, and you can save it as Excel or print it as a quotation.'],
  ['[data-v=purchase]', 'Purchases', 'Enter supplier bills with a photo of the bill. Stock and cost prices update automatically.'],
  ['[data-v=stock]', 'Stock report', 'What to re-order and how much, how many days your stock will last, and which items are not selling.'],
  ['[data-v=gst]', 'GST files', 'One Excel file per month for your CA: sales, B2B bills, HSN summary, returns and purchases.'],
  ['[data-v=books]', 'Profit & balance sheet', 'Built automatically from bills, purchases and expenses, for your ITR. Fill the starting figures once.'],
  ['[data-v=expenses]', 'Expenses', 'Rent, salary, electricity and other costs, so your profit figure is correct.'],
  ['[data-v=audit]', 'Activity log', 'Every action by every person, with the time. Nobody can edit or delete it.'],
  ['[data-v=design]', 'Bill design', 'Make the bill your own: A4, A5, POS roll or mini roll, your logo, address, colours, UPI QR, bank details and terms. You see the bill change as you type.'],
  ['[data-v=settings]', 'Settings', 'Shop details, staff and their PINs, categories with GST rates, and pen drive backup.'],
  ['#lockb', 'Lock the screen', 'Lock whenever you step away. Staff open it with their own PIN and only see the shop floor screens.']
];
function tour(i = 0) {
  const steps = TOUR.filter(t => !t[0] || document.querySelector(t[0]));
  const end = () => { $('#tour')?.remove(); if (!S.settings.tourDone) { S.settings.tourDone = true; save(); } };
  if (i >= steps.length) return end();
  const [sel, title, text] = steps[i];
  $('#tour')?.remove();
  const el = sel && document.querySelector(sel);
  const d = document.createElement('div'); d.id = 'tour';
  let ring = '', pos = 'left:50%;top:50%;transform:translate(-50%,-50%)';
  if (el) { el.scrollIntoView({ block: 'nearest' }); const r = el.getBoundingClientRect(); ring = `<div style="position:fixed;left:${r.left - 4}px;top:${r.top - 4}px;width:${r.width + 8}px;height:${r.height + 8}px;border-radius:12px;box-shadow:0 0 0 3px #fff,0 0 0 9999px rgba(10,12,16,.55);pointer-events:none"></div>`; pos = `left:${Math.min(r.right + 18, innerWidth - 380)}px;top:${Math.max(12, Math.min(r.top - 20, innerHeight - 240))}px`; }
  d.innerHTML = `${el ? ring : '<div style="position:fixed;inset:0;background:rgba(10,12,16,.55)"></div>'}<div style="position:fixed;${pos};width:360px;background:#fff;border-radius:16px;padding:18px 20px;box-shadow:0 20px 60px rgba(0,0,0,.3)"><div class="mut sm">Step ${i + 1} of ${steps.length}</div><h2 style="margin:4px 0 6px">${title}</h2><p style="margin:0 0 14px">${text}</p><div class="row">${i ? '<button class="btn s" id="tb">Back</button>' : ''}<span class="sp"></span><button class="btn s" id="tc">Close</button><button class="btn pri s" id="tn">${i === steps.length - 1 ? 'Finish' : 'Next'}</button></div></div>`;
  d.style.cssText = 'position:fixed;inset:0;z-index:70';
  document.body.append(d);
  $('#tn').onclick = () => tour(i + 1); $('#tc').onclick = end; if ($('#tb')) $('#tb').onclick = () => tour(i - 1);
  $('#tn').focus();
}

// ---------- first-time setup ----------
function setup() {
  let step = setup.step || 0;
  const st = S.settings;
  const steps = [
    () => `<h1>Welcome to your shop software</h1><p class="mut">Let's set it up. This takes two minutes and you can change everything later in Settings.</p>
      <div class="card" style="margin-top:18px"><div class="form" style="grid-template-columns:1fr 1fr">
      <label class="f">Shop name<input class="in" id="s_shop" value="${esc(st.shop)}"></label>
      <label class="f">Your name<input class="in" id="s_owner" value="${esc(st.ownerName === 'Owner' ? '' : st.ownerName)}" placeholder="Owner"></label>
      <label class="f">Shop phone<input class="in" id="s_phone" value="${esc(st.phone)}"></label>
      <label class="f">GSTIN (if you have it)<input class="in" id="s_gstin" value="${esc(st.gstin)}"></label>
      <label class="f" style="grid-column:1/-1">Shop address (prints on bills)<input class="in" id="s_addr" value="${esc(st.address)}"></label>
      <label class="f">State<input class="in" id="s_state" value="${esc(st.state)}"></label></div></div>
      <button class="btn ghost" id="go_home" style="margin-top:14px">${ic('up')} Home laptop, or a new laptop for the shop: connect to my shop online</button>`,
    () => `<h1>Choose your owner PIN</h1><p class="mut">Only this PIN can see reports, change prices, approve big discounts and download files. Keep it secret from staff.</p>
      <div class="card" style="margin-top:18px"><div class="form" style="grid-template-columns:1fr 1fr"><label class="f">New PIN (4 to 6 digits)<input class="in" id="p1" type="password" inputmode="numeric" maxlength="6"></label><label class="f">Type it again<input class="in" id="p2" type="password" inputmode="numeric" maxlength="6"></label></div></div>`,
    () => `<h1>How do you want to start?</h1><p class="mut">Practice mode fills the shop with sample items, bills and staff so you can try everything. When you are ready to open, go to Settings and choose “Start real shop”.</p>
      <div class="grid g2" style="margin-top:18px"><button class="card" id="go_sample" style="text-align:left;cursor:pointer"><h2>Practice with sample data</h2><p class="mut">Best for testing and training your staff.</p></button>
      <button class="card" id="go_empty" style="text-align:left;cursor:pointer"><h2>Start empty</h2><p class="mut">Add your own items and staff from the beginning.</p></button></div>`];
  $('#app').innerHTML = `<div style="height:100vh;overflow:auto"><div class="setup"><div class="row" style="margin-bottom:22px">${logo()}<b>Sushree Ceramics</b></div><div class="steps">${steps.map((_, i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>${steps[step]()}
    <div class="row" style="margin-top:20px">${step ? '<button class="btn" id="back">Back</button>' : ''}<span class="sp"></span>${step < 2 ? '<button class="btn pri big" id="next">Continue</button>' : ''}</div></div></div>`;
  if ($('#back')) $('#back').onclick = () => { setup.step = step - 1; setup(); };
  if (step === 0) $('#next').onclick = () => { Object.assign(st, { shop: $('#s_shop').value.trim() || 'Sushree Ceramics', ownerName: $('#s_owner').value.trim() || 'Owner', phone: $('#s_phone').value.trim(), gstin: $('#s_gstin').value.trim().toUpperCase(), address: $('#s_addr').value.trim(), state: $('#s_state').value.trim() || 'Odisha' }); setup.step = 1; setup(); };
  if ($('#go_home')) $('#go_home').onclick = () => { CLOUD = { ...(CLOUD || {}), mode: 'home' }; $('#app').innerHTML = `<div style="height:100vh;overflow:auto"><div class="setup" style="max-width:1100px"><div class="row" style="margin-bottom:22px">${logo()}<b>Connect your home laptop</b><span class="sp"></span><button class="btn" id="hb">Back</button></div><div id="onl"></div></div></div>`; $('#hb').onclick = () => setup(); drawOnline(); };
  if (step === 1) { $('#p1').focus(); $('#next').onclick = () => { const a = $('#p1').value, b = $('#p2').value; if (!/^\d{4,6}$/.test(a)) return toast('Use 4 to 6 digits', 'bad'); if (a !== b) return toast('The two PINs do not match', 'bad'); setup.pin = a; setup.step = 2; setup(); }; }
  if (step === 2) {
    const finish = withSample => { const keep = { ...st, ownerPin: setup.pin }; S = withSample ? sample() : blank(); Object.assign(S.settings, withSample ? { ...keep, cash0: S.settings.cash0, capital: S.settings.capital, openStock: S.settings.openStock } : keep); log('Shop set up'); save(); user = { role: 'owner', name: S.settings.ownerName, id: 'O' }; view = 'dash'; render(); toast(withSample ? 'Practice data loaded. Try making a bill!' : 'Ready. Start by adding items.'); };
    $('#go_sample').onclick = () => finish(true); $('#go_empty').onclick = () => finish(false);
  }
}

// ---------- lock screen ----------
function lock() {
  let pin = '';
  $('#app').innerHTML = `<div class="lock"><div class="art">${tilePattern()}<div style="position:relative;margin-bottom:auto">${logo(72)}</div><h1>${esc(S.settings.shop)}</h1><p>Billing, stock, GST and attendance. Works without internet. Every action is recorded.</p></div>
   <div class="pad"><div class="pinbox"><button class="btn big" id="lattend" style="width:100%;margin-bottom:22px;background:#0f7c8c;border-color:#0f7c8c;color:#fff">${ic('clock')} Mark attendance</button><h2>Enter your PIN</h2><p class="mut sm">Staff and owner each have their own PIN.</p><div class="pins" id="pins"></div>
   <div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, '⌫'].map(k => `<button data-k="${k}">${k}</button>`).join('')}</div>
   <button class="btn pri big" id="enter" style="width:100%;margin-top:12px">Open</button>
   ${S.sample && S.staff.some(s => s.sample) ? '<p class="mut sm" style="margin-top:14px">Practice PINs: staff 1111 or 2222</p>' : ''}</div></div></div>`;
  const draw = () => $('#pins').innerHTML = Array.from({ length: Math.max(4, pin.length) }, (_, i) => `<i class="${i < pin.length ? 'f' : ''}"></i>`).join('');
  const tryPin = () => {
    if (pinIs(S.settings.ownerPin, pin)) { user = { role: 'owner', name: S.settings.ownerName, id: 'O' }; view = 'dash'; }
    else { const s = S.staff.find(s => !s.left && pinIs(s.pin, pin)); if (!s) { $('.pinbox').classList.remove('shake'); void $('.pinbox').offsetWidth; $('.pinbox').classList.add('shake'); pin = ''; draw(); return; } user = { role: 'staff', name: s.name, id: s.id }; view = 'home'; }
    log('Opened the software'); render();
  };
  const press = k => { if (k === 'C') pin = ''; else if (k === '⌫') pin = pin.slice(0, -1); else if (pin.length < 6) pin += k; draw(); if (pin.length >= 4) { const h = H(pin); if (S.settings.ownerPin === h || S.settings.ownerPin === pin || S.staff.some(s => !s.left && (s.pin === h || s.pin === pin))) tryPin(); }  };
  $$('[data-k]').forEach(b => b.onclick = () => press(b.dataset.k));
  $('#enter').onclick = tryPin;
  $('#lattend').onclick = () => { lock.keys = null; attKiosk($('#app'), lock); };
  lock.keys = e => { if (user) return; if (/^\d$/.test(e.key) || e.key === 'Backspace' || e.key === 'Enter') e.preventDefault(); if (/^\d$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('⌫'); else if (e.key === 'Enter') tryPin(); };
  draw();
}
function tilePattern() {
  let s = '<svg class="pat" viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice"><defs><pattern id="tp" width="100" height="100" patternUnits="userSpaceOnUse"><rect width="100" height="100" fill="#14171c"/><rect x="2" y="2" width="96" height="96" rx="4" fill="#172449"/><path d="M50 12c8 14 24 30 38 38-14 8-30 24-38 38-8-14-24-30-38-38 14-8 30-24 38-38z" fill="none" stroke="#2c4fb8" stroke-width="1.6"/><circle cx="50" cy="50" r="9" fill="none" stroke="#5679e6" stroke-width="1.6"/><path d="M2 2q24 6 24 24M98 2q-24 6-24 24M2 98q24-6 24-24M98 98q-24-6-24-24" fill="none" stroke="#24408f" stroke-width="1.4"/></pattern><linearGradient id="fd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14171c" stop-opacity=".2"/><stop offset=".45" stop-color="#14171c" stop-opacity=".1"/><stop offset="1" stop-color="#14171c"/></linearGradient></defs><rect width="600" height="800" fill="url(#tp)"/><rect width="600" height="800" fill="url(#fd)"/></svg>';
  return s;
}

// ---------- screens ----------
const V = {};

V.dash = () => {
  setTimeout(() => { const r = hdReminder(); if (r && $('#page') && !$('.hdrem')) $('#page').insertAdjacentHTML('afterbegin', r); }, 0);
  const t = today(), ts = salesOn(t), tr = retOn(t);
  const d30 = new Date(); d30.setDate(d30.getDate() - 30); const sd = dstr(d30);
  const d60 = new Date(); d60.setDate(d60.getDate() - 60); const pd = dstr(d60);
  const s30 = sum(S.sales.filter(s => s.date >= sd), 'total'), p30 = sum(S.sales.filter(s => s.date >= pd && s.date < sd), 'total');
  const val = {}; S.sales.filter(s => s.date >= sd).forEach(s => s.lines.forEach(l => val[l.id] = (val[l.id] || 0) + lineGross(l)));
  const top = Object.entries(val).sort((a, b) => b[1] - a[1]).slice(0, 6), mx = top[0]?.[1] || 1;
  const days = []; for (let i = 13; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(dstr(d)); }
  const dv = days.map(d => sum(salesOn(d), 'total')), dm = Math.max(...dv, 1);
  const present = S.att.filter(a => a.date === t).length, active = S.staff.filter(s => !s.left).length;
  const stockVal = sum(S.items, i => i.stock * i.cost);
  const margin30 = sum(S.sales.filter(s => s.date >= sd), b => sum(b.lines, l => lineGross(l) / (1 + l.gst / 100) - l.qty * (item(l.id)?.cost || 0) / (1 + l.gst / 100)));
  const L = low();
  const slow = S.items.filter(i => !val[i.id] && i.stock > 0);
  const net = sum(ts, 'total') - sum(tr, 'total');
  const modes = {}; ts.forEach(b => modes[b.mode] = (modes[b.mode] || 0) + b.total);
  $('#page').innerHTML = `
  <div class="kpis">
    <div class="kpi hi"><div class="l">${ic('cart', 16)} Net sales today</div><div class="v">${inr(net)}</div><div class="s">${ts.length} bills${tr.length ? ` · ${tr.length} returns` : ''}${Object.keys(modes).length ? ' · ' + Object.entries(modes).map(([m, v]) => `${m} ${inr(v)}`).join(', ') : ''}</div></div>
    <div class="kpi"><div class="l">${ic('chart', 16)} Last 30 days</div><div class="v">${inr(s30)}</div><div class="s">${p30 ? `<span style="color:${s30 >= p30 ? 'var(--ok)' : 'var(--bad)'}">${s30 >= p30 ? '▲' : '▼'} ${Math.abs(Math.round((s30 - p30) / p30 * 100))}%</span> vs the 30 days before` : 'incl. GST'}</div></div>
    <div class="kpi"><div class="l">${ic('scale', 16)} Profit margin, 30 days</div><div class="v">${inr(margin30)}</div><div class="s">before rent, salaries and other costs</div></div>
    <div class="kpi"><div class="l">${ic('box', 16)} Stock value</div><div class="v">${inr(stockVal)}</div><div class="s">${S.items.length} items at cost</div></div>
    <div class="kpi"><div class="l">${ic('user', 16)} Staff present</div><div class="v">${present}<span class="mut" style="font-size:18px"> / ${active}</span></div><div class="s">by ID card scan</div></div>
  </div>
  <div class="grid g21" style="margin-top:18px">
    <div class="card"><div class="hd"><h2>Daily sales, last 2 weeks</h2><span class="mut sm">Best day ${inr(dm)}</span></div>
      <div class="bars">${days.map((d, i) => `<div class="b ${d === t ? 'today' : ''}" title="${niceDate(d)}: ${inr(dv[i])}"><i style="height:${Math.max(2, dv[i] / dm * 100)}%"></i><span>${+d.slice(8)}</span></div>`).join('')}</div></div>
    <div class="card"><div class="hd"><h2>Needs your attention</h2><span class="tag ${L.length ? 'bad' : 'ok'}">${L.length ? L.length + ' to order' : 'All good'}</span></div>
      ${L.slice(0, 5).map(i => `<div class="alertrow"><div class="ic" style="background:var(--bad2);color:var(--bad)">${ic('alert')}</div><div class="sp"><b>${esc(i.name)}</b><div class="mut sm">Only ${i.stock} ${esc(i.unit)} left. Re-order at ${i.reorder}.</div></div></div>`).join('')}
      ${slow.slice(0, 3).map(i => `<div class="alertrow"><div class="ic" style="background:var(--warn2);color:var(--warn)">${ic('clock')}</div><div class="sp"><b>${esc(i.name)}</b><div class="mut sm">No sale in 30 days. ${i.stock} ${esc(i.unit)} worth ${inr(i.stock * i.cost)} sitting idle.</div></div></div>`).join('')}
      ${!L.length && !slow.length ? '<div class="empty">Nothing needs attention right now.</div>' : ''}</div>
  </div>
  <div class="grid g2" style="margin-top:18px">
    <div class="card"><div class="hd"><h2>Top sellers, last 30 days</h2><span class="mut sm">by sales value</span></div>
      ${top.map(([id, v]) => `<div class="hb"><span>${esc(item(id)?.name || id)}</span><div class="t"><i style="width:${v / mx * 100}%"></i></div><span class="r">${inr(v)}</span></div>`).join('') || '<div class="empty">No sales yet.</div>'}</div>
    <div class="card"><div class="hd"><h2>Recent activity</h2><button class="btn s" id="seelog">See all</button></div>
      <table class="tbl"><tbody>${S.log.slice(0, 8).map(l => `<tr><td class="mut sm" style="white-space:nowrap">${esc(new Date(l.t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))}</td><td><b>${esc(l.u)}</b> ${esc(l.m)}</td></tr>`).join('')}</tbody></table></div>
  </div>`;
  $('#seelog').onclick = () => { view = 'audit'; render(); };
};

// ----- POS -----
let posCat = 'All', payMode = 'Cash', cust = { name: '', phone: '', gstin: '', optIn: false };
V.pos = () => {
  const c = calc(S.cart);
  const cats = ['All', ...new Set(S.items.map(i => i.cat))];
  const list = S.items.filter(i => posCat === 'All' || i.cat === posCat);
  const units = sum(S.cart, 'qty');
  $('#page').innerHTML = `<div class="pos"><div class="left">
    <div class="row"><div class="search sp">${ic('search')}<input class="in" id="scan" placeholder="Scan barcode or type item name, then press Enter" autocomplete="off"></div><button class="btn big" id="camsell" title="Identify by camera (F4)">${ic('camera')} Camera <span class="kbd">F4</span></button></div>
    <div class="cats">${cats.map(c => `<button class="chip ${c === posCat ? 'on' : ''}" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>
    <div class="prods">${list.map(i => { const [icn, bg, fg] = catOf(i.cat); return `<button class="prod" data-add="${esc(i.id)}"><div class="sw" style="background:${bg};color:${fg}">${i.photos?.[0] ? `<img src="${i.photos[0].img}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:9px">` : ic(icn)}</div><b>${esc(i.name)}</b><div class="pr"><strong>${inr(i.price)}</strong><span class="tag ${i.stock <= 0 ? 'bad' : i.stock <= i.reorder ? 'warn' : ''}">${i.stock} ${esc(i.unit)}</span></div></button>`; }).join('') || '<div class="empty">No items yet. The owner can add them under Items.</div>'}</div>
  </div>
  <div class="cart"><div class="ch"><div><h2>Current bill</h2><span class="mut sm">${S.cart.length} items · ${units} units</span></div>${S.cart.length ? `<button class="btn s" id="clr">${ic('trash')} Clear</button>` : ''}</div>
    <div class="lines">${S.cart.map((l, i) => { const it = item(l.id); return `<div class="cl"><div><div class="nm">${esc(it.name)}</div><div class="mut sm">${inr(l.rate)} / ${esc(it.unit)}${it.sqftPerBox ? ` · ${r2(l.qty * it.sqftPerBox)} sq ft` : ''}</div></div><div class="amt">${inr(lineGross(l))}</div>
      <div class="ctl"><div class="qty"><button data-m="${i}" aria-label="Less">−</button><input data-q="${i}" value="${l.qty}" inputmode="numeric"><button data-p="${i}" aria-label="More">+</button></div>Disc %<input class="d" data-d="${i}" value="${l.disc}" inputmode="decimal">${it.sqftPerBox ? `<button class="btn s" data-sq="${i}">Sq ft</button>` : ''}<span class="sp"></span><button class="btn ghost s" data-x="${i}" aria-label="Remove">${ic('x')}</button></div></div>`; }).join('') || `<div class="empty">${ic('cart', 40)}<p>Scan or tap an item to start the bill.</p></div>`}</div>
    <div class="cf">
      <div class="row sm mut"><span>Taxable ${inr(c.taxable, 1)}</span><span class="sp"></span><span>CGST ${inr(c.tax / 2, 1)} · SGST ${inr(c.tax / 2, 1)}</span></div>
      <div class="tot"><span class="mut">Total</span><span class="big">${inr(c.total)}</span></div>
      <div class="pay">${[['Cash', 'cash'], ['UPI', 'upi'], ['Card', 'card'], ['Credit', 'credit']].map(([m, i]) => `<button data-pay="${m}" class="${payMode === m ? 'on' : ''}">${ic(i)}${m}</button>`).join('')}</div>
      <button class="btn" id="custb">${ic('user')} ${cust.name ? esc(cust.name) + (cust.gstin ? ' · GST bill' : '') : 'Add customer (optional)'}</button>
      <button class="btn pri big" id="pay" ${S.cart.length ? '' : 'disabled'}>${ic('check')} Save & print bill <span class="kbd" style="background:none;color:#dfe6fb;border-color:#5f80e0">F9</span></button>
    </div></div></div>`;
  const add = it => { if (!it) return toast('No item with that code', 'bad'); const ex = S.cart.find(l => l.id === it.id); ex ? ex.qty++ : S.cart.push({ id: it.id, qty: 1, rate: it.price, disc: 0 }); save(); V.pos(); $('#scan').focus(); };
  $('#scan').onkeydown = e => { if (e.key !== 'Enter') return; const v = e.target.value.trim(); if (!v) return; const it = item(v) || S.items.find(i => i.name.toLowerCase().includes(v.toLowerCase())); add(it); };
  $$('[data-add]').forEach(b => b.onclick = () => add(item(b.dataset.add)));
  $$('[data-c]').forEach(b => b.onclick = () => { posCat = b.dataset.c; V.pos(); });
  $$('[data-m]').forEach(b => b.onclick = () => { const l = S.cart[b.dataset.m]; l.qty > 1 ? l.qty-- : S.cart.splice(b.dataset.m, 1); save(); V.pos(); });
  $$('[data-p]').forEach(b => b.onclick = () => { S.cart[b.dataset.p].qty++; save(); V.pos(); });
  $$('[data-q]').forEach(e => e.onchange = () => { S.cart[e.dataset.q].qty = Math.max(1, Math.round(+e.value) || 1); save(); V.pos(); });
  $$('[data-d]').forEach(e => e.onchange = () => {
    const i = e.dataset.d; let d = Math.min(100, Math.max(0, +e.value || 0));
    const apply = v => { S.cart[i].disc = v; save(); V.pos(); };
    if (user.role !== 'owner' && d > S.settings.maxDisc) ownerCheck(`Discount of ${d}% on ${item(S.cart[i].id).name} (staff limit ${S.settings.maxDisc}%)`, () => apply(d)), e.value = S.cart[i].disc;
    else apply(d);
  });
  $$('[data-x]').forEach(b => b.onclick = () => { S.cart.splice(b.dataset.x, 1); save(); V.pos(); });
  $$('[data-sq]').forEach(b => b.onclick = () => { const l = S.cart[b.dataset.sq], it = item(l.id);
    modal({ title: 'Customer needs how many square feet?', body: `<p class="mut">One box of ${esc(it.name)} covers ${it.sqftPerBox} sq ft. We add 5% extra for cutting and breakage.</p><label class="f">Area in square feet<input class="in" id="sqa" inputmode="decimal"></label><p id="sqr" class="mut"></p>`, foot: `<button class="btn" data-close>Cancel</button><button class="btn pri" id="sqok">Use this</button>`,
      onOpen: () => { const f = () => Math.ceil((+$('#sqa').value || 0) * 1.05 / it.sqftPerBox); $('#sqa').oninput = () => $('#sqr').textContent = `${f()} boxes needed`; $('#sqok').onclick = () => { if (f() > 0) { l.qty = f(); save(); closeModal(); V.pos(); } }; $('#sqa').focus(); } }); });
  $$('[data-pay]').forEach(b => b.onclick = () => { payMode = b.dataset.pay; V.pos(); });
  if ($('#clr')) $('#clr').onclick = () => ask('Clear this bill?', 'All items in the current bill will be removed.', 'Clear', () => { S.cart = []; save(); V.pos(); });
  $('#custb').onclick = () => modal({ title: 'Customer details', body: `<div class="form" style="grid-template-columns:1fr 1fr"><label class="f">Name<input class="in" id="cn" value="${esc(cust.name)}"></label><label class="f">Phone<input class="in" id="cp" value="${esc(cust.phone)}" inputmode="tel"></label><label class="f" style="grid-column:1/-1">GSTIN, for a business customer who wants a GST bill<input class="in" id="cg" value="${esc(cust.gstin)}" placeholder="Leave empty for normal customers"></label></div><label class="chk" style="margin-top:8px"><input type="checkbox" id="coy" ${cust.optIn ? 'checked' : ''}> Customer agrees to get offers and new stock news on WhatsApp</label>${payMode === 'Credit' ? '<p class="mut sm">A name and phone are required for credit sales.</p>' : ''}`,
    foot: `<button class="btn" data-close>Cancel</button><button class="btn pri" id="cok">Done</button>`, onOpen: () => { $('#cn').focus(); $('#cok').onclick = () => { const g = $('#cg').value.trim().toUpperCase(); if (g && !/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/.test(g)) return toast('That GSTIN does not look right. It should have 15 characters.', 'bad'); cust = { name: $('#cn').value.trim(), phone: $('#cp').value.trim(), gstin: g, optIn: $('#coy').checked }; closeModal(); V.pos(); }; } });
  $('#pay').onclick = checkout;
  $('#camsell').onclick = () => cameraSell(add);
  V.pos.cam = () => cameraSell(add);
  $('#scan').focus();
  if (photoItems().length) setTimeout(() => visModel().catch(() => {}), 1500);
};
const UPI_APPS = ['Paytm for Business', 'PhonePe Business', 'Google Pay for Business', 'BHIM / bank UPI', 'Other'];
function upiCfg() { const u = S.settings.upi || {}; return { ...u, id: (u.id || S.settings.inv?.upiId || '').trim() }; }
function upiOn() { const u = upiCfg(); return !!(u.on && u.id); }
// Shows a big QR with the exact amount. The customer scans it, the money goes straight to your UPI account.
// Nothing is charged by this software; it only records the payment number if you type it.
function upiGate(total, done) {
  if (!upiOn()) return done({});
  const u = upiCfg(), no = 'INV-' + String(S.seq?.inv || 1).padStart(5, '0');
  const link = `upi://pay?pa=${encodeURIComponent(u.id)}&pn=${encodeURIComponent(S.settings.shop || 'Shop')}&am=${total.toFixed(2)}&cu=INR&tn=${encodeURIComponent(no)}`;
  modal({ title: 'Scan to pay ' + inr(total), body: `<div class="upibox"><div class="upiqr">${qrSvg(link)}</div><div class="upiside"><div class="upiamt">${inr(total)}</div><p class="mut">Customer scans with any UPI app: Paytm, PhonePe, Google Pay, BHIM.</p><p class="sm">Paid to <b>${esc(u.id)}</b>${u.app ? ' · ' + esc(u.app) : ''}</p>
     <p class="snote">Check your ${esc(u.app || 'UPI')} phone or soundbox says the money came in, then press "Money received".</p>
     ${u.askRef ? `<label class="f">Payment number (UTR), optional<input class="in" id="uref" inputmode="numeric" maxlength="22" placeholder="last 4 digits are enough"></label>` : ''}</div></div>`,
    foot: `<button class="btn" id="uno">Not paid</button><button class="btn pri" id="uok">${ic('check')} Money received</button>`,
    onOpen: pp => { pp.querySelector('#uok').onclick = () => { const ref = (pp.querySelector('#uref')?.value || '').replace(/\D/g, ''); closeModal(); done({ upiRef: ref, upiTo: u.id }); }; pp.querySelector('#uno').onclick = () => { closeModal(); toast('Bill not saved. Choose another way to pay.', 'bad'); }; pp.querySelector('#uok').focus(); } });
}
function checkout() {
  if (!S.cart.length) return;
  if (payMode === 'UPI' && upiOn() && !checkout.ok) { const total = calc(S.cart).total; return upiGate(total, x => { checkout.ok = x; checkout(); }); }
  const upx = checkout.ok || {}; checkout.ok = null;
  const short = S.cart.filter(l => item(l.id).stock < l.qty);
  if (short.length) return toast('Not enough stock: ' + short.map(l => item(l.id).name).join(', '), 'bad');
  if (payMode === 'Credit' && (!cust.name || !cust.phone)) return toast('Add customer name and phone for a credit sale', 'bad'), $('#custb').click();
  const b = mkBill('INV', S.cart, { customer: cust.name || 'Walk-in customer', phone: cust.phone, gstin: cust.gstin, mode: payMode, paid: payMode !== 'Credit', by: user.name, ...upx });
  b.lines.forEach(l => { const it = item(l.id); it.stock -= l.qty; l.batch = it.batch || ''; l.cost = it.cost; });
  if (cust.phone && cust.optIn) contactSave({ phone: cust.phone, name: cust.name, optIn: true, src: 'Bill' });
  enqAutoClose(b);
  S.sales.push(b); S.cart = []; cust = { name: '', phone: '', gstin: '', optIn: false }; payMode = 'Cash';
  log(`Bill ${b.no} for ${inr(b.total)} (${b.mode})`);
  const lw = b.lines.map(l => item(l.id)).filter(i => i.stock <= i.reorder);
  if (lw.length) log('Re-order alert: ' + lw.map(i => i.name).join(', '));
  save(); V.pos(); showBill(b, true); if (S.settings.autoPrint !== false && S.settings.printer) printHtml(receiptHtml(b), true, billSize(b));
}
const shortUrl = u => String(u || '').trim().replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/$/, '');
function storeLine() { const st = S.settings; return [['Amazon', st.amazon], ['Flipkart', st.flipkart], ['Meesho', st.meesho], ['IndiaMART', st.indiamart]].filter(x => x[1]).map(([n, u]) => n + ' ' + shortUrl(u)).join(' · '); }
function socialLine() { const st = S.settings; return [st.website, st.instagram && 'Instagram ' + st.instagram, st.facebook && 'Facebook ' + st.facebook, st.whatsapp && 'WhatsApp ' + st.whatsapp, st.email].filter(Boolean).join(' · '); }
// ----- bill design (invoice formats) -----
const INV_DEF = { size: 'pos80', b2bSize: 'a4', style: 'modern', accent: '#2453d4', logoSize: 'm', title: 'TAX INVOICE', tagline: '', upiId: '', bank: '', terms: 'Goods once sold can be returned within 7 days with this bill.\nSubject to local jurisdiction.', sign: 'Authorised signatory',
  show: { logo: true, address: true, phone: true, gstin: true, email: true, socials: true, customer: true, hsn: true, disc: true, gstCol: true, taxSplit: true, taxTable: true, words: true, upiQr: false, bank: false, terms: true, signature: true, servedBy: true, footer: true, stores: true, mapQr: false } };
const SIZES = { a4: 'A4 page', a5: 'A5 (half page)', pos80: 'POS roll 80 mm', mini58: 'Mini roll 58 mm' };
function inv() { const d = S.settings.inv || {}; return { ...INV_DEF, ...d, show: { ...INV_DEF.show, ...(d.show || {}) } }; }
function inWords(n) {
  const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const t = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const two = x => x < 20 ? a[x] : t[Math.floor(x / 10)] + (x % 10 ? ' ' + a[x % 10] : '');
  const three = x => (x >= 100 ? a[Math.floor(x / 100)] + ' Hundred' + (x % 100 ? ' ' : '') : '') + (x % 100 ? two(x % 100) : '');
  const w = x => { if (!x) return 'Zero'; const p = []; const cr = Math.floor(x / 1e7); x %= 1e7; const l = Math.floor(x / 1e5); x %= 1e5; const th = Math.floor(x / 1e3); x %= 1e3;
    if (cr) p.push(w(cr) + ' Crore'); if (l) p.push(two(l) + ' Lakh'); if (th) p.push(two(th) + ' Thousand'); if (x) p.push(three(x)); return p.join(' '); };
  n = Math.abs(n); const r = Math.floor(n), ps = Math.round((n - r) * 100);
  return 'Rupees ' + w(r) + (ps ? ' and ' + two(ps) + ' Paise' : '') + ' Only';
}
function billSize(b, size) { const d = inv(); return size || (b.gstin && d.b2bSize !== 'same' ? d.b2bSize : d.size); }
function receiptHtml(b, title, size) {
  const st = S.settings, d = inv(), sh = d.show, sz = billSize(b, size), isRet = String(b.no).startsWith('RET');
  title = title || (isRet ? 'CREDIT NOTE' : d.title || 'TAX INVOICE');
  const gstOf = l => l.gst ?? item(l.id)?.gst ?? 18, tvOf = l => lineGross(l) / (1 + gstOf(l) / 100);
  const social = sh.socials ? socialLine() : '', stores = sh.stores ? storeLine() : '';
  const mapq = sh.mapQr && st.mapLink ? `<div class="qr mq">${qrSvg(st.mapLink)}<div>Scan to find our shop<br><small>${esc(shortUrl(st.mapLink).slice(0, 40))}</small></div></div>` : '';
  const contact = [sh.phone && st.phone && 'Ph ' + st.phone, sh.email && st.email && !sh.socials && st.email].filter(Boolean).join(' · ');
  const upi = !isRet && sh.upiQr && d.upiId ? `upi://pay?pa=${encodeURIComponent(d.upiId)}&pn=${encodeURIComponent(st.shop)}&am=${b.total.toFixed(2)}&cu=INR&tn=${encodeURIComponent(b.no)}` : '';
  const qr = upi ? `<div class="qr">${qrSvg(upi)}<div>Scan to pay ₹${b.total.toFixed(2)}<br><small>${esc(d.upiId)}</small></div></div>` : '';
  const rates = {}; b.lines.forEach(l => { const g = gstOf(l), r = rates[g] || (rates[g] = { tv: 0, tax: 0 }); r.tv += tvOf(l); r.tax += lineGross(l) - tvOf(l); });
  const logoH = { s: 12, m: 18, l: 26 }[d.logoSize] || 18;
  if (sz === 'pos80' || sz === 'mini58') {
    const w = sz === 'pos80' ? 72 : 48, fs = sz === 'pos80' ? 12 : 10.5;
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>@page{size:${sz === 'pos80' ? 80 : 58}mm auto;margin:${sz === 'pos80' ? 3 : 2}mm}html,body{background:#fff}body{font:${fs}px/1.35 Consolas,'Courier New',monospace;width:${w}mm;margin:0 auto;color:#000}@media screen{body{padding:4mm 0}}h1{font-size:${fs + 4}px;margin:0;text-align:center}.c{text-align:center}hr{border:0;border-top:1px dashed #000;margin:4px 0}table{width:100%;border-collapse:collapse}td{vertical-align:top;padding:1px 0}.r{text-align:right}.big{font-size:${fs + 3}px;font-weight:bold}small{font-size:${fs - 2}px}.qr{text-align:center;margin:6px 0}.qr svg{width:${sz === 'pos80' ? 34 : 28}mm;height:auto;display:block;margin:0 auto 2px}.t{font-weight:bold;text-align:center;letter-spacing:1px}</style></head><body>
  ${sh.logo && st.logo ? `<div class="c"><img src="${st.logo}" style="max-width:${w * .5}mm;max-height:${logoH}mm" alt=""></div>` : ''}<h1>${esc(st.shop)}</h1>${d.tagline ? `<div class="c">${esc(d.tagline)}</div>` : ''}<div class="c">${sh.address && st.address ? esc(st.address) + '<br>' : ''}${contact ? esc(contact) + '<br>' : ''}${sh.gstin && st.gstin ? 'GSTIN ' + esc(st.gstin) : ''}</div><hr>
  <div class="t">${esc(title)}</div>${esc(b.no)}  ${esc(niceDate(b.date))} ${esc(b.time)}${sh.customer ? `<br>${esc(b.customer)}${b.phone ? ' · ' + esc(b.phone) : ''}${b.gstin ? '<br>GSTIN ' + esc(b.gstin) : ''}` : ''}${b.saleNo ? '<br>Against bill ' + esc(b.saleNo) : ''}<hr>
  <table>${b.lines.map(l => `<tr><td colspan="2">${esc(l.name)}</td></tr><tr><td>${l.qty} × ${r2(l.rate)}${sh.disc && l.disc ? ' −' + l.disc + '%' : ''}${sh.hsn ? ` <small>HSN ${esc(l.hsn)}</small>` : ''}${sh.gstCol ? ` <small>${gstOf(l)}%</small>` : ''}</td><td class="r">${r2(lineGross(l)).toFixed(2)}</td></tr>`).join('')}</table><hr>
  <table><tr><td>Items ${b.lines.reduce((s, l) => s + l.qty, 0)}</td><td></td></tr>${(sh.taxSplit && !b.igst) ? `<tr><td>Taxable</td><td class="r">${b.taxable.toFixed(2)}</td></tr><tr><td>CGST</td><td class="r">${(b.tax / 2).toFixed(2)}</td></tr><tr><td>SGST</td><td class="r">${(b.tax / 2).toFixed(2)}</td></tr>` : `<tr><td>${b.igst ? 'IGST' : 'GST'} included</td><td class="r">${b.tax.toFixed(2)}</td></tr>`}<tr class="big"><td>TOTAL</td><td class="r">₹${b.total.toFixed(2)}</td></tr></table>
  ${sh.words ? `<small>${inWords(b.total)}</small>` : ''}${b.mode ? `<div>Paid by ${esc(b.mode)}</div>` : ''}${qr}<hr>${sh.terms && d.terms ? `<small>${esc(d.terms).replace(/\n/g, '<br>')}</small><hr>` : ''}${sh.footer && st.footer ? `<div class="c">${esc(st.footer)}</div>` : ''}${social ? `<div class="c"><small>${esc(social)}</small></div>` : ''}${stores ? `<div class="c"><small>Shop online: ${esc(stores)}</small></div>` : ''}${mapq}${sh.servedBy && b.by ? `<div class="c">Served by ${esc(b.by)}</div>` : ''}</body></html>`;
  }
  const a4 = sz === 'a4', fs = a4 ? 12.5 : 10.5, ac = d.style === 'plain' ? '#000' : (d.accent || '#2453d4'), modern = d.style === 'modern';
  const cols = [['#', 'c'], ['Item', ''], sh.hsn && ['HSN', 'c'], ['Qty', 'r'], ['Rate', 'r'], sh.disc && b.lines.some(l => l.disc) && ['Disc', 'r'], sh.gstCol && ['GST', 'r'], ['Amount', 'r']].filter(Boolean);
  const row = (l, i) => cols.map(([h, c]) => `<td class="${c}">${{ '#': i + 1, Item: esc(l.name), HSN: esc(l.hsn || ''), Qty: l.qty + (l.unit ? ' <small>' + esc(l.unit) + '</small>' : ''), Rate: r2(l.rate).toFixed(2), Disc: l.disc ? l.disc + '%' : '', GST: gstOf(l) + '%', Amount: r2(lineGross(l)).toFixed(2) }[h]}</td>`).join('');
  const shopLines = [sh.address && st.address, contact, sh.gstin && st.gstin && 'GSTIN ' + st.gstin + (st.state ? ' · State ' + st.state : '')].filter(Boolean).map(esc).join('<br>');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>@page{size:${a4 ? 'A4' : 'A5'};margin:${a4 ? 12 : 8}mm}html,body{background:#fff}body{font:${fs}px/1.4 'Segoe UI',Arial,sans-serif;color:#111;margin:0}@media screen{body{padding:${a4 ? 12 : 8}mm}}
  .hd{display:flex;gap:${a4 ? 14 : 10}px;align-items:center;padding:${modern ? (a4 ? '14px 16px' : '10px 12px') : '0 0 10px'};${modern ? `background:${ac};color:#fff;border-radius:6px` : `border-bottom:2px solid ${ac}`}}.hd img{max-height:${logoH}mm;max-width:${logoH * 1.6}mm;${modern ? 'background:#fff;border-radius:4px;padding:2px' : ''}}
  .hd h1{margin:0;font-size:${a4 ? 24 : 18}px;${modern ? '' : `color:${ac}`}}.hd .sub{opacity:.9;font-size:${fs - 1}px}.ttl{margin-left:auto;text-align:right}.ttl b{font-size:${a4 ? 18 : 14}px;letter-spacing:1px;display:block}
  .meta{display:flex;justify-content:space-between;gap:14px;margin:12px 0}.meta div{flex:1}.lab{color:#666;font-size:${fs - 2}px;text-transform:uppercase;letter-spacing:.5px}
  table{width:100%;border-collapse:collapse}th{background:${modern ? ac : '#f1f1f1'};color:${modern ? '#fff' : '#000'};text-align:left;padding:5px 6px;font-size:${fs - 1}px}td{padding:5px 6px;border-bottom:1px solid #ddd;vertical-align:top}.r{text-align:right}.c{text-align:center}small{color:#555}
  .sum{display:flex;gap:16px;margin-top:10px;align-items:flex-start}.sum .l{flex:1}.tot{width:${a4 ? 72 : 62}mm}.tot td{border:0;padding:3px 6px}.tot .g td{font-size:${fs + 3}px;font-weight:bold;border-top:2px solid ${ac};color:${d.style === 'plain' ? '#000' : ac}}
  .tt{margin-top:8px}.tt td,.tt th{font-size:${fs - 2}px;padding:3px 5px}.qr{display:flex;gap:8px;align-items:center;margin-top:8px}.qr svg{width:${a4 ? 30 : 24}mm;height:auto}
  .foot{display:flex;gap:16px;margin-top:16px;align-items:flex-end}.foot .l{flex:1;font-size:${fs - 1.5}px;color:#333}.sig{text-align:center;min-width:48mm}.sig div{border-top:1px solid #000;margin-top:${a4 ? 40 : 28}px;padding-top:3px}.bot{text-align:center;margin-top:14px;color:#444;font-size:${fs - 1}px}</style></head><body>
  <div class="hd">${sh.logo && st.logo ? `<img src="${st.logo}" alt="">` : ''}<div><h1>${esc(st.shop)}</h1>${d.tagline ? `<div class="sub">${esc(d.tagline)}</div>` : ''}<div class="sub">${shopLines}</div></div><div class="ttl"><b>${esc(title)}</b>${esc(b.no)}<br>${esc(niceDate(b.date))} ${esc(b.time)}</div></div>
  <div class="meta">${sh.customer ? `<div><div class="lab">Bill to</div><b>${esc(b.customer)}</b>${b.phone ? '<br>Ph ' + esc(b.phone) : ''}${b.gstin ? '<br>GSTIN ' + esc(b.gstin) : ''}</div>` : '<div></div>'}<div style="text-align:right">${b.saleNo ? `<div class="lab">Against bill</div>${esc(b.saleNo)}<br>` : ''}${b.mode ? `<div class="lab">Payment</div>${esc(b.mode)}` : ''}${st.state ? `<br><span class="lab">Place of supply</span> ${esc(st.state)}` : ''}</div></div>
  <table><thead><tr>${cols.map(([h, c]) => `<th class="${c}">${h}</th>`).join('')}</tr></thead><tbody>${b.lines.map((l, i) => `<tr>${row(l, i)}</tr>`).join('')}</tbody></table>
  <div class="sum"><div class="l">${sh.words ? `<div class="lab">Amount in words</div><b>${inWords(b.total)}</b>` : ''}
   ${sh.taxTable ? `<table class="tt"><tr><th>GST rate</th><th class="r">Taxable</th>${(sh.taxSplit && !b.igst) ? '<th class="r">CGST</th><th class="r">SGST</th>' : (b.igst ? '<th class="r">IGST</th>' : '<th class="r">GST</th>')}</tr>${Object.entries(rates).map(([g, r]) => `<tr><td>${g}%</td><td class="r">${r.tv.toFixed(2)}</td>${(sh.taxSplit && !b.igst) ? `<td class="r">${(r.tax / 2).toFixed(2)}</td><td class="r">${(r.tax / 2).toFixed(2)}</td>` : `<td class="r">${r.tax.toFixed(2)}</td>`}</tr>`).join('')}</table>` : ''}${qr}${mapq}</div>
   <table class="tot"><tr><td>Taxable value</td><td class="r">${b.taxable.toFixed(2)}</td></tr>${(sh.taxSplit && !b.igst) ? `<tr><td>CGST</td><td class="r">${(b.tax / 2).toFixed(2)}</td></tr><tr><td>SGST</td><td class="r">${(b.tax / 2).toFixed(2)}</td></tr>` : `<tr><td>${b.igst ? 'IGST' : 'GST'}</td><td class="r">${b.tax.toFixed(2)}</td></tr>`}<tr class="g"><td>Total</td><td class="r">₹${b.total.toFixed(2)}</td></tr></table></div>
  <div class="foot"><div class="l">${sh.bank && d.bank ? `<div class="lab">Bank details</div>${esc(d.bank).replace(/\n/g, '<br>')}<br><br>` : ''}${sh.terms && d.terms ? `<div class="lab">Terms</div>${esc(d.terms).replace(/\n/g, '<br>')}` : ''}</div>${sh.signature ? `<div class="sig">For ${esc(st.shop)}<div>${esc(d.sign || 'Authorised signatory')}</div></div>` : ''}</div>
  <div class="bot">${sh.footer && st.footer ? esc(st.footer) + '<br>' : ''}${social ? esc(social) + '<br>' : ''}${stores ? 'Shop online: ' + esc(stores) + '<br>' : ''}${sh.servedBy && b.by ? 'Served by ' + esc(b.by) : ''}</div></body></html>`;
}
function billFrame(html, sz, maxW) {
  const pw = { a4: 794, a5: 559, pos80: 302, mini58: 219 }[sz] || 302, k = Math.min(1, (maxW || 520) / pw);
  return `<div class="bframe" style="width:${pw * k}px"><iframe sandbox="allow-same-origin" style="width:${pw}px;transform:scale(${k});transform-origin:0 0" srcdoc="${html.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"></iframe></div>`;
}
function fitFrames(root) { $$('.bframe iframe', root).forEach(f => { const go = () => { try { const h = f.contentDocument.documentElement.scrollHeight, k = f.getBoundingClientRect().width / f.offsetWidth || 1; f.style.height = h + 'px'; f.parentNode.style.height = h * k + 'px'; } catch (e) {} }; f.addEventListener('load', go); setTimeout(go, 60); }); }
function showBill(b, fresh) {
  let sz = billSize(b);
  const draw = () => { $('#bprev').innerHTML = billFrame(receiptHtml(b, null, sz), sz, 560); fitFrames($('#bprev')); };
  modal({ title: fresh ? 'Bill saved' : 'Bill ' + esc(b.no), wide: true, body: `${fresh ? `<div class="row" style="margin-bottom:14px"><span class="tag ok">${ic('check', 14)} ${esc(b.no)}</span><span class="mut">${inr(b.total)} by ${esc(b.mode)}${b.upiRef ? ' · UPI no. ' + esc(b.upiRef) : ''}</span></div>` : ''}<div class="seg" id="bsz" style="margin-bottom:12px">${Object.entries(SIZES).map(([k, v]) => `<button class="${k === sz ? 'on' : ''}" data-sz="${k}">${v}</button>`).join('')}</div><div id="bprev" class="bwrap"></div>`,
    foot: `<button class="btn" data-close>Close</button><button class="btn pri" id="prt">${ic('print')} Print</button>`,
    onOpen: () => { draw(); $$('[data-sz]').forEach(x => x.onclick = () => { sz = x.dataset.sz; $$('[data-sz]').forEach(y => y.classList.toggle('on', y === x)); draw(); }); $('#prt').onclick = () => printHtml(receiptHtml(b, null, sz), false, sz); if (fresh) $('#prt').focus(); } });
}
async function printHtml(html, silent, size) {
  const st = S && S.settings || {}, printer = (size === 'a4' || size === 'a5') ? (st.printerA4 || st.printer || '') : (st.printer || '');
  if (API) { const r = await API.printHtml(html, !!silent, size || '', printer); if (r !== true && r && r !== 'cancelled') toast('Printing failed: ' + r, 'bad'); }
  else { const w = window.open('', '_blank'); if (w) { w.document.write(html); w.print(); } else toast('Printing works in the installed software', 'bad'); }
}
function demoBill() {
  const last = S.sales.slice().reverse().find(b => b.lines.length >= 3) || S.sales[S.sales.length - 1];
  if (last) return { ...last, customer: last.customer === 'Walk-in customer' ? 'Hotel Sample Inn' : last.customer, phone: last.phone || '98xxxxxx10', gstin: last.gstin || '21ABCDE1234F1Z5' };
  const its = S.items.slice(0, 3); return { no: 'INV-00001', date: today(), time: '11:30', customer: 'Sample customer', phone: '98xxxxxx10', gstin: '', mode: 'UPI', by: 'Staff', lines: its.map((i, k) => ({ id: i.id, name: i.name, hsn: i.hsn, gst: i.gst, unit: i.unit, qty: k + 1, rate: i.price, disc: 0 })), ...calc(its.map((i, k) => ({ id: i.id, gst: i.gst, qty: k + 1, rate: i.price, disc: 0 }))) };
}
V.design = () => {
  const st = S.settings, d = inv(); let psz = d.size, logged = false, tm;
  const tog = (k, t) => `<label class="chk"><input type="checkbox" data-sh="${k}" ${d.show[k] ? 'checked' : ''}> ${t}</label>`;
  const sel = (id, v, opts) => `<select class="in" id="${id}">${opts.map(([k, t]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
  $('#page').innerHTML = `<div class="design"><div class="card dform"><h2>Bill design</h2><p class="mut sm">Change anything and the bill on the right changes at once. It saves by itself.</p>
   <div class="form" style="grid-template-columns:1fr 1fr;margin-top:12px">
    <label class="f">Normal bills print on${sel('dsz', d.size, Object.entries(SIZES))}</label><label class="f">Business customers (with GSTIN)${sel('db2b', d.b2bSize, [['same', 'Same as normal bills'], ...Object.entries(SIZES)])}</label>
    <label class="f">Look (A4 and A5)${sel('dst', d.style, [['modern', 'Modern, coloured top'], ['classic', 'Classic, coloured lines'], ['plain', 'Plain black and white']])}</label><label class="f">Colour<input class="in" type="color" id="dac" value="${esc(d.accent)}" style="padding:4px;height:42px"></label>
    <label class="f">Bill heading<input class="in" id="dti" value="${esc(d.title)}"></label><label class="f">Logo size${sel('dls', d.logoSize, [['s', 'Small'], ['m', 'Medium'], ['l', 'Large']])}</label>
   </div><h3 class="dh">Shop details on the bill</h3><div class="form" style="grid-template-columns:1fr 1fr">
    <label class="f">Shop name<input class="in" data-st="shop" value="${esc(st.shop)}"></label><label class="f">Line under the name<input class="in" id="dtg" value="${esc(d.tagline)}" placeholder="Crockery, glassware and kitchenware"></label>
    <label class="f" style="grid-column:1/-1">Address<input class="in" data-st="address" value="${esc(st.address)}"></label>
    <label class="f">Phone<input class="in" data-st="phone" value="${esc(st.phone)}"></label><label class="f">GSTIN<input class="in" data-st="gstin" value="${esc(st.gstin)}"></label>
    <label class="f">Email<input class="in" data-st="email" value="${esc(st.email || '')}"></label><label class="f">Website<input class="in" data-st="website" value="${esc(st.website || '')}"></label>
    <div class="f" style="grid-column:1/-1"><span>Logo</span><div class="row">${logo(44)}<label class="btn s">${ic('folder')} Change logo<input type="file" id="dlogo" accept="image/*" hidden></label><span class="mut sm">Same logo as in Settings.</span></div></div>
   </div><h3 class="dh">Show on the bill</h3><div class="chks">
    ${tog('logo', 'Logo')}${tog('address', 'Address')}${tog('phone', 'Phone')}${tog('gstin', 'Your GSTIN')}${tog('socials', 'Website and social media')}${tog('customer', 'Customer name and phone')}${tog('hsn', 'HSN code')}${tog('gstCol', 'GST % per item')}${tog('disc', 'Discount')}${tog('taxSplit', 'CGST and SGST separately')}${tog('taxTable', 'GST summary by rate (A4/A5)')}${tog('words', 'Amount in words')}${tog('upiQr', 'UPI QR to pay')}${tog('bank', 'Bank details')}${tog('terms', 'Terms')}${tog('signature', 'Signature box (A4/A5)')}${tog('stores', 'Online store links')}${tog('mapQr', 'Map QR (find the shop)')}${tog('servedBy', 'Served by')}${tog('footer', 'Thank-you message')}
   </div><div class="form" style="grid-template-columns:1fr 1fr;margin-top:12px">
    <label class="f">Your UPI ID (for the QR)<input class="in" id="dupi" value="${esc(d.upiId)}" placeholder="sushree@okaxis"></label><label class="f">Signature line<input class="in" id="dsg" value="${esc(d.sign)}"></label>
    <label class="f" style="grid-column:1/-1">Thank-you message<input class="in" data-st="footer" value="${esc(st.footer)}"></label>
    <label class="f">Bank details<textarea class="in" id="dbk" rows="3" placeholder="Bank name, account number, IFSC">${esc(d.bank)}</textarea></label><label class="f">Terms<textarea class="in" id="dtm" rows="3">${esc(d.terms)}</textarea></label>
   </div><div class="row" style="margin-top:14px"><button class="btn" id="drs">Go back to standard design</button><span class="sp"></span><span class="mut sm" id="dsv"></span></div></div>
   <div class="card dprev"><div class="hd"><div class="seg">${Object.entries(SIZES).map(([k, v]) => `<button class="${k === psz ? 'on' : ''}" data-psz="${k}">${v}</button>`).join('')}</div><button class="btn pri" id="dpt">${ic('print')} Print a test bill</button></div><div id="dpv" class="bwrap"></div></div></div>`;
  const prev = () => { $('#dpv').innerHTML = billFrame(receiptHtml(demoBill(), null, psz), psz, Math.min(620, $('#dpv').clientWidth || 560)); fitFrames($('#dpv')); };
  const put = () => {
    const n = inv(); n.size = $('#dsz').value; n.b2bSize = $('#db2b').value; n.style = $('#dst').value; n.accent = $('#dac').value; n.title = $('#dti').value; n.logoSize = $('#dls').value; n.tagline = $('#dtg').value;
    n.upiId = $('#dupi').value.trim(); n.sign = $('#dsg').value; n.bank = $('#dbk').value; n.terms = $('#dtm').value; $$('[data-sh]').forEach(c => n.show[c.dataset.sh] = c.checked);
    $$('[data-st]').forEach(i => st[i.dataset.st] = i.dataset.st === 'gstin' ? i.value.trim().toUpperCase() : i.value);
    if (n.show.upiQr && !n.upiId) $('#dsv').textContent = 'Type your UPI ID to show the QR'; else $('#dsv').textContent = 'Saved';
    st.inv = n; prev(); clearTimeout(tm); tm = setTimeout(() => { if (!logged) { log('Bill design changed'); logged = true; } save(); }, 600);
  };
  $$('.dform input:not([type=file]), .dform select, .dform textarea').forEach(e => { e.oninput = put; e.onchange = put; });
  $$('[data-psz]').forEach(x => x.onclick = () => { psz = x.dataset.psz; $$('[data-psz]').forEach(y => y.classList.toggle('on', y === x)); prev(); });
  $('#dsz').addEventListener('change', () => { psz = $('#dsz').value; $$('[data-psz]').forEach(y => y.classList.toggle('on', y.dataset.psz === psz)); prev(); });
  $('#dpt').onclick = () => printHtml(receiptHtml(demoBill(), null, psz), false, psz);
  $('#drs').onclick = () => ask('Standard design', 'Go back to the standard bill design? Your shop details stay as they are.', 'Yes, reset', () => { delete st.inv; log('Bill design reset'); save(); V.design(); });
  $('#dlogo').onchange = e => { const f = e.target.files[0]; if (!f) return; const img = new Image(), u = URL.createObjectURL(f); img.onload = () => { const k = Math.min(1, 256 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); st.logo = c.toDataURL('image/png'); URL.revokeObjectURL(u); log('Logo changed'); save(); render(); toast('Logo updated'); }; img.src = u; };
  prev();
};


// ---------- product photos and camera recognition ----------
// A small picture-reading engine (MobileNet) runs on the laptop itself, no internet needed.
const VIS = { model: null, loading: null, cache: new Map() };
function visModel() {
  if (VIS.model) return Promise.resolve(VIS.model);
  if (!VIS.loading) VIS.loading = (async () => {
    if (!window.tf) throw new Error('Photo engine missing');
    await tf.ready();
    const m = await tf.loadLayersModel('../lib/mobilenet/model.json');
    const feat = tf.model({ inputs: m.inputs, outputs: m.getLayer('conv_pw_13_relu').output });
    tf.tidy(() => feat.predict(tf.zeros([1, 224, 224, 3])));
    VIS.model = feat; return feat;
  })().catch(e => { VIS.loading = null; throw e; });
  return VIS.loading;
}
async function embed(src) {
  const m = await visModel();
  const out = tf.tidy(() => {
    let t = tf.browser.fromPixels(src).toFloat();
    const [h, w] = t.shape, s = Math.min(h, w);
    t = t.slice([Math.floor((h - s) / 2), Math.floor((w - s) / 2), 0], [s, s, 3]);
    t = tf.image.resizeBilinear(t, [224, 224]).div(127.5).sub(1).expandDims(0);
    const f = m.predict(t).mean([1, 2]).squeeze();
    return f.div(f.norm());
  });
  const arr = Array.from(await out.data()); out.dispose(); return arr;
}
function packEmb(v) { const mx = Math.max(...v.map(Math.abs)) || 1; let s = ''; for (const x of v) s += String.fromCharCode(Math.round(x / mx * 127) & 255); return btoa(s); }
function unpackEmb(b) {
  if (VIS.cache.has(b)) return VIS.cache.get(b);
  const raw = atob(b), a = new Float32Array(raw.length); let n = 0;
  for (let i = 0; i < raw.length; i++) { let c = raw.charCodeAt(i); if (c > 127) c -= 256; a[i] = c; n += c * c; }
  n = Math.sqrt(n) || 1; for (let i = 0; i < a.length; i++) a[i] /= n;
  VIS.cache.set(b, a); return a;
}
function matchItems(v) {
  const out = [];
  for (const it of S.items) { let best = -1; for (const ph of it.photos || []) { if (!ph.emb) continue; const e = unpackEmb(ph.emb); let d = 0; for (let i = 0; i < e.length; i++) d += e[i] * v[i]; if (d > best) best = d; } if (best > -1) out.push({ it, score: best }); }
  return out.sort((a, b) => b.score - a.score).slice(0, 3);
}
const photoItems = () => S.items.filter(i => (i.photos || []).some(p => p.emb));
function frameToCanvas(v, size) { const s = Math.min(v.videoWidth, v.videoHeight), c = document.createElement('canvas'); c.width = c.height = size; c.getContext('2d').drawImage(v, (v.videoWidth - s) / 2, (v.videoHeight - s) / 2, s, s, 0, 0, size, size); return c; }
async function openCam(el) {
  stopCam();
  try { const vc = { width: 640, height: 480 }; if (S.settings.camId) vc.deviceId = { exact: S.settings.camId }; try { camStream = await navigator.mediaDevices.getUserMedia({ video: vc }); } catch (e) { if (!S.settings.camId) throw e; camStream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } }); } }
  catch (e) { toast('Camera not available. Check that no other app is using it.', 'bad'); return null; }
  el.innerHTML = '<video class="cam" autoplay playsinline muted></video>';
  const v = el.querySelector('video'); v.srcObject = camStream;
  await new Promise(r => v.onloadeddata = r); return v;
}
function fileToCanvas(f, size) { return new Promise((res, rej) => { const img = new Image(), u = URL.createObjectURL(f); img.onload = () => { const s = Math.min(img.width, img.height), c = document.createElement('canvas'); c.width = c.height = size; c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size); URL.revokeObjectURL(u); res(c); }; img.onerror = rej; img.src = u; }); }

function photoManager(it) {
  it.photos = it.photos || [];
  const draw = () => {
    $('#phl').innerHTML = it.photos.map((p, i) => `<div style="position:relative"><img src="${p.img}" alt="" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;border:1px solid var(--line)"><button class="btn s" data-pdel="${i}" style="position:absolute;top:6px;right:6px">${ic('trash')}</button></div>`).join('') || '<p class="mut">No photos yet.</p>';
    $$('[data-pdel]').forEach(b => b.onclick = () => { it.photos.splice(b.dataset.pdel, 1); log(`Removed a photo of ${it.name}`); save(); draw(); V.items && view === 'items' && 0; });
  };
  const addCanvas = async c => {
    if (it.photos.length >= 4) return toast('Up to 4 photos per item. Delete one first.', 'bad');
    $('#phs').textContent = 'Reading photo…';
    try { const v = await embed(c); it.photos.push({ img: c.toDataURL('image/jpeg', .78), emb: packEmb(v) }); log(`Added a photo of ${it.name}`); save(); draw(); $('#phs').textContent = 'Saved. Take 2 or 3 photos from different sides for best results.'; }
    catch (e) { $('#phs').textContent = 'Could not read the photo: ' + e.message; }
  };
  modal({ title: 'Photos: ' + esc(it.name), wide: true, body: `<div class="grid g2"><div><div id="phc" style="background:var(--soft);border-radius:12px;aspect-ratio:4/3;display:grid;place-items:center"><button class="btn pri" id="phon">${ic('camera')} Turn on camera</button></div>
    <div class="row" style="margin-top:10px"><button class="btn pri" id="phtake" disabled>${ic('camera')} Take photo</button><label class="btn">${ic('folder')} Choose photo file<input type="file" id="phf" accept="image/*" multiple hidden></label></div><p class="mut sm" id="phs">Place the product on a plain surface, fill the frame, and take 2 or 3 photos from different sides.</p></div>
    <div><h3 style="margin-bottom:8px">Saved photos</h3><div id="phl" style="display:grid;grid-template-columns:1fr 1fr;gap:10px"></div></div></div>`,
    foot: `<button class="btn pri" data-close>Done</button>`,
    onOpen: () => {
      draw(); visModel().catch(() => {});
      let vid = null;
      $('#phon').onclick = async () => { vid = await openCam($('#phc')); if (vid) $('#phtake').disabled = false; };
      $('#phtake').onclick = () => vid && addCanvas(frameToCanvas(vid, 320));
      $('#phf').onchange = async e => { for (const f of e.target.files) await addCanvas(await fileToCanvas(f, 320)); };
      $$('[data-close]').forEach(b => b.onclick = () => { closeModal(); if (view === 'items') V.items(); });
    } });
}

function cameraSell(add) {
  if (!photoItems().length) return modal({ title: 'Sell by camera', body: `<p>No product photos yet. The owner can add them under <b>Items</b>, using the <b>Photos</b> button on each item.</p><p class="mut">Tiles that look alike should still be scanned by barcode.</p>`, foot: '<button class="btn pri" data-close>OK</button>' });
  modal({ title: 'Show the item to the camera', wide: true, body: `<div class="grid g2"><div id="scw" style="background:var(--soft);border-radius:12px;aspect-ratio:4/3;display:grid;place-items:center"><span class="mut">Starting camera…</span></div>
    <div><p class="mut sm" id="scs">Getting ready…</p><div id="scr" style="display:grid;gap:10px"></div></div></div>`,
    foot: `<button class="btn" data-close>Close</button>`,
    onOpen: async () => {
      let vid = await openCam($('#scw')); if (!vid) return;
      try { await visModel(); } catch (e) { $('#scs').textContent = 'Photo engine could not start: ' + e.message; return; }
      $('#scs').textContent = 'Hold the item steady in front of the camera.';
      let busy = false, last = 0;
      const loop = async () => {
        if (!camStream || !$('#scr')) return;
        if (!busy && Date.now() - last > 700) {
          busy = true; last = Date.now();
          try { const v = await embed(frameToCanvas(vid, 224)); const m = matchItems(v);
            if (!$('#scr')) return;
            const sure = m[0] && m[0].score > .55;
            $('#scs').textContent = sure ? 'Tap the right item to add it to the bill.' : 'Not sure yet. Move closer, or scan the barcode instead.';
            $('#scr').innerHTML = m.map((x, i) => `<button class="prod" data-pick="${esc(x.it.id)}" style="flex-direction:row;align-items:center;${i === 0 && sure ? 'border-color:var(--pri);box-shadow:0 0 0 3px var(--pri2)' : ''}"><img src="${x.it.photos[0].img}" alt="" style="width:64px;height:64px;object-fit:cover;border-radius:9px"><div class="sp"><b style="min-height:0">${esc(x.it.name)}</b><div class="mut sm">${inr(x.it.price)} · ${Math.max(0, Math.round(x.score * 100))}% match</div></div></button>`).join('');
            $$('[data-pick]').forEach(b => b.onclick = () => { closeModal(); add(item(b.dataset.pick)); });
          } catch (e) { }
          busy = false;
        }
        camTimer = requestAnimationFrame(loop);
      };
      loop();
    } });
}

// ---------- staff screens: only big buttons, nothing to learn ----------
const STAFF_TILES = [['sbill', 'New bill', 'cart', '#2453d4'], ['att', 'Attendance', 'clock', '#0f7c8c'], ['returns', 'Return an item', 'ret', '#b4570f'], ['close', 'Close the day', 'wallet', '#3f4650']];
function staffShell() {
  if (!['home', 'sbill', 'att', 'returns', 'close'].includes(view)) view = 'home';
  $('#app').innerHTML = `<div class="sshell"><header class="sbar">${logo()}<b>${esc(S.settings.shop)}</b>${view !== 'home' ? `<button class="btn big" id="shome">${ic('home')} Home</button>` : ''}<span class="sp"></span><span class="mut">${esc(user.name)}</span><button class="btn big" id="slock">${ic('lock')} Lock</button></header><main class="spage" id="page"></main></div>`;
  if ($('#shome')) $('#shome').onclick = () => { view = 'home'; render(); };
  $('#slock').onclick = () => { log('Locked the screen'); user = null; render(); };
  if (view === 'home') {
    $('#page').innerHTML = `${S.settings.staffNote ? `<div class="snote">${ic('alert')} ${esc(S.settings.staffNote)}</div>` : ''}<div class="tiles">${STAFF_TILES.map(([v, l, i, c]) => `<button class="tile" data-sv="${v}" style="background:${c}">${ic(i)}<span>${l}</span></button>`).join('')}</div>`;
    $$('[data-sv]').forEach(b => b.onclick = () => { view = b.dataset.sv; render(); });
  } else V[view]();
}

// ---------- camera billing ----------
let sbArm = { id: null, armed: true }, sbStreak = { id: null, n: 0 }, sbUndo = null;
V.sbill = () => {
  $('#page').innerHTML = `<div class="sbill"><div class="sbl"><div class="kcam" id="scam"><span class="mut">Starting camera…</span></div>
     <div class="sstat" id="sstat">Getting ready…</div><div id="ssug" class="ssug"></div>
     <div class="row"><button class="btn big" id="spick">${ic('search')} Type or choose item</button><span class="sp"></span><span class="mut sm">A barcode scanner also works here.</span></div>
     <input id="sscan" autocomplete="off" style="position:absolute;opacity:0;width:1px;height:1px"></div>
   <div class="sbr" id="sbr"></div></div>`;
  drawSbr();
  const add = (it, how) => {
    if (!it) return toast('Item not found', 'bad');
    const ex = S.cart.find(l => l.id === it.id); ex ? ex.qty++ : S.cart.push({ id: it.id, qty: 1, rate: it.price, disc: 0 });
    save(); drawSbr();
    clearTimeout(sbUndo?.t); sbUndo = { id: it.id, t: setTimeout(() => { sbUndo = null; $('#sundo')?.remove(); }, 4000) };
    $('#sstat').innerHTML = `<span class="okc">✓ Added: ${esc(it.name)}</span> <button class="btn s" id="sundo">Undo</button>`;
    $('#sundo').onclick = () => { const l = S.cart.find(x => x.id === sbUndo?.id); if (l) { l.qty > 1 ? l.qty-- : S.cart.splice(S.cart.indexOf(l), 1); } save(); drawSbr(); $('#sstat').textContent = 'Removed. Show the next item.'; };
    $('#ssug').innerHTML = '';
  };
  const sc = $('#sscan'); sc.focus(); sc.onkeydown = e => { if (e.key === 'Enter' && sc.value.trim()) { add(item(sc.value.trim()), 'scan'); sc.value = ''; } };
  $('#page').onclick = e => { if (!e.target.closest('input,button,select')) sc.focus(); };
  $('#spick').onclick = () => modal({ title: 'Find the item', wide: true, body: `<div class="search" style="margin-bottom:14px">${ic('search')}<input class="in" id="pq" placeholder="Type the item name, for example: mug" autocomplete="off"></div><div class="pickgrid">${S.items.map(i => { const [icn, bg, fg] = catOf(i.cat); return `<button class="pick" data-pk="${esc(i.id)}"><div style="background:${bg};color:${fg}">${i.photos?.[0] ? `<img src="${i.photos[0].img}" alt="">` : ic(icn)}</div><b>${esc(i.name)}</b><span>${inr(i.price)}</span></button>`; }).join('')}</div>`,
    onOpen: () => { $$('[data-pk]').forEach(b => b.onclick = () => { closeModal(); add(item(b.dataset.pk), 'pick'); V.sbill(); }); $('#pq').focus(); $('#pq').oninput = e => { const q = e.target.value.toLowerCase().trim(); $$('[data-pk]').forEach(b => b.style.display = !q || item(b.dataset.pk).name.toLowerCase().includes(q) || item(b.dataset.pk).code.includes(q) ? '' : 'none'); }; $('#pq').onkeydown = e => { if (e.key === 'Enter') { const v = $$('[data-pk]').filter(b => b.style.display !== 'none'); if (v.length === 1) v[0].click(); } }; } });
  (async () => {
    const vid = await openCam($('#scam'));
    if (!vid) { $('#sstat').textContent = 'Camera not available. Use “Type or choose item” or the barcode scanner.'; return; }
    if (!photoItems().length) { $('#sstat').textContent = 'No product photos yet. Ask the owner to add photos, or use “Type or choose item”.'; return; }
    try { await visModel(); } catch (e) { $('#sstat').textContent = 'Camera reading could not start. Use “Type or choose item”.'; return; }
    $('#sstat').textContent = 'Show the item to the camera';
    const AUTO = S.settings.autoAdd || .82;
    let busy = false;
    const loop = async () => {
      if (!camStream || !$('#scam')) return;
      if (!busy && performance.now() - (V.sbLast || 0) > 120) {
        busy = true; V.sbLast = performance.now();
        try {
          const t0 = performance.now(), m = matchItems(await embed(frameToCanvas(vid, 224))); window.__lastMs = Math.round(performance.now() - t0);
          if (!$('#scam')) return;
          const b = m[0], s2 = m[1];
          if (sbArm.id && (!b || b.it.id !== sbArm.id || b.score < .6)) sbArm.armed = true;
          if (b && b.score >= AUTO && (!s2 || b.score - s2.score >= .04)) {
            sbStreak = sbStreak.id === b.it.id ? { id: b.it.id, n: sbStreak.n + 1 } : { id: b.it.id, n: 1 };
            if (sbStreak.n >= 2 && (sbArm.id !== b.it.id || sbArm.armed)) { sbArm = { id: b.it.id, armed: false }; add(b.it, 'camera'); }
          } else if (b && b.score >= .6 && !(sbArm.id === b.it.id && !sbArm.armed)) {
            sbStreak = { id: null, n: 0 };
            if (!sbUndo) $('#sstat').textContent = 'Not sure. Tap the right one:';
            $('#ssug').innerHTML = m.filter(x => x.score >= .55).map(x => `<button class="pick" data-sg="${esc(x.it.id)}"><div>${x.it.photos?.[0] ? `<img src="${x.it.photos[0].img}" alt="">` : ''}</div><b>${esc(x.it.name)}</b><span>${inr(x.it.price)}</span></button>`).join('');
            $$('[data-sg]').forEach(e => e.onclick = () => { sbArm = { id: e.dataset.sg, armed: false }; add(item(e.dataset.sg), 'tap'); });
          } else if (!sbUndo && (!sbArm.id || sbArm.armed)) { sbStreak = { id: null, n: 0 }; $('#sstat').textContent = 'Show the item to the camera'; $('#ssug').innerHTML = ''; }
        } catch (e) { }
        busy = false;
      }
      camTimer = requestAnimationFrame(loop);
    };
    loop();
  })();
};
function drawSbr() {
  const c = calc(S.cart), n = sum(S.cart, 'qty');
  $('#sbr').innerHTML = `<div class="slines">${S.cart.map((l, i) => { const it = item(l.id); if (!it) return ''; const [icn, bg, fg] = catOf(it.cat); return `<div class="sline"><div class="sth" style="background:${bg};color:${fg}">${it.photos?.[0] ? `<img src="${it.photos[0].img}" alt="">` : ic(icn)}</div><div class="sp"><b>${esc(it.name)}</b><div class="mut">${inr(l.rate)} each</div></div><div class="sq"><button data-sm="${i}" aria-label="One less">−</button><b>${l.qty}</b><button data-sp="${i}" aria-label="One more">+</button></div><b class="sam">${inr(lineGross(l))}</b></div>`; }).join('') || `<div class="empty" style="padding:60px 10px">${ic('camera', 44)}<p style="font-size:18px">Show the first item to the camera</p></div>`}</div>
   <div class="stot"><span>${n} ${n === 1 ? 'item' : 'items'}</span><b>${inr(c.total)}</b></div>
   <div class="spay">${[['Cash', 'cash', '#13804a'], ['UPI', 'upi', '#2453d4'], ['Card', 'card', '#3f4650']].map(([m, i, col]) => `<button data-spay="${m}" style="background:${col}" ${S.cart.length ? '' : 'disabled'}>${ic(i)}<span>${m}</span></button>`).join('')}</div>
   ${S.cart.length ? `<button class="btn" id="sclr" style="width:100%;margin-top:8px">${ic('trash')} Start again</button>` : ''}`;
  $$('[data-sm]').forEach(b => b.onclick = () => { const l = S.cart[b.dataset.sm]; l.qty > 1 ? l.qty-- : S.cart.splice(b.dataset.sm, 1); save(); drawSbr(); });
  $$('[data-sp]').forEach(b => b.onclick = () => { S.cart[b.dataset.sp].qty++; save(); drawSbr(); });
  if ($('#sclr')) $('#sclr').onclick = () => { S.cart = []; save(); drawSbr(); };
  $$('[data-spay]').forEach(b => b.onclick = () => simplePay(b.dataset.spay));
}
function simplePay(mode, upx) {
  if (!S.cart.length) return;
  if (mode === 'UPI' && upiOn() && !upx) return upiGate(calc(S.cart).total, x => simplePay(mode, x));
  const b = mkBill('INV', S.cart, { customer: 'Walk-in customer', phone: '', gstin: '', mode, paid: true, by: user.name, via: 'camera', ...(upx || {}) });
  const short = [];
  b.lines.forEach(l => { const it = item(l.id); if (it.stock < l.qty) short.push(it.name); it.stock -= l.qty; l.cost = it.cost; });
  S.sales.push(b); S.cart = []; log(`Bill ${b.no} for ${inr(b.total)} (${mode})`);
  if (short.length) log('Sold more than stock shows, please count: ' + short.join(', '));
  save();
  if (S.settings.autoPrint !== false) printHtml(receiptHtml(b), true, billSize(b));
  stopCam();
  $('#page').innerHTML = `<div class="done"><div class="tick">${ic('check')}</div><h1>Bill done</h1><div class="big">${inr(b.total)}</div><p class="mut">${esc(b.no)} · ${esc(mode)}${S.settings.autoPrint !== false ? ' · printing' : ''}</p><button class="btn pri big" id="snext">Next customer</button></div>`;
  const go = () => { clearTimeout(t); if (view === 'sbill' && $('#snext')) V.sbill(); };
  const t = setTimeout(go, 3500); $('#snext').onclick = go;
}

// ----- bills -----
let billQ = '', billDay = '';
V.bills = () => {
  const list = S.sales.filter(b => (!billDay || b.date === billDay) && (!billQ || (b.no + ' ' + b.customer + ' ' + b.phone).toLowerCase().includes(billQ.toLowerCase()))).slice(-300).reverse();
  $('#page').innerHTML = `<div class="row" style="margin-bottom:14px"><div class="search sp" style="max-width:420px">${ic('search')}<input class="in" id="bq" placeholder="Bill number, customer or phone" value="${esc(billQ)}"></div><input class="in" type="date" id="bd" value="${billDay}" style="width:180px"><button class="btn" id="bt">Today</button><button class="btn" id="ba">All days</button></div>
  <div class="tw"><table class="tbl"><thead><tr><th>Bill</th><th>Date</th><th>Customer</th><th>Payment</th><th>Made by</th><th class="r">Total</th><th></th></tr></thead><tbody>
  ${list.map(b => `<tr><td><b>${esc(b.no)}</b></td><td>${esc(niceDate(b.date))} <span class="mut">${esc(b.time)}</span></td><td>${esc(b.customer)} ${b.gstin ? '<span class="tag pri">GST bill</span>' : ''}</td><td><span class="tag ${billDue(b) > 0 ? 'warn' : ''}">${esc(b.mode)}${billDue(b) > 0 ? ' · due' : ''}</span></td><td>${esc(b.by)}</td><td class="r"><b>${inr(b.total)}</b></td><td class="r"><button class="btn s" data-b="${esc(b.no)}">Open</button>${b.mode === 'Credit' && billDue(b) > 0 && user.role === 'owner' ? ` <button class="btn s" data-paid="${esc(b.no)}">Receive ${inr(billDue(b))}</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="7" class="empty">No bills found.</td></tr>'}</tbody></table></div>`;
  $('#bq').oninput = e => { billQ = e.target.value; clearTimeout(V.bt); V.bt = setTimeout(() => { V.bills(); $('#bq').focus(); $('#bq').setSelectionRange(99, 99); }, 250); };
  $('#bd').onchange = e => { billDay = e.target.value; V.bills(); };
  $('#bt').onclick = () => { billDay = today(); V.bills(); }; $('#ba').onclick = () => { billDay = ''; V.bills(); };
  $$('[data-b]').forEach(b => b.onclick = () => showBill(S.sales.find(s => s.no === b.dataset.b)));
  $$('[data-paid]').forEach(b => b.onclick = () => { const s = S.sales.find(s => s.no === b.dataset.paid); return voucherForm('Receipt', { party: custL(s), amount: billDue(s), against: s.no }); s.paid = true; s.paidOn = today(); log(`Credit bill ${s.no} marked paid`); V.bills(); });
};

// ----- returns -----
V.returns = () => {
  $('#page').innerHTML = `<div class="grid g21"><div class="card"><h2>Find the original bill</h2><p class="mut sm">Returned goods go back into stock and a credit note is made. Nobody can return more than was sold on that bill.</p>
    <div class="row"><div class="search sp">${ic('search')}<input class="in" id="rb" placeholder="Bill number, for example INV-00012 or just 12" autocomplete="off"></div><button class="btn pri" id="rf">Find</button></div><div id="rr" style="margin-top:16px"></div></div>
    <div class="card"><h2>Recent returns</h2>${S.returns.length ? S.returns.slice(-8).reverse().map(r => `<div class="alertrow"><div class="ic" style="background:var(--soft)">${ic('ret')}</div><div class="sp"><b>${esc(r.no)}</b> · ${inr(r.total)}<div class="mut sm">${esc(niceDate(r.date))} · against ${esc(r.saleNo)} · ${esc(r.reason)} · ${esc(r.by)}</div></div></div>`).join('') : '<div class="empty">No returns yet.</div>'}</div></div>`;
  const find = () => {
    const q = $('#rb').value.trim().toUpperCase(); if (!q) return;
    const b = S.sales.find(s => s.no === q || s.no === 'INV-' + q.replace(/\D/g, '').padStart(5, '0'));
    if (!b) return $('#rr').innerHTML = `<div class="tag bad">No bill with that number</div>`;
    const done = id => sum(S.returns.filter(r => r.saleNo === b.no), r => r.lines.find(l => l.id === id)?.qty || 0);
    $('#rr').innerHTML = `<div class="hd"><h3>${esc(b.no)} · ${esc(niceDate(b.date))} · ${esc(b.customer)}</h3><b>${inr(b.total)}</b></div>
     <div class="tw"><table class="tbl"><thead><tr><th>Item</th><th class="r">Sold</th><th class="r">Already returned</th><th class="r">Return now</th></tr></thead><tbody>${b.lines.map((l, i) => { const m = l.qty - done(l.id); return `<tr><td>${esc(l.name)}</td><td class="r">${l.qty}</td><td class="r">${l.qty - m || ''}</td><td class="r"><input class="in" data-r="${i}" type="number" min="0" max="${m}" value="0" style="width:90px;min-height:36px" ${m ? '' : 'disabled'}></td></tr>`; }).join('')}</tbody></table></div>
     <div class="row" style="margin-top:14px"><label class="f sp">Reason<select class="in" id="rs"><option>Broken or damaged</option><option>Wrong shade or size</option><option>Extra boxes not used</option><option>Customer changed mind</option></select></label><label class="f sp">Refund by<select class="in" id="rm">${b.mode === 'Credit' && billDue(b) > 0 ? '<option>Reduce what they owe</option>' : ''}<option>Cash</option><option>UPI</option><option>Adjust in next bill</option></select></label></div>
     <div class="row" style="margin-top:14px"><span class="sp"></span><button class="btn pri" id="rd">Make credit note</button></div>`;
    $('#rd').onclick = () => {
      const lines = []; $$('[data-r]').forEach(e => { const l = b.lines[e.dataset.r]; const q = Math.min(Math.max(0, Math.round(+e.value) || 0), l.qty - done(l.id)); if (q > 0) lines.push({ id: l.id, qty: q, rate: l.rate, disc: l.disc || 0 }); });
      if (!lines.length) return toast('Enter how many to return', 'bad');
      const go = () => { const r = mkBill('RET', lines, { saleNo: b.no, customer: b.customer, phone: b.phone, gstin: b.gstin, reason: $('#rs').value, mode: $('#rm').value, by: user.name });
        const broken = /Broken/.test(r.reason);
        r.lines.forEach(l => { if (!broken) item(l.id).stock += l.qty; });
        S.returns.push(r); log(`Credit note ${r.no} for ${inr(r.total)} against ${b.no}${broken ? ' (damaged, not put back in stock)' : ''}`); save(); V.returns(); showBill(r); toast('Credit note ' + r.no + ' saved'); };
      const amt = calc(lines).total;
      if (user.role !== 'owner' && amt > 5000) ownerCheck(`Return of ${inr(amt)} against ${b.no}`, go); else go();
    };
  };
  $('#rf').onclick = find; $('#rb').onkeydown = e => e.key === 'Enter' && find(); $('#rb').focus();
};

// ----- attendance: 4 times a day, with photo and face check -----
let camStream = null, camTimer = null;
function stopCam() { if (camTimer) cancelAnimationFrame(camTimer); camTimer = null; if (camStream) camStream.getTracks().forEach(t => t.stop()); camStream = null; }
const SLOTS = [['in', 'Arrived'], ['lunchOut', 'Lunch out'], ['lunchIn', 'Back from lunch'], ['out', 'Left for the day']];
const nextSlot = a => !a ? SLOTS[0] : SLOTS.find(([k]) => !a[k]) || null;
const FACE = { ready: null };
function faceModels() {
  if (!FACE.ready) FACE.ready = (async () => {
    if (!window.faceapi) throw new Error('Face engine missing');
    await faceapi.tf.ready();
    await faceapi.nets.tinyFaceDetector.loadFromUri('../lib/face');
    await faceapi.nets.faceLandmark68TinyNet.loadFromUri('../lib/face');
    await faceapi.nets.faceRecognitionNet.loadFromUri('../lib/face');
  })().catch(e => { FACE.ready = null; throw e; });
  return FACE.ready;
}
async function faceOf(src) {
  await faceModels();
  const r = await faceapi.detectSingleFace(src, new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: .5 })).withFaceLandmarks(true).withFaceDescriptor();
  return r ? Array.from(r.descriptor) : null;
}
function faceDist(d, s) { let best = 9; for (const f of s.faces || []) { let x = 0; for (let i = 0; i < 128; i++) x += (f[i] - d[i]) ** 2; best = Math.min(best, Math.sqrt(x)); } return best; }
function whoIsFace(d) { let best = null; for (const s of S.staff.filter(s => !s.left && s.faces?.length)) { const x = faceDist(d, s); if (!best || x < best.x) best = { s, x }; } return best && best.x < .5 ? best.s : null; }
function punch(s, photo, face) {
  const t = today(), now = tstr(new Date()); let a = S.att.find(a => a.date === t && a.staff === s.id);
  if (a && a.lastAt && Date.now() - a.lastAt < 3 * 60000) return { dup: true, s, a };
  const slot = nextSlot(a); if (!slot) return { done: true, s, a };
  if (!a) { a = { staff: s.id, date: t, in: '', lunchOut: '', lunchIn: '', out: '', pics: {}, face: {} }; S.att.push(a); }
  a.pics = a.pics || {}; a.face = a.face || {};
  a[slot[0]] = now; a.lastAt = Date.now(); if (photo) a.pics[slot[0]] = photo; a.face[slot[0]] = face;
  log(`${s.name}: ${slot[1]} at ${now}${face === 'nomatch' ? ' (face did not match!)' : face === 'ok' ? ' (face matched)' : ''}`); save();
  return { s, a, slot, now };
}
// legacy: USB scanner / typed code
function markAtt(code) { const s = S.staff.find(s => s.code === code.trim().toUpperCase() && !s.left); if (!s) return toast('Unknown ID card', 'bad'), false; const r = punch(s, null, 'none'); punchToast(r); return true; }
function punchToast(r) { if (r.dup) toast(`${r.s.name}, already marked a moment ago`); else if (r.done) toast(`${r.s.name}, all 4 marks done for today`); else toast(`${r.s.name}: ${r.slot[1]} at ${r.now}`); }

// The attendance kiosk: camera on, staff show their face or QR card. No PIN needed.
function attKiosk(host, onExit) {
  host.innerHTML = `<div class="kiosk"><div class="kcam" id="kcam"><span class="mut">Starting camera…</span></div><div class="kside"><h1 id="kt">Look at the camera</h1><p class="mut" id="ks">Or hold up your ID card QR code.</p><div id="kr"></div>
    <input id="kscan" autocomplete="off" style="position:absolute;opacity:0;width:1px;height:1px">${onExit ? `<button class="btn big" id="kexit" style="margin-top:auto">${ic('x')} Close</button>` : ''}</div></div>`;
  if (onExit) $('#kexit').onclick = () => { stopCam(); onExit(); };
  const ks = $('#kscan'); ks.focus(); ks.onkeydown = e => { if (e.key === 'Enter' && ks.value.trim()) { markAtt(ks.value); ks.value = ''; } };
  (async () => {
    const vid = await openCam($('#kcam')); if (!vid) { $('#ks').textContent = 'Camera not available. Use the card scanner.'; return; }
    let faceOk = true; faceModels().catch(() => { faceOk = false; });
    const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
    let busy = false, last = 0, hold = 0;
    const loop = async () => {
      if (!camStream || !$('#kcam')) return;
      if (!busy && Date.now() - last > 500 && Date.now() > hold) {
        busy = true; last = Date.now();
        try {
          cv.width = vid.videoWidth; cv.height = vid.videoHeight; cx.drawImage(vid, 0, 0);
          let s = null, face = 'none', d = null;
          const q = window.jsQR && jsQR(cx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height);
          if (q && q.data) s = S.staff.find(x => x.code === q.data.trim().toUpperCase() && !x.left);
          if (faceOk && FACE.ready) { try { d = await faceOf(cv); } catch (e) { } }
          if (s && d && s.faces?.length) face = faceDist(d, s) < .5 ? 'ok' : 'nomatch';
          if (!s && d) { s = whoIsFace(d); if (s) face = 'ok'; }
          if (s) {
            const ph = frameToCanvas(vid, 200).toDataURL('image/jpeg', .7), r = punch(s, ph, face);
            $('#kt').textContent = r.dup ? `${s.name}, already marked` : r.done ? `${s.name}, all done for today` : `${r.slot[1]}: ${s.name}`;
            $('#ks').textContent = r.slot ? `Marked at ${r.now}.${face === 'nomatch' ? ' Face did not match the card, so the owner will be told.' : ''}` : '';
            $('#kr').innerHTML = r.a ? attStrip(r.a) : '';
            $('#kcam').classList.add(face === 'nomatch' ? 'flashbad' : 'flashok'); setTimeout(() => $('#kcam')?.classList.remove('flashok', 'flashbad'), 900);
            hold = Date.now() + 4000; setTimeout(() => { if ($('#kt')) { $('#kt').textContent = 'Look at the camera'; $('#ks').textContent = 'Or hold up your ID card QR code.'; $('#kr').innerHTML = ''; } }, 4000);
          }
        } catch (e) { }
        busy = false;
      }
      camTimer = requestAnimationFrame(loop);
    };
    loop();
  })();
}
function attStrip(a) { return `<div class="slots">${SLOTS.map(([k, l]) => `<div class="${a[k] ? 'on' : ''}"><small>${l}</small><b>${a[k] || '–'}</b></div>`).join('')}</div>`; }
const lunchMin = a => a.lunchOut && a.lunchIn ? toMin(a.lunchIn) - toMin(a.lunchOut) : 0;
const workHrs = a => a.in && a.out ? r2((toMin(a.out) - toMin(a.in) - lunchMin(a)) / 60) : 0;
V.att = () => {
  if (user.role !== 'owner') return attKiosk($('#page'));
  const t = today(), rows = S.att.filter(a => a.date === t), m = t.slice(0, 7);
  const staff = S.staff.filter(s => !s.left);
  const pic = (a, k) => a?.pics?.[k] ? `<img src="${a.pics[k]}" alt="" style="width:34px;height:34px;border-radius:8px;object-fit:cover;vertical-align:middle;margin-right:6px;cursor:pointer" data-big="${a.pics[k]}">` : '';
  const fb = (a, k) => a?.face?.[k] === 'nomatch' ? ' <span class="tag bad">face?</span>' : a?.face?.[k] === 'ok' ? ' <span class="tag ok">face ✓</span>' : '';
  $('#page').innerHTML = `<div class="row" style="margin-bottom:14px"><button class="btn pri big" id="kiosk">${ic('camera')} Open attendance camera</button><span class="mut sm">Staff mark 4 times a day: arriving, going for lunch, back from lunch, and leaving. Each mark saves a photo.</span></div>
   <div class="card"><div class="hd"><h2>Today</h2><span class="tag ${rows.length === staff.length ? 'ok' : 'warn'}">${rows.length} of ${staff.length} present</span></div>
    <div class="tw"><table class="tbl"><thead><tr><th>Name</th>${SLOTS.map(s => `<th>${s[1]}</th>`).join('')}<th>Lunch</th><th>Status</th></tr></thead><tbody>${staff.map(s => { const a = rows.find(r => r.staff === s.id); return `<tr><td><b>${esc(s.name)}</b><div class="mut sm">${esc(s.role || '')}${s.faces?.length ? '' : ' · face not added'}</div></td>${SLOTS.map(([k]) => `<td>${pic(a, k)}${a?.[k] ? esc(a[k]) : '–'}${fb(a, k)}</td>`).join('')}<td>${lunchMin(a || {}) ? lunchMin(a) + ' min' + (lunchMin(a) > 60 ? ' <span class="tag warn">long</span>' : '') : '–'}</td><td>${!a ? '<span class="tag bad">Absent</span>' : a.in > '10:00' ? '<span class="tag warn">Late</span>' : '<span class="tag ok">On time</span>'}</td></tr>`; }).join('')}</tbody></table></div></div>
   <div class="grid g21" style="margin-top:18px"><div class="card"><h2>${monthName(m)}</h2><div class="tw"><table class="tbl"><thead><tr><th>Name</th><th class="r">Days present</th><th class="r">Late days</th><th class="r">Long lunches</th><th class="r">Average hours</th><th class="r">Face did not match</th></tr></thead><tbody>${staff.map(s => { const a = S.att.filter(x => x.staff === s.id && x.date.startsWith(m)); const hrs = a.map(workHrs).filter(Boolean); return `<tr><td>${esc(s.name)}</td><td class="r">${a.length}</td><td class="r">${a.filter(x => x.in > '10:00').length}</td><td class="r">${a.filter(x => lunchMin(x) > 60).length}</td><td class="r">${hrs.length ? r2(sum(hrs, h => h) / hrs.length) : '–'}</td><td class="r">${a.filter(x => Object.values(x.face || {}).includes('nomatch')).length || ''}</td></tr>`; }).join('')}</tbody></table></div><div class="row" style="margin-top:12px"><span class="sp"></span><button class="btn" id="attx">${ic('download')} Excel for salary</button></div></div>
   <div class="card"><h2>ID cards</h2><p class="mut sm">Faces are added in Settings › Staff. The QR card is a backup.</p><div class="labels">${staff.map(s => `<div class="lab"><b>${esc(s.name)}</b><div class="qr">${qrSvg(s.code)}</div>${esc(s.code)}</div>`).join('')}</div><button class="btn" id="pcards" style="margin-top:12px">${ic('print')} Print ID cards</button></div></div>`;
  $('#kiosk').onclick = () => modal({ title: 'Attendance camera', wide: true, body: '<div id="kh"></div>', onOpen: () => attKiosk($('#kh')) });
  $$('[data-big]').forEach(i => i.onclick = () => modal({ title: 'Attendance photo', body: `<img src="${i.dataset.big}" style="width:100%;border-radius:10px" alt="">` }));
  $('#attx').onclick = () => excel(`attendance-${m}.xlsx`, { Attendance: [['Date', 'Name', ...SLOTS.map(s => s[1]), 'Lunch minutes', 'Working hours', 'Face check'], ...S.att.filter(a => a.date.startsWith(m)).map(a => { const s = S.staff.find(x => x.id === a.staff); return [a.date, s?.name || a.staff, ...SLOTS.map(([k]) => a[k] || ''), lunchMin(a) || '', workHrs(a) || '', Object.values(a.face || {}).includes('nomatch') ? 'Did not match' : '']; })] });
  $('#pcards').onclick = () => printHtml(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font:13px Segoe UI,sans-serif;display:flex;flex-wrap:wrap;gap:10px}div{width:54mm;height:86mm;border:1px solid #999;border-radius:3mm;text-align:center;padding:4mm;box-sizing:border-box}svg{width:40mm;height:40mm}</style></head><body>${staff.map(s => `<div><b style="font-size:15px">${esc(S.settings.shop)}</b><br><br>${qrSvg(s.code)}<br><b style="font-size:16px">${esc(s.name)}</b><br>${esc(s.role || '')}<br>${esc(s.code)}</div>`).join('')}</body></html>`);
};
const toMin = t => +t.slice(0, 2) * 60 + +t.slice(3, 5);
function faceEnroll(s) {
  s.faces = s.faces || [];
  modal({ title: 'Add face: ' + esc(s.name), wide: true, body: `<div class="grid g2"><div id="fe" style="background:var(--soft);border-radius:12px;aspect-ratio:4/3;display:grid;place-items:center"><span class="mut">Starting camera…</span></div><div><h2 id="fet">Look straight at the camera</h2><p class="mut" id="fes">The software takes 3 face samples by itself. Turn your head a little between them.</p><div class="slots" id="fec"></div></div></div>`,
    foot: `${s.faces.length ? '<button class="btn danger" id="feclr" style="margin-right:auto">Remove saved face</button>' : ''}<button class="btn pri" data-close>Done</button>`,
    onOpen: async () => {
      const draw = () => $('#fec').innerHTML = [0, 1, 2].map(i => `<div class="${i < s.faces.length ? 'on' : ''}"><small>Sample ${i + 1}</small><b>${i < s.faces.length ? '✓' : '–'}</b></div>`).join('');
      draw(); if ($('#feclr')) $('#feclr').onclick = () => { s.faces = []; log(`Removed saved face of ${s.name}`); save(); closeModal(); };
      const vid = await openCam($('#fe')); if (!vid) return;
      try { await faceModels(); } catch (e) { $('#fes').textContent = 'Face engine could not start: ' + e.message; return; }
      s.faces = []; let last = 0;
      const loop = async () => {
        if (!camStream || !$('#fe')) return;
        if (Date.now() - last > 900 && s.faces.length < 3) { last = Date.now(); try { const d = await faceOf(vid); if (d) { s.faces.push(d.map(x => Math.round(x * 1e4) / 1e4)); draw(); if (s.faces.length === 3) { $('#fet').textContent = 'Face saved ✓'; $('#fes').textContent = s.name + ' can now mark attendance just by looking at the camera.'; log(`Saved face of ${s.name}`); save(); } } else $('#fes').textContent = 'No face seen yet. Come a little closer, in good light.'; } catch (e) { } }
        camTimer = requestAnimationFrame(loop);
      };
      loop();
    } });
}
function qrSvg(text) {
  try { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 3, margin: 2, scalable: true }); } catch (e) { return esc(text); }
}

// ----- day close -----
V.close = () => {
  const t = today(), ts = salesOn(t), tr = retOn(t);
  const cashSales = sum(ts.filter(b => b.mode === 'Cash'), 'total'), cashRet = sum(tr.filter(r => r.mode === 'Cash'), 'total');
  const cashExp = sum(S.expenses.filter(e => e.date === t && e.mode === 'Cash'), 'amount');
  const last = S.closings.filter(c => c.date < t).slice(-1)[0];
  const opening = last ? last.counted - (last.deposited || 0) : 0;
  const expected = opening + cashSales - cashRet - cashExp;
  const done = S.closings.find(c => c.date === t);
  const modes = ['Cash', 'UPI', 'Card', 'Credit'].map(m => [m, sum(ts.filter(b => b.mode === m), 'total')]);
  $('#page').innerHTML = `<div class="grid g21"><div class="card"><h2>Count the cash drawer</h2><p class="mut sm">Do this before closing the shop. The software compares your count with today's bills and tells the owner about any difference.</p>
    <div class="grid g2" style="margin-top:12px"><div>
      ${[['Cash in drawer at start', opening], ['Cash bills today', cashSales], ['Cash refunds today', -cashRet], ['Cash spent today', -cashExp]].map(([k, v]) => `<div class="row" style="padding:7px 0;border-bottom:1px solid #f1efea"><span>${k}</span><span class="sp"></span><b class="num">${inr(v)}</b></div>`).join('')}
      <div class="row" style="padding:10px 0"><b>Should be in drawer</b><span class="sp"></span><b class="num" style="font-size:22px">${inr(expected)}</b></div></div>
    <div>${done ? `<div class="kpi"><div class="l">Closed by ${esc(done.by)} at ${esc(done.time)}</div><div class="v">${inr(done.counted)}</div><div class="s">${done.diff === 0 ? '<span class="tag ok">Matched</span>' : `<span class="tag ${done.diff < 0 ? 'bad' : 'warn'}">${done.diff < 0 ? 'Short' : 'Extra'} ${inr(Math.abs(done.diff))}</span>`}</div></div>` : `
      <label class="f">Cash counted<input class="in" id="cc" inputmode="numeric" style="font-size:22px;min-height:54px"></label>
      <label class="f" style="margin-top:10px">Cash taken out to deposit in bank<input class="in" id="cdp" inputmode="numeric" value="0"></label>
      <label class="f" style="margin-top:10px">Note (optional)<input class="in" id="cn2"></label>
      <button class="btn pri big" id="cok" style="width:100%;margin-top:14px">Close the day</button>`}</div></div></div>
   <div class="card"><h2>Today's money</h2>${modes.map(([m, v]) => `<div class="hb"><span>${m}</span><div class="t"><i style="width:${v / Math.max(1, sum(ts, 'total')) * 100}%"></i></div><span class="r">${inr(v)}</span></div>`).join('')}
    <div class="row" style="margin-top:12px"><span>Bills</span><span class="sp"></span><b>${ts.length}</b></div><div class="row"><span>Returns</span><span class="sp"></span><b>${inr(sum(tr, 'total'))}</b></div><div class="row"><span>Net sales</span><span class="sp"></span><b>${inr(sum(ts, 'total') - sum(tr, 'total'))}</b></div></div></div>`;
  if ($('#cok')) $('#cok').onclick = () => { const counted = +$('#cc').value; if (!$('#cc').value) return toast('Enter the cash you counted', 'bad');
    const c = { date: t, time: tstr(new Date()), by: user.name, expected: r2(expected), counted, diff: r2(counted - expected), deposited: +$('#cdp').value || 0, note: $('#cn2').value };
    S.closings.push(c); afterDayClose(); log(`Day closed. Cash counted ${inr(counted)}, ${c.diff === 0 ? 'matched' : (c.diff < 0 ? 'short by ' : 'extra ') + inr(Math.abs(c.diff))}`); save(); V.close(); toast('Day closed. Good night!'); };
};

// ----- going live: clear test bills, keep real products, photos and staff -----
const SAMPLE_ITEMS = ['8901001', '8901002', '8901003', '8901004', '8901005', '8901006', '8901007', '8901008', '8901009', '8901010', '8901011', '8901012', '8901013', '8901014', '8901015'];
const isSampleItem = i => i.sample || (SAMPLE_ITEMS.includes(i.id) && S.sample && !(i.photos || []).length && !i.real);
const isSampleStaff = s => s.sample || (S.sample && ['S1', 'S2', 'S3'].includes(s.id) && ['Ravi', 'Priya', 'Manoj'].includes(s.name) && !(s.faces || []).length);
function goLive() {
  const si = S.items.filter(isSampleItem), ri = S.items.filter(i => !isSampleItem(i)), ss = S.staff.filter(isSampleStaff), rs = S.staff.filter(s => !isSampleStaff(s));
  const counts = `${S.sales.length} bills, ${S.returns.length} returns, ${S.purchases.length} purchases, ${S.att.length} attendance days, ${S.expenses.length} expenses`;
  modal({ title: 'Start the real shop', wide: true, body: `<p>This removes all test entries: <b>${counts}</b>, the day closings and the activity log. Bill numbers start again from INV-00001. A copy of everything is saved in the Backups folder first.</p>
   <div class="grid g2" style="margin-top:12px"><div class="card"><h2>Items</h2><label class="chk"><input type="checkbox" id="gl_keepi" checked> Keep my items, prices and photos (${ri.length})</label>
   ${si.length ? `<label class="chk"><input type="checkbox" id="gl_dropsi" checked> Remove the ${si.length} sample items</label><p class="mut sm">${si.map(i => esc(i.name)).join(', ')}</p>` : ''}
   <label class="chk"><input type="checkbox" id="gl_zero"> Set every item's stock to 0 (then enter your real counted stock)</label></div>
   <div class="card"><h2>Staff</h2><label class="chk"><input type="checkbox" id="gl_keeps" checked> Keep my staff, PINs and faces (${rs.length})</label>
   ${ss.length ? `<label class="chk"><input type="checkbox" id="gl_dropss" checked> Remove the sample staff (${ss.map(s => esc(s.name)).join(', ')})</label>` : ''}
   <p class="mut sm">Shop details, logo, bill design, categories, online settings and your PIN always stay.</p></div></div>
   <label class="f" style="margin-top:14px">Type START to confirm<input class="in" id="gl_ok" autocomplete="off"></label>`,
    foot: `<button class="btn" data-close>Cancel</button><button class="btn danger" id="gl_go">Start real shop</button>`,
    onOpen: () => { $('#gl_go').onclick = async () => {
      if ($('#gl_ok').value.trim().toUpperCase() !== 'START') return toast('Type START to confirm', 'bad');
      clearTimeout(saveTimer); await flush(); if (API && API.keepCopy) await API.keepCopy();
      const keepI = $('#gl_keepi').checked, dropSI = $('#gl_dropsi')?.checked, zero = $('#gl_zero').checked, keepS = $('#gl_keeps').checked, dropSS = $('#gl_dropss')?.checked;
      const items = keepI ? S.items.filter(i => !(dropSI && isSampleItem(i))) : (dropSI === false ? si : []);
      const staff = keepS ? S.staff.filter(s => !(dropSS && isSampleStaff(s))) : (dropSS === false ? ss : []);
      items.forEach(i => { delete i.sample; i.real = true; if (zero) i.stock = 0; }); staff.forEach(s => delete s.sample);
      const st = S.settings, keep = { ...st, capital: 0, cash0: 0, openStock: r2(items.reduce((x, i) => x + Math.max(0, i.stock) * i.cost / (1 + i.gst / 100), 0)) };
      delete keep.staffNote; delete keep.cloudBackupAt;
      const sync = { syncSent: S.syncSent, syncFor: S.syncFor, cmdDone: S.cmdDone };
      S = blank(); Object.assign(S, sync); S.settings = keep; S.items = items; S.staff = staff;
      log(`Started the real shop with ${items.length} items and ${staff.length} staff`); await flush(); closeModal(); view = 'books';
      render(); toast('Real shop started. Fill in your starting cash on this page.');
      if (cloudOn()) cloudSync();
    }; } });
}

// ----- items -----
let itemQ = '';
V.items = () => {
  const list = S.items.filter(i => !itemQ || (i.name + ' ' + i.code + ' ' + i.cat).toLowerCase().includes(itemQ.toLowerCase()));
  $('#page').innerHTML = `<div class="row" style="margin-bottom:14px"><div class="search sp" style="max-width:420px">${ic('search')}<input class="in" id="iq" placeholder="Search items" value="${esc(itemQ)}"></div><span class="sp"></span><button class="btn" id="tmpl">${ic('download')} Excel template</button><label class="btn">${ic('up')} Upload items from Excel<input type="file" id="imp" accept=".xlsx,.xls,.csv" hidden></label><button class="btn pri" id="addi">${ic('plus')} Add item</button></div>
  <div class="tw"><table class="tbl"><thead><tr><th>Item</th><th>Code</th><th>HSN · GST</th><th class="r">Selling price</th><th class="r">Cost</th><th class="r">Margin</th><th class="r">Stock</th><th></th></tr></thead><tbody>
  ${list.map(i => { const [icn, bg, fg] = catOf(i.cat); const ex = i.price / (1 + i.gst / 100), cx = i.cost / (1 + i.gst / 100); const mg = ex ? Math.round((ex - cx) / ex * 100) : 0; return `<tr><td><div class="row" style="flex-wrap:nowrap"><span style="background:${bg};color:${fg};width:34px;height:34px;border-radius:9px;display:grid;place-items:center;flex:none;overflow:hidden">${i.photos?.[0] ? `<img src="${i.photos[0].img}" alt="" style="width:100%;height:100%;object-fit:cover">` : ic(icn, 18)}</span><div><b>${esc(i.name)}</b><div class="mut sm">${esc(i.cat)} · per ${esc(i.unit)}${i.batch ? ' · batch ' + esc(i.batch) : ''}</div></div></div></td><td class="mut">${esc(i.code)}</td><td>${esc(i.hsn)} · ${i.gst}%</td><td class="r"><b>${inr(i.price)}</b></td><td class="r">${inr(i.cost)}</td><td class="r"><span class="tag ${mg < 15 ? 'bad' : mg < 25 ? 'warn' : 'ok'}">${mg}%</span></td><td class="r"><span class="tag ${i.stock <= i.reorder ? 'bad' : ''}">${i.stock} ${esc(i.unit)}</span></td><td class="r" style="white-space:nowrap"><button class="btn s" data-e="${esc(i.id)}">${ic('edit')} Edit</button> <button class="btn s" data-adj="${esc(i.id)}">Adjust stock</button> <button class="btn s" data-ph="${esc(i.id)}">${ic('camera')} Photos${(i.photos || []).length ? ` (${i.photos.length})` : ''}</button></td></tr>`; }).join('') || '<tr><td colspan="8" class="empty">No items yet.</td></tr>'}</tbody></table></div>`;
  $('#iq').oninput = e => { itemQ = e.target.value; clearTimeout(V.it); V.it = setTimeout(() => { V.items(); $('#iq').focus(); $('#iq').setSelectionRange(99, 99); }, 250); };
  $('#addi').onclick = () => itemForm();
  $('#tmpl').onclick = () => excel('items-template.xlsx', { Items: [IMP_COLS, ['Bone china dinner set 32 pcs', 'Porcelain & bone china', 4850, 3400, 10, 4, 'set', '', '', '', ''], ['Glass tumbler set of 6', 'Glassware', 360, 210, 40, 12, 'set', '', '', '', '']], Categories: [['Category', 'HSN', 'GST %'], ...cats().map(c => [c.name, c.hsn, c.gst])], 'How to fill': [['Fill one row per item on the Items sheet. Delete the 2 example rows.'], ['Category must match a name on the Categories sheet. HSN and GST fill in by themselves.'], ['Prices include GST. Quantity is what you have in the shop now.'], ['Leave Barcode empty and the software makes one.'], ['If an item with the same name or barcode already exists, its price, cost and quantity are updated.']] });
  $('#imp').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) importItems(f); };
  $$('[data-e]').forEach(b => b.onclick = () => itemForm(item(b.dataset.e)));
  $$('[data-adj]').forEach(b => b.onclick = () => adjustForm(item(b.dataset.adj)));
  $$('[data-ph]').forEach(b => b.onclick = () => photoManager(item(b.dataset.ph)));
  if (HOME) { $$('[data-ph]').forEach(b => b.remove()); $('#imp').closest('label').remove(); }
};

const IMP_COLS = ['Name', 'Category', 'Selling price incl GST', 'Cost price incl GST', 'Quantity in stock', 'Re-order level', 'Unit', 'Barcode (optional)', 'HSN (optional)', 'GST % (optional)', 'Batch or design (optional)'];
async function importItems(f) {
  let rows;
  try { const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' }); const ws = wb.Sheets['Items'] || wb.Sheets[wb.SheetNames[0]]; rows = XLSX.utils.sheet_to_json(ws, { header: 1, blankrows: false }); }
  catch (e) { return toast('Could not read that file. Please use the Excel template.', 'bad'); }
  const head = (rows.shift() || []).map(h => String(h || '').toLowerCase());
  const col = k => head.findIndex(h => h.startsWith(k));
  const C = { name: col('name'), cat: col('category'), price: col('selling'), cost: col('cost'), qty: col('quantity'), ro: col('re-order'), unit: col('unit'), code: col('barcode'), hsn: col('hsn'), gst: col('gst'), batch: col('batch') };
  if (C.name < 0 || C.price < 0) return toast('The sheet needs at least Name and Selling price columns. Download the template.', 'bad');
  const ok = [], bad = [];
  rows.forEach((r, n) => {
    const g = k => C[k] >= 0 ? r[C[k]] : undefined, name = String(g('name') || '').trim(); if (!name) return;
    const catName = String(g('cat') || 'Other').trim(), k = cats().find(c => c.name.toLowerCase() === catName.toLowerCase());
    const price = +g('price'), cost = +g('cost') || 0;
    if (!price) return bad.push(`Row ${n + 2}: ${name} has no selling price`);
    if (!k) bad.push(`Row ${n + 2}: category “${catName}” not found, put under Other`);
    ok.push({ name, cat: k ? k.name : 'Other', price, cost, qty: Math.max(0, Math.round(+g('qty') || 0)), reorder: Math.round(+g('ro') || 5), unit: String(g('unit') || 'pc').trim(), code: String(g('code') || '').trim(), hsn: String(g('hsn') || (k ? k.hsn : '')).trim(), gst: g('gst') !== undefined && g('gst') !== '' ? +g('gst') : (k ? k.gst : 18), batch: String(g('batch') || '').trim() });
  });
  const upd = ok.filter(x => S.items.some(i => (x.code && i.code === x.code) || i.name.toLowerCase() === x.name.toLowerCase())).length;
  modal({ title: 'Upload items', body: `<p><b>${ok.length}</b> items found: <b>${ok.length - upd}</b> new, <b>${upd}</b> already in the list (their price, cost and quantity will be updated).</p>${bad.length ? `<div class="tag warn" style="display:block;white-space:normal;margin:10px 0;padding:10px">${bad.slice(0, 8).map(esc).join('<br>')}${bad.length > 8 ? '<br>…and ' + (bad.length - 8) + ' more' : ''}</div>` : ''}<p class="mut sm">After uploading, add photos to each item with the Photos button so the camera can recognise them.</p>`,
    foot: `<button class="btn" data-close>Cancel</button><button class="btn pri" id="impok" ${ok.length ? '' : 'disabled'}>Upload ${ok.length} items</button>`,
    onOpen: () => $('#impok').onclick = () => {
      let added = 0, changed = 0;
      for (const x of ok) {
        const it = S.items.find(i => (x.code && i.code === x.code) || i.name.toLowerCase() === x.name.toLowerCase());
        if (it) { Object.assign(it, { price: x.price, cost: x.cost || it.cost, stock: x.qty, reorder: x.reorder, cat: x.cat, hsn: x.hsn, gst: x.gst }); changed++; }
        else { let c = x.code; if (!c || item(c)) { c = String(8901000 + S.items.length + 1); while (item(c)) c = String(+c + 1); } S.items.push({ id: c, code: c, name: x.name, cat: x.cat, hsn: x.hsn, gst: x.gst, unit: x.unit, price: x.price, cost: x.cost, stock: x.qty, reorder: x.reorder, batch: x.batch, sqftPerBox: 0 }); added++; }
      }
      log(`Uploaded items from Excel: ${added} new, ${changed} updated`); save(); closeModal(); V.items(); toast(`${added} items added, ${changed} updated`);
    } });
}

function itemForm(it) {
  const n = !it; it = it || { name: '', cat: cats()[0].name, hsn: cats()[0].hsn, gst: cats()[0].gst, unit: 'pc', price: '', cost: '', reorder: 5, batch: '', sqftPerBox: '', code: '' };
  const units = ['pc', 'set', 'pair', 'dozen', 'box', 'pack', 'kg'];
  modal({ title: n ? 'Add a new item' : 'Edit item', wide: true, body: `<div class="form" style="grid-template-columns:repeat(3,minmax(0,1fr))">
    <label class="f" style="grid-column:span 2">Item name<input class="in" id="f_name" value="${esc(it.name)}"></label>
    <label class="f">Barcode (leave empty to make one)<input class="in" id="f_code" value="${esc(it.code)}" ${n ? '' : 'disabled'}></label>
    <label class="f">Category (fills HSN and GST)<select class="in" id="f_cat">${[...new Set([...cats().map(c => c.name), it.cat])].map(c => `<option ${c === it.cat ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
    <label class="f">Unit<select class="in" id="f_unit">${units.map(u => `<option ${u === it.unit ? 'selected' : ''}>${u}</option>`).join('')}</select></label>
    <label class="f">HSN code<input class="in" id="f_hsn" value="${esc(it.hsn)}"></label>
    <label class="f">Selling price incl. GST (₹)<input class="in" id="f_price" inputmode="decimal" value="${it.price}"></label>
    <label class="f">Cost price incl. GST (₹)<input class="in" id="f_cost" inputmode="decimal" value="${it.cost}"></label>
    <label class="f">GST %<select class="in" id="f_gst">${[0, 5, 18, 40].map(g => `<option ${g === it.gst ? 'selected' : ''}>${g}</option>`).join('')}</select></label>
    <label class="f">Re-order when stock falls to<input class="in" id="f_ro" inputmode="numeric" value="${it.reorder}"></label>
    <label class="f">Batch or design number<input class="in" id="f_batch" value="${esc(it.batch || '')}"></label>
    <label class="f">Sq ft per box (only for tiles)<input class="in" id="f_sq" inputmode="decimal" value="${it.sqftPerBox || ''}"></label>
    ${n ? `<label class="f">Opening stock<input class="in" id="f_stock" inputmode="numeric" value="0"></label>` : ''}</div><p id="f_m" class="mut sm" style="margin-top:12px"></p>`,
    foot: `${n || HOME ? '' : `<button class="btn danger" id="f_del" style="margin-right:auto">${ic('trash')} Delete</button>`}<button class="btn" data-close>Cancel</button><button class="btn pri" id="f_ok">${n ? 'Add item' : 'Save changes'}</button>`,
    onOpen: () => {
      const mg = () => { const p = +$('#f_price').value, c = +$('#f_cost').value; $('#f_m').textContent = p && c ? `Margin ${Math.round((p - c) / p * 100)}%, you earn ${inr((p - c) / (1 + $('#f_gst').value / 100))} per ${$('#f_unit').value} before expenses.` : ''; };
      ['f_price', 'f_cost', 'f_gst'].forEach(i => $('#' + i).oninput = mg); mg(); $('#f_name').focus();
      $('#f_cat').onchange = () => { const k = catInfo($('#f_cat').value); if (k.hsn) $('#f_hsn').value = k.hsn; $('#f_gst').value = String(k.gst); mg(); toast(`HSN ${k.hsn || '–'} and GST ${k.gst}% filled for ${k.name}`); };
      $('#f_ok').onclick = () => {
        const v = { name: $('#f_name').value.trim(), cat: $('#f_cat').value, unit: $('#f_unit').value, hsn: $('#f_hsn').value.trim(), price: +$('#f_price').value, cost: +$('#f_cost').value, gst: +$('#f_gst').value, reorder: +$('#f_ro').value || 0, batch: $('#f_batch').value.trim(), sqftPerBox: +$('#f_sq').value || 0 };
        if (!v.name || !v.price) return toast('Name and selling price are needed', 'bad');
        if (v.cost > v.price) return toast('Cost is higher than selling price. Please check.', 'bad');
        if (HOME) return homeSend('item', n ? { ...v, isNew: true, code: $('#f_code').value.trim(), stock: +$('#f_stock').value || 0 } : { ...v, id: it.id }, n ? 'New item' : 'Change to ' + v.name);
        if (n) { let c = $('#f_code').value.trim(); if (!c) { c = String(8901000 + S.items.length + 1); while (item(c)) c = String(+c + 1); } if (item(c)) return toast('That barcode is already used', 'bad');
          S.items.push({ id: c, code: c, ...v, stock: +$('#f_stock').value || 0 }); log(`Added item ${v.name} (${c})`); }
        else { const ch = []; if (it.price !== v.price) ch.push(`price ${inr(it.price)} → ${inr(v.price)}`); if (it.cost !== v.cost) ch.push(`cost ${inr(it.cost)} → ${inr(v.cost)}`); Object.assign(it, v); log(`Edited ${v.name}${ch.length ? ': ' + ch.join(', ') : ''}`); }
        save(); closeModal(); V.items(); toast(n ? 'Item added' : 'Saved');
      };
      if ($('#f_del')) $('#f_del').onclick = () => { if (S.sales.some(b => b.lines.some(l => l.id === it.id))) return toast('This item has bills, so it cannot be deleted. Set its stock to 0 instead.', 'bad'); ask('Delete this item?', esc(it.name), 'Delete', () => { S.items = S.items.filter(x => x !== it); log('Deleted item ' + it.name); save(); V.items(); }, true); };
    } });
}
function adjustForm(it) {
  modal({ title: 'Adjust stock: ' + esc(it.name), body: `<p class="mut">Now in stock: <b>${it.stock} ${esc(it.unit)}</b>. Use this for breakage, a stock count difference, or samples on display. Every change is recorded.</p>
    <div class="form" style="grid-template-columns:1fr 1fr"><label class="f">Change<select class="in" id="aj_t"><option value="-1">Remove from stock</option><option value="1">Add to stock</option></select></label><label class="f">Quantity<input class="in" id="aj_q" inputmode="numeric"></label>
    <label class="f" style="grid-column:1/-1">Reason<select class="in" id="aj_r"><option>Broken or damaged in shop</option><option>Stock count difference</option><option>Kept as display sample</option><option>Other</option></select></label></div>`,
    foot: `<button class="btn" data-close>Cancel</button><button class="btn pri" id="aj_ok">Save</button>`,
    onOpen: () => { $('#aj_q').focus(); $('#aj_ok').onclick = () => { const q = Math.round(+$('#aj_q').value) * +$('#aj_t').value; if (!q) return toast('Enter a quantity', 'bad'); if (HOME) return homeSend('stock', { id: it.id, name: it.name, qty: q, reason: $('#aj_r').value }, 'Stock change'); it.stock += q; S.adjustments.push({ date: today(), id: it.id, qty: q, reason: $('#aj_r').value, by: user.name, value: r2(q * it.cost) }); log(`Stock of ${it.name} ${q > 0 ? '+' : ''}${q} (${$('#aj_r').value})`); save(); closeModal(); V.items(); toast('Stock updated'); }; } });
}

// ----- labels -----
let labelPick = new Set();
V.labels = () => {
  $('#page').innerHTML = `<div class="grid g21"><div class="card"><div class="hd"><h2>Choose items</h2><div class="row"><button class="btn s" id="la">All</button><button class="btn s" id="ln">None</button></div></div>
    <div class="tw" style="max-height:62vh"><table class="tbl"><tbody>${S.items.map(i => `<tr><td style="width:40px"><input type="checkbox" data-l="${esc(i.id)}" ${labelPick.has(i.id) ? 'checked' : ''} style="width:18px;height:18px"></td><td><b>${esc(i.name)}</b><div class="mut sm">${esc(i.code)}</div></td><td class="r">${inr(i.price)}</td><td><label class="row sm">Copies <input class="in" data-n="${esc(i.id)}" value="${(V.labels.n || {})[i.id] || 1}" style="width:64px;min-height:32px"></label></td></tr>`).join('')}</tbody></table></div></div>
    <div class="card"><div class="hd"><h2>Preview</h2><button class="btn pri" id="lp" ${labelPick.size ? '' : 'disabled'}>${ic('print')} Print labels</button></div><p class="mut sm">Barcode for the box, QR code for display samples. Sized for 50 × 25 mm label rolls.</p><div class="labels" id="lv"></div></div></div>`;
  V.labels.n = V.labels.n || {};
  const prev = () => { const sel = S.items.filter(i => labelPick.has(i.id)); $('#lv').innerHTML = sel.slice(0, 12).map(i => `<div class="lab"><b>${esc(i.name)}</b><br>${inr(i.price)} / ${esc(i.unit)}<div>${barcodeSvg(i.code)}</div></div>`).join('') || '<div class="empty">Tick items on the left.</div>'; $('#lp').disabled = !sel.length; };
  $$('[data-l]').forEach(c => c.onchange = () => { c.checked ? labelPick.add(c.dataset.l) : labelPick.delete(c.dataset.l); prev(); });
  $$('[data-n]').forEach(c => c.onchange = () => V.labels.n[c.dataset.n] = Math.max(1, +c.value || 1));
  $('#la').onclick = () => { S.items.forEach(i => labelPick.add(i.id)); V.labels(); }; $('#ln').onclick = () => { labelPick.clear(); V.labels(); };
  $('#lp').onclick = () => { const sel = S.items.filter(i => labelPick.has(i.id)).flatMap(i => Array(V.labels.n[i.id] || 1).fill(i));
    printHtml(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>@page{size:50mm 25mm;margin:0}body{margin:0;font:8pt Segoe UI,sans-serif}div{width:50mm;height:25mm;box-sizing:border-box;padding:1mm 2mm;text-align:center;page-break-after:always;overflow:hidden}b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}svg{height:13mm;width:46mm}</style></head><body>${sel.map(i => `<div><b>${esc(i.name)}</b>${inr(i.price)} / ${esc(i.unit)}${barcodeSvg(i.code)}</div>`).join('')}</body></html>`); log(`Printed ${sel.length} labels`); };
  prev();
};
function barcodeSvg(code) {
  try { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); JsBarcode(s, code, { format: 'CODE128', height: 40, width: 1.6, fontSize: 12, margin: 2 }); return s.outerHTML; } catch (e) { return esc(code); }
}


// ----- budget list (starter kit / quotation) -----
let Q = { budget: 40000, name: '', basis: 'retail', margin: 15, cats: null, lines: [], gst: true };
function buildQuote() {
  const d30 = new Date(); d30.setDate(d30.getDate() - 30); const sd = dstr(d30);
  const sold = {}; S.sales.filter(b => b.date >= sd).forEach(b => b.lines.forEach(l => sold[l.id] = (sold[l.id] || 0) + l.qty));
  const pool = S.items.filter(i => (!Q.cats || Q.cats.includes(i.cat)) && i.stock > 0).map(i => ({ i, rate: qRate(i), pop: sold[i.id] || 0 }));
  // best sellers first, spread across categories
  pool.sort((a, b) => b.pop - a.pop || a.rate - b.rate);
  const byCat = {}; pool.forEach(p => (byCat[p.i.cat] = byCat[p.i.cat] || []).push(p));
  const order = []; let k = 0, more = true; while (more) { more = false; for (const c of Object.keys(byCat)) if (byCat[c][k]) { order.push(byCat[c][k]); more = true; } k++; }
  const qty = {}; let left = Q.budget, added = true;
  // round 1: one of each popular item; next rounds: add more of the best sellers (up to stock)
  for (let round = 0; added && round < 200; round++) {
    added = false;
    for (const p of order) {
      const want = round === 0 ? 1 : Math.max(1, Math.round((p.pop + 1) / 4));
      for (let n = 0; n < want; n++) { if ((qty[p.i.id] || 0) >= p.i.stock || p.rate > left) break; qty[p.i.id] = (qty[p.i.id] || 0) + 1; left -= p.rate; added = true; }
    }
  }
  Q.lines = order.filter(p => qty[p.i.id]).map(p => ({ id: p.i.id, qty: qty[p.i.id] }));
}
function qRate(i) { return Q.basis === 'retail' ? i.price : r2(i.cost * (1 + Q.margin / 100)); }
V.quote = () => {
  const allCats = [...new Set(S.items.map(i => i.cat))];
  if (!Q.cats) Q.cats = allCats.slice();
  const rows = Q.lines.map(l => { const it = item(l.id); return it && { it, qty: l.qty, rate: qRate(it), amt: l.qty * qRate(it) }; }).filter(Boolean);
  const total = sum(rows, r => r.amt), tax = sum(rows, r => r.amt - r.amt / (1 + r.it.gst / 100));
  $('#page').innerHTML = `<div class="grid g21"><div class="card"><h2>Make a list for a budget</h2><p class="mut sm">For someone starting a shop, a hotel, a wedding order or a bulk buyer. Enter the budget and the software picks your best-selling items, spread across categories, within that amount and within your stock. You can change anything after.</p>
    <div class="form" style="margin-top:12px"><label class="f">Customer or business name<input class="in" id="qn" value="${esc(Q.name)}"></label><label class="f">Budget (₹)<input class="in" id="qb" inputmode="numeric" value="${Q.budget}" style="font-size:20px"></label>
     <label class="f">Price to use<select class="in" id="qp"><option value="retail" ${Q.basis === 'retail' ? 'selected' : ''}>Shop selling price</option><option value="whole" ${Q.basis === 'whole' ? 'selected' : ''}>Wholesale: cost + margin</option></select></label>
     ${Q.basis === 'whole' ? `<label class="f">Your margin on cost %<input class="in" id="qm" inputmode="numeric" value="${Q.margin}"></label>` : ''}</div>
    <div class="row" style="margin-top:10px">${[40000, 70000, 100000, 200000].map(v => `<button class="chip ${Q.budget === v ? 'on' : ''}" data-qv="${v}">${inr(v)}</button>`).join('')}</div>
    <h3 style="margin:14px 0 6px">Categories to include</h3><div class="row">${allCats.map(c => `<label class="chip ${Q.cats.includes(c) ? 'on' : ''}" style="display:inline-flex;gap:6px;align-items:center"><input type="checkbox" data-qc="${esc(c)}" ${Q.cats.includes(c) ? 'checked' : ''} hidden>${esc(c)}</label>`).join('')}</div>
    <div class="row" style="margin-top:16px"><span class="sp"></span><button class="btn pri big" id="qgo">${ic('bag')} Make the list</button></div></div>
   <div class="card"><div class="kpi hi" style="box-shadow:none"><div class="l">List total incl. GST</div><div class="v">${inr(total)}</div><div class="s">Budget ${inr(Q.budget)} · ${total <= Q.budget ? 'left ' + inr(Q.budget - total) : '<span style="color:#ff8a9a">over by ' + inr(total - Q.budget) + '</span>'} · GST inside ${inr(tax)}</div></div>
    <div class="row" style="margin-top:14px"><button class="btn" id="qadd">${ic('plus')} Add item</button><span class="sp"></span><button class="btn" id="qprint" ${rows.length ? '' : 'disabled'}>${ic('print')} Print</button><button class="btn pri" id="qx" ${rows.length ? '' : 'disabled'}>${ic('download')} Excel</button></div>
    <p class="mut sm" style="margin-top:10px">${rows.length} items · ${sum(rows, r => r.qty)} pieces</p></div></div>
  <div class="card" style="margin-top:18px"><div class="tw"><table class="tbl"><thead><tr><th>Item</th><th>Category</th><th class="r">Rate</th><th class="r">Qty</th><th class="r">In stock</th><th class="r">Amount</th><th></th></tr></thead><tbody>
   ${rows.map((r, i) => `<tr><td><b>${esc(r.it.name)}</b></td><td class="mut">${esc(r.it.cat)}</td><td class="r">${inr(r.rate)}</td><td class="r"><input class="in" data-qq="${i}" value="${r.qty}" inputmode="numeric" style="width:80px;min-height:34px;text-align:right"></td><td class="r ${r.qty > r.it.stock ? 'alert' : 'mut'}">${r.it.stock}</td><td class="r"><b>${inr(r.amt)}</b></td><td class="r"><button class="btn ghost s" data-qx="${i}">${ic('x')}</button></td></tr>`).join('') || '<tr><td colspan="7" class="empty">Enter a budget and click “Make the list”.</td></tr>'}</tbody></table></div></div>`;
  const keep = () => { Q.name = $('#qn').value; Q.budget = Math.max(0, +$('#qb').value || 0); Q.basis = $('#qp').value; if ($('#qm')) Q.margin = +$('#qm').value || 0; };
  $('#qp').onchange = () => { keep(); V.quote(); };
  $$('[data-qv]').forEach(b => b.onclick = () => { keep(); Q.budget = +b.dataset.qv; buildQuote(); V.quote(); });
  $$('[data-qc]').forEach(c => c.onchange = () => { keep(); Q.cats = c.checked ? [...Q.cats, c.dataset.qc] : Q.cats.filter(x => x !== c.dataset.qc); V.quote(); });
  $('#qgo').onclick = () => { keep(); if (!Q.budget) return toast('Enter a budget', 'bad'); buildQuote(); V.quote(); toast('List made. Change quantities if you like.'); };
  $$('[data-qq]').forEach(e => e.onchange = () => { keep(); Q.lines[e.dataset.qq].qty = Math.max(0, Math.round(+e.value) || 0); Q.lines = Q.lines.filter(l => l.qty); V.quote(); });
  $$('[data-qx]').forEach(b => b.onclick = () => { keep(); Q.lines.splice(b.dataset.qx, 1); V.quote(); });
  $('#qadd').onclick = () => { keep(); modal({ title: 'Add an item to the list', body: `<label class="f">Item<select class="in" id="qai">${S.items.map(i => `<option value="${esc(i.id)}">${esc(i.name)} · ${inr(qRate(i))}</option>`).join('')}</select></label><label class="f" style="margin-top:10px">Quantity<input class="in" id="qaq" value="1" inputmode="numeric"></label>`, foot: `<button class="btn" data-close>Cancel</button><button class="btn pri" id="qaok">Add</button>`, onOpen: () => { $('#qaok').onclick = () => { const id = $('#qai').value, q = Math.max(1, Math.round(+$('#qaq').value) || 1); const ex = Q.lines.find(l => l.id === id); ex ? ex.qty += q : Q.lines.push({ id, qty: q }); closeModal(); V.quote(); }; } }); };
  const st = S.settings, when = niceDate(today());
  const head = [[st.shop], [st.address], [[st.phone && 'Phone ' + st.phone, st.gstin && 'GSTIN ' + st.gstin].filter(Boolean).join(' · ')], [socialLine()], [], ['Quotation for ' + (Q.name || 'customer'), '', '', '', '', 'Date ' + when], ['Budget ' + inr(Q.budget), '', '', '', '', 'Valid for 15 days'], []];
  $('#qx').onclick = () => { excel(`budget-list-${(Q.name || 'customer').replace(/[^\w]+/g, '-')}-${today()}.xlsx`, { Quotation: [...head, ['Item', 'Category', 'HSN', 'GST %', 'Rate incl. GST', 'Qty', 'Amount'], ...rows.map(r => [r.it.name, r.it.cat, r.it.hsn, r.it.gst, r.rate, r.qty, r2(r.amt)]), [], ['', '', '', '', '', 'Total', r2(total)], ['', '', '', '', '', 'GST included', r2(tax)]] }); log(`Budget list for ${Q.name || 'customer'}: ${inr(total)}`); };
  $('#qprint').onclick = () => printHtml(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font:13px Segoe UI,Arial,sans-serif;margin:16mm;color:#111}h1{margin:0;font-size:22px}table{width:100%;border-collapse:collapse;margin-top:14px}th,td{border-bottom:1px solid #ccc;padding:6px;text-align:left}th{background:#f2f2f2}.r{text-align:right}.mut{color:#666}</style></head><body>${st.logo ? `<img src="${st.logo}" style="max-height:22mm;float:right" alt="">` : ''}<h1>${esc(st.shop)}</h1><div class="mut">${esc(st.address)}${st.phone ? ' · ' + esc(st.phone) : ''}${st.gstin ? ' · GSTIN ' + esc(st.gstin) : ''}<br>${esc(socialLine())}${storeLine() ? '<br>Shop online: ' + esc(storeLine()) : ''}</div><h2 style="margin-top:18px">Quotation for ${esc(Q.name || 'customer')}</h2><div class="mut">${esc(when)} · Budget ${inr(Q.budget)} · Valid for 15 days</div><table><tr><th>Item</th><th>HSN</th><th class="r">Rate</th><th class="r">Qty</th><th class="r">Amount</th></tr>${rows.map(r => `<tr><td>${esc(r.it.name)}</td><td>${esc(r.it.hsn)}</td><td class="r">${inr(r.rate)}</td><td class="r">${r.qty}</td><td class="r">${inr(r.amt)}</td></tr>`).join('')}<tr><td colspan="4" class="r"><b>Total incl. GST</b></td><td class="r"><b>${inr(total)}</b></td></tr><tr><td colspan="4" class="r mut">GST included</td><td class="r mut">${inr(tax)}</td></tr></table><p class="mut" style="margin-top:24px">Prices include GST. Stock is subject to availability.</p></body></html>`);
};

// ----- purchases -----
let pur = { lines: [], photo: '', supplier: '', gstin: '', invNo: '', date: '', paid: 'Paid' };
V.purchase = () => {
  const tx = sum(pur.lines, l => l.qty * l.rate), tax = sum(pur.lines, l => l.qty * l.rate * item(l.id).gst / 100);
  const sups = [...new Set(S.purchases.map(p => p.supplier))];
  $('#page').innerHTML = `<div class="grid g21"><div class="card"><h2>Enter a supplier bill</h2><p class="mut sm">Attach a photo of the bill so it is kept with the entry. Stock and cost prices update when you save.</p>
    <div class="form" style="margin-top:12px"><label class="f">Supplier<input class="in" id="ps" list="sl" value="${esc(pur.supplier)}"></label><datalist id="sl">${sups.map(s => `<option value="${esc(s)}">`).join('')}</datalist>
     <label class="f">Supplier GSTIN<input class="in" id="pg" value="${esc(pur.gstin)}"></label><label class="f">Bill number<input class="in" id="pn" value="${esc(pur.invNo)}"></label><label class="f">Bill date<input class="in" id="pd" type="date" value="${pur.date || today()}"></label>
     <label class="f">Payment<select class="in" id="pp">${['Paid', 'Paid by bank or UPI', 'To pay later'].map(o => `<option ${o === pur.paid ? 'selected' : ''}>${o}</option>`).join('')}</select></label>
     <label class="f">Photo of the bill<input class="in" id="pf" type="file" accept="image/*"></label></div>
    ${pur.photo ? `<img class="photo" src="${pur.photo}" alt="Bill photo" style="margin-top:12px">` : ''}
    <h3 style="margin:18px 0 8px">Items on the bill</h3>
    <div class="row"><label class="f sp">Item<select class="in" id="pi">${S.items.map(i => `<option value="${esc(i.id)}">${esc(i.name)}</option>`).join('')}</select></label><label class="f" style="width:100px">Quantity<input class="in" id="pq" inputmode="numeric" value="1"></label><label class="f" style="width:150px">Rate before GST<input class="in" id="pr" inputmode="decimal"></label><button class="btn" id="pa" style="align-self:end">${ic('plus')} Add</button></div>
    <div class="tw" style="margin-top:12px"><table class="tbl"><thead><tr><th>Item</th><th class="r">Qty</th><th class="r">Rate</th><th class="r">GST</th><th class="r">Amount</th><th></th></tr></thead><tbody>${pur.lines.map((l, i) => { const it = item(l.id); return `<tr><td>${esc(it.name)}</td><td class="r">${l.qty}</td><td class="r">${inr(l.rate, 1)}</td><td class="r">${it.gst}%</td><td class="r">${inr(l.qty * l.rate * (1 + it.gst / 100))}</td><td class="r"><button class="btn ghost s" data-x="${i}">${ic('x')}</button></td></tr>`; }).join('') || '<tr><td colspan="6" class="empty">No lines yet.</td></tr>'}</tbody></table></div>
    <div class="row" style="margin-top:14px"><span class="mut">Taxable ${inr(tx)} · GST ${inr(tax)}</span><span class="sp"></span><b style="font-size:20px">${inr(tx + tax)}</b><button class="btn pri" id="psave" ${pur.lines.length ? '' : 'disabled'}>Save purchase</button></div></div>
   <div class="card"><h2>Past purchases</h2>${S.purchases.slice(-12).reverse().map(p => `<div class="alertrow"><div class="ic" style="background:var(--soft)">${ic('truck')}</div><div class="sp"><b>${esc(p.supplier)}</b> · ${inr(p.total)}<div class="mut sm">${esc(niceDate(p.date))} · bill ${esc(p.invNo)} ${p.photo ? '· photo kept' : ''} ${p.paid ? '' : '· <span style="color:var(--warn)">to pay</span>'}</div></div>${p.photo ? `<button class="btn s" data-ph="${esc(p.no)}">Photo</button>` : ''}${!p.paid ? ` <button class="btn s" data-pp="${esc(p.no)}">Paid</button>` : ''}</div>`).join('') || '<div class="empty">No purchases yet.</div>'}</div></div>`;
  const keep = () => Object.assign(pur, { supplier: $('#ps').value, gstin: $('#pg').value.toUpperCase(), invNo: $('#pn').value, date: $('#pd').value, paid: $('#pp').value });
  $('#pi').onchange = () => { const it = item($('#pi').value); $('#pr').value = r2(it.cost / (1 + it.gst / 100)); }; if (S.items.length) $('#pi').onchange();
  $('#pf').onchange = e => { const f = e.target.files[0]; if (!f) return; const img = new Image(), u = URL.createObjectURL(f); img.onload = () => { const k = Math.min(1, 1200 / img.width), cv = document.createElement('canvas'); cv.width = img.width * k; cv.height = img.height * k; cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); keep(); pur.photo = cv.toDataURL('image/jpeg', .7); URL.revokeObjectURL(u); V.purchase(); }; img.src = u; };
  $('#pa').onclick = () => { keep(); const q = Math.round(+$('#pq').value), r = +$('#pr').value; if (!q || !r) return toast('Enter quantity and rate', 'bad'); pur.lines.push({ id: $('#pi').value, qty: q, rate: r }); V.purchase(); };
  $$('[data-x]').forEach(b => b.onclick = () => { keep(); pur.lines.splice(b.dataset.x, 1); V.purchase(); });
  $$('[data-ph]').forEach(b => b.onclick = () => { const p = S.purchases.find(x => x.no === b.dataset.ph); modal({ title: esc(p.supplier) + ' · ' + esc(p.invNo), wide: true, body: `<img src="${p.photo}" style="width:100%;border-radius:10px" alt="Bill photo">` }); });
  $$('[data-pp]').forEach(b => b.onclick = () => { const p = S.purchases.find(x => x.no === b.dataset.pp); return voucherForm('Payment', { party: supL(p), amount: purDue(p), against: p.no }); p.paid = true; p.paidOn = today(); log(`Paid supplier ${p.supplier} bill ${p.invNo}`); save(); V.purchase(); });
  $('#psave').onclick = () => { keep(); if (!pur.supplier) return toast('Enter the supplier name', 'bad'); if (pur.gstin && !/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/.test(pur.gstin)) return toast('Supplier GSTIN does not look right', 'bad');
    const lines = pur.lines.map(l => ({ id: l.id, qty: l.qty, rate: r2(l.rate * (1 + item(l.id).gst / 100)), disc: 0 }));
    const p = mkBill('PUR', lines, { supplier: pur.supplier, gstin: pur.gstin, invNo: pur.invNo, photo: pur.photo, paid: pur.paid !== 'To pay later', payMode: pur.paid === 'Paid by bank or UPI' ? 'Bank' : 'Cash', by: user.name, at: new Date(pur.date + 'T12:00') });
    p.lines.forEach(l => { const it = item(l.id), old = Math.max(0, it.stock); it.cost = old > 0 && it.cost > 0 ? r2((old * it.cost + l.qty * l.rate) / (old + l.qty)) : r2(l.rate); it.stock += l.qty; }); // average cost, so old stock is not revalued
    S.purchases.push(p); log(`Purchase from ${p.supplier} for ${inr(p.total)}, bill ${p.invNo}`); pur = { lines: [], photo: '', supplier: '', gstin: '', invNo: '', date: '', paid: 'Paid' }; save(); V.purchase(); toast('Purchase saved and stock updated'); };
};

// ----- stock -----
V.stock = () => {
  const d30 = new Date(); d30.setDate(d30.getDate() - 30); const sd = dstr(d30);
  const sold = {}; S.sales.filter(s => s.date >= sd).forEach(s => s.lines.forEach(l => sold[l.id] = (sold[l.id] || 0) + l.qty));
  const rows = S.items.map(i => { const s = sold[i.id] || 0; const days = s ? Math.round(i.stock / (s / 30)) : null; const sug = s ? Math.max(0, Math.ceil(s / 30 * 21) - i.stock) : (i.stock <= i.reorder ? i.reorder * 2 - i.stock : 0); return { ...i, sold: s, days, sug }; });
  const tot = sum(rows, i => i.stock * i.cost);
  $('#page').innerHTML = `<div class="kpis"><div class="kpi"><div class="l">Stock value at cost</div><div class="v">${inr(tot)}</div></div><div class="kpi"><div class="l">Items to re-order</div><div class="v" style="color:var(--bad)">${rows.filter(i => i.stock <= i.reorder).length}</div></div><div class="kpi"><div class="l">Slow movers (no sale in 30 days)</div><div class="v" style="color:var(--warn)">${rows.filter(i => !i.sold).length}</div></div></div>
  <div class="card" style="margin-top:18px"><div class="hd"><h2>All items</h2><div class="row"><button class="btn" id="po">${ic('truck')} Make order list</button><button class="btn" id="sx">${ic('download')} Excel</button></div></div>
  <p class="mut sm">“Days left” is how long stock lasts at the last 30 days' speed. “Suggested order” keeps about 3 weeks of stock.</p>
  <div class="tw"><table class="tbl"><thead><tr><th>Item</th><th class="r">In stock</th><th class="r">Sold, 30 days</th><th class="r">Days left</th><th class="r">Suggested order</th><th class="r">Value</th><th>Status</th></tr></thead><tbody>
  ${rows.map(i => `<tr><td><b>${esc(i.name)}</b><div class="mut sm">${esc(i.code)} · ${esc(i.cat)}</div></td><td class="r">${i.stock} ${esc(i.unit)}</td><td class="r">${i.sold}</td><td class="r">${i.days ?? '–'}</td><td class="r">${i.sug || '–'}</td><td class="r">${inr(i.stock * i.cost)}</td><td>${i.stock <= i.reorder ? '<span class="tag bad">Re-order</span>' : !i.sold ? '<span class="tag warn">Slow</span>' : '<span class="tag ok">OK</span>'}</td></tr>`).join('')}</tbody></table></div></div>`;
  $('#sx').onclick = () => excel(`stock-${today()}.xlsx`, { Stock: [['Code', 'Item', 'Category', 'HSN', 'Unit', 'In stock', 'Re-order level', 'Sold last 30 days', 'Days left', 'Suggested order', 'Cost', 'Value at cost'], ...rows.map(i => [i.code, i.name, i.cat, i.hsn, i.unit, i.stock, i.reorder, i.sold, i.days ?? '', i.sug, i.cost, r2(i.stock * i.cost)])] });
  $('#po').onclick = () => { const o = rows.filter(i => i.sug > 0); modal({ title: 'Order list', body: o.length ? `<p class="mut">Check with your owner judgement before sending to suppliers.</p><div class="tw"><table class="tbl"><thead><tr><th>Item</th><th class="r">Order</th><th class="r">Approx. cost</th></tr></thead><tbody>${o.map(i => `<tr><td>${esc(i.name)}</td><td class="r">${i.sug} ${esc(i.unit)}</td><td class="r">${inr(i.sug * i.cost)}</td></tr>`).join('')}<tr><td><b>Total</b></td><td></td><td class="r"><b>${inr(sum(o, i => i.sug * i.cost))}</b></td></tr></tbody></table></div>` : '<div class="empty">Nothing needs ordering.</div>', foot: o.length ? `<button class="btn" data-close>Close</button><button class="btn pri" id="pox">${ic('download')} Excel</button>` : '', onOpen: () => { if ($('#pox')) $('#pox').onclick = () => excel(`order-list-${today()}.xlsx`, { Order: [['Item', 'Code', 'Quantity', 'Unit', 'Approx. cost'], ...o.map(i => [i.name, i.code, i.sug, i.unit, r2(i.sug * i.cost)])] }); } }); };
};

// ----- GST -----
let gstM = '';
V.gst = () => {
  const months = [...new Set([...S.sales, ...S.purchases, ...S.returns].map(x => x.date.slice(0, 7)).concat(today().slice(0, 7)))].sort().reverse();
  const m = gstM || months[0];
  const inM = a => a.filter(x => x.date.startsWith(m));
  const s = inM(S.sales), p = inM(S.purchases), r = inM(S.returns), b2b = s.filter(x => x.gstin);
  const outTax = sum(s, 'tax') - sum(r, 'tax'), itc = sum(p, 'tax'), due = outTax - itc;
  $('#page').innerHTML = `<div class="row" style="margin-bottom:16px"><div class="seg">${months.slice(0, 6).map(x => `<button data-m="${x}" class="${x === m ? 'on' : ''}">${monthName(x)}</button>`).join('')}</div></div>
  <div class="kpis"><div class="kpi hi"><div class="l">${due >= 0 ? 'GST to pay (estimate)' : 'Extra input credit'}</div><div class="v">${inr(Math.abs(due))}</div><div class="s">output GST minus input credit</div></div>
   <div class="kpi"><div class="l">Sales, taxable</div><div class="v">${inr(sum(s, 'taxable'))}</div><div class="s">${s.length} bills · ${b2b.length} GST bills</div></div>
   <div class="kpi"><div class="l">Returns, taxable</div><div class="v">${inr(sum(r, 'taxable'))}</div><div class="s">${r.length} credit notes</div></div>
   <div class="kpi"><div class="l">Purchases, taxable</div><div class="v">${inr(sum(p, 'taxable'))}</div><div class="s">${p.length} supplier bills</div></div></div>
  <div class="card" style="margin-top:18px"><div class="hd"><div><h2>One Excel file for your CA</h2><p class="mut sm">Six sheets: sales register, B2B invoices, B2C summary, HSN summary, sales returns, purchase register. Matches how GSTR-1 and GSTR-3B are filled.</p></div><button class="btn pri big" id="gx">${ic('download')} Download GST pack for ${monthName(m)}</button></div></div>
  <p class="mut sm" style="margin-top:12px">All sales are treated as within ${esc(S.settings.state)} (CGST + SGST). Confirm the final figures with your CA before filing.</p>`;
  $$('[data-m]').forEach(b => b.onclick = () => { gstM = b.dataset.m; V.gst(); });
  $('#gx').onclick = () => {
    const LR = (list, party) => list.flatMap(b => b.lines.map(l => { const g = lineGross(l), tv = g / (1 + l.gst / 100); return [b.no, b.date, b[party] || '', b.gstin || '', l.name, l.hsn, l.qty, l.gst, r2(tv), r2((g - tv) / 2), r2((g - tv) / 2), r2(g)]; }));
    const H = p => ['Number', 'Date', p, 'GSTIN', 'Item', 'HSN', 'Qty', 'GST %', 'Taxable value', 'CGST', 'SGST', 'Total'];
    const h = {}; s.forEach(b => b.lines.forEach(l => { const k = l.hsn + '|' + l.gst, g = lineGross(l), tv = g / (1 + l.gst / 100); h[k] = h[k] || { hsn: l.hsn, gst: l.gst, unit: l.unit, q: 0, tv: 0, t: 0 }; h[k].q += l.qty; h[k].tv += tv; h[k].t += g - tv; }));
    const b2c = {}; s.filter(b => !b.gstin).forEach(b => b.lines.forEach(l => { const g = lineGross(l), tv = g / (1 + l.gst / 100); b2c[l.gst] = b2c[l.gst] || { tv: 0, t: 0 }; b2c[l.gst].tv += tv; b2c[l.gst].t += g - tv; }));
    excel(`GST-${m}.xlsx`, {
      'Sales register': [H('Customer'), ...LR(s, 'customer')],
      'B2B invoices': [['GSTIN of recipient', 'Receiver name', 'Invoice number', 'Invoice date', 'Invoice value', 'Place of supply (state code)', 'Taxable value', 'IGST', 'CGST', 'SGST'], ...b2b.map(b => [b.gstin, b.customer, b.no, b.date, b.total, (b.gstin || '').slice(0, 2) || shopStateCode(), b.taxable, b.igst ? b.tax : 0, b.igst ? 0 : r2(b.tax / 2), b.igst ? 0 : r2(b.tax - r2(b.tax / 2))])],
      'B2C summary': [['Place of supply', 'GST %', 'Taxable value', 'CGST', 'SGST'], ...Object.entries(b2c).map(([g, x]) => [S.settings.state, +g, r2(x.tv), r2(x.t / 2), r2(x.t / 2)])],
      'HSN summary': [['HSN', 'Unit', 'GST %', 'Total quantity', 'Taxable value', 'CGST', 'SGST', 'Total value'], ...Object.values(h).map(x => [x.hsn, x.unit, x.gst, x.q, r2(x.tv), r2(x.t / 2), r2(x.t / 2), r2(x.tv + x.t)])],
      'Sales returns': [[...H('Customer'), 'Against bill', 'Reason'], ...r.flatMap(b => LR([b], 'customer').map(x => [...x, b.saleNo, b.reason]))],
      'Purchase register': [[...H('Supplier'), 'Supplier bill no.'], ...p.flatMap(b => LR([b], 'supplier').map(x => [...x, b.invNo]))]
    });
    log('Downloaded GST pack for ' + monthName(m));
  };
};

// ----- books -----
function fyOf(d) { const y = +d.slice(0, 4), mo = +d.slice(5, 7); const s = mo >= 4 ? y : y - 1; return [s + '-04-01', (s + 1) + '-03-31', `${s}-${String(s + 1).slice(2)}`]; }
// ---------- accounts (Tally-style): every bill, return, purchase, expense and day close posts itself ----------
// Ledgers are worked out from the shop's records plus the vouchers entered by hand, so they can never drift apart.
const STATE_CODES = { 'Jammu and Kashmir': '01', 'Himachal Pradesh': '02', Punjab: '03', Chandigarh: '04', Uttarakhand: '05', Haryana: '06', Delhi: '07', Rajasthan: '08', 'Uttar Pradesh': '09', Bihar: '10', Sikkim: '11', 'Arunachal Pradesh': '12', Nagaland: '13', Manipur: '14', Mizoram: '15', Tripura: '16', Meghalaya: '17', Assam: '18', 'West Bengal': '19', Jharkhand: '20', Odisha: '21', Chhattisgarh: '22', 'Madhya Pradesh': '23', Gujarat: '24', Maharashtra: '27', Karnataka: '29', Goa: '30', Kerala: '32', 'Tamil Nadu': '33', Puducherry: '34', Telangana: '36', 'Andhra Pradesh': '37' };
const shopStateCode = () => (S.settings.gstin || '').slice(0, 2) || STATE_CODES[S.settings.state] || '21';
const otherState = gstin => !!gstin && /^\d{2}/.test(gstin) && gstin.slice(0, 2) !== shopStateCode();
const GROUPS = { 'Cash': 'Cash in hand', 'Bank': 'Bank accounts', 'Sales': 'Sales', 'Sales returns': 'Sales', 'Purchases': 'Purchases', 'Output CGST': 'Duties and taxes', 'Output SGST': 'Duties and taxes', 'Output IGST': 'Duties and taxes', 'Input CGST': 'Duties and taxes', 'Input SGST': 'Duties and taxes', 'Input IGST': 'Duties and taxes', 'Capital': 'Capital', 'Drawings': 'Capital', 'Opening stock': 'Stock', 'Customer advances': 'Current liabilities', 'Cash shortage': 'Indirect expenses', 'Cash excess': 'Indirect income', 'Other income': 'Indirect income', 'Discount received': 'Indirect income', 'Furniture and fittings': 'Fixed assets', 'Computers and equipment': 'Fixed assets', 'Loans taken': 'Loans', 'Deposits paid': 'Current assets' };
const PL_GROUPS = ['Sales', 'Purchases', 'Direct expenses', 'Indirect expenses', 'Indirect income'];
const groupOf = l => GROUPS[l] || (l.startsWith('Customer: ') ? 'Sundry debtors' : l.startsWith('Supplier: ') ? 'Sundry creditors' : l.startsWith('Expense: ') ? 'Indirect expenses' : 'Current assets');
const custL = b => 'Customer: ' + ((b.customer && b.customer !== 'Walk-in customer') ? b.customer + (b.phone ? ' (' + b.phone + ')' : '') : 'Walk-in');
const supL = p => 'Supplier: ' + (p.supplier || 'Unknown');
const moneyL = m => /^(Cash|Paid in cash|Paid)$/i.test(m || 'Cash') ? 'Cash' : 'Bank';
const VTYPES = { Receipt: ['Money in', '#0f9d58', 'cash'], Payment: ['Money out', '#e8453c', 'wallet'], Contra: ['Cash ↔ bank', '#7c4dff', 'scale'], Journal: ['Adjustment', '#f29900', 'edit'], Sales: ['Sales bill', '#2453d4', 'receipt'], 'Credit note': ['Sales return', '#c2185b', 'ret'], Purchase: ['Purchase bill', '#00897b', 'truck'], Expense: ['Expense', '#ef6c00', 'wallet'], Opening: ['Opening', '#546e7a', 'home'] };
function taxLines(b, side, inp) { // side +1 debit, -1 credit
  const p = inp ? 'Input ' : 'Output ', t = b.tax || 0;
  if (b.igst) return [[p + 'IGST', side * t]];
  const c = r2(t / 2); return [[p + 'CGST', side * c], [p + 'SGST', side * r2(t - c)]];
}
const recAgainst = no => (S.vouchers || []).filter(v => !v.cancelled && v.against === no);
function billDue(b) { if (b.mode !== 'Credit') return 0; const paid = sum(recAgainst(b.no), v => v.amount || 0) + (b.paid && !recAgainst(b.no).length ? b.total : 0); const ret = sum(S.returns.filter(r => r.saleNo === b.no && r.mode === 'Reduce what they owe'), 'total'); return r2(Math.max(0, b.total - paid - ret)); }
function purDue(p) { if (p.paid) { return recAgainst(p.no).length ? r2(Math.max(0, p.total - sum(recAgainst(p.no), v => v.amount || 0))) : 0; } return r2(Math.max(0, p.total - sum(recAgainst(p.no), v => v.amount || 0))); }
function postings() {
  const E = [], st = S.settings, add = (date, type, no, party, note, lines, ref) => E.push({ date, type, no, party, note, lines: lines.filter(x => Math.abs(x[1]) > 0.004).map(([l, a]) => ({ l, a: r2(a) })), ref });
  const start = st.startDate || [S.sales[0]?.date, S.purchases[0]?.date, S.expenses[0]?.date].filter(Boolean).sort()[0] || today();
  const cap = (+st.cash0 || 0) + (+st.bank0 || 0) + (+st.openStock || 0);
  if (cap) add(start, 'Opening', 'OPEN', '', 'Starting figures', [['Cash', +st.cash0 || 0], ['Bank', +st.bank0 || 0], ['Opening stock', +st.openStock || 0], ['Capital', -cap]]);
  for (const b of S.sales) add(b.date, 'Sales', b.no, b.customer, b.mode, [[b.mode === 'Credit' ? custL(b) : moneyL(b.mode), b.total], ['Sales', -b.taxable], ...taxLines(b, -1)], b);
  for (const b of S.sales) if (b.mode === 'Credit' && b.paid && !recAgainst(b.no).length) add(b.paidOn || b.date, 'Receipt', 'R-' + b.no, b.customer, 'Credit bill paid', [['Cash', b.total], [custL(b), -b.total]]);
  for (const r of S.returns) { const sb0 = S.sales.find(x => x.no === r.saleNo) || r; const to = r.mode === 'Reduce what they owe' ? custL(sb0) : r.mode === 'Adjust in next bill' ? 'Customer advances' : moneyL(r.mode);
    add(r.date, 'Credit note', r.no, r.customer, 'Return against ' + (r.saleNo || ''), [['Sales returns', r.taxable], ...taxLines(r, 1), [to, -r.total]], r); }
  for (const p of S.purchases) { const pay = p.paid ? (p.payMode === 'Bank' ? 'Bank' : 'Cash') : supL(p);
    add(p.date, 'Purchase', p.no, p.supplier, 'Bill ' + (p.invNo || ''), [['Purchases', p.taxable], ...taxLines(p, 1, true), [p.paid && !p.paidOn ? pay : supL(p), -p.total]], p);
    if (p.paid && p.paidOn && !recAgainst(p.no).length) add(p.paidOn, 'Payment', 'P-' + p.no, p.supplier, 'Supplier paid', [[supL(p), p.total], ['Cash', -p.total]]); }
  for (const e of S.expenses) add(e.date, 'Expense', e.rid || 'EXP', e.head, e.note || '', [['Expense: ' + e.head, e.amount], [moneyL(e.mode), -e.amount]]);
  for (const c of S.closings) { if (c.deposited > 0) add(c.date, 'Contra', 'DEP-' + c.date, '', 'Cash deposited in bank', [['Bank', c.deposited], ['Cash', -c.deposited]]);
    if (c.diff < 0) add(c.date, 'Journal', 'SHORT-' + c.date, c.by, 'Cash short at day close', [['Cash shortage', -c.diff], ['Cash', c.diff]]);
    if (c.diff > 0) add(c.date, 'Journal', 'EXTRA-' + c.date, c.by, 'Extra cash at day close', [['Cash', c.diff], ['Cash excess', -c.diff]]); }
  for (const v of S.vouchers || []) if (!v.cancelled) add(v.date, v.type, v.no, v.party || '', v.note || '', v.lines.map(x => [x.l, (x.dr || 0) - (x.cr || 0)]), v);
  return E.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
}
function balances(E, upto, from) { const B = {}; for (const e of E) { if (upto && e.date > upto) continue; if (from && e.date < from) continue; for (const x of e.lines) B[x.l] = (B[x.l] || 0) + x.a; } return B; }
function ledgerNames(E) { const s = new Set(['Cash', 'Bank', 'Capital', 'Drawings', 'Sales', 'Purchases', 'Other income']); E.forEach(e => e.lines.forEach(x => s.add(x.l))); (S.settings.ledgers || []).forEach(l => s.add(l)); return [...s].sort((a, b) => groupOf(a).localeCompare(groupOf(b)) || a.localeCompare(b)); }
// Stock on a past date: today's stock with later movements undone, at today's (average) cost before GST.
function stockValueOn(d) {
  if (d >= today()) return r2(sum(S.items, i => Math.max(0, i.stock) * i.cost / (1 + i.gst / 100)));
  const q = Object.fromEntries(S.items.map(i => [i.id, i.stock]));
  S.sales.filter(b => b.date > d).forEach(b => b.lines.forEach(l => q[l.id] = (q[l.id] || 0) + l.qty));
  S.purchases.filter(b => b.date > d).forEach(b => b.lines.forEach(l => q[l.id] = (q[l.id] || 0) - l.qty));
  S.returns.filter(b => b.date > d && !/Broken/.test(b.reason || '')).forEach(b => b.lines.forEach(l => q[l.id] = (q[l.id] || 0) - l.qty));
  S.adjustments.filter(a => a.date > d).forEach(a => q[a.id] = (q[a.id] || 0) - a.qty);
  return r2(sum(S.items, i => Math.max(0, q[i.id] || 0) * i.cost / (1 + i.gst / 100)));
}
const fyList = () => { const ys = new Set([fyOf(today())[2]]); [...S.sales, ...S.purchases, ...S.expenses].forEach(x => ys.add(fyOf(x.date)[2])); return [...ys].sort().reverse(); };
const fyRange = fy => { const s = +fy.slice(0, 4); return [s + '-04-01', (s + 1) + '-03-31', fy]; };
let accFy = null;
function fyPick(id) { const list = fyList(); if (!accFy || !list.includes(accFy)) accFy = list[0]; return `<select class="in" id="${id}" style="width:auto">${list.map(f => `<option ${f === accFy ? 'selected' : ''}>${f}</option>`).join('')}</select>`; }
function accounts(fy) {
  const [from, to] = fyRange(fy), E = postings(), all = balances(E, to), open = balances(E, dstr(new Date(new Date(from + 'T12:00') - 864e5)));
  const per = {}; for (const e of E) if (e.date >= from && e.date <= to) for (const x of e.lines) per[x.l] = (per[x.l] || 0) + x.a;
  const isPL = l => PL_GROUPS.includes(groupOf(l));
  const startDate = E[0]?.date || from;
  const openStk = from <= startDate ? (+S.settings.openStock || 0) : stockValueOn(dstr(new Date(new Date(from + 'T12:00') - 864e5)));
  const closeStk = stockValueOn(to < today() ? to : today());
  const plRows = Object.entries(per).filter(([l]) => isPL(l));
  const income = -sum(plRows, r => r[1]); // credit balances are income
  const profit = r2(income - openStk + closeStk);
  // Balance sheet at year end: every non profit-and-loss ledger, stock at closing value, all profits to date.
  const cumPL = -sum(Object.entries(all).filter(([l]) => isPL(l)), r => r[1]) - (+S.settings.openStock || 0) + closeStk;
  const bsRows = Object.entries(all).filter(([l, v]) => !isPL(l) && l !== 'Opening stock' && Math.abs(v) > 0.004);
  return { from, to, E, all, open, per, profit, openStk, closeStk, plRows, bsRows, cumPL: r2(cumPL), earlier: r2(cumPL - profit) };
}
// ----- vouchers and day book -----
let dbFrom = null, dbTo = null, dbType = 'All';
V.vouchers = () => {
  dbFrom = dbFrom || today(); dbTo = dbTo || today();
  const E = postings().filter(e => e.date >= dbFrom && e.date <= dbTo && (dbType === 'All' || e.type === dbType)).reverse();
  const tot = e => sum(e.lines.filter(x => x.a > 0), x => x.a);
  $('#page').innerHTML = `<div class="vbtns">${['Receipt', 'Payment', 'Contra', 'Journal'].map(t => `<button class="vbtn" data-nv="${t}" style="--c:${VTYPES[t][1]}">${ic(VTYPES[t][2])}<b>${t}</b><span>${VTYPES[t][0]}</span></button>`).join('')}</div>
   <div class="card" style="margin-top:16px"><div class="hd"><h2>Day book</h2><div class="row"><input class="in" type="date" id="dbf" value="${dbFrom}" style="width:170px"><span class="mut">to</span><input class="in" type="date" id="dbt" value="${dbTo}" style="width:170px"><select class="in" id="dbty" style="width:auto">${['All', ...Object.keys(VTYPES)].map(t => `<option ${t === dbType ? 'selected' : ''}>${t}</option>`).join('')}</select><button class="btn" id="dbx">${ic('download')} Excel</button></div></div>
   <div class="tw"><table class="tbl"><thead><tr><th>Date</th><th>Type</th><th>Number</th><th>Party / details</th><th class="r">Amount</th><th></th></tr></thead><tbody>${E.slice(0, 400).map((e, i) => `<tr><td>${esc(niceDate(e.date))}</td><td><span class="vchip" style="--c:${(VTYPES[e.type] || VTYPES.Journal)[1]}">${esc(e.type)}</span></td><td><b>${esc(e.no)}</b></td><td>${esc(e.party || '')} <span class="mut">${esc(e.note || '')}</span></td><td class="r"><b>${inr(tot(e), 1)}</b></td><td class="r"><button class="btn s" data-vo="${i}">Open</button></td></tr>`).join('') || '<tr><td colspan="6" class="empty">Nothing on these days.</td></tr>'}</tbody></table></div></div>`;
  const keepD = () => { dbFrom = $('#dbf').value || today(); dbTo = $('#dbt').value || dbFrom; dbType = $('#dbty').value; V.vouchers(); };
  ['#dbf', '#dbt', '#dbty'].forEach(s => $(s).onchange = keepD);
  $$('[data-nv]').forEach(b => b.onclick = () => voucherForm(b.dataset.nv));
  $$('[data-vo]').forEach(b => b.onclick = () => voucherView(E[b.dataset.vo]));
  $('#dbx').onclick = () => excel(`day-book-${dbFrom}-to-${dbTo}.xlsx`, { 'Day book': [['Date', 'Type', 'Number', 'Party', 'Details', 'Ledger', 'Debit', 'Credit'], ...E.slice().reverse().flatMap(e => e.lines.map(x => [e.date, e.type, e.no, e.party, e.note, x.l, x.a > 0 ? x.a : '', x.a < 0 ? -x.a : '']))] });
};
function voucherView(e) {
  const v = e.ref && e.ref.lines && e.ref.type === e.type && (S.vouchers || []).includes(e.ref) ? e.ref : null;
  modal({ title: esc(e.type) + ' ' + esc(e.no), body: `<p class="mut">${esc(niceDate(e.date))} · ${esc(e.party || '')} ${esc(e.note || '')}${v && v.against ? ' · against ' + esc(v.against) : ''}${v ? ' · entered by ' + esc(v.by || '') : ''}</p>
   <table class="tbl"><thead><tr><th>Ledger</th><th class="r">Debit</th><th class="r">Credit</th></tr></thead><tbody>${e.lines.map(x => `<tr><td>${esc(x.l)}</td><td class="r">${x.a > 0 ? inr(x.a, 1) : ''}</td><td class="r">${x.a < 0 ? inr(-x.a, 1) : ''}</td></tr>`).join('')}</tbody></table>
   ${v ? '' : '<p class="mut sm" style="margin-top:10px">Made by itself from a bill, return, purchase, expense or day close. To change it, change that entry.</p>'}`,
    foot: `${v && !HOME ? `<button class="btn danger" id="vcan" style="margin-right:auto">Cancel this voucher</button>` : ''}<button class="btn" data-close>Close</button>`,
    onOpen: () => { if ($('#vcan')) $('#vcan').onclick = () => { if (locked(v.date)) return toast('This year is locked', 'bad'); ownerCheck('Cancel voucher ' + v.no, () => ask('Cancel voucher', `Cancel ${esc(v.no)}? It stays in the records, marked cancelled.`, 'Cancel voucher', () => { v.cancelled = { by: user.name, at: new Date().toISOString() }; log('Cancelled voucher ' + v.no); save(); closeModal(); render(); }, true)); }; } });
}
const locked = d => !!S.settings.lockUpto && d <= S.settings.lockUpto;
function voucherForm(type, preset) {
  const E = postings(), names = ledgerNames(E), money = ['Cash', 'Bank'];
  const partyOpts = names.filter(l => !money.includes(l));
  const opt = (list, sel) => list.map(l => `<option ${l === sel ? 'selected' : ''}>${esc(l)}</option>`).join('');
  const dues = type === 'Receipt' ? S.sales.filter(b => billDue(b) > 0) : type === 'Payment' ? S.purchases.filter(p => purDue(p) > 0) : [];
  const p0 = preset || {};
  let body;
  if (type === 'Journal') body = `<div id="jl">${[0, 1].map(() => jRow(names)).join('')}</div><button class="btn s" id="jadd">${ic('plus')} Add line</button><p class="mut sm" id="jt" style="margin-top:8px"></p>`;
  else body = `<div class="form" style="grid-template-columns:1fr 1fr">
    ${type === 'Contra' ? `<label class="f">From<select class="in" id="vf">${opt(money, 'Cash')}</select></label><label class="f">To<select class="in" id="vt">${opt(money, 'Bank')}</select></label>`
      : `<label class="f">${type === 'Receipt' ? 'Received from' : 'Paid to'}<input class="in" id="vp" list="vpl" value="${esc(p0.party || '')}" placeholder="${type === 'Receipt' ? 'Customer, or Other income' : 'Supplier, expense, Drawings...'}"><datalist id="vpl">${opt(partyOpts)}${type === 'Payment' ? ['Expense: Shop rent', 'Expense: Salary', 'Expense: Electricity', 'Drawings', 'Furniture and fittings', 'Computers and equipment'].map(x => `<option>${x}</option>`).join('') : '<option>Other income</option><option>Loans taken</option>'}</datalist></label>
         <label class="f">${type === 'Receipt' ? 'Into' : 'From'}<select class="in" id="vm">${opt(money, p0.money || 'Cash')}</select></label>`}
    <label class="f">Amount (₹)<input class="in" id="va" inputmode="decimal" value="${p0.amount || ''}" style="font-size:20px"></label><label class="f">Date<input class="in" type="date" id="vd" value="${today()}"></label>
    ${dues.length ? `<label class="f" style="grid-column:1/-1">Against bill (optional)<select class="in" id="vag"><option value="">Not against a bill</option>${dues.map(b => `<option value="${esc(b.no)}" ${b.no === p0.against ? 'selected' : ''}>${esc(b.no)} · ${esc(b.customer || b.supplier)} · due ${inr(type === 'Receipt' ? billDue(b) : purDue(b))}</option>`).join('')}</select></label>` : ''}
    <label class="f" style="grid-column:1/-1">Note<input class="in" id="vn" value="${esc(p0.note || '')}"></label></div>`;
  modal({ title: `<span class="vchip" style="--c:${VTYPES[type][1]}">${type}</span> ${VTYPES[type][0]}`, wide: type === 'Journal', body,
    foot: `<button class="btn" data-close>Cancel</button><button class="btn pri" id="vok">Save</button>`,
    onOpen: () => {
      if (type === 'Journal') { const tot = () => { let d = 0, c = 0; $$('.jrow').forEach(r => { d += +r.querySelector('.jd').value || 0; c += +r.querySelector('.jc').value || 0; }); $('#jt').innerHTML = `Debit ${inr(d, 1)} · Credit ${inr(c, 1)} ${Math.abs(d - c) < 0.01 && d ? '<span class="tag ok">Balanced</span>' : '<span class="tag warn">Must be equal</span>'}`; };
        $('#jadd').onclick = () => { $('#jl').insertAdjacentHTML('beforeend', jRow(names)); $('#jl').oninput = tot; }; $('#jl').oninput = tot; tot(); }
      if ($('#vag')) $('#vag').onchange = e => { const b = [...S.sales, ...S.purchases].find(x => x.no === e.target.value); if (b) { $('#vp').value = type === 'Receipt' ? custL(b) : supL(b); $('#va').value = type === 'Receipt' ? billDue(b) : purDue(b); } };
      $('#vok').onclick = () => {
        const date = $('#vd') ? $('#vd').value : today(); let lines, party = '', amount = 0, against = '';
        if (locked(date)) return toast('That date is in a locked year', 'bad');
        if (type === 'Journal') { lines = $$('.jrow').map(r => ({ l: r.querySelector('.jl').value.trim(), dr: r2(+r.querySelector('.jd').value || 0), cr: r2(+r.querySelector('.jc').value || 0) })).filter(x => x.l && (x.dr || x.cr));
          const d = sum(lines, 'dr'), c = sum(lines, 'cr'); if (lines.length < 2 || Math.abs(d - c) > 0.005 || !d) return toast('Debit and credit must be equal', 'bad'); amount = d; }
        else { amount = r2(+$('#va').value || 0); if (amount <= 0) return toast('Enter the amount', 'bad');
          if (type === 'Contra') { const f = $('#vf').value, t2 = $('#vt').value; if (f === t2) return toast('Choose two different accounts', 'bad'); lines = [{ l: t2, dr: amount }, { l: f, cr: amount }]; }
          else { party = $('#vp').value.trim(); if (!party) return toast(type === 'Receipt' ? 'Who gave the money?' : 'Who was paid?', 'bad'); against = $('#vag') ? $('#vag').value : '';
            const m = $('#vm').value; lines = type === 'Receipt' ? [{ l: m, dr: amount }, { l: party, cr: amount }] : [{ l: party, dr: amount }, { l: m, cr: amount }]; } }
        const v = { type, date, lines, party, amount, against, note: $('#vn') ? $('#vn').value : '', by: user.name };
        if (HOME) return homeSend('voucher', v, type + ' voucher');
        saveVoucher(v); closeModal(); render(); toast(type + ' ' + v.no + ' saved');
      };
    } });
}
function saveVoucher(v) {
  S.vouchers = S.vouchers || []; S.seq.v = S.seq.v || {};
  const k = { Receipt: 'RCP', Payment: 'PAY', Contra: 'CON', Journal: 'JRN' }[v.type] || 'VCH'; S.seq.v[k] = (S.seq.v[k] || 0) + 1;
  v.no = k + '-' + String(S.seq.v[k]).padStart(4, '0'); v.rid = newId('V'); v.at = new Date().toISOString();
  if (!(S.settings.ledgers || []).length) S.settings.ledgers = [];
  v.lines.forEach(x => { if (!S.settings.ledgers.includes(x.l)) S.settings.ledgers.push(x.l); });
  S.vouchers.push(v); log(`${v.type} voucher ${v.no} ${inr(v.amount || 0)}${v.party ? ' · ' + v.party : ''}`); save(); return v;
}
function jRow(names) { return `<div class="jrow row" style="margin-bottom:6px"><input class="in sp jl" list="jll" placeholder="Ledger"><datalist id="jll">${names.map(n => `<option>${esc(n)}</option>`).join('')}</datalist><input class="in jd" inputmode="decimal" placeholder="Debit" style="width:120px"><input class="in jc" inputmode="decimal" placeholder="Credit" style="width:120px"></div>`; }
// ----- ledgers and dues -----
let ledSel = null;
V.ledgers = () => {
  const f = fyPick('lfy'), [from, to] = fyRange(accFy), E = postings(), names = ledgerNames(E), B = balances(E, to);
  if (ledSel && !names.includes(ledSel)) ledSel = null;
  const custDue = S.sales.filter(b => billDue(b) > 0), supDue = S.purchases.filter(p => purDue(p) > 0);
  const grp = {}; names.forEach(n => (grp[groupOf(n)] = grp[groupOf(n)] || []).push(n));
  const bal = v => v > 0.004 ? `<span class="dr">${inr(v, 1)} Dr</span>` : v < -0.004 ? `<span class="cr">${inr(-v, 1)} Cr</span>` : '<span class="mut">0</span>';
  let stmt = '';
  if (ledSel) { const rows = E.filter(e => e.date <= to && e.lines.some(x => x.l === ledSel)); let run = sum(rows.filter(e => e.date < from), e => sum(e.lines.filter(x => x.l === ledSel), x => x.a)); const op = run;
    stmt = `<div class="card"><div class="hd"><div><h2>${esc(ledSel)}</h2><span class="mut sm">${esc(groupOf(ledSel))} · ${accFy}</span></div><button class="btn" id="lx">${ic('download')} Excel</button></div><div class="tw" style="max-height:62vh"><table class="tbl"><thead><tr><th>Date</th><th>Entry</th><th>Details</th><th class="r">Debit</th><th class="r">Credit</th><th class="r">Balance</th></tr></thead><tbody><tr><td></td><td colspan="4"><b>Opening balance</b></td><td class="r">${bal(op)}</td></tr>
     ${rows.filter(e => e.date >= from).map(e => { const a = sum(e.lines.filter(x => x.l === ledSel), x => x.a); run += a; return `<tr><td>${esc(niceDate(e.date))}</td><td><span class="vchip" style="--c:${(VTYPES[e.type] || VTYPES.Journal)[1]}">${esc(e.type)}</span> ${esc(e.no)}</td><td class="mut">${esc(e.party || '')} ${esc(e.note || '')}</td><td class="r">${a > 0 ? inr(a, 1) : ''}</td><td class="r">${a < 0 ? inr(-a, 1) : ''}</td><td class="r">${bal(run)}</td></tr>`; }).join('')}</tbody></table></div></div>`; }
  $('#page').innerHTML = `<div class="row" style="margin-bottom:14px"><span class="mut">Financial year</span>${f}<span class="sp"></span><button class="btn" id="nled">${ic('plus')} New ledger</button></div>
   <div class="kpis" style="margin-bottom:16px"><div class="kpi c1"><div class="l">Cash in hand</div><div class="v">${inr(B.Cash || 0)}</div></div><div class="kpi c2"><div class="l">Bank and UPI</div><div class="v">${inr(B.Bank || 0)}</div></div><div class="kpi c3"><div class="l">Customers owe you</div><div class="v">${inr(sum(custDue, billDue))}</div><div class="s">${custDue.length} bills</div></div><div class="kpi c4"><div class="l">You owe suppliers</div><div class="v">${inr(sum(supDue, purDue))}</div><div class="s">${supDue.length} bills</div></div></div>
   <div class="grid g21"><div>${stmt || `<div class="grid g2"><div class="card"><h2>Customers who owe you</h2>${custDue.map(b => `<div class="row" style="padding:7px 0;border-bottom:1px solid #f1efea"><span><b>${esc(b.customer)}</b> <span class="mut sm">${esc(b.no)} · ${esc(niceDate(b.date))}</span></span><span class="sp"></span><b>${inr(billDue(b))}</b>${HOME ? '' : `<button class="btn s" data-rcv="${esc(b.no)}">Receive</button>`}</div>`).join('') || '<div class="empty">Nobody owes you.</div>'}</div>
     <div class="card"><h2>Suppliers you owe</h2>${supDue.map(p => `<div class="row" style="padding:7px 0;border-bottom:1px solid #f1efea"><span><b>${esc(p.supplier)}</b> <span class="mut sm">${esc(p.invNo || p.no)} · ${esc(niceDate(p.date))}</span></span><span class="sp"></span><b>${inr(purDue(p))}</b>${HOME ? '' : `<button class="btn s" data-pay="${esc(p.no)}">Pay</button>`}</div>`).join('') || '<div class="empty">You owe nobody.</div>'}</div></div>`}</div>
   <div class="card"><h2>All ledgers</h2><div class="tw" style="max-height:66vh">${Object.entries(grp).map(([g, ls]) => `<div class="lgrp">${esc(g)}</div>${ls.map(l => `<button class="lrow ${l === ledSel ? 'on' : ''}" data-led="${esc(l)}"><span>${esc(l)}</span>${bal(B[l] || 0)}</button>`).join('')}`).join('')}</div>${ledSel ? '<button class="btn s" id="lback" style="margin-top:10px">Back to dues</button>' : ''}</div></div>`;
  $('#lfy').onchange = e => { accFy = e.target.value; V.ledgers(); };
  $$('[data-led]').forEach(b => b.onclick = () => { ledSel = b.dataset.led; V.ledgers(); });
  if ($('#lback')) $('#lback').onclick = () => { ledSel = null; V.ledgers(); };
  $$('[data-rcv]').forEach(b => b.onclick = () => { const s = S.sales.find(x => x.no === b.dataset.rcv); voucherForm('Receipt', { party: custL(s), amount: billDue(s), against: s.no }); });
  $$('[data-pay]').forEach(b => b.onclick = () => { const p = S.purchases.find(x => x.no === b.dataset.pay); voucherForm('Payment', { party: supL(p), amount: purDue(p), against: p.no }); });
  $('#nled').onclick = () => modal({ title: 'New ledger', body: `<label class="f">Name<input class="in" id="nl" placeholder="For example: Expense: Packing material, Furniture and fittings, Supplier: Kolkata Crockery"></label><p class="mut sm">Start with “Customer: ”, “Supplier: ” or “Expense: ” to put it in that group.</p>`, foot: '<button class="btn" data-close>Cancel</button><button class="btn pri" id="nlok">Add</button>', onOpen: () => { $('#nl').focus(); $('#nlok').onclick = () => { const n = $('#nl').value.trim(); if (!n) return; S.settings.ledgers = S.settings.ledgers || []; if (!S.settings.ledgers.includes(n)) S.settings.ledgers.push(n); log('New ledger ' + n); save(); closeModal(); ledSel = n; V.ledgers(); }; } });
  if ($('#lx')) $('#lx').onclick = () => { const rows = E.filter(e => e.date >= from && e.date <= to && e.lines.some(x => x.l === ledSel)); excel(`ledger-${ledSel.replace(/[^\w]+/g, '-')}-${accFy}.xlsx`, { Ledger: [['Date', 'Type', 'Number', 'Details', 'Debit', 'Credit'], ...rows.map(e => { const a = sum(e.lines.filter(x => x.l === ledSel), x => x.a); return [e.date, e.type, e.no, (e.party || '') + ' ' + (e.note || ''), a > 0 ? r2(a) : '', a < 0 ? r2(-a) : '']; })] }); };
};
// ----- trial balance, profit and loss, balance sheet -----
let bookTab = 'pl';
V.books = () => {
  const st = S.settings, f = fyPick('bfy'), A = accounts(accFy);
  const amt = v => inr(v, 1);
  const tb = Object.entries(A.all).filter(([, v]) => Math.abs(v) > 0.004).sort((a, b) => groupOf(a[0]).localeCompare(groupOf(b[0])) || a[0].localeCompare(b[0]));
  const tbD = sum(tb.filter(r => r[1] > 0), r => r[1]), tbC = -sum(tb.filter(r => r[1] < 0), r => r[1]);
  const inc = A.plRows.filter(r => r[1] < 0).map(([l, v]) => [l, -v]), exp = A.plRows.filter(r => r[1] > 0);
  const assets = A.bsRows.filter(r => r[1] > 0).map(([l, v]) => [l, v]); assets.push(['Closing stock (at cost, before GST)', A.closeStk]);
  const liab = A.bsRows.filter(r => r[1] < 0).map(([l, v]) => [l, -v]); liab.push(['Profit of earlier years', A.earlier], ['Profit this year', A.profit]);
  const TA = sum(assets, r => r[1]), TL = sum(liab, r => r[1]), ok = Math.abs(TA - TL) < 1 && Math.abs(tbD - tbC) < 1;
  const list = (rows, t, cls) => `${rows.map(([l, v]) => `<div class="brow"><span>${esc(l)}</span><span class="num ${v < 0 ? 'neg' : ''}">${amt(v)}</span></div>`).join('')}<div class="brow tot ${cls || ''}"><b>Total</b><b class="num">${amt(t)}</b></div>`;
  const gross = sum(A.plRows.filter(([l]) => ['Sales', 'Purchases'].includes(groupOf(l))), r => -r[1]) - A.openStk + A.closeStk;
  $('#page').innerHTML = `<div class="row" style="margin-bottom:14px"><span class="mut">Financial year</span>${f}<div class="seg">${[['pl', 'Profit & loss'], ['bs', 'Balance sheet'], ['tb', 'Trial balance'], ['set', 'Starting figures']].map(([k, l]) => `<button class="${k === bookTab ? 'on' : ''}" data-bt="${k}">${l}</button>`).join('')}</div><span class="sp"></span>${ok ? '<span class="tag ok">Books balance</span>' : '<span class="tag bad">Books do not balance, please tell me</span>'}<button class="btn pri" id="bx">${ic('download')} Excel for CA</button></div>
   <div class="kpis" style="margin-bottom:16px"><div class="kpi c1"><div class="l">Net profit ${accFy}</div><div class="v">${inr(A.profit)}</div></div><div class="kpi c2"><div class="l">Gross profit</div><div class="v">${inr(gross)}</div></div><div class="kpi c3"><div class="l">Closing stock</div><div class="v">${inr(A.closeStk)}</div></div><div class="kpi c4"><div class="l">Cash + bank</div><div class="v">${inr((A.all.Cash || 0) + (A.all.Bank || 0))}</div></div></div>
   <div id="bbody"></div>`;
  const body = {
    pl: () => `<div class="grid g2"><div class="card bcard"><h2>Expenses side</h2><div class="brow"><span>Opening stock</span><span class="num">${amt(A.openStk)}</span></div>${list(exp, A.openStk + sum(exp, r => r[1]) + Math.max(0, A.profit), 'x')}${A.profit >= 0 ? `<div class="brow good"><b>Net profit</b><b class="num">${amt(A.profit)}</b></div>` : ''}</div>
      <div class="card bcard"><h2>Income side</h2>${list([...inc, ['Closing stock', A.closeStk]], sum(inc, r => r[1]) + A.closeStk + Math.max(0, -A.profit))}${A.profit < 0 ? `<div class="brow badrow"><b>Net loss</b><b class="num">${amt(-A.profit)}</b></div>` : ''}</div></div>`,
    bs: () => `<div class="grid g2"><div class="card bcard"><h2>Capital and liabilities</h2>${list(liab, TL)}</div><div class="card bcard"><h2>Assets</h2>${list(assets, TA)}</div></div>`,
    tb: () => `<div class="card"><h2>Trial balance up to ${esc(niceDate(A.to))}</h2><div class="tw"><table class="tbl"><thead><tr><th>Ledger</th><th>Group</th><th class="r">Debit</th><th class="r">Credit</th></tr></thead><tbody>${tb.map(([l, v]) => `<tr><td>${esc(l)}</td><td class="mut">${esc(groupOf(l))}</td><td class="r">${v > 0 ? amt(v) : ''}</td><td class="r">${v < 0 ? amt(-v) : ''}</td></tr>`).join('')}<tr><td colspan="2"><b>Total</b></td><td class="r"><b>${amt(tbD)}</b></td><td class="r"><b>${amt(tbC)}</b></td></tr></tbody></table></div></div>`,
    set: () => `<div class="card"><h2>Starting figures</h2><p class="mut sm">Fill these once, as on the day the shop opened.</p><div class="form" style="grid-template-columns:repeat(3,1fr);margin-top:10px">
      <label class="f">Cash in hand at start (₹)<input class="in" id="bk" value="${+st.cash0 || 0}"></label><label class="f">Money in bank at start (₹)<input class="in" id="bb" value="${+st.bank0 || 0}"></label><label class="f">Stock value at start, at cost before GST (₹)<input class="in" id="bo" value="${+st.openStock || 0}"></label><label class="f">Start date<input class="in" type="date" id="bsd" value="${st.startDate || ''}"></label></div>
      <h2 style="margin-top:20px">Lock a year</h2><p class="mut sm">After your CA files the returns, lock the year so nothing before that date can be changed by mistake.</p><div class="row" style="margin-top:8px"><label class="f">Locked up to<input class="in" type="date" id="blk" value="${st.lockUpto || ''}"></label></div></div>`
  };
  $('#bbody').innerHTML = body[bookTab]();
  $('#bfy').onchange = e => { accFy = e.target.value; V.books(); };
  $$('[data-bt]').forEach(b => b.onclick = () => { bookTab = b.dataset.bt; V.books(); });
  if (bookTab === 'set') { [['bk', 'cash0'], ['bb', 'bank0'], ['bo', 'openStock']].forEach(([i, k]) => $('#' + i).onchange = e => { if (HOME) return toast('Change starting figures on the shop laptop', 'bad'); st[k] = +e.target.value || 0; st.capital = (+st.cash0 || 0) + (+st.bank0 || 0) + (+st.openStock || 0); log('Changed starting figure: ' + k); save(); V.books(); });
    $('#bsd').onchange = e => { st.startDate = e.target.value; save(); V.books(); };
    $('#blk').onchange = e => { if (HOME) return; ownerCheck('Lock the books', () => { st.lockUpto = e.target.value; log('Books locked up to ' + (st.lockUpto || 'nothing')); save(); V.books(); }); }; }
  $('#bx').onclick = () => excel(`accounts-${accFy}.xlsx`, { 'Profit and loss': [['Item', 'Amount'], ['Opening stock', A.openStk], ...exp.map(r => [r[0], r2(r[1])]), ...inc.map(r => [r[0], -r2(r[1])]), ['Closing stock', -A.closeStk], ['Net profit', A.profit]],
    'Balance sheet': [['Capital and liabilities', 'Amount'], ...liab.map(r => [r[0], r2(r[1])]), ['Total', r2(TL)], [], ['Assets', 'Amount'], ...assets.map(r => [r[0], r2(r[1])]), ['Total', r2(TA)]],
    'Trial balance': [['Ledger', 'Group', 'Debit', 'Credit'], ...tb.map(([l, v]) => [l, groupOf(l), v > 0 ? r2(v) : '', v < 0 ? r2(-v) : '']), ['Total', '', r2(tbD), r2(tbC)]],
    'Day book': [['Date', 'Type', 'Number', 'Party', 'Details', 'Ledger', 'Debit', 'Credit'], ...A.E.filter(e => e.date >= A.from && e.date <= A.to).flatMap(e => e.lines.map(x => [e.date, e.type, e.no, e.party, e.note, x.l, x.a > 0 ? x.a : '', x.a < 0 ? -x.a : '']))] });
};

// ----- CCTV live view -----
// Shop laptop: takes pictures from the recorder over the shop network and sends them straight to the home laptop
// (peer to peer, locked, like a video call). The online account only passes the "hello" between the two laptops.
// If a direct link is not possible, the home laptop gets a still picture every few seconds through the online account.
const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
const CAM_SIG_MAX = 90e3, CAM_SESSION = 30 * 60e3;
let CC = null, camPc = null, camAns = null, camSid = '', camLoop = null, camHomeT = null, camShopT = null, camLastSid = '', camShown = {}, camWant = { chs: [], w: 640, fps: 3 }, camStillAt = 0;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const camList = () => (S.settings.cctvCams || []).filter(c => c && c.ch);
async function ccLoad() { if (CC) return CC; try { CC = JSON.parse(await kvGet('cctv') || 'null'); } catch (e) { CC = null; } return CC; }
async function shrink(u8, w, q) {
  const bm = await createImageBitmap(new Blob([u8], { type: 'image/jpeg' })); const s = Math.min(1, w / bm.width);
  const c = document.createElement('canvas'); c.width = Math.round(bm.width * s); c.height = Math.round(bm.height * s);
  c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height); bm.close && bm.close();
  return new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/jpeg', q))).arrayBuffer());
}
async function camSnap(ch, w, q, test) { const r = await API.cctvSnap(ch, test); if (r.error) throw new Error(r.error); return shrink(r.jpg, w, q); }
function iceDone(pc) { return new Promise(res => { if (pc.iceGatheringState === 'complete') return res(); pc.addEventListener('icegatheringstatechange', () => pc.iceGatheringState === 'complete' && res()); setTimeout(res, 4000); }); }
async function sigPut(id, data, kind = 'sig') { await sb('/rest/v1/records?on_conflict=owner_id,kind,id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: [{ owner_id: CLOUD.uid, kind, id, data: await enc(data) }] }); }
async function sigGet(kind, id) { const rows = await sb(`/rest/v1/records?kind=eq.${kind}${id ? '&id=eq.' + encodeURIComponent(id) : ''}&select=id,data`); const out = {}; for (const r of rows || []) { try { out[r.id] = await dec(r.data); } catch (e) { } } return out; }
function camPaint(ch, u8) {
  const img = document.querySelector(`[data-camimg="${ch}"]`); if (!img) return;
  const url = URL.createObjectURL(new Blob([u8], { type: 'image/jpeg' })); const old = camShown[ch]; camShown[ch] = url; img.src = url; if (old) setTimeout(() => URL.revokeObjectURL(old), 1000);
  const t = document.querySelector(`[data-camt="${ch}"]`); if (t) t.textContent = tstr(new Date()) + ':' + String(new Date().getSeconds()).padStart(2, '0');
  img.closest('.camtile')?.classList.remove('wait');
}
function camStatus(txt, cls) { const e = $('#camst'); if (e) { e.className = 'tag ' + (cls || ''); e.innerHTML = txt; } }

// ---- shop side: answer a request from home ----
function camShopStart() {
  clearInterval(camShopT); camShopT = null;
  if (HOME || !API || !API.cctvSnap || !CLOUD || CLOUD.mode !== 'shop' || !S || !S.settings || !S.settings.cctvOn) return;
  camShopT = setInterval(camShopPoll, 5000);
}
async function camShopPoll() {
  if (camShopPoll.busy || !navigator.onLine) return; camShopPoll.busy = true;
  try {
    const sg = await sigGet('sig'); const o = sg.offer, pr = sg['photo-req'];
    if (o && o.sid && o.sid !== camLastSid && Math.abs(Date.now() - o.at) < CAM_SIG_MAX) { camLastSid = o.sid; await camAnswer(o); }
    if (pr && Math.abs(Date.now() - pr.at) < 60e3 && Date.now() - camStillAt > 9000) {
      camStillAt = Date.now();
      for (const ch of (pr.chs || []).slice(0, 8)) { try { const j = await camSnap(ch, 480, 0.5); await sigPut('ch' + ch, { at: Date.now(), img: b64(j) }, 'cam'); } catch (e) { await sigPut('ch' + ch, { at: Date.now(), err: e.message }, 'cam'); } }
    }
  } catch (e) { } finally { camShopPoll.busy = false; }
}
async function camAnswer(o) {
  try { camAns && camAns.close(); } catch (e) { }
  const pc = new RTCPeerConnection({ iceServers: ICE }); camAns = pc;
  pc.ondatachannel = e => camServe(e.channel, pc);
  await pc.setRemoteDescription(o.sdp); await pc.setLocalDescription(await pc.createAnswer()); await iceDone(pc);
  await sigPut('answer', { sid: o.sid, sdp: pc.localDescription.toJSON(), at: Date.now() });
  setTimeout(() => { if (pc.connectionState !== 'connected') try { pc.close(); } catch (e) { } }, 40e3);
}
function camServe(dc, pc) {
  dc.binaryType = 'arraybuffer'; let want = { chs: [], w: 640, fps: 3 }; const start = Date.now();
  dc.onmessage = e => { try { const m = JSON.parse(e.data); if (m.chs) want = { chs: m.chs.map(Number).filter(x => x > 0).slice(0, 16), w: Math.min(1280, +m.w || 640), fps: Math.min(6, Math.max(1, +m.fps || 3)) }; } catch (x) { } };
  dc.onopen = async () => {
    log('CCTV watched from home'); save();
    while (dc.readyState === 'open') {
      if (Date.now() - start > CAM_SESSION) { dc.send(JSON.stringify({ end: 'The live view stops after 30 minutes to save internet. Press "Watch again".' })); await sleep(500); break; }
      const t0 = Date.now();
      for (const ch of want.chs) {
        if (dc.readyState !== 'open') break;
        if (dc.bufferedAmount > 1e6) continue;
        try { const j = await camSnap(ch, want.w, want.w > 700 ? 0.7 : 0.6); const m = new Uint8Array(j.length + 1); m[0] = ch; m.set(j, 1); dc.send(m); }
        catch (e) { try { dc.send(JSON.stringify({ ch, err: e.message })); } catch (x) { } await sleep(800); }
      }
      await sleep(Math.max(60, 1000 / want.fps - (Date.now() - t0)));
    }
    try { pc.close(); } catch (e) { }
  };
}

// ---- home side ----
function camStop() { camSid = ''; clearTimeout(camHomeT); camHomeT = null; try { camPc && camPc.close(); } catch (e) { } camPc = null; if (camLoop) { camLoop.stop = true; camLoop = null; } }
async function camConnect() {
  camStop(); const sid = newId('C'); camSid = sid; const alive = () => camSid === sid && view === 'cctv';
  camStatus('Connecting to the shop…', 'warn');
  try {
    const pc = new RTCPeerConnection({ iceServers: ICE }); camPc = pc;
    const dc = pc.createDataChannel('cam'); dc.binaryType = 'arraybuffer';
    dc.onopen = () => { camStatus(`<span class="dot"></span>Live from the shop`, 'ok'); dc.send(JSON.stringify(camWant)); };
    dc.onmessage = e => {
      if (typeof e.data === 'string') { try { const m = JSON.parse(e.data); if (m.end) { camStatus(esc(m.end), 'warn'); camStop(); $('#camgo') && ($('#camgo').style.display = ''); } if (m.err) { const t = document.querySelector(`[data-camt="${m.ch}"]`); if (t) t.textContent = m.err; } } catch (x) { } return; }
      const u = new Uint8Array(e.data); camPaint(u[0], u.subarray(1));
    };
    camWant.send = () => { if (dc.readyState === 'open') dc.send(JSON.stringify(camWant)); };
    await pc.setLocalDescription(await pc.createOffer()); await iceDone(pc); if (!alive()) return;
    await sigPut('offer', { sid, sdp: pc.localDescription.toJSON(), at: Date.now() });
    let got = false;
    for (let i = 0; i < 30 && alive() && !got; i++) { await sleep(1000); const a = (await sigGet('sig', 'answer')).answer; if (a && a.sid === sid) { await pc.setRemoteDescription(a.sdp); got = true; } }
    if (!alive()) return;
    if (!got) return camStills('The shop laptop did not answer. Is it on and online? Showing the last pictures instead.');
    for (let i = 0; i < 15 && alive() && dc.readyState !== 'open'; i++) await sleep(1000);
    if (alive() && dc.readyState !== 'open') { try { pc.close(); } catch (e) { } camStills('A direct link was not possible on this internet. Showing a fresh picture every 10 seconds.'); }
  } catch (e) { if (alive()) camStills(friendly(e)); }
}
async function camStills(why) {
  try { camPc && camPc.close(); } catch (e) { } camPc = null;
  const sid = camSid || newId('P'); camSid = sid; const alive = () => camSid === sid && view === 'cctv';
  camStatus(esc(why), 'warn');
  let reqAt = 0;
  while (alive()) {
    try {
      if (Date.now() - reqAt > 40e3) { reqAt = Date.now(); await sigPut('photo-req', { at: Date.now(), chs: camWant.chs }); }
      const got = await sigGet('cam');
      for (const ch of camWant.chs) { const g = got['ch' + ch]; if (!g) continue; if (g.img) camPaint(ch, unb64(g.img)); const t = document.querySelector(`[data-camt="${ch}"]`); if (t) t.textContent = g.err ? g.err : 'Picture from ' + ago(g.at); }
    } catch (e) { }
    await sleep(8000);
  }
}

// ---- shop side, at the shop: test the recorder on the shop network ----
async function camLocal(test) {
  if (camLoop) camLoop.stop = true; const me = camLoop = { stop: false };
  while (!me.stop && view === 'cctv') {
    for (const ch of camWant.chs) { if (me.stop) break; try { camPaint(ch, await camSnap(ch, camWant.w, 0.7, test)); } catch (e) { const t = document.querySelector(`[data-camt="${ch}"]`); if (t) t.textContent = e.message; } }
    await sleep(300);
  }
}

function camGrid(cams) {
  return `<div class="camgrid ${cams.length === 1 ? 'one' : ''}">${cams.map(c => `<div class="camtile wait" data-camch="${c.ch}"><img data-camimg="${c.ch}" alt=""><div class="camcap"><b>${esc(c.name || 'Camera ' + c.ch)}</b><span data-camt="${c.ch}">waiting…</span></div></div>`).join('')}</div>`;
}
function camBind(cams, again) {
  $$('[data-camch]').forEach(t => t.onclick = () => {
    const ch = +t.dataset.camch, one = camWant.chs.length === 1;
    const list = one ? cams : cams.filter(c => c.ch === ch);
    camWant.chs = list.map(c => c.ch); camWant.w = list.length === 1 ? 1280 : 640; camWant.fps = list.length === 1 ? 4 : Math.max(1, Math.round(8 / list.length));
    $('#camwrap').innerHTML = camGrid(list); camBind(cams, again); camWant.send && camWant.send();
    $('#camhint').textContent = list.length === 1 ? 'Click the picture to see all cameras again.' : 'Click a camera to see it big.';
    again && again();
  });
}

V.cctv = () => {
  camStop(); const cams = camList();
  camWant = { chs: cams.map(c => c.ch), w: 640, fps: Math.max(1, Math.round(8 / Math.max(1, cams.length))) };
  if (HOME) {
    if (!cams.length || !S.settings.cctvOn) { $('#page').innerHTML = `<div class="card camempty">${ic('camera', 40)}<h2>CCTV is not set up yet</h2><p class="mut">On the shop laptop, open <b>CCTV live</b>, type the recorder details the vendor gives you and switch on "Watch from home". Then come back here.</p></div>`; return; }
    $('#page').innerHTML = `<div class="row" style="margin-bottom:14px"><span class="tag" id="camst">Connecting…</span><span class="sp"></span><span class="mut sm" id="camhint">Click a camera to see it big.</span><button class="btn" id="camgo" style="display:none">${ic('camera')} Watch again</button></div><div id="camwrap">${camGrid(cams)}</div>
     <p class="mut sm" style="margin-top:12px">The pictures come straight from the shop laptop to this laptop, locked, a few times a second. Nothing is stored online. The shop laptop must be on, with internet.</p>`;
    camBind(cams); $('#camgo').onclick = () => { $('#camgo').style.display = 'none'; camConnect(); };
    camConnect(); return;
  }
  // shop laptop
  ccLoad().then(cfg => {
    cfg = cfg || { brand: 'cpplus', ip: '', port: 80, user: '', pass: '' };
    const n = Math.max(1, cams.length || 4);
    $('#page').innerHTML = `<div class="grid2 camset"><div class="card"><h2>${ic('camera', 20)} Your CCTV recorder</h2><p class="mut sm">Ask the CCTV vendor for these details. Use a <b>view-only</b> user for this, not the admin login. The password stays locked on this laptop only.</p>
      <div class="form" style="grid-template-columns:1fr 1fr;margin-top:10px">
       <label class="f">Recorder make<select class="in" id="ccb">${[['cpplus', 'CP Plus (or Dahua)'], ['hik', 'Hikvision'], ['auto', 'Not sure']].map(([v, l]) => `<option value="${v}" ${cfg.brand === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
       <label class="f">How many cameras<input class="in" id="ccn" type="number" min="1" max="16" value="${n}"></label>
       <label class="f">Recorder IP address<input class="in" id="cci" value="${esc(cfg.ip)}" placeholder="192.168.1.108"></label>
       <label class="f">Port<input class="in" id="ccp" type="number" value="${esc(cfg.port || 80)}"></label>
       <label class="f">User name (view only)<input class="in" id="ccu" value="${esc(cfg.user)}" autocomplete="off"></label>
       <label class="f">Password<input class="in" id="ccw" type="password" value="${esc(cfg.pass)}" autocomplete="new-password"></label></div>
      <div id="ccnames" class="form" style="grid-template-columns:1fr 1fr;margin-top:6px"></div>
      <label class="chk" style="margin-top:8px"><input type="checkbox" id="cch" ${S.settings.cctvOn ? 'checked' : ''}> Watch from home (my home laptop can see these cameras)</label>
      <div class="row" style="margin-top:12px"><button class="btn" id="cct">${ic('camera')} Test cameras</button><span class="sp"></span><button class="btn pri" id="ccs">${ic('check')} Save</button></div><p class="mut sm" id="ccm"></p></div>
      <div class="card"><h2>What to tell the vendor</h2><ul class="steps"><li>Give the recorder a <b>fixed IP address</b> on the shop Wi-Fi or router.</li><li>Switch on <b>HTTP snapshot</b> (and RTSP / ONVIF).</li><li>Make a <b>view-only user</b> with a strong password.</li><li>Switch <b>off</b> UPnP and port forwarding. They are not needed.</li></ul>
      <p class="mut sm">This laptop must be on the same network as the recorder. At home you then open <b>CCTV live</b> and watch. No extra app, no monthly fee.</p></div></div>
      <div class="row" style="margin:16px 0 10px"><h2 style="margin:0">Cameras on this laptop</h2><span class="sp"></span><span class="mut sm" id="camhint">Click a camera to see it big.</span></div><div id="camwrap"></div>`;
    const names = () => { const k = Math.max(1, Math.min(16, +$('#ccn').value || 1)); const old = camList(); $('#ccnames').innerHTML = Array.from({ length: k }, (_, i) => `<label class="f">Camera ${i + 1} name<input class="in" data-ccn="${i + 1}" value="${esc(old.find(c => c.ch === i + 1)?.name || ['Counter', 'Entrance', 'Shop floor', 'Store room'][i] || 'Camera ' + (i + 1))}"></label>`).join(''); };
    names(); $('#ccn').oninput = names;
    const read = () => ({ brand: $('#ccb').value, ip: $('#cci').value.trim(), port: +$('#ccp').value || 80, user: $('#ccu').value.trim(), pass: $('#ccw').value });
    const camsNow = () => $$('[data-ccn]').map(i => ({ ch: +i.dataset.ccn, name: i.value.trim() || 'Camera ' + i.dataset.ccn }));
    const show = (list, test) => { camWant.chs = list.map(c => c.ch); camWant.w = list.length === 1 ? 1280 : 640; $('#camwrap').innerHTML = camGrid(list); camBind(list, () => camLocal(test)); camLocal(test); };
    $('#cct').onclick = () => { const c = read(); if (!c.ip) return $('#ccm').textContent = 'Type the recorder IP address first'; if (!API) return $('#ccm').textContent = 'This works in the installed software on the shop laptop.'; $('#ccm').textContent = 'Asking the recorder for pictures…'; show(camsNow(), c); };
    $('#ccs').onclick = async () => {
      const c = read(); if (c.ip && !/^(10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+|127\.0\.0\.1|localhost)$/.test(c.ip)) return $('#ccm').textContent = 'Use the recorder address inside the shop, like 192.168.1.108';
      CC = c; await kvSet('cctv', JSON.stringify(c));
      S.settings.cctvCams = camsNow(); S.settings.cctvOn = $('#cch').checked; log('CCTV settings saved' + (S.settings.cctvOn ? ', watch from home on' : '')); save(); camShopStart();
      $('#ccm').textContent = S.settings.cctvOn && !(CLOUD && CLOUD.mode === 'shop') ? 'Saved. Connect this laptop online (Online and home page) so home can watch.' : 'Saved';
      show(camsNow());
    };
    if (cfg.ip && API) show(camList().length ? camList() : camsNow());
  });
};

// ----- enquiries and marketing list -----
const ENQ_SRC = ['Walk-in', 'Phone call', 'WhatsApp', 'Instagram', 'Facebook', 'Website', 'Amazon / Flipkart / Meesho', 'IndiaMART', 'Friend told them', 'Other'];
const phone10 = p => String(p || '').replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '').slice(-10);
const waLink = (p, text) => `https://wa.me/91${phone10(p)}${text ? '?text=' + encodeURIComponent(text) : ''}`;
const addDays = (d, n) => dstr(new Date(new Date(d + 'T12:00').getTime() + n * 864e5));
const fillMsg = (tpl, c) => String(tpl).replace(/\{name\}/g, (c.name || '').split(' ')[0] || 'there').replace(/\{shop\}/g, S.settings.shop || '').replace(/\{links\}/g, socialLine() || '').replace(/\{map\}/g, S.settings.mapLink || '');
function contactSave(c) {
  // a customer on the marketing list; only with their "yes"
  const p = phone10(c.phone); if (p.length !== 10) return null;
  S.contacts = S.contacts || [];
  let x = S.contacts.find(k => k.phone === p);
  if (!x) { x = { phone: p, name: c.name || '', since: today(), src: c.src || 'Shop' }; S.contacts.push(x); }
  if (c.name && !x.name) x.name = c.name;
  if (c.optIn === true) { x.optIn = true; x.optAt = x.optAt || today(); delete x.optOut; }
  if (c.optIn === false) { x.optIn = false; x.optOut = today(); }
  return x;
}
function contactsView() {
  // marketing list = people who said yes, with what they bought from the bills
  const by = {}; for (const b of S.sales) { const p = phone10(b.phone); if (p.length !== 10) continue; const r = by[p] = by[p] || { bills: 0, spent: 0, last: '', cats: new Set() }; r.bills++; r.spent += b.total; if (b.date > r.last) r.last = b.date; b.lines.forEach(l => { const it = item(l.id); if (it) r.cats.add(it.cat); }); }
  return (S.contacts || []).map(c => ({ ...c, ...(by[c.phone] || { bills: 0, spent: 0, last: '', cats: new Set() }) }));
}
function enqAutoClose(b) {
  // when someone who asked earlier buys, their enquiry is marked bought by itself
  const p = phone10(b.phone); if (p.length !== 10) return;
  (S.enquiries || []).filter(e => e.status === 'Open' && phone10(e.phone) === p).forEach(e => { e.status = 'Bought'; e.closed = b.date; e.bill = b.no; });
}
function enqSave(e) {
  S.enquiries = S.enquiries || [];
  const x = e.rid ? S.enquiries.find(k => k.rid === e.rid) : null;
  if (x) Object.assign(x, e); else S.enquiries.push({ rid: newId('Q'), date: today(), at: new Date().toISOString(), status: 'Open', by: user ? user.name : '', ...e });
  if (e.optIn && e.phone) contactSave({ phone: e.phone, name: e.name, optIn: true, src: 'Enquiry' });
  log(x ? `Enquiry of ${x.name || x.phone} → ${x.status}` : `New enquiry: ${e.name || e.phone} wants ${e.want || 'something'}`);
  save();
}
const enqDue = e => e.status === 'Open' && e.follow && e.follow <= today();

let enqTab = 'due';
V.enquiries = () => {
  const L = S.enquiries || [], m = today().slice(0, 7);
  const open = L.filter(e => e.status === 'Open'), due = open.filter(enqDue), mon = L.filter(e => (e.date || '').startsWith(m)), won = mon.filter(e => e.status === 'Bought');
  const list = (enqTab === 'due' ? due : enqTab === 'open' ? open : L).slice().sort((a, b) => (a.follow || a.date) < (b.follow || b.date) ? -1 : 1).slice(0, 300);
  $('#page').innerHTML = `<div class="kpis"><div class="kpi c1"><div class="l">Open enquiries</div><div class="v">${open.length}</div></div><div class="kpi c3"><div class="l">Call back today</div><div class="v">${due.length}</div></div><div class="kpi c2"><div class="l">Bought this month</div><div class="v">${won.length}</div><div class="s">of ${mon.length} asked${mon.length ? ' · ' + Math.round(won.length / mon.length * 100) + '%' : ''}</div></div><div class="kpi c4"><div class="l">On marketing list</div><div class="v">${(S.contacts || []).filter(c => c.optIn).length}</div></div></div>
   <div class="grid g21" style="margin-top:16px"><div class="card"><div class="row"><h2 style="margin:0">Enquiries</h2><span class="sp"></span><div class="seg">${[['due', 'Call back today'], ['open', 'All open'], ['all', 'Everything']].map(([k, l]) => `<button class="${enqTab === k ? 'on' : ''}" data-et="${k}">${l}</button>`).join('')}</div></div>
    ${list.length ? `<div class="enqlist">${list.map(e => `<div class="enq ${e.status === 'Open' ? (enqDue(e) ? 'due' : '') : e.status === 'Bought' ? 'won' : 'lost'}"><div class="enqm"><div><b>${esc(e.name || 'No name')}</b> <span class="mut sm">${esc(e.phone || '')}</span> <span class="vchip" style="--c:${e.status === 'Bought' ? '#0f9d58' : e.status === 'Lost' ? '#8a8fa3' : enqDue(e) ? '#e37400' : '#3b5bfd'}">${e.status === 'Open' ? (enqDue(e) ? 'Call back' : 'Open') : esc(e.status)}</span></div>
       <div>${esc(e.want || '')}${e.budget ? ` · budget ${inr(+e.budget)}` : ''}</div><div class="mut sm">${esc(e.src || '')} · asked ${esc(niceDate(e.date))}${e.follow && e.status === 'Open' ? ' · call back ' + esc(niceDate(e.follow)) : ''}${e.bill ? ' · bill ' + esc(e.bill) : ''}${e.note ? ' · ' + esc(e.note) : ''}</div></div>
       <div class="enqb">${e.phone ? `<a class="btn s wa" href="${waLink(e.phone, fillMsg(S.settings.waEnq || 'Namaste {name}, this is {shop}. You asked about ' + (e.want || 'our products') + '. It is available. Please visit us or reply here.', e))}" target="_blank">${ic('qr', 14)} WhatsApp</a>` : ''}${e.status === 'Open' ? `<button class="btn s" data-ef="${e.rid}">+3 days</button><button class="btn s" data-eb="${e.rid}">Bought</button><button class="btn s ghost" data-el="${e.rid}">Lost</button>` : ''}</div></div>`).join('')}</div>` : `<div class="empty">${enqTab === 'due' ? 'Nobody to call back today.' : 'No enquiries yet.'}</div>`}
    <div class="row" style="margin-top:12px"><span class="sp"></span><button class="btn s" id="enx">${ic('download')} Excel</button></div></div>
   <div class="card"><h2>${ic('plus', 18)} Someone asked</h2><div class="form" style="margin-top:10px">
    <label class="f">Name<input class="in" id="qn"></label><label class="f">Phone<input class="in" id="qp" inputmode="tel"></label>
    <label class="f">What they want<input class="in" id="qw" placeholder="e.g. 6 seater dinner set, brass diya"></label>
    <div class="form" style="grid-template-columns:1fr 1fr;gap:10px"><label class="f">Budget (₹)<input class="in" id="qb" type="number"></label><label class="f">Came from<select class="in" id="qs">${ENQ_SRC.map(s => `<option>${s}</option>`).join('')}</select></label></div>
    <label class="f">Call back on<input class="in" id="qf" type="date" value="${addDays(today(), 2)}"></label><label class="f">Note<input class="in" id="qo"></label>
    <label class="chk"><input type="checkbox" id="qy"> They agree to get offers on WhatsApp</label>
    <button class="btn pri" id="qok">${ic('check')} Save enquiry</button></div></div></div>`;
  $$('[data-et]').forEach(b => b.onclick = () => { enqTab = b.dataset.et; V.enquiries(); });
  const upd = (rid, ch) => { if (HOME) return homeSend('enq', { rid, ...ch }, 'Enquiry update'); enqSave({ rid, ...ch }); V.enquiries(); };
  $$('[data-ef]').forEach(b => b.onclick = () => upd(b.dataset.ef, { follow: addDays(today(), 3) }));
  $$('[data-eb]').forEach(b => b.onclick = () => upd(b.dataset.eb, { status: 'Bought', closed: today() }));
  $$('[data-el]').forEach(b => b.onclick = () => upd(b.dataset.el, { status: 'Lost', closed: today() }));
  $('#enx').onclick = () => excel('Enquiries', { Enquiries: [['Date', 'Name', 'Phone', 'Wants', 'Budget', 'Came from', 'Call back', 'Status', 'Bill', 'Note'], ...L.map(e => [e.date, e.name, e.phone, e.want, +e.budget || '', e.src, e.follow || '', e.status, e.bill || '', e.note || ''])] });
  $('#qok').onclick = () => {
    const e = { name: $('#qn').value.trim(), phone: phone10($('#qp').value), want: $('#qw').value.trim(), budget: +$('#qb').value || 0, src: $('#qs').value, follow: $('#qf').value, note: $('#qo').value.trim(), optIn: $('#qy').checked };
    if (!e.name && !e.phone) return toast('Type a name or phone', 'bad');
    if ($('#qp').value.trim() && e.phone.length !== 10) return toast('Phone should have 10 digits', 'bad');
    if (e.optIn && !e.phone) return toast('A phone is needed for WhatsApp offers', 'bad');
    if (HOME) return homeSend('enq', e, 'Enquiry');
    enqSave(e); toast('Enquiry saved'); V.enquiries();
  };
};

const MK_TPL = [
  ['New stock', 'Namaste {name}! New stock has arrived at {shop}: fresh dinner sets, glassware and brass items. Come and see. {map}'],
  ['Festival offer', 'Happy festival {name}! {shop} has a special festival offer on gift sets and dinnerware. Visit us this week. {map}'],
  ['Wedding season', 'Namaste {name}, planning a wedding gift? {shop} has gift sets in every budget. Reply to this message for photos.'],
  ['Thank you', 'Thank you for shopping at {shop}, {name}! Follow us: {links}'],
];
let mkFilter = { cat: '', idle: '' }, mkQueue = null;
V.market = () => {
  const st = S.settings, all = contactsView(), yes = all.filter(c => c.optIn);
  const cats = [...new Set(yes.flatMap(c => [...c.cats]))].filter(Boolean).sort();
  const pick = yes.filter(c => (!mkFilter.cat || c.cats.has(mkFilter.cat)) && (!mkFilter.idle || !c.last || c.last <= addDays(today(), -+mkFilter.idle)));
  const tpl = st.mkMsg || MK_TPL[0][1];
  $('#page').innerHTML = `<div class="kpis"><div class="kpi c1"><div class="l">Agreed to get offers</div><div class="v">${yes.length}</div></div><div class="kpi c2"><div class="l">Chosen for this message</div><div class="v">${pick.length}</div></div><div class="kpi c3"><div class="l">Said no / stopped</div><div class="v">${all.filter(c => c.optIn === false).length}</div></div><div class="kpi c4"><div class="l">Their total buying</div><div class="v">${inr(sum(yes, 'spent'))}</div></div></div>
   <div class="grid g21" style="margin-top:16px"><div class="card"><h2>${ic('user', 18)} Send a message</h2>
    <div class="form" style="grid-template-columns:1fr 1fr;margin-top:10px"><label class="f">Who bought<select class="in" id="mkc"><option value="">Everyone on the list</option>${cats.map(c => `<option ${mkFilter.cat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
     <label class="f">Not visited for<select class="in" id="mki">${[['', 'Any time'], ['30', '1 month or more'], ['90', '3 months or more'], ['180', '6 months or more']].map(([v, l]) => `<option value="${v}" ${mkFilter.idle === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
    <div class="mktpl">${MK_TPL.map(([n, t], i) => `<button class="vchip" style="--c:${['#3b5bfd', '#e37400', '#c2185b', '#0f9d58'][i]}" data-mt="${i}">${n}</button>`).join('')}</div>
    <label class="f">Message ({name} becomes their name)<textarea class="in" id="mkm" rows="4">${esc(tpl)}</textarea></label>
    <div class="row" style="margin-top:10px"><button class="btn pri" id="mkgo" ${pick.length ? '' : 'disabled'}>${ic('qr')} Send one by one on WhatsApp (${pick.length})</button><span class="sp"></span><button class="btn s" id="mkx">${ic('download')} Excel</button></div>
    <div id="mkq"></div>
    <p class="mut sm" style="margin-top:10px">WhatsApp opens with the message ready. You press send on each one. This is free, and safe for your number. Sending to hundreds at once needs WhatsApp's paid business service, which can be added later if needed.</p></div>
   <div class="card"><h2>Add a customer</h2><p class="mut sm">Only add people who said yes to offers. At billing, tick "agrees to get offers" in the customer details.</p><div class="form" style="margin-top:10px"><label class="f">Name<input class="in" id="kn"></label><label class="f">Phone<input class="in" id="kp" inputmode="tel"></label><button class="btn" id="kok">${ic('plus')} Add with their yes</button></div>
    <h2 style="margin-top:18px">Free automatic replies</h2><p class="mut sm">Put these in the free <b>WhatsApp Business</b> app (Business tools › Greeting message, Away message, Quick replies). Customers then get an answer even when you are busy.</p>
    ${[['Greeting', st.waHello || `Namaste! Welcome to ${st.shop}. We have dinner sets, glassware, steel, brass and copper items. Send a photo of what you need, or ask for our address.`], ['Away', st.waAway || `Thank you for your message. ${st.shop} is closed now. We will reply first thing in the morning.`], ['/address', `${st.shop}, ${st.address || 'our address'}. ${st.mapLink || ''}`], ['/links', socialLine() || 'Add website and social media links in Settings']].map(([k, t]) => `<div class="qrep"><b>${esc(k)}</b><span>${esc(t)}</span><button class="btn s ghost" data-cp="${esc(t)}">Copy</button></div>`).join('')}</div></div>
   <div class="card" style="margin-top:16px"><h2>Marketing list</h2><div class="tw"><table class="tbl"><thead><tr><th>Name</th><th>Phone</th><th>Bought</th><th class="r">Bills</th><th class="r">Spent</th><th>Last visit</th><th></th></tr></thead><tbody>${all.slice().sort((a, b) => b.spent - a.spent).slice(0, 500).map(c => `<tr class="${c.optIn ? '' : 'mut'}"><td><b>${esc(c.name || '')}</b></td><td>${esc(c.phone)}</td><td class="sm">${esc([...c.cats].join(', '))}</td><td class="r">${c.bills}</td><td class="r">${inr(c.spent)}</td><td>${c.last ? esc(niceDate(c.last)) : ''}</td><td>${c.optIn ? `<button class="btn s ghost" data-ko="${c.phone}">Stop offers</button>` : `<span class="tag">No offers</span>`}</td></tr>`).join('') || '<tr><td colspan="7" class="mut">Nobody yet. Customers join when they agree at billing or when you add them here.</td></tr>'}</tbody></table></div></div>`;
  $('#mkc').onchange = e => { mkFilter.cat = e.target.value; V.market(); };
  $('#mki').onchange = e => { mkFilter.idle = e.target.value; V.market(); };
  $('#mkm').onchange = e => { st.mkMsg = e.target.value; save(); };
  $$('[data-mt]').forEach(b => b.onclick = () => { $('#mkm').value = MK_TPL[+b.dataset.mt][1]; st.mkMsg = $('#mkm').value; save(); });
  $$('[data-cp]').forEach(b => b.onclick = () => { navigator.clipboard?.writeText(b.dataset.cp).then(() => toast('Copied. Paste it in WhatsApp Business.'), () => toast('Select the text and copy it', 'bad')); });
  $$('[data-ko]').forEach(b => b.onclick = () => { if (HOME) return homeSend('contact', { phone: b.dataset.ko, optIn: false }, 'Stop offers'); contactSave({ phone: b.dataset.ko, optIn: false }); log('Stopped offers for ' + b.dataset.ko); save(); V.market(); });
  $('#kok').onclick = () => { const p = phone10($('#kp').value); if (p.length !== 10) return toast('Phone should have 10 digits', 'bad'); const c = { phone: p, name: $('#kn').value.trim(), optIn: true, src: 'Added by owner' }; if (HOME) return homeSend('contact', c, 'Customer'); contactSave(c); log('Added ' + (c.name || p) + ' to the marketing list'); save(); V.market(); };
  $('#mkx').onclick = () => excel('Marketing list', { 'Marketing list': [['Name', 'Phone', 'Agreed on', 'Bought', 'Bills', 'Spent', 'Last visit', 'Offers'], ...all.map(c => [c.name, c.phone, c.optAt || '', [...c.cats].join(', '), c.bills, r2(c.spent), c.last, c.optIn ? 'Yes' : 'No'])] });
  $('#mkgo').onclick = () => { mkQueue = { list: pick.map(c => c.phone), i: 0, msg: $('#mkm').value }; st.mkMsg = mkQueue.msg; save(); mkStep(); };
  if (mkQueue) mkStep();
};
function mkStep() {
  const q = mkQueue, box = $('#mkq'); if (!q || !box) return;
  if (q.i >= q.list.length) { box.innerHTML = `<div class="brow good" style="margin-top:12px">${ic('check', 16)} Done: ${q.list.length} messages opened.</div>`; log(`Offer message sent to ${q.list.length} customers`); mkQueue = null; return; }
  const c = contactsView().find(k => k.phone === q.list[q.i]) || { phone: q.list[q.i] };
  box.innerHTML = `<div class="mkstep"><div><b>${q.i + 1} of ${q.list.length}:</b> ${esc(c.name || c.phone)} <span class="mut sm">${esc(c.phone)}</span></div><a class="btn pri s wa" id="mkopen" href="${waLink(c.phone, fillMsg(q.msg, c))}" target="_blank">${ic('qr', 14)} Open WhatsApp</a><button class="btn s" id="mknext">Next</button><button class="btn s ghost" id="mkstop">Stop</button></div>`;
  $('#mkopen').onclick = () => setTimeout(() => { q.i++; mkStep(); }, 400);
  $('#mknext').onclick = () => { q.i++; mkStep(); };
  $('#mkstop').onclick = () => { mkQueue = null; box.innerHTML = ''; };
}

// ----- expenses -----
V.expenses = () => {
  const heads = ['Shop rent', 'Salary', 'Electricity', 'Transport and loading', 'Tea and snacks', 'Internet and phone', 'Repairs', 'Other'];
  const m = today().slice(0, 7), mine = S.expenses.filter(e => e.date.startsWith(m));
  $('#page').innerHTML = `<div class="grid g21"><div class="card"><h2>Add an expense</h2><div class="form" style="margin-top:10px"><label class="f">Date<input class="in" type="date" id="ed" value="${today()}"></label><label class="f">Type<select class="in" id="eh">${heads.map(h => `<option>${h}</option>`).join('')}</select></label><label class="f">Amount (₹)<input class="in" id="ea" inputmode="decimal"></label><label class="f">Paid by<select class="in" id="em"><option>Cash</option><option>UPI</option><option>Bank</option></select></label><label class="f" style="grid-column:1/-1">Note<input class="in" id="en"></label></div><div class="row" style="margin-top:12px"><span class="sp"></span><button class="btn pri" id="eok">Add expense</button></div>
   <div class="tw" style="margin-top:16px"><table class="tbl"><thead><tr><th>Date</th><th>Type</th><th>Note</th><th>Paid by</th><th class="r">Amount</th></tr></thead><tbody>${S.expenses.slice(-50).reverse().map(e => `<tr><td>${esc(niceDate(e.date))}</td><td>${esc(e.head)}</td><td class="mut">${esc(e.note || '')}</td><td>${esc(e.mode)}</td><td class="r">${inr(e.amount)}</td></tr>`).join('') || '<tr><td colspan="5" class="empty">No expenses yet.</td></tr>'}</tbody></table></div></div>
   <div class="card"><h2>${monthName(m)}</h2>${heads.map(h => [h, sum(mine.filter(e => e.head === h), 'amount')]).filter(x => x[1]).map(([h, v]) => `<div class="hb"><span>${h}</span><div class="t"><i style="width:${v / Math.max(1, sum(mine, 'amount')) * 100}%"></i></div><span class="r">${inr(v)}</span></div>`).join('') || '<div class="empty">Nothing yet this month.</div>'}<div class="row" style="margin-top:10px"><b>Total</b><span class="sp"></span><b>${inr(sum(mine, 'amount'))}</b></div></div></div>`;
  $('#eok').onclick = () => { const a = +$('#ea').value; if (!a) return toast('Enter the amount', 'bad'); if (HOME) return homeSend('expense', { date: $('#ed').value, head: $('#eh').value, amount: a, mode: $('#em').value, note: $('#en').value }, 'Expense'); S.expenses.push({ date: $('#ed').value, head: $('#eh').value, amount: a, mode: $('#em').value, note: $('#en').value }); log(`Expense ${$('#eh').value} ${inr(a)}`); save(); V.expenses(); toast('Expense added'); };
};

// ----- audit -----
let auditQ = '';
V.audit = () => {
  const list = S.log.filter(l => !auditQ || (l.u + ' ' + l.m).toLowerCase().includes(auditQ.toLowerCase())).slice(0, 500);
  $('#page').innerHTML = `<div class="row" style="margin-bottom:14px"><div class="search sp" style="max-width:420px">${ic('search')}<input class="in" id="aq" placeholder="Search by name or action" value="${esc(auditQ)}"></div><span class="mut sm">Every bill, return, price change, discount approval and login is recorded here. Nobody can edit or delete it.</span></div>
  <div class="tw"><table class="tbl"><thead><tr><th>When</th><th>Who</th><th>What happened</th></tr></thead><tbody>${list.map(l => `<tr><td class="mut" style="white-space:nowrap">${esc(new Date(l.t).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }))}</td><td><b>${esc(l.u)}</b></td><td>${esc(l.m)}</td></tr>`).join('')}</tbody></table></div>`;
  $('#aq').oninput = e => { auditQ = e.target.value; clearTimeout(V.at); V.at = setTimeout(() => { V.audit(); $('#aq').focus(); $('#aq').setSelectionRange(99, 99); }, 250); };
};

// ----- settings -----
V.settings = () => {
  const st = S.settings;
  $('#page').innerHTML = `<div class="grid g2"><div class="card"><h2>Shop details</h2><p class="mut sm">These print on every bill.</p><div class="form" style="grid-template-columns:1fr 1fr;margin-top:10px">
   <label class="f">Shop name<input class="in" id="ss" value="${esc(st.shop)}"></label><label class="f">Owner name<input class="in" id="so" value="${esc(st.ownerName)}"></label>
   <label class="f" style="grid-column:1/-1">Address<input class="in" id="sa" value="${esc(st.address)}"></label><label class="f">Phone<input class="in" id="sph" value="${esc(st.phone)}"></label><label class="f">GSTIN<input class="in" id="sg" value="${esc(st.gstin)}"></label>
   <label class="f">State<input class="in" id="sst" value="${esc(st.state)}"></label><label class="f">Staff discount limit %<input class="in" id="sd" value="${st.maxDisc}"></label>
   <label class="f" style="grid-column:1/-1">Message at bottom of bill<input class="in" id="sf" value="${esc(st.footer)}"></label>
   <label class="f">Website<input class="in" id="sw" value="${esc(st.website || '')}" placeholder="sushree.org"></label><label class="f">Email<input class="in" id="se" value="${esc(st.email || '')}"></label>
   <label class="f">Instagram<input class="in" id="si" value="${esc(st.instagram || '')}" placeholder="@sushreeceramics"></label><label class="f">Facebook<input class="in" id="sfb" value="${esc(st.facebook || '')}" placeholder="facebook.com/..."></label>
   <label class="f">WhatsApp number<input class="in" id="swa" value="${esc(st.whatsapp || '')}" inputmode="tel"></label>
   <label class="f" style="grid-column:1/-1">Google Maps link of the shop<input class="in" id="smap" value="${esc(st.mapLink || '')}" placeholder="In Google Maps, find your shop, tap Share, copy the link and paste it here"></label>
   <label class="f">Amazon store link<input class="in" id="samz" value="${esc(st.amazon || '')}" placeholder="amazon.in/shops/..."></label><label class="f">Flipkart store link<input class="in" id="sflp" value="${esc(st.flipkart || '')}"></label>
   <label class="f">Meesho store link<input class="in" id="smee" value="${esc(st.meesho || '')}"></label><label class="f">IndiaMART page link<input class="in" id="sim" value="${esc(st.indiamart || '')}"></label>
   <p class="mut sm" style="grid-column:1/-1">Choose what prints on bills in <b>Bill design</b>. Stock linking with these stores comes in February.</p>
   <label class="f">New owner PIN (leave empty to keep)<input class="in" id="sp" type="password" inputmode="numeric" maxlength="6"></label></div><div class="row" style="margin-top:12px"><span class="sp"></span><button class="btn pri" id="sv">Save</button></div></div>
  <div class="card" style="grid-column:1/-1"><div class="hd"><div><h2>Categories, HSN and GST</h2><p class="mut sm">When you add an item, its category fills the HSN code and GST rate. If the government changes a rate, change it here once and every item in that category is updated. Rates shown are from 22 September 2025. Please confirm them with your CA.</p></div><button class="btn s" id="addc">${ic('plus')} Add category</button></div>
   <div class="tw"><table class="tbl"><thead><tr><th>Category</th><th>HSN code</th><th>GST %</th><th class="r">Items</th></tr></thead><tbody>${cats().map((c, i) => `<tr><td><input class="in" data-cn="${i}" value="${esc(c.name)}" style="min-height:34px"></td><td><input class="in" data-ch="${i}" value="${esc(c.hsn)}" style="min-height:34px;width:110px"></td><td><select class="in" data-cg="${i}" style="min-height:34px;width:90px">${[0, 5, 18, 40].map(g => `<option ${g === c.gst ? 'selected' : ''}>${g}</option>`).join('')}</select></td><td class="r">${S.items.filter(x => x.cat === c.name).length}</td></tr>`).join('')}</tbody></table></div></div>
  <div class="grid" style="align-content:start"><div class="card"><div class="hd"><h2>Staff</h2><button class="btn s" id="adds">${ic('plus')} Add</button></div><div class="tw"><table class="tbl"><thead><tr><th>Name</th><th>Role</th><th>ID card</th><th>PIN</th><th></th></tr></thead><tbody>${S.staff.map((s, i) => `<tr style="${s.left ? 'opacity:.5' : ''}"><td><input class="in" data-sn="${i}" value="${esc(s.name)}" style="min-height:34px"></td><td><input class="in" data-sr="${i}" value="${esc(s.role || '')}" style="min-height:34px;width:110px"></td><td class="mut">${esc(s.code)}</td><td><input class="in" data-sp="${i}" value="" placeholder="••••" title="Type a new PIN to change it" style="min-height:34px;width:80px" inputmode="numeric" maxlength="6"></td><td style="white-space:nowrap"><button class="btn s" data-sfc="${i}">${ic('camera')} Face${s.faces?.length ? ' ✓' : ''}</button> <button class="btn s" data-sl="${i}">${s.left ? 'Re-join' : 'Left job'}</button></td></tr>`).join('')}</tbody></table></div><p class="mut sm" style="margin-top:8px">When someone leaves, press “Left job”. Their PIN and card stop working at once, and their past records stay.</p></div>
  <div class="card"><h2>Your logo</h2><p class="mut sm">Shows on every screen, on printed bills and on quotations. A square picture works best (PNG or JPG).</p><div class="row" style="margin-top:10px">${logo(64)}<label class="btn pri">${ic('folder')} Choose logo picture<input type="file" id="slogo" accept="image/*" hidden></label>${st.logo ? '<button class="btn" id="slogox">Use the standard logo</button>' : ''}</div></div>
  <div class="card"><h2>Camera</h2><p class="mut sm">Choose the laptop webcam or a phone camera. To use your phone, install the free <b>DroidCam</b> app on the phone and on this laptop (from droidcam.app), connect both to the same Wi-Fi, and the phone will appear in this list.</p><div class="row" style="margin-top:10px"><select class="in sp" id="scam2"><option value="">Default camera</option></select><button class="btn" id="scamt">${ic('camera')} Test</button></div><div id="scamv" style="margin-top:10px;max-width:360px"></div></div>
  <div class="card"><h2>Camera billing</h2><p class="mut sm">When the camera is sure about an item it adds it by itself. When it is not sure, staff tap the right picture.</p><div class="form" style="grid-template-columns:1fr 1fr;margin-top:10px"><label class="f">How sure before adding by itself<select class="in" id="sab">${[[.86, 'Very careful (more taps)'], [.82, 'Normal'], [.78, 'Fast (more mistakes)']].map(([v, l]) => `<option value="${v}" ${(st.autoAdd || .82) === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label><label class="f" style="flex-direction:row;align-items:center;gap:10px;margin-top:24px"><input type="checkbox" id="sapr" ${st.autoPrint !== false ? 'checked' : ''} style="width:20px;height:20px"> Print bill automatically</label></div></div>
  <div class="card"><h2>Printers</h2><p class="mut sm">Choose the printer for bills, and one for A4/A5 pages if you have a second printer. Bills then print by themselves after payment.</p>
   <div class="form" style="grid-template-columns:1fr 1fr;margin-top:10px"><label class="f">Bill printer<select class="in" id="prb"><option value="">Laptop's default printer</option></select></label><label class="f">A4 / A5 printer<select class="in" id="pra"><option value="">Same as bill printer</option></select></label></div>
   <label class="chk" style="margin-top:8px"><input type="checkbox" id="prauto" ${st.autoPrint !== false ? 'checked' : ''}> Print every bill by itself after payment</label>
   <div class="row" style="margin-top:10px"><button class="btn" id="prt1">${ic('print')} Test print</button><span class="mut sm" id="prm"></span></div></div>
  <div class="card upicard"><h2>${ic('upi', 20)} UPI payments <span class="tag ${upiOn() ? 'ok' : ''}">${upiOn() ? 'On' : 'Off for now'}</span></h2><p class="mut sm">For later, when your business phone and Paytm, PhonePe or Google Pay business account are ready. Billing works fine with this off.</p>
   <label class="chk" style="margin-top:8px"><input type="checkbox" id="upon" ${S.settings.upi?.on ? 'checked' : ''}> Show a QR with the exact amount when a bill is paid by UPI</label>
   <div class="form" style="grid-template-columns:1fr 1fr;margin-top:10px"><label class="f">Your business UPI ID<input class="in" id="upid" value="${esc(upiCfg().id)}" placeholder="sushree@paytm"></label>
   <label class="f">Which app<select class="in" id="upapp"><option value="">Choose later</option>${UPI_APPS.map(a => `<option ${S.settings.upi?.app === a ? 'selected' : ''}>${a}</option>`).join('')}</select></label></div>
   <label class="chk"><input type="checkbox" id="upref" ${S.settings.upi?.askRef ? 'checked' : ''}> Ask for the payment number (UTR) so you can match it with the app's statement</label>
   <div class="row" style="margin-top:10px"><button class="btn" id="upt">${ic('upi')} Show a test QR of ₹1</button><button class="btn" id="upx">${ic('download')} UPI payments list (Excel)</button><span class="mut sm" id="upm"></span></div>
   <p class="mut sm" style="margin-top:8px">Money goes straight from the customer to your bank. The software charges nothing and never sees your bank login. Automatic confirmation from Paytm or PhonePe can be added later, once you have the business account.</p></div>
  <div class="card"><h2>Data safety</h2><p class="mut sm">Your shop data and every backup are locked on this laptop. Only this software can open them, and only your recovery key opens them on another laptop.</p><div class="row" style="margin-top:10px" id="dsf"><span class="mut">Checking…</span></div></div>
  <div class="card"><h2>Hard drive backup</h2><p class="mut sm">Choose your external hard drive once. When a backup is due, just plug the drive in: a locked copy is saved on it by itself, and the old copies stay there too.</p>
   <div class="form" style="grid-template-columns:1fr 1fr;margin-top:10px"><div class="f"><span>Drive</span><div class="row"><b class="sp" style="word-break:break-all">${esc(st.hdDir || 'Not chosen yet')}</b><button class="btn s" id="hdp">${ic('folder')} Choose</button></div></div>
   <label class="f">How often<select class="in" id="hdf">${[['7', 'Every week'], ['30', 'Every month']].map(([v, l]) => `<option value="${v}" ${String(st.hdEvery || 30) === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
   <div class="row" style="margin-top:10px"><span class="mut sm sp">Last copy: ${st.hdLast ? esc(niceDate(st.hdLast)) : 'never'}${st.hdDir ? ` · next due ${esc(niceDate(hdDue()))}` : ''}</span><button class="btn pri" id="hdn">${ic('up')} Copy now</button></div></div>
  <div class="card"><h2>Backup and safety</h2><p class="mut sm">A copy is saved automatically every day on this laptop. Also copy it to a pen drive every week, so nothing is lost if the laptop breaks.</p>
   <div class="row" style="margin-top:10px"><button class="btn pri" id="bk">${ic('up')} Copy backup to pen drive</button><button class="btn" id="rs">Restore from backup</button><button class="btn" id="of">${ic('folder')} Open data folder</button></div></div>
  <div class="card"><h2>${S.sample ? 'Practice mode is on' : 'Shop data'}</h2><p class="mut sm">${S.sample ? 'When testing is finished, start the real shop. This removes all sample bills, items and staff, and keeps your shop details and PIN.' : 'Your real shop data. Only restore a backup if something went wrong.'}</p>
   <div class="row" style="margin-top:10px"><button class="btn ${S.sample ? 'danger' : ''}" id="real">${S.sample ? 'Start real shop' : 'Clear test bills'}</button><button class="btn" id="resample">${S.sample ? 'Reload practice data' : 'Switch to practice data'}</button></div></div></div></div>`;
  $$('[data-cn]').forEach(e => e.onchange = () => { const c = cats()[e.dataset.cn], old = c.name, nw = e.value.trim(); if (!nw) return (e.value = old); S.items.forEach(i => { if (i.cat === old) i.cat = nw; }); c.name = nw; log(`Category renamed ${old} → ${nw}`); save(); });
  $$('[data-ch]').forEach(e => e.onchange = () => { const c = cats()[e.dataset.ch]; c.hsn = e.value.trim(); const n = S.items.filter(i => i.cat === c.name); n.forEach(i => i.hsn = c.hsn); log(`HSN for ${c.name} set to ${c.hsn} (${n.length} items updated)`); save(); toast(`${n.length} items updated`); });
  $$('[data-cg]').forEach(e => e.onchange = () => { const c = cats()[e.dataset.cg], old = c.gst; c.gst = +e.value; const n = S.items.filter(i => i.cat === c.name); n.forEach(i => i.gst = c.gst); log(`GST for ${c.name} changed ${old}% → ${c.gst}% (${n.length} items updated)`); save(); toast(`GST ${c.gst}% applied to ${n.length} items`); V.settings(); });
  $('#addc').onclick = () => { S.settings.cats = cats(); S.settings.cats.push({ name: 'New category ' + (cats().length + 1), hsn: '', gst: 18, icon: 'box', bg: '#eeeeea', fg: '#555b63' }); save(); V.settings(); };
  $('#sv').onclick = () => { const p = $('#sp').value; if (p && !/^\d{4,6}$/.test(p)) return toast('PIN must be 4 to 6 digits', 'bad'); if (p && S.staff.some(s => pinIs(s.pin, p))) return toast('A staff member already uses that PIN', 'bad');
    Object.assign(st, { shop: $('#ss').value, ownerName: $('#so').value || 'Owner', address: $('#sa').value, phone: $('#sph').value, gstin: $('#sg').value.toUpperCase(), state: $('#sst').value, maxDisc: +$('#sd').value || 0, footer: $('#sf').value, website: $('#sw').value.trim(), email: $('#se').value.trim(), instagram: $('#si').value.trim(), facebook: $('#sfb').value.trim(), whatsapp: $('#swa').value.trim(), mapLink: $('#smap').value.trim(), amazon: $('#samz').value.trim(), flipkart: $('#sflp').value.trim(), meesho: $('#smee').value.trim(), indiamart: $('#sim').value.trim() }); if (p) { st.ownerPin = H(p); log('Owner PIN changed'); } user.name = st.ownerName; log('Shop settings changed'); save(); render(); toast('Saved'); };
  $$('[data-sn]').forEach(e => e.onchange = () => { S.staff[e.dataset.sn].name = e.value; log('Staff name changed to ' + e.value); save(); });
  $$('[data-sr]').forEach(e => e.onchange = () => { S.staff[e.dataset.sr].role = e.value; save(); });
  $$('[data-sp]').forEach(e => e.onchange = () => { const p = e.value.trim(), s = S.staff[e.dataset.sp]; if (!p) return; if (!/^\d{4,6}$/.test(p) || pinIs(st.ownerPin, p) || S.staff.some(x => x !== s && pinIs(x.pin, p))) { e.value = ''; return toast('PIN must be 4 to 6 digits and different from everyone else', 'bad'); } s.pin = H(p); e.value = ''; e.placeholder = '✓ saved'; log('PIN changed for ' + s.name); save(); toast('New PIN saved for ' + s.name); });
  $('#slogo').onchange = async e => { const f = e.target.files[0]; if (!f) return; const img = new Image(), u = URL.createObjectURL(f); img.onload = () => { const k = Math.min(1, 256 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); st.logo = c.toDataURL('image/png'); URL.revokeObjectURL(u); log('Logo changed'); save(); render(); toast('Logo updated'); }; img.src = u; };
  if ($('#slogox')) $('#slogox').onclick = () => { delete st.logo; log('Logo reset'); save(); render(); };
  (async () => { try { let ds = await navigator.mediaDevices.enumerateDevices(); if (ds.some(d => d.kind === 'videoinput' && !d.label)) { const t = await navigator.mediaDevices.getUserMedia({ video: true }); t.getTracks().forEach(x => x.stop()); ds = await navigator.mediaDevices.enumerateDevices(); } $('#scam2').innerHTML = '<option value="">Default camera</option>' + ds.filter(d => d.kind === 'videoinput').map((d, i) => `<option value="${esc(d.deviceId)}" ${d.deviceId === st.camId ? 'selected' : ''}>${esc(d.label || 'Camera ' + (i + 1))}</option>`).join(''); } catch (e) { } })();
  $('#scam2').onchange = e => { st.camId = e.target.value; log('Camera changed'); save(); toast('Camera saved'); };
  $('#scamt').onclick = () => openCam($('#scamv'));
  $$('[data-sfc]').forEach(b => b.onclick = () => faceEnroll(S.staff[b.dataset.sfc]));
  $('#sab').onchange = e => { st.autoAdd = +e.target.value; log('Camera billing strictness changed'); save(); };
  $('#sapr').onchange = e => { st.autoPrint = e.target.checked; save(); };
  if (API && API.printers) API.printers().then(list => { for (const [id, k] of [['#prb', 'printer'], ['#pra', 'printerA4']]) { const s = $(id); if (!s) continue; list.forEach(p => { const o = document.createElement('option'); o.value = p.name; o.textContent = p.label + (p.isDefault ? ' (default)' : ''); s.appendChild(o); }); s.value = st[k] || ''; if (st[k] && s.value !== st[k]) { const o = document.createElement('option'); o.value = st[k]; o.textContent = st[k] + ' (not connected now)'; s.appendChild(o); s.value = st[k]; } } if (!list.length) $('#prm').textContent = 'No printer found. Connect the printer and install its driver, then open Settings again.'; });
  $('#hdp').onclick = async () => { if (!API) return; const d = await API.pickDir(); if (d) { st.hdDir = d; log('Hard drive backup folder set'); save(); V.settings(); } };
  $('#hdf').onchange = e => { st.hdEvery = +e.target.value; save(); V.settings(); };
  $('#hdn').onclick = () => hdBackup(true).then(() => V.settings());
  $('#prb').onchange = e => { st.printer = e.target.value; log('Bill printer set to ' + (st.printer || 'default')); save(); };
  $('#pra').onchange = e => { st.printerA4 = e.target.value; save(); };
  $('#prauto').onchange = e => { st.autoPrint = e.target.checked; save(); };
  const upSave = () => {
    const id = $('#upid').value.trim();
    if (id && !/^[\w.\-]{2,}@[a-z][a-z0-9.\-]{1,}$/i.test(id)) return $('#upm').textContent = 'That UPI ID looks wrong. It is like name@paytm or 98xxxxxxxx@ybl';
    st.upi = { on: $('#upon').checked, id, app: $('#upapp').value, askRef: $('#upref').checked };
    if (id && st.inv && !st.inv.upiId) st.inv.upiId = id;
    if (st.upi.on && !id) { $('#upm').textContent = 'Type your UPI ID to switch it on'; } else $('#upm').textContent = 'Saved';
    log('UPI settings ' + (st.upi.on && id ? 'on' : 'off')); save();
  };
  ['#upon', '#upid', '#upapp', '#upref'].forEach(s => $(s).onchange = upSave);
  $('#upt').onclick = () => { const id = $('#upid').value.trim(); if (!id) return $('#upm').textContent = 'Type your UPI ID first'; const was = st.upi; st.upi = { ...(was || {}), on: true, id }; upiGate(1, () => toast('Test done. Check ₹1 reached your account.')); st.upi = was; };
  $('#upx').onclick = () => { const rows = S.sales.filter(b => b.mode === 'UPI'); excel('UPI payments', { 'UPI payments': [['Date', 'Time', 'Bill', 'Customer', 'Amount', 'Payment number (UTR)', 'Paid to'], ...rows.map(b => [b.date, b.time, b.no, b.customer, b.total, b.upiRef || '', b.upiTo || ''])] }); };
  $('#prt1').onclick = () => { const html = receiptHtml(demoBill(), 'TEST PRINT'); printHtml(html, !!st.printer, billSize(demoBill())); $('#prm').textContent = 'Sent to the printer.'; };
  if (API && API.keysInfo) API.keysInfo().then(k => { const e = $('#dsf'); if (e) { e.innerHTML = k.code ? `<span class="tag warn">Recovery key not written down yet</span><button class="btn pri s" id="dsk">Show recovery key</button>` : '<span class="tag ok">Locked · recovery key saved</span>'; if ($('#dsk')) $('#dsk').onclick = () => recoveryKeyPrompt(true); } }); else if ($('#dsf')) $('#dsf').innerHTML = '<span class="mut">Works in the installed software.</span>';
  $$('[data-sl]').forEach(b => b.onclick = () => { const s = S.staff[b.dataset.sl]; s.left = !s.left; log(`${s.name} ${s.left ? 'left the job' : 're-joined'}`); save(); V.settings(); });
  $('#adds').onclick = () => { const n = S.staff.length + 1; let pin; do pin = String(1000 + Math.floor(Math.random() * 9000)); while (pinIs(st.ownerPin, pin) || S.staff.some(s => pinIs(s.pin, pin))); S.staff.push({ id: 'S' + Date.now(), name: 'New staff', role: 'Sales', code: 'EMP-' + String(n).padStart(3, '0'), pin: H(pin) }); log('Added a staff member'); save(); V.settings(); modal({ title: 'New staff PIN', body: `<p>The PIN for the new staff member is</p><p style="font-size:34px;font-weight:800;letter-spacing:6px">${pin}</p><p class="mut">Write it down and give it to them. It is not shown again; you can always set a new one here.</p>`, foot: '<button class="btn pri" data-close>Done</button>' }); };
  $('#bk').onclick = async () => { if (!API) return toast('Backup works in the installed software', 'bad'); await flush(); const r = await API.backupToFolder(); if (r) { log('Backup copied to ' + r); toast('Backup saved: ' + r); } };
  $('#rs').onclick = () => { if (!API) return toast('Restore works in the installed software', 'bad'); ask('Restore from a backup?', 'Everything now in the software will be replaced by the backup. A copy of the current data is kept first, just in case.', 'Choose backup file', async () => { const t = await restoreFromFile(); if (t) { S = JSON.parse(t); log('Restored from backup'); await flush(); render(); toast('Backup restored'); } }, true); };
  $('#of').onclick = () => API ? API.openFolder() : toast('Works in the installed software', 'bad');
  $('#real').onclick = () => ownerCheck('Start the real shop', goLive);
  $('#resample').onclick = () => ask(S.sample ? 'Reload practice data?' : 'Switch to practice data?', S.sample ? 'Practice data will be reset to the start.' : 'Your real data will be replaced with practice data. Make a pen drive backup first!', 'Yes', () => { const keep = { ...st }; delete keep.cats; S = sample(); Object.assign(S.settings, { ...keep, cash0: S.settings.cash0, capital: S.settings.capital, openStock: S.settings.openStock }); save(); render(); toast('Practice data loaded'); }, !S.sample);
};

// ---------- Excel ----------
async function excel(name, sheets) {
  if (!window.XLSX) return toast('Excel library missing', 'bad');
  const wb = XLSX.utils.book_new();
  for (const [n, rows] of Object.entries(sheets)) { const ws = XLSX.utils.aoa_to_sheet(rows); ws['!cols'] = (rows[0] || []).map((_, c) => ({ wch: Math.min(40, Math.max(10, ...rows.map(r => String(r[c] ?? '').length + 2))) })); XLSX.utils.book_append_sheet(wb, ws, n.slice(0, 31)); }
  const bytes = XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
  if (API) { const p = await API.saveExcel(name, new Uint8Array(bytes)); if (p) { toast('Saved ' + name); log('Saved Excel ' + name); } }
  else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([bytes])); a.download = name; a.click(); }
}

// ---------- keyboard ----------
addEventListener('keydown', e => {
  if (!user) return lock.keys && lock.keys(e);
  if (user.role === 'staff') return;
  if (e.key === 'Escape' && $('#tour')) { $('#tour').remove(); S.settings.tourDone = true; save(); return; }
  if (e.key === 'Escape' && $('#pop').innerHTML) return closeModal();
  if (e.key === 'F2') { e.preventDefault(); view = 'pos'; render(); }
  if (e.key === 'F9' && view === 'pos' && !$('#pop').innerHTML) { e.preventDefault(); checkout(); }
  if (e.key === 'F4' && view === 'pos' && !$('#pop').innerHTML && V.pos.cam) { e.preventDefault(); V.pos.cam(); }
});
// Lock after 10 minutes without use.
let idle = 0; addEventListener('pointerdown', () => idle = 0); addEventListener('keydown', () => idle = 0);
setInterval(() => { if (user && !HOME && ++idle >= 10) { log('Locked after 10 minutes idle'); user = null; closeModal(); render(); } }, 60000);
addEventListener('beforeunload', () => { clearTimeout(saveTimer); if (S) { const t = JSON.stringify(S); if (API) API.save(t); else try { localStorage.setItem('sushree-shop', t); } catch (e) { } } });

// ---------- data safety: recovery key, broken file, restore ----------
function askCode(title, text) {
  return new Promise(res => modal({ title, body: `<p>${text}</p><label class="f">Recovery key (20 letters and numbers)<input class="in" id="rk" autocomplete="off" placeholder="ABCD-EFGH-JKMN-PQRS-TUVW" style="font-size:18px;letter-spacing:2px;text-transform:uppercase"></label>`,
    foot: `<button class="btn" data-close id="rkx">Cancel</button><button class="btn pri" id="rkok">Open</button>`,
    onOpen: () => { $('#rk').focus(); $('#rkx').onclick = () => { closeModal(); res(null); }; const go = () => { const v = $('#rk').value.trim(); if (v.replace(/[^a-z0-9]/gi, '').length < 20) return toast('The recovery key has 20 letters and numbers', 'bad'); closeModal(); res(v); }; $('#rkok').onclick = go; $('#rk').onkeydown = e => e.key === 'Enter' && go(); } }));
}
async function restoreFromFile() {
  const r = await API.restore(); if (!r) return null;
  if (r.text) return r.text;
  if (!r.needCode) { toast(r.error || 'That file is not a valid backup', 'bad'); return null; }
  for (let i = 0; i < 3; i++) {
    const code = await askCode('This backup is locked', 'It was made on another laptop, or before the keys on this laptop changed. Type the recovery key you wrote down.'); if (!code) return null;
    const x = await API.restoreCode(r.file, code); if (x.text) return x.text; toast(x.error || 'That recovery key is not right', 'bad');
  }
  return null;
}
function plainScreen(html) { $('#app').innerHTML = `<div style="height:100vh;overflow:auto"><div class="setup"><div class="row" style="margin-bottom:22px">${logo()}<b>Sushree Ceramics</b></div>${html}</div></div>`; }
function recoveryScreen() {
  plainScreen(`<h1>Unlock your shop</h1><p class="mut">The shop data on this laptop is locked, and this laptop's own keys are missing (this happens after Windows is reinstalled or the software's settings are deleted). Type the recovery key you wrote down when the shop was set up.</p><div class="card" style="margin-top:16px"><label class="f">Recovery key<input class="in" id="rk" autocomplete="off" style="font-size:20px;letter-spacing:2px;text-transform:uppercase" placeholder="ABCD-EFGH-JKMN-PQRS-TUVW"></label><div class="row" style="margin-top:14px"><span class="sp"></span><button class="btn pri big" id="rkok">Unlock</button></div><p class="mut sm" id="rkm"></p></div>`);
  $('#rk').focus();
  $('#rkok').onclick = async () => { $('#rkm').textContent = 'Checking…'; const r = await API.keysRecover($('#rk').value); if (r === true) reloadApp(); else $('#rkm').textContent = (r && r.error) || 'That recovery key is not right'; };
}
function brokenScreen(list) {
  plainScreen(`<h1>Your shop file could not be opened</h1><p class="mut">Nothing has been changed or deleted. Choose the newest backup below to carry on. The broken file stays in the data folder.</p>
   <div class="card" style="margin-top:16px">${list.length ? list.map(n => `<div class="row" style="padding:8px 0;border-bottom:1px solid #f1efea"><b>${esc(n.replace(/^shop-data-|\.sce$/g, '').replace(/^before-restore-(\d+)$/, (_, x) => 'Before a restore, ' + new Date(+x).toLocaleString('en-IN')))}</b><span class="sp"></span><button class="btn s pri" data-bk="${esc(n)}">Use this backup</button></div>`).join('') : '<p>No daily backups on this laptop.</p>'}
   <div class="row" style="margin-top:14px"><button class="btn" id="bpen">Restore from pen drive</button></div></div>`);
  const use = t => { S = JSON.parse(t); for (const k of ['expenses', 'closings', 'adjustments', 'cart', 'vouchers', 'enquiries', 'contacts']) S[k] = S[k] || []; flush().then(() => { log('Restored after the shop file could not be opened'); render(); toast('Backup restored'); }); };
  $$('[data-bk]').forEach(b => b.onclick = async () => { const t = await API.openDaily(b.dataset.bk); if (t) use(t); else toast('That backup could not be opened either. Try an older one.', 'bad'); });
  $('#bpen').onclick = async () => { const t = await restoreFromFile(); if (t) use(t); };
}
// Shown to the owner until the recovery key is written down and checked.
async function recoveryKeyPrompt(force) {
  if (!API || HOME || !user || user.role !== 'owner' || $('#pop').innerHTML) return;
  const k = await API.keysInfo(); if (!k.code) return force && toast('Your recovery key is already saved. For safety it cannot be shown again.');
  const groups = k.code.split('-');
  modal({ title: 'Write down your recovery key', wide: true, body: `<p>Your shop data and every backup are now <b>locked</b>. If someone copies the file or the pen drive, they cannot read it.</p>
   <p>If this laptop breaks or Windows is reinstalled, you need this key to open your backups on another laptop. <b>Nobody else has it, not even me.</b> Write it on paper and keep it in two safe places, for example at home and in your locker.</p>
   <div class="rkey">${groups.map(g => `<span>${g}</span>`).join('')}</div>
   <div class="row" style="margin:6px 0 14px"><button class="btn" id="rkp">${ic('print')} Print it</button></div>
   <label class="f">To check, type the <b>last 4</b> letters of the key<input class="in" id="rkc" maxlength="4" style="width:140px;text-transform:uppercase;font-size:18px;letter-spacing:2px"></label>`,
    foot: `<button class="btn" data-close>Remind me later</button><button class="btn pri" id="rkok">I have written it down</button>`,
    onOpen: () => {
      $('#rkp').onclick = () => printHtml(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font:16px Segoe UI,Arial,sans-serif;margin:20mm}h1{font-size:22px}.k{font:bold 30px Consolas,monospace;letter-spacing:4px;border:2px solid #000;padding:14px;margin:18px 0;text-align:center}</style></head><body><h1>${esc(S.settings.shop)}: recovery key</h1><p>Keep this paper safe. It opens your shop backups on any laptop. Do not give it to staff.</p><div class="k">${esc(k.code)}</div><p>Made on ${esc(niceDate(today()))}.</p></body></html>`);
      $('#rkok').onclick = async () => { if (await API.keysConfirm($('#rkc').value.trim())) { closeModal(); log('Recovery key written down and checked'); toast('Recovery key saved. Thank you!'); } else toast('The last 4 letters do not match. Please check the paper.', 'bad'); };
    } });
}

// ----- hard drive backup: copies by itself when due and the drive is plugged in -----
function hdDue() { const st = S.settings; if (!st.hdLast) return today(); const d = new Date(st.hdLast + 'T12:00'); d.setDate(d.getDate() + (st.hdEvery || 30)); return dstr(d); }
async function hdBackup(manual) {
  if (!API || !API.backupToDir || HOME || !S) return;
  const st = S.settings; if (!st.hdDir) { if (manual) toast('Choose your hard drive first', 'bad'); return; }
  if (!manual && hdDue() > today()) return;
  if (!(await API.dirReady(st.hdDir))) { if (manual) toast('The hard drive is not plugged in', 'bad'); return; }
  clearTimeout(saveTimer); await flush();
  const r = await API.backupToDir(st.hdDir);
  if (r) { st.hdLast = today(); log('Backup copied to hard drive'); save(); toast('Backup copied to your hard drive. You can unplug it.'); } else if (manual) toast('Could not copy the backup', 'bad');
}
setInterval(() => hdBackup(false).catch(() => { }), 3 * 60000);
function hdReminder() { const st = S.settings; return API && st.hdDir && hdDue() <= today() ? `<div class="hdrem">${ic('alert')} Your ${st.hdEvery === 7 ? 'weekly' : 'monthly'} backup is due. Plug in your hard drive: it copies by itself.</div>` : ''; }

// ---------- online sync and home view ----------
// The shop laptop sends every change to the owner's own online account (Supabase). Billing never waits for it:
// changes are queued on the laptop and sent whenever there is internet. The home laptop only reads that copy,
// and changes made from home travel to the shop as "requests" that the shop laptop carries out.
let CLOUD = null, HOME = false, cloudTimer = null, refreshing = null, HREC = {}, homePulled = 0;
const cloudSt = { busy: false, last: 0, err: '', pending: 0 };
async function kvGet(n) { try { return API ? await API.kvGet(n) : localStorage.getItem('sushree-' + n); } catch (e) { return null; } }
async function kvSet(n, t) { try { if (API) await API.kvSet(n, t); else if (t == null) localStorage.removeItem('sushree-' + n); else localStorage.setItem('sushree-' + n, t); } catch (e) { } }
const cloudSave = () => kvSet('cloud', CLOUD ? JSON.stringify(CLOUD) : null);
const cloudOn = () => !!(CLOUD && CLOUD.refresh);
function fnv(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
function friendly(e) {
  const m = String(e && e.message || e);
  if (/Failed to fetch|NetworkError|ERR_INTERNET|ERR_NAME/i.test(m)) return 'No internet right now. It will send by itself when the internet is back.';
  if (/Invalid login credentials/i.test(m)) return 'Email or password is wrong.';
  if (/Email not confirmed/i.test(m)) return 'This email is not confirmed yet. In Supabase, add the user with “Auto Confirm User” ticked.';
  if (/Invalid login|invalid_grant|Invalid Refresh|refresh_token/i.test(m)) return 'Please sign in again on the Online page.';
  if (/relation .* does not exist|PGRST20|42P01/i.test(m)) return 'The online account is not set up yet. Run the setup script (step 3 of the steps).';
  return m.slice(0, 160);
}
async function authCall(grant, body) {
  const r = await fetch(`${CLOUD.url}/auth/v1/token?grant_type=${grant}`, { method: 'POST', headers: { apikey: CLOUD.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { if (grant === 'refresh_token' && r.status >= 400 && r.status < 500) { CLOUD.refresh = ''; await cloudSave(); } throw new Error(j.error_description || j.msg || j.message || 'Sign-in failed (' + r.status + ')'); }
  Object.assign(CLOUD, { access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000 - 120000, uid: j.user?.id || CLOUD.uid, email: j.user?.email || CLOUD.email });
  await cloudSave();
}
async function cloudToken() {
  if (CLOUD.access && Date.now() < CLOUD.exp) return CLOUD.access;
  if (!refreshing) refreshing = authCall('refresh_token', { refresh_token: CLOUD.refresh }).finally(() => refreshing = null);
  await refreshing; return CLOUD.access;
}
async function sb(path, opt = {}, again = true) {
  const tok = await cloudToken();
  const r = await fetch(CLOUD.url + path, { method: opt.method || 'GET', headers: { apikey: CLOUD.key, Authorization: 'Bearer ' + tok, ...(opt.raw ? {} : { 'Content-Type': 'application/json' }), ...(opt.headers || {}) }, body: opt.body === undefined ? undefined : (opt.raw || typeof opt.body === 'string' ? opt.body : JSON.stringify(opt.body)) });
  if (r.status === 401 && again) { CLOUD.exp = 0; return sb(path, opt, false); }
  if (!r.ok) { const t = await r.text(); let m = t; try { const j = JSON.parse(t); m = (j.code ? j.code + ' ' : '') + (j.message || j.error || t); } catch (e) { } throw new Error(m || 'Online error ' + r.status); }
  if (opt.text) return r.text();
  if (opt.bin) return new Uint8Array(await r.arrayBuffer());
  const t = await r.text(); return t ? JSON.parse(t) : null;
}
const newId = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
// End-to-end lock for the online copy: the online account stores only locked data; the recovery key opens it.
let CK = null;
async function ckey() { if (!API || !API.cloudKey) return null; if (!CK) CK = await crypto.subtle.importKey('raw', await API.cloudKey(), 'AES-GCM', false, ['encrypt', 'decrypt']); return CK; }
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function enc(obj) { const k = await ckey(); if (!k) return obj; const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(JSON.stringify(obj)))); const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12); return { x: b64(out) }; }
async function dec(d) { if (!d || typeof d.x !== 'string') return d; const k = await ckey(); if (!k) throw new Error('needs recovery key'); const u = unb64(d.x); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.subarray(0, 12) }, k, u.subarray(12)))); }

// Everything the owner may want to see from home. Photos, faces and PINs stay on the shop laptop.
function cloudRecords() {
  const cut = dstr(new Date(Date.now() - 3 * 365.25 * 864e5)); // keep 3 years online so the free plan never fills up; older data stays on the laptop and in backups
  const out = [], add = (k, id, d) => { if (d && typeof d.date === 'string' && d.date < cut) return; out.push([k, String(id), d]); };
  for (const k of ['expenses', 'adjustments']) S[k].forEach(e => { if (!e.rid) e.rid = newId(k[0].toUpperCase()); });
  S.sales.forEach(b => add('sale', b.no, b)); S.returns.forEach(b => add('return', b.no, b));
  S.purchases.forEach(b => { const { photo, ...r } = b; add('purchase', b.no, { ...r, hasPhoto: !!photo }); });
  S.items.forEach(i => { const { photos, ...r } = i; add('item', i.id, { ...r, photoCount: (photos || []).length }); });
  S.staff.forEach(s => { const { pin, faces, ...r } = s; add('staff', s.id, { ...r, faceCount: (faces || []).length }); });
  S.att.forEach(a => { const { pics, ...r } = a; add('att', a.staff + '|' + a.date, { ...r, picSlots: Object.keys(pics || {}) }); });
  S.expenses.forEach(e => add('expense', e.rid, e)); S.adjustments.forEach(e => add('adjust', e.rid, e));
  S.closings.forEach(c => add('closing', c.date, c));
  (S.vouchers || []).forEach(v => add('voucher', v.rid || v.no, v));
  (S.enquiries || []).forEach(e => add('enq', e.rid, e));
  (S.contacts || []).forEach(c => out.push(['contact', c.phone, c]));
  S.log.slice(0, 1500).forEach(l => add('log', l.t + '|' + fnv(l.u + l.m), l));
  Object.values(S.summaries || {}).forEach(s => add('summary', s.date, s));
  const { ownerPin, camId, ...st } = S.settings; add('settings', 'shop', st);
  add('meta', 'shop', { seq: S.seq, sample: !!S.sample, ver: APPVER });
  return out;
}
function cloudSoon(ms) { if (!cloudOn() || HOME) return; clearTimeout(cloudTimer); cloudTimer = setTimeout(() => cloudSync(), ms ?? 4000); }
async function cloudSync(force) {
  if (!cloudOn() || HOME || cloudSt.busy) return;
  cloudSt.busy = true; drawCloud();
  try {
    const sent = S.syncSent || (S.syncSent = {}), seen = new Set(), up = [];
    const kinfo = API && API.keysInfo ? await API.keysInfo() : null;
    if (S.syncFor !== CLOUD.uid || (kinfo && S.syncSalt !== kinfo.salt)) { for (const k in sent) delete sent[k]; S.syncFor = CLOUD.uid; if (kinfo) S.syncSalt = kinfo.salt; CK = null; }
    if (kinfo && !sent['crypto|shop']) up.push({ key: 'crypto|shop', h: kinfo.salt, row: { owner_id: CLOUD.uid, kind: 'crypto', id: 'shop', data: { v: 1, salt: kinfo.salt, check: kinfo.check } } });
    seen.add('crypto|shop');
    for (const [k, id, d] of cloudRecords()) { const key = k + '|' + id; seen.add(key); const h = fnv(JSON.stringify(d)); if (force || sent[key] !== h) up.push({ key, h, row: { owner_id: CLOUD.uid, kind: k, id, data: d } }); }
    const del = Object.keys(sent).filter(k => !seen.has(k));
    cloudSt.pending = up.length + del.length; drawCloud();
    for (let i = 0; i < up.length; i += 300) {
      const ch = up.slice(i, i + 300);
      await sb('/rest/v1/records?on_conflict=owner_id,kind,id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: await Promise.all(ch.map(async x => ({ ...x.row, data: x.row.kind === 'crypto' ? x.row.data : await enc(x.row.data), updated_at: new Date().toISOString() }))) });
      ch.forEach(x => sent[x.key] = x.h); cloudSt.pending -= ch.length; drawCloud();
    }
    const byKind = {}; del.forEach(k => { const i = k.indexOf('|'); (byKind[k.slice(0, i)] = byKind[k.slice(0, i)] || []).push(k.slice(i + 1)); });
    for (const [kind, ids] of Object.entries(byKind)) for (let i = 0; i < ids.length; i += 80) {
      const ch = ids.slice(i, i + 80);
      await sb(`/rest/v1/records?kind=eq.${encodeURIComponent(kind)}&id=in.(${encodeURIComponent(ch.map(x => '"' + x.replace(/["\\]/g, '\\$&') + '"').join(','))})`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
      ch.forEach(x => delete sent[kind + '|' + x]); cloudSt.pending -= ch.length;
    }
    await cloudCommands();
    if (!camShopT) camShopStart();
    cloudSt.last = Date.now(); cloudSt.err = ''; S.syncedAt = new Date().toISOString(); cloudSt.pending = 0;
    if (up.length || del.length) await flush();
  } catch (e) { cloudSt.err = friendly(e); }
  finally { cloudSt.busy = false; drawCloud(); }
}
// Requests the owner made from home. Each one runs once; the result goes back so home can see it.
async function cloudCommands() {
  const list = await sb('/rest/v1/commands?done_at=is.null&order=id.asc&limit=50');
  if (!list || !list.length) return;
  S.cmdDone = S.cmdDone || [];
  for (const c of list) {
    let res;
    if (S.cmdDone.includes(c.id)) res = 'Done';
    else { try { res = applyCmd(c.kind, (await dec(c.data)) || {}); } catch (e) { res = 'Could not do it: ' + e.message; } S.cmdDone.push(c.id); if (S.cmdDone.length > 500) S.cmdDone.shift(); await flush(); }
    await sb(`/rest/v1/commands?id=eq.${c.id}`, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: { done_at: new Date().toISOString(), result: res } });
  }
  if (user && user.role === 'owner' && !['pos', 'design'].includes(view) && !$('#pop').innerHTML) render();
  cloudSoon(500);
}
function applyCmd(kind, d) {
  const who = user, by = { name: S.settings.ownerName + ' (from home)', role: 'owner' };
  user = by;
  try {
    if (kind === 'item') {
      const keys = ['name', 'cat', 'unit', 'hsn', 'price', 'cost', 'gst', 'reorder', 'batch'];
      const v = Object.fromEntries(keys.filter(k => d[k] !== undefined).map(k => [k, d[k]]));
      if (d.isNew) { let c = d.code || ''; if (!c || item(c)) { c = String(8901000 + S.items.length + 1); while (item(c)) c = String(+c + 1); } S.items.push({ id: c, code: c, batch: '', sqftPerBox: 0, ...v, stock: +d.stock || 0 }); log(`Added item ${v.name} (${c})`); return 'Item added'; }
      const it = item(d.id); if (!it) throw new Error('item not found');
      const ch = []; if (v.price !== undefined && it.price !== v.price) ch.push(`price ${inr(it.price)} → ${inr(v.price)}`); if (v.cost !== undefined && it.cost !== v.cost) ch.push(`cost ${inr(it.cost)} → ${inr(v.cost)}`);
      Object.assign(it, v); log(`Edited ${it.name}${ch.length ? ': ' + ch.join(', ') : ''}`); return 'Saved';
    }
    if (kind === 'stock') { const it = item(d.id); if (!it) throw new Error('item not found'); const q = Math.round(+d.qty); it.stock += q; S.adjustments.push({ rid: newId('A'), date: today(), id: it.id, qty: q, reason: d.reason || 'From home', by: by.name, value: r2(q * it.cost) }); log(`Stock of ${it.name} ${q > 0 ? '+' : ''}${q} (${d.reason || 'from home'})`); return 'Stock now ' + it.stock; }
    if (kind === 'expense') { S.expenses.push({ rid: newId('E'), date: d.date || today(), head: d.head, amount: +d.amount, mode: d.mode || 'Cash', note: d.note || '' }); log(`Expense ${d.head} ${inr(+d.amount)}`); return 'Expense added'; }
    if (kind === 'staff') {
      const s = S.staff.find(x => x.id === d.id); if (!s) throw new Error('staff not found');
      if (d.left !== undefined) { s.left = !!d.left; log(`${s.name} ${s.left ? 'blocked from the software' : 'allowed again'}`); }
      if (d.pin) { if (!/^\d{4,6}$/.test(d.pin) || pinIs(S.settings.ownerPin, d.pin) || S.staff.some(x => x !== s && pinIs(x.pin, d.pin))) throw new Error('that PIN cannot be used'); s.pin = H(d.pin); log(`PIN changed for ${s.name}`); }
      return 'Saved';
    }
    if (kind === 'paid') { const s = S.sales.find(x => x.no === d.no); if (!s) throw new Error('bill not found'); s.paid = true; s.paidOn = today(); log(`Credit bill ${s.no} marked paid`); return 'Marked paid'; }
    if (kind === 'enq') { enqSave(d); return 'Enquiry saved'; }
    if (kind === 'contact') { contactSave(d); log((d.optIn ? 'Added ' : 'Stopped offers for ') + (d.name || d.phone)); return 'Saved'; }
    if (kind === 'voucher') { if (locked(d.date)) throw new Error('that year is locked'); const v = saveVoucher({ ...d, by: by.name }); return v.type + ' ' + v.no + ' saved'; }
    if (kind === 'note') { S.settings.staffNote = String(d.text || '').slice(0, 200); log('Message for staff: ' + (S.settings.staffNote || '(removed)')); return 'Message shown to staff'; }
    throw new Error('unknown request');
  } finally { user = who; save(); }
}
// Home laptop: send a request to the shop instead of changing data here.
async function homeSend(kind, data, what) {
  try { await sb('/rest/v1/commands', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: { owner_id: CLOUD.uid, kind, data: await enc(data) } }); toast(what + ' sent to the shop. It changes there within a minute when the shop laptop is on.'); closeModal(); }
  catch (e) { toast('Not sent: ' + friendly(e), 'bad'); }
}
// Full copy of the shop once a day, compressed, in parts small enough for the free plan (50 MB per file).
// Kept online: the latest copy plus one copy from the start of each of the last 3 months.
// Attendance photos older than 30 days and supplier bill photos older than 90 days are left out of the
// online copy only (they stay on the laptop and in pen drive backups), so it stays well inside 1 GB.
const PART = 40 * 1024 * 1024;
async function gz(text) { return new Uint8Array(await new Response(new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); }
async function gunzip(bytes) { return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); }
function backupText() {
  const c30 = dstr(new Date(Date.now() - 30 * 864e5)), c90 = dstr(new Date(Date.now() - 90 * 864e5));
  const { syncSent, ...rest } = S;
  return JSON.stringify({ ...rest, att: S.att.map(a => a.date < c30 && a.pics && Object.keys(a.pics).length ? { ...a, pics: {} } : a), purchases: S.purchases.map(p => p.date < c90 && p.photo ? { ...p, photo: '' } : p) });
}
async function cloudBackup() {
  if (!cloudOn() || HOME) return false;
  const bytes = API && API.packBackup ? await API.packBackup(backupText()) : await gz(backupText()), n = Math.max(1, Math.ceil(bytes.length / PART)), base = `/storage/v1/object/backups/${CLOUD.uid}/`;
  const put = (name, body, type) => sb(base + name, { method: 'POST', raw: true, headers: { 'x-upsert': 'true', 'Content-Type': type }, body });
  const upload = async dir => { for (let i = 0; i < n; i++) await put(`${dir}/part-${i}`, bytes.subarray(i * PART, (i + 1) * PART), 'application/octet-stream'); await put(`${dir}/info.json`, JSON.stringify({ parts: n, size: bytes.length, made: new Date().toISOString(), ver: APPVER }), 'application/json'); };
  await upload('latest');
  const m = today().slice(0, 7);
  if (S.settings.cloudMonth !== m) { await upload(m); S.settings.cloudMonth = m; await pruneBackups().catch(() => { }); }
  S.settings.cloudBackupAt = new Date().toISOString(); S.settings.cloudBackupMB = r2(bytes.length / 1048576); save(); return true;
}
async function listBackups(prefix) { return (await sb('/storage/v1/object/list/backups', { method: 'POST', body: { prefix, limit: 1000, sortBy: { column: 'name', order: 'asc' } } })) || []; }
async function pruneBackups() {
  const top = await listBackups(CLOUD.uid);
  const months = top.map(x => x.name).filter(x => /^\d{4}-\d{2}$/.test(x)).sort();
  const drop = top.filter(x => /^shop-data-.*\.json$/.test(x.name)).map(x => `${CLOUD.uid}/${x.name}`);
  for (const mo of months.slice(0, Math.max(0, months.length - 3))) (await listBackups(`${CLOUD.uid}/${mo}`)).forEach(f => drop.push(`${CLOUD.uid}/${mo}/${f.name}`));
  if (drop.length) await sb('/storage/v1/object/backups', { method: 'DELETE', body: { prefixes: drop } });
}
async function cloudRestoreText() {
  const base = `/storage/v1/object/backups/${CLOUD.uid}/latest/`, info = await sb(base + 'info.json');
  const parts = []; for (let i = 0; i < info.parts; i++) parts.push(await sb(base + 'part-' + i, { bin: true }));
  const all = new Uint8Array(parts.reduce((x, p) => x + p.length, 0)); let o = 0; parts.forEach(p => { all.set(p, o); o += p.length; });
  if (!(API && API.unpackBackup)) return gunzip(all);
  let r = await API.unpackBackup(all);
  for (let i = 0; !r.text && r.needCode && i < 3; i++) { const code = await askCode('Online backup is locked', 'Type the recovery key you wrote down.'); if (!code) break; r = await API.unpackBackup(all, code); if (!r.text) toast(r.error || 'That recovery key is not right', 'bad'); }
  if (!r.text) throw new Error(r.error || 'The backup could not be opened');
  return r.text;
}
// ----- daily summary (made at day close, and again at 9:30 PM) -----
function makeSummary(d) {
  const ts = salesOn(d), tr = retOn(d), close = S.closings.find(c => c.date === d);
  const q = {}; ts.forEach(b => b.lines.forEach(l => { const x = q[l.id] || (q[l.id] = { name: l.name, qty: 0, amt: 0 }); x.qty += l.qty; x.amt += lineGross(l); }));
  const cost = sum(ts, b => sum(b.lines, l => l.qty * (l.cost ?? item(l.id)?.cost ?? 0) / (1 + (l.gst ?? 18) / 100)));
  const att = S.staff.filter(s => !s.left).map(s => { const a = S.att.find(x => x.staff === s.id && x.date === d); const lunch = a && a.lunchOut && a.lunchIn ? (toMin(a.lunchIn) - toMin(a.lunchOut)) : null; return { name: s.name, in: a?.in || '', out: a?.out || '', lunch, late: !!(a && a.in && a.in > '10:15') }; });
  return { date: d, made: new Date().toISOString(), sales: r2(sum(ts, 'total')), bills: ts.length, byMode: Object.fromEntries(['Cash', 'UPI', 'Card', 'Credit'].map(m => [m, r2(sum(ts.filter(b => b.mode === m), 'total'))])),
    returns: r2(sum(tr, 'total')), profit: r2(sum(ts, 'taxable') - cost), disc: r2(sum(ts, b => sum(b.lines, l => l.qty * l.rate * (l.disc || 0) / 100))),
    expenses: r2(sum(S.expenses.filter(e => e.date === d), 'amount')), close: close ? { counted: close.counted, expected: close.expected, diff: close.diff, by: close.by, time: close.time } : null,
    top: Object.values(q).sort((a, b) => b.amt - a.amt).slice(0, 5).map(x => ({ ...x, amt: r2(x.amt) })), low: low().slice(0, 15).map(i => ({ name: i.name, stock: i.stock, reorder: i.reorder })),
    att, due: r2(sum(S.sales.filter(b => b.mode === 'Credit' && !b.paid), 'total')) };
}
function summaryTick() {
  if (!S || HOME) return; const d = today(), now = new Date(); S.summaries = S.summaries || {};
  const ex = S.summaries[d], closed = S.closings.some(c => c.date === d);
  const due = (now.getHours() > 21 || (now.getHours() === 21 && now.getMinutes() >= 30)) && (!ex || ex.made < d + 'T16:00');
  if (due || (closed && (!ex || !ex.close))) { S.summaries[d] = makeSummary(d); const ks = Object.keys(S.summaries).sort(); while (ks.length > 400) delete S.summaries[ks.shift()]; save(); }
}
function afterDayClose() { S.summaries = S.summaries || {}; S.summaries[today()] = makeSummary(today()); save(); if (cloudOn()) cloudSync().then(() => cloudBackup()).catch(() => { }); }
function summaryHtml(s) {
  if (!s) return '<div class="empty">No summary for this day yet. It is made when the shop closes the day, or at 9:30 PM.</div>';
  return `<div class="kpis" style="margin-bottom:14px">${[['Sales', inr(s.sales), s.bills + ' bills'], ['Profit before expenses', inr(s.profit), 'on items sold'], ['Returns', inr(s.returns), ''], ['Cash drawer', s.close ? (s.close.diff === 0 ? 'Matched' : (s.close.diff < 0 ? 'Short ' : 'Extra ') + inr(Math.abs(s.close.diff))) : 'Not closed', s.close ? 'Counted ' + inr(s.close.counted) + ' by ' + esc(s.close.by) : 'Day not closed yet']].map(([l, v, x]) => `<div class="card kpi"><div class="l">${l}</div><div class="v">${v}</div><div class="s">${x}</div></div>`).join('')}</div>
  <div class="grid g3"><div class="card"><h2>Money by type</h2>${Object.entries(s.byMode).map(([m, v]) => `<div class="row" style="padding:5px 0"><span>${m}</span><span class="sp"></span><b>${inr(v)}</b></div>`).join('')}<div class="row" style="padding:5px 0"><span>Discounts given</span><span class="sp"></span><b>${inr(s.disc)}</b></div><div class="row" style="padding:5px 0"><span>Expenses today</span><span class="sp"></span><b>${inr(s.expenses)}</b></div><div class="row" style="padding:5px 0"><span>Customers owe you (all days)</span><span class="sp"></span><b>${inr(s.due)}</b></div></div>
  <div class="card"><h2>Top sellers</h2>${s.top.map(t => `<div class="row" style="padding:5px 0"><span>${esc(t.name)} <span class="mut">× ${t.qty}</span></span><span class="sp"></span><b>${inr(t.amt)}</b></div>`).join('') || '<div class="empty">No sales.</div>'}<h2 style="margin-top:14px">Re-order soon</h2>${s.low.map(i => `<div class="row" style="padding:4px 0"><span>${esc(i.name)}</span><span class="sp"></span><span class="tag ${i.stock <= 0 ? 'bad' : 'warn'}">${i.stock} left</span></div>`).join('') || '<div class="mut">Nothing low.</div>'}</div>
  <div class="card"><h2>Staff</h2>${s.att.map(a => `<div class="row" style="padding:5px 0"><b>${esc(a.name)}</b><span class="sp"></span>${a.in ? `<span>${a.in}–${a.out || '…'}</span>${a.late ? ' <span class="tag warn">Late</span>' : ''}${a.lunch > 45 ? ` <span class="tag warn">Lunch ${a.lunch} min</span>` : ''}` : '<span class="tag bad">Absent</span>'}</div>`).join('')}</div></div>`;
}
V.summary = () => {
  const days = Object.keys(S.summaries || {}).sort().reverse(); let d = V.summary.d && days.includes(V.summary.d) ? V.summary.d : (days[0] || today());
  if (!HOME && d === today()) { S.summaries = S.summaries || {}; }
  const s = (S.summaries || {})[d] || (!HOME && d === today() ? makeSummary(d) : null);
  $('#page').innerHTML = `<div class="row" style="margin-bottom:14px"><select class="in" id="sumd" style="width:240px">${(days.includes(today()) ? days : [today(), ...days]).map(x => `<option value="${x}" ${x === d ? 'selected' : ''}>${niceDate(x)}${x === today() ? ' (today)' : ''}</option>`).join('')}</select><span class="mut sm">${s ? 'Made at ' + new Date(s.made).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : ''}</span></div>${summaryHtml(s)}`;
  $('#sumd').onchange = e => { V.summary.d = e.target.value; V.summary(); };
};
// ----- status pill and the Online page -----
function ago(t) { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' days ago'; }
function cloudLabel() {
  if (HOME) return homePulled ? `<span class="dot"></span>Shop data from ${ago(homePulled)}` : '<span class="dot off"></span>Loading shop data…';
  if (!cloudOn()) return '<span class="dot"></span>Saved on this laptop';
  if (cloudSt.busy) return `<span class="dot busy"></span>Sending online${cloudSt.pending ? ` (${cloudSt.pending})` : ''}…`;
  if (cloudSt.err) return `<span class="dot off"></span>Saved on this laptop. Online: waiting for internet`;
  return `<span class="dot"></span>Saved here and online${cloudSt.last ? ' · ' + ago(cloudSt.last) : ''}`;
}
function drawCloud() { const e = $('#cloudst'); if (e) e.innerHTML = cloudLabel(); if (view === 'online' && $('#onl')) drawOnline(); }
V.online = () => { $('#page').innerHTML = '<div id="onl"></div>'; drawOnline(); };
function drawOnline() {
  const box = $('#onl'); if (!box) return;
  if (!cloudOn()) {
    box.innerHTML = `<div class="grid g2"><div class="card"><h2>Connect to your online account</h2><p class="mut sm">Do this once on the shop laptop and once on your home laptop. You get the two codes from the steps I sent (Supabase, Project Settings › API).</p>
    <div class="form" style="margin-top:12px"><label class="f">Project URL<input class="in" id="cu" value="${esc(CLOUD?.url || '')}" placeholder="https://xxxx.supabase.co"></label><label class="f">Key (publishable or anon)<input class="in" id="ck" value="${esc(CLOUD?.key || '')}"></label>
    <label class="f">Email<input class="in" id="ce" value="${esc(CLOUD?.email || '')}" type="email"></label><label class="f">Password<input class="in" id="cpw" type="password"></label>
    <label class="f">This laptop is<select class="in" id="cm"><option value="shop">The shop laptop (makes bills, sends data)</option><option value="home" ${CLOUD?.mode === 'home' || (API && /mac/i.test(navigator.platform)) ? 'selected' : ''}>My home laptop (only sees the shop)</option><option value="replace" ${CLOUD?.mode === 'replace' ? 'selected' : ''}>A new shop laptop (bring my shop back from the online backup)</option></select></label>
    <label class="f" id="crkl">Recovery key (from the paper you wrote down)<input class="in" id="crk" autocomplete="off" style="text-transform:uppercase;letter-spacing:2px" placeholder="ABCD-EFGH-JKMN-PQRS-TUVW"></label></div>
    <div class="row" style="margin-top:14px"><span class="sp"></span><button class="btn pri" id="cgo">Connect</button></div><p class="mut sm" id="cmsg"></p></div>
    <div class="card"><h2>What this does</h2><p>The shop laptop keeps working without internet. When the internet is on, every bill goes to your online account within seconds, and everything is sent when staff close the day.</p><p>Your home laptop then shows the dashboard, bills, stock, attendance, reports and the 9:30 PM summary. From home you can change prices, adjust stock, add expenses and block a staff member.</p><p class="mut sm">Product photos, faces and PINs stay on the shop laptop. A full backup copy with photos goes online once a day.</p></div></div>`;
    const crkv = () => { $('#crkl').style.display = $('#cm').value === 'shop' || !API ? 'none' : ''; }; $('#cm').onchange = crkv; crkv();
    $('#cgo').onclick = async () => {
      const url = $('#cu').value.trim().replace(/\/+$/, ''), key = $('#ck').value.trim();
      if (!/^https?:\/\/[\w.-]+(:\d+)?$/.test(url) || !key) return toast('Paste the project URL and key exactly as shown', 'bad');
      $('#cgo').disabled = true; $('#cmsg').textContent = 'Connecting…';
      CLOUD = { url, key, mode: $('#cm').value, email: $('#ce').value.trim() };
      try {
        await authCall('password', { email: CLOUD.email, password: $('#cpw').value }); await sb('/rest/v1/records?select=kind&limit=1');
        if (CLOUD.mode !== 'shop' && API && API.keysAdopt) {
          const cr = (await sb('/rest/v1/records?kind=eq.crypto&select=data'))[0];
          if (!cr) throw new Error('The shop laptop has not sent anything yet. Connect the shop laptop first.');
          const a = await API.keysAdopt($('#crk').value, cr.data.salt, cr.data.check); if (a !== true) throw new Error((a && a.error) || 'That recovery key is not right');
          CK = null;
        }
        if (CLOUD.mode === 'replace') {
          $('#cmsg').textContent = 'Bringing your shop back…';
          const x = JSON.parse(await cloudRestoreText()); if (!x.settings || !x.items) throw new Error('The online backup is not valid');
          S = x; for (const k of ['expenses', 'closings', 'adjustments', 'cart', 'vouchers', 'enquiries', 'contacts']) S[k] = S[k] || []; CLOUD.mode = 'shop'; await cloudSave(); await flush(); log('Shop brought back from the online backup on a new laptop'); reloadApp(); return;
        }
      }
      catch (e) { $('#cmsg').textContent = friendly(e); $('#cgo').disabled = false; CLOUD.refresh = ''; await cloudSave(); return; }
      if (CLOUD.mode === 'home') { toast('Connected. Loading your shop…'); reloadApp(); return; }
      log('Connected to online account ' + CLOUD.email); toast('Connected. Sending your shop data now.'); cloudSync(true).then(() => cloudBackup().catch(() => { })); drawOnline();
    };
    return;
  }
  box.innerHTML = `<div class="grid g2"><div class="card"><h2>${HOME ? 'Home laptop' : 'Shop laptop'}: connected</h2><p class="mut sm">${esc(CLOUD.email)} · ${esc(CLOUD.url.replace(/^https?:\/\//, ''))}</p>
   <div style="margin:14px 0;font-size:16px" class="status">${cloudLabel()}</div>${cloudSt.err ? `<p class="tag warn" style="display:inline-block">${esc(cloudSt.err)}</p>` : ''}
   ${HOME ? '' : `<p class="mut sm">Last full backup online: ${S.settings.cloudBackupAt ? ago(Date.parse(S.settings.cloudBackupAt)) + ` (${S.settings.cloudBackupMB} MB)` : 'not yet'}. Online space used stays inside the free plan.</p>`}
   <div class="row" style="margin-top:12px;flex-wrap:wrap">${HOME ? `<button class="btn pri" id="hrf">${ic('up')} Refresh now</button>` : `<button class="btn pri" id="csn">${ic('up')} Sync now</button><button class="btn" id="cbk">Save full backup online</button><button class="btn" id="crs">Restore from online backup</button>`}<button class="btn" id="cout">Disconnect</button></div>
   <h2 style="margin-top:22px">Updates</h2><p class="mut sm">Version ${esc(APPVER)}. New versions download by themselves and start the next time the software opens. Leave the address empty to use the normal one.</p>
   <div class="row" style="margin-top:8px"><input class="in sp" id="upb" value="${esc(CLOUD.updateBase || '')}" placeholder="https://…"><button class="btn" id="upc">Check now</button></div><p class="mut sm" id="upm"></p></div>
   ${HOME ? `<div class="card"><h2>Message for staff</h2><p class="mut sm">Shows on the staff home screen at the shop, for example “Stock count tomorrow at 10”.</p><div class="row" style="margin-top:10px"><input class="in sp" id="hnote" value="${esc(S.settings.staffNote || '')}"><button class="btn pri" id="hns">Send</button></div>
   <h2 style="margin-top:18px">Staff access</h2><div class="tw"><table class="tbl"><tbody>${S.staff.map(s => `<tr><td><b>${esc(s.name)}</b> <span class="mut">${esc(s.role || '')}</span></td><td>${s.left ? '<span class="tag bad">Blocked</span>' : '<span class="tag ok">Allowed</span>'}</td><td class="r"><button class="btn s" data-blk="${esc(s.id)}">${s.left ? 'Allow again' : 'Block'}</button> <button class="btn s" data-pin="${esc(s.id)}">New PIN</button></td></tr>`).join('')}</tbody></table></div></div>
   <div class="card" style="grid-column:1/-1"><h2>Your requests to the shop</h2><div id="hcmd" class="mut">Loading…</div></div>` : `<div class="card"><h2>Home laptop</h2><p>On your Mac, open the software, go to <b>Online</b>, enter the same details and choose <b>My home laptop</b>.</p></div>`}</div>`;
  $('#upc').onclick = async () => {
    const u = $('#upb').value.trim(); if (u && !/^https:\/\/\S+$/.test(u)) return toast('That address does not look right', 'bad');
    CLOUD.updateBase = u; await cloudSave(); if (!API) return; $('#upm').textContent = 'Checking…';
    const r = await API.checkUpdate(); $('#upm').textContent = r.ready ? `Version ${r.ready.version} is ready. Close and open the software to use it.` : r.latest ? 'You have the newest version.' : r.error ? 'Could not check: ' + r.error : 'Paste the updates address first.';
  };
  $('#cout').onclick = () => ask('Disconnect', 'Stop sending to the online account from this laptop? Nothing is deleted.', 'Disconnect', async () => { CLOUD.refresh = ''; CLOUD.access = ''; await cloudSave(); if (!HOME) log('Disconnected from online account'); if (HOME) reloadApp(); else render(); });
  if (HOME) {
    $('#hrf').onclick = () => homePull(true);
    $('#hns').onclick = () => homeSend('note', { text: $('#hnote').value.trim() }, 'Message');
    $$('[data-blk]').forEach(b => b.onclick = () => { const s = S.staff.find(x => x.id === b.dataset.blk); homeSend('staff', { id: s.id, left: !s.left }, (s.left ? 'Allow ' : 'Block ') + s.name); });
    $$('[data-pin]').forEach(b => b.onclick = () => { const s = S.staff.find(x => x.id === b.dataset.pin); modal({ title: 'New PIN for ' + esc(s.name), body: `<label class="f">New PIN (4 to 6 digits)<input class="in" id="np" inputmode="numeric" maxlength="6"></label>`, foot: `<button class="btn" data-close>Cancel</button><button class="btn pri" id="npok">Send</button>`, onOpen: () => { $('#np').focus(); $('#npok').onclick = () => { const p = $('#np').value.trim(); if (!/^\d{4,6}$/.test(p)) return toast('PIN must be 4 to 6 digits', 'bad'); homeSend('staff', { id: s.id, pin: p }, 'New PIN for ' + s.name); }; } }); });
    sb('/rest/v1/commands?order=id.desc&limit=15').then(async l => { for (const c of l) { try { c.data = await dec(c.data); } catch (e) { c.data = {}; } } const e = $('#hcmd'); if (e) e.innerHTML = l.length ? `<table class="tbl"><tbody>${l.map(c => `<tr><td>${new Date(c.made_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</td><td>${esc(cmdText(c))}</td><td>${c.done_at ? `<span class="tag ok">${esc(c.result || 'Done')}</span>` : '<span class="tag warn">Waiting for shop laptop</span>'}</td></tr>`).join('')}</tbody></table>` : 'No requests yet.'; }).catch(e => { const x = $('#hcmd'); if (x) x.textContent = friendly(e); });
  } else {
    $('#csn').onclick = () => cloudSync();
    $('#cbk').onclick = async () => { toast('Saving backup online…'); try { await cloudBackup(); toast('Backup saved online'); drawOnline(); } catch (e) { toast(friendly(e), 'bad'); } };
    $('#crs').onclick = () => ownerCheck('Restore shop data from the online backup', () => ask('Restore from online backup', 'This replaces the data on this laptop with the last online backup. A copy of the current data is kept in the Backups folder first.', 'Restore', async () => {
      try { const t = await cloudRestoreText(); const x = JSON.parse(t); if (!x.settings || !x.items) throw new Error('backup file is not valid'); if (API && API.keepCopy) await API.keepCopy(); S = x; await flush(); log('Restored from online backup'); user = null; render(); toast('Restored'); } catch (e) { toast(friendly(e), 'bad'); }
    }, true));
  }
}
function cmdText(c) { const d = c.data || {}; return { item: d.isNew ? 'Add item ' + d.name : 'Change ' + (d.name || 'item') + (d.price !== undefined ? ' price ' + inr(d.price) : ''), stock: `Stock ${d.qty > 0 ? '+' : ''}${d.qty} ${d.name || ''}`, expense: `Expense ${d.head} ${inr(+d.amount || 0)}`, staff: (d.pin ? 'New PIN' : d.left ? 'Block' : 'Allow') + ' ' + (d.name || 'staff'), paid: 'Mark paid ' + (d.no || ''), enq: 'Enquiry ' + (d.name || d.phone || ''), contact: (d.optIn ? 'Add ' : 'Stop offers ') + (d.name || d.phone || ''), voucher: (d.type || 'Voucher') + ' ' + inr(+d.amount || 0) + (d.party ? ' · ' + d.party : ''), note: 'Message: ' + (d.text || '(removed)') }[c.kind] || c.kind; }
// Home laptop: rebuild the shop from the online copy.
function homeBuild() {
  const st = blank(), by = k => Object.entries(HREC).filter(([key]) => key.startsWith(k + '|')).map(([, v]) => v);
  Object.assign(st.settings, by('settings')[0] || {}); const meta = by('meta')[0] || {};
  st.items = by('item'); st.staff = by('staff'); st.sales = by('sale').sort((a, b) => a.no < b.no ? -1 : 1); st.returns = by('return').sort((a, b) => a.no < b.no ? -1 : 1);
  st.purchases = by('purchase').sort((a, b) => a.no < b.no ? -1 : 1); st.att = by('att').sort((a, b) => a.date < b.date ? -1 : 1); st.expenses = by('expense').sort((a, b) => a.date < b.date ? -1 : 1);
  st.adjustments = by('adjust'); st.vouchers = by('voucher').sort((a, b) => a.at < b.at ? -1 : 1); st.enquiries = by('enq').sort((a, b) => a.at < b.at ? -1 : 1); st.contacts = by('contact'); st.closings = by('closing').sort((a, b) => a.date < b.date ? -1 : 1); st.log = by('log').sort((a, b) => a.t < b.t ? 1 : -1);
  st.summaries = Object.fromEntries(by('summary').map(s => [s.date, s])); st.seq = meta.seq || st.seq; st.sample = !!meta.sample;
  st.settings.ownerPin = 'home'; st.settings.tourDone = true; return st;
}
async function homePull(full) {
  try {
    if (!full && homePulled && Date.now() - (CLOUD.fullAt || 0) > 7 * 864e5) full = true; // once a week, also catch removed entries
    const since = !full && homePulled ? new Date(homePulled - 120000).toISOString() : '';
    const fresh = full || !homePulled, rec = fresh ? {} : HREC;
    for (let off = 0; ; off += 1000) {
      const rows = await sb(`/rest/v1/records?select=kind,id,data,updated_at&kind=not.in.(sig,cam)${since ? '&updated_at=gt.' + encodeURIComponent(since) : ''}&order=kind.asc,id.asc&limit=1000&offset=${off}`);
      for (const r of rows) rec[r.kind + '|' + r.id] = r.kind === 'crypto' ? r.data : await dec(r.data); if (rows.length < 1000) break;
    }
    HREC = rec; if (fresh) { CLOUD.fullAt = Date.now(); cloudSave(); }
    homePulled = Date.now(); cloudSt.err = '';
    const prev = S && Object.keys(S.summaries || {}).length; S = homeBuild(); user = user || { name: S.settings.ownerName || 'Owner', role: 'owner' };
    kvSet('home-cache', JSON.stringify({ at: homePulled, rec: HREC }));
    if (!$('#pop').innerHTML && view !== 'cctv') render(); else drawCloud();
    const s = S.summaries[today()];
    if (s && s.made > today() + 'T16:00' && localStorage.getItem('sushree-notified') !== today() && typeof Notification !== 'undefined' && Notification.permission !== 'denied') { localStorage.setItem('sushree-notified', today()); try { new Notification(S.settings.shop + ': today’s summary', { body: `Sales ${inr(s.sales)} from ${s.bills} bills${s.close ? ', cash ' + (s.close.diff === 0 ? 'matched' : (s.close.diff < 0 ? 'short ' : 'extra ') + inr(Math.abs(s.close.diff))) : ''}` }); } catch (e) { } }
  } catch (e) { cloudSt.err = friendly(e); drawCloud(); if (!S) { S = blank(); S.settings.ownerPin = 'home'; user = { name: 'Owner', role: 'owner' }; view = 'online'; render(); } }
}
function updateReady(info) {
  if (!info || $('#updbar') || (user && user.role === 'staff')) return;
  const d = document.createElement('div'); d.id = 'updbar'; d.className = 'updbar';
  d.innerHTML = `${ic('up')}<span>Version ${esc(info.version)} is ready${info.notes ? ': ' + esc(info.notes) : ''}.</span><button class="btn pri s" id="updgo">Restart now</button><button class="btn ghost s" id="updx">Later</button>`;
  document.body.appendChild(d); $('#updgo').onclick = () => { clearTimeout(saveTimer); flush().then(() => API.restartForUpdate()); }; $('#updx').onclick = () => d.remove();
}
async function cloudStart() {
  if (API && API.onUpdateReady) API.onUpdateReady(updateReady);
  try { CLOUD = JSON.parse(await kvGet('cloud') || 'null'); } catch (e) { CLOUD = null; }
  if (CLOUD && CLOUD.mode === 'home' && CLOUD.refresh) {
    HOME = true; view = 'summary';
    try { const c = JSON.parse(await kvGet('home-cache') || 'null'); if (c && c.rec) { HREC = c.rec; homePulled = c.at; S = homeBuild(); user = { name: S.settings.ownerName || 'Owner', role: 'owner' }; } } catch (e) { }
    homePull(); setInterval(() => homePull(), 90000);
    return true;
  }
  setInterval(() => { summaryTick(); if (cloudOn()) cloudSync(); }, 120000);
  camShopStart();
  addEventListener('online', () => cloudSoon(1000));
  if (cloudOn()) cloudSoon(3000);
  return false;
}

// ---------- start ----------
(async () => {
  try { if (API) APPVER = (await API.info()).version; } catch (e) { }
  if (await cloudStart()) { window.__shop = { get S() { return S; }, render, get HOME() { return HOME; }, cloudSt, camStills }; if (S) render(); else $('#app').innerHTML = '<div class="empty" style="padding:80px">Loading your shop…</div>'; return; }
  let text = null, st0 = null;
  try { if (API) { st0 = await API.load(); text = st0 && st0.text; } else text = localStorage.getItem('sushree-shop'); } catch (e) { }
  if (st0 && st0.needRecovery) return recoveryScreen();
  try { S = text ? JSON.parse(text) : null; } catch (e) { S = null; }
  if (st0 && st0.broken) return brokenScreen(st0.backups || []);
  if (!S || !S.settings) S = blank();
  for (const k of ['expenses', 'closings', 'adjustments', 'cart', 'vouchers', 'enquiries', 'contacts']) S[k] = S[k] || [];
  if (S.settings.website === undefined) Object.assign(S.settings, { website: 'sushree.org', instagram: '', facebook: '', whatsapp: '', email: '' });
  if (!S.settings.cats) { S.settings.cats = DEFAULT_CATS.map(c => ({ ...c })); for (const i of S.items) if (!S.settings.cats.some(c => c.name === i.cat)) S.settings.cats.push({ name: i.cat, hsn: i.hsn, gst: i.gst, icon: 'box', bg: '#eeeeea', fg: '#555b63' }); }
  window.__shop = { get S() { return S; }, render, embed, packEmb, matchItems, cloudSync, cloudSt, makeSummary, afterDayClose, accounts, postings, mkBill, saveVoucher, camStills }; // used by the automatic tests
  render();
})();
}
