"use strict";
// Robobox Teacher Excellence Portal — app logic.
// Classic script (no import/export) so top-level functions are global and the inline
// on* handlers in the generated HTML resolve to them — no framework, no bundler.
// Depends on globals from the other scripts: SEED, CONFIG, STORE, and the types.ts interfaces.
var _a;
// Cast covers both container (.innerHTML) and input (.value) reads; the id is always present when used.
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Dates are local calendar days (yyyy-mm-dd). toISOString() would use UTC and shift the day
// for India before 05:30 IST, so build the string from local parts instead.
const isoLocal = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const todayStr = () => isoLocal(new Date());
const parseD = (d) => new Date(d.length === 10 ? d + 'T00:00' : d);
const addDays = (iso, n) => { const d = parseD(iso); d.setDate(d.getDate() + n); return isoLocal(d); };
const fmtT = (iso) => iso ? new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—';
const fmtD = (d) => d ? parseD(d).toLocaleDateString([], { day: 'numeric', month: 'short' }) : '—';
const fmtLong = (d) => parseD(d).toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' });
const initials = (n) => n.split(/\s+/).map((x) => x[0]).join('').slice(0, 2).toUpperCase();
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const dayDiff = (a, b) => Math.round((parseD(b).getTime() - parseD(a).getTime()) / 86400000);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
/* ---------- icons (Lucide paths, inline SVG — no emoji, no icon font) ---------- */
const ICONS = {
    home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
    calx: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="m14 14-4 4"/><path d="m10 14 4 4"/>',
    package: '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><path d="m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7"/><path d="m7.5 4.27 9 5.15"/>',
    book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    briefcase: '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    cap: '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
    login: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" x2="3" y1="12" y2="12"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    arrowR: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    minus: '<path d="M5 12h14"/>',
    chevL: '<path d="m15 18-6-6 6-6"/>',
    chevR: '<path d="m9 18 6-6-6-6"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    clipboard: '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
    send: '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
    up: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
    down: '<polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    megaphone: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    pinI: '<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
    image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
};
const ic = (n, s = 20) => `<svg class="i" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;
/* ---------- session & permissions ---------- */
const SESSION = {
    get() { try {
        return JSON.parse(localStorage.getItem('robobox_session') || 'null');
    }
    catch (e) {
        return null;
    } },
    set(u) { localStorage.setItem('robobox_session', JSON.stringify(u)); },
    clear() { localStorage.removeItem('robobox_session'); },
};
const leaderOf = (name) => CONFIG.leaders.find((l) => l.name === name);
// Test accounts, schools and everything they touch are seen only by Sajesh (tester) and the test accounts themselves.
// ponytail: display-only filter — the data still syncs to every phone; filter server-side if it must be secret.
const TEST_SCHOOLS = ['test', 'test2'];
const isTestName = (n) => typeof n === 'string' && TEST_NAMES.includes(n);
const seesTests = () => { var _a, _b; const n = (_a = SESSION.get()) === null || _a === void 0 ? void 0 : _a.name; return !n || isTestName(n) || !!((_b = leaderOf(n)) === null || _b === void 0 ? void 0 : _b.tester); };
function isTestRec(coll, r) {
    if (typeof r === 'string')
        return isTestName(r);
    const x = r;
    return isTestName(x.teacher) || isTestName(x.mod) || isTestName(x.name) || isTestName(x.by) || TEST_SCHOOLS.includes(x.school)
        || (coll === 'schools' && TEST_SCHOOLS.includes(x.id)) || (Array.isArray(x.teachers) && x.teachers.length > 0 && x.teachers.every(isTestName));
}
STORE.setHide((coll, arr) => seesTests() ? arr : arr.filter((r) => !isTestRec(coll, r)));
// Parth & Manish: see coordinator scores and approve leave. Outsight: teacher scores only.
const isTop = (u) => { var _a; return u.role === 'ceo' && !!((_a = leaderOf(u.name)) === null || _a === void 0 ? void 0 : _a.top); }; // decides
const seesAll = (u) => { var _a, _b; return u.role === 'ceo' && !!(((_a = leaderOf(u.name)) === null || _a === void 0 ? void 0 : _a.top) || ((_b = leaderOf(u.name)) === null || _b === void 0 ? void 0 : _b.full)); }; // sees what Parth sees
/* ---------- demo mode (testing without GPS) ----------
   Default ON inside an iframe (e.g. a hosted preview that blocks GPS), OFF on a normal
   top-level page (real deployment). An explicit toggle choice always wins. */
// Demo mode (simulated GPS) for testing without being at a school: open the site with ?demo=1 (?demo=0 to stop);
// it is on automatically inside an embedded preview, where real GPS isn't available.
const DEMO = { on: (() => {
        try {
            const q = new URLSearchParams(location.search).get('demo');
            if (q === '1' || q === '0')
                localStorage.setItem('robobox_demo', q);
            const stored = localStorage.getItem('robobox_demo');
            if (stored != null)
                return stored === '1';
            return window.self !== window.top;
        }
        catch (e) {
            return true;
        }
    })() };
const DEMO_POS = { lat: 19.0760, lng: 72.8777, acc: 5 };
// Test accounts always stand 25 m from the school, so every check-in can be tried from anywhere.
const simGPS = () => { var _a; return DEMO.on || TEST_NAMES.includes(((_a = SESSION.get()) === null || _a === void 0 ? void 0 : _a.name) || ''); };
/* ---------- file storage (IndexedDB) for library uploads up to 20 MB ----------
   ponytail: per-device IndexedDB blob store — fine for the prototype; a real deployment
   points fileSave/fileGet at object storage (S3 / Supabase Storage). */
const MAX_FILE = 20 * 1024 * 1024;
function idb() {
    return new Promise((res, rej) => {
        const r = indexedDB.open('robobox_files', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('files');
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
    });
}
async function fileSave(id, blob) {
    if (STORE.shared) { // hosted: everyone can open it
        const r = await STORE.api('a=file&id=' + encodeURIComponent(id), { method: 'POST', headers: { 'Content-Type': blob.type || 'application/octet-stream' }, body: blob });
        if (!r.ok)
            throw new Error('upload failed');
        return;
    }
    const db = await idb();
    await new Promise((res, rej) => { const tx = db.transaction('files', 'readwrite'); tx.objectStore('files').put(blob, id); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); });
}
async function fileGet(id) {
    if (STORE.shared) {
        const r = await STORE.api('a=file&id=' + encodeURIComponent(id));
        return r.ok ? r.blob() : undefined;
    }
    const db = await idb();
    return new Promise((res, rej) => { const tx = db.transaction('files', 'readonly'); const g = tx.objectStore('files').get(id); g.onsuccess = () => res(g.result); g.onerror = () => rej(g.error); });
}
function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
}
/* ---------- Excel export (.xlsx) ----------
   A one-sheet workbook as SpreadsheetML inside an uncompressed ("stored") zip — no library.
   Bold, tinted, frozen header row; columns sized to content; numeric strings become numbers. */
const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++)
        c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
} return t; })();
function crc32(b) { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++)
    c = CRC_T[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function zipStore(files) {
    const enc = new TextEncoder();
    const out = [];
    const dir = [];
    let offset = 0, size = 0;
    for (const [name, text] of files) {
        const nb = enc.encode(name), data = enc.encode(text), crc = crc32(data);
        const lh = new DataView(new ArrayBuffer(30)); // local file header
        lh.setUint32(0, 0x04034b50, true);
        lh.setUint16(4, 20, true);
        lh.setUint16(6, 0x0800, true);
        lh.setUint16(12, 0x21, true); // UTF-8 names, date 1980-01-01, method 0 (store)
        lh.setUint32(14, crc, true);
        lh.setUint32(18, data.length, true);
        lh.setUint32(22, data.length, true);
        lh.setUint16(26, nb.length, true);
        const ch = new DataView(new ArrayBuffer(46)); // central directory entry
        ch.setUint32(0, 0x02014b50, true);
        ch.setUint16(4, 20, true);
        ch.setUint16(6, 20, true);
        ch.setUint16(8, 0x0800, true);
        ch.setUint16(14, 0x21, true);
        ch.setUint32(16, crc, true);
        ch.setUint32(20, data.length, true);
        ch.setUint32(24, data.length, true);
        ch.setUint16(28, nb.length, true);
        ch.setUint32(42, offset, true);
        out.push(lh.buffer, nb, data);
        dir.push(ch.buffer, nb);
        offset += 30 + nb.length + data.length;
        size += 46 + nb.length;
    }
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, files.length, true);
    end.setUint16(10, files.length, true);
    end.setUint32(12, size, true);
    end.setUint32(16, offset, true);
    return new Blob([...out, ...dir, end.buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
const xmlEsc = (s) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function colName(i) { let s = ''; for (i++; i; i = Math.floor((i - 1) / 26))
    s = String.fromCharCode(65 + ((i - 1) % 26)) + s; return s; }
// Status words get a coloured cell in every download (style 3 green · 4 amber · 5 red; 2 = plain bordered cell).
const XL_TONE = {
    Done: 3, Completed: 3, Approved: 3, Present: 3, Fulfilled: 3, Green: 3, green: 3,
    'Carried forward': 4, 'Carry-forward asked': 4, 'In progress': 4, Pending: 4, Late: 4, 'Awaiting approval': 4, Amber: 4, amber: 4,
    Overdue: 5, 'Not approved': 5, Rejected: 5, 'No sign-in': 5, 'No sign-out': 5, Absent: 5, Red: 5, red: 5,
};
function downloadXLSX(filename, rows, sheet = 'Sheet1') { downloadBook(filename, [[sheet, rows]]); }
// One workbook, one sheet per [name, rows]; each sheet gets a bold, filled, frozen header row and fitted columns.
function downloadBook(filename, sheets) {
    const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    const NS = 'http://schemas.openxmlformats.org/', REL = NS + 'officeDocument/2006/relationships';
    const cell = (v, r, c) => {
        const ref = colName(c) + (r + 1), st = ` s="${r === 0 ? 1 : XL_TONE[String(v)] || 2}"`;
        if (v == null || v === '')
            return `<c r="${ref}"${st}/>`; // empty cells keep their border
        const n = typeof v === 'number' ? v : typeof v === 'string' && /^-?\d+(\.\d+)?$/.test(v) ? Number(v) : NaN;
        return isFinite(n) ? `<c r="${ref}"${st}><v>${n}</v></c>` : `<c r="${ref}"${st} t="inlineStr"><is><t xml:space="preserve">${xmlEsc(String(v))}</t></is></c>`;
    };
    const wsXml = (rows) => {
        const widths = rows[0].map((_, c) => Math.min(60, Math.max(8, ...rows.map((r) => String(r[c] == null ? '' : r[c]).length + 2))));
        return `${X}<worksheet xmlns="${NS}spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>`
            + `<cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>`
            + `<sheetData>${rows.map((r, i) => `<row r="${i + 1}">${r.map((v, c) => cell(v, i, c)).join('')}</row>`).join('')}</sheetData>`
            + `<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>`;
    }; // prints landscape, one page wide
    const nm = (n) => xmlEsc(n.replace(/[\[\]:*?\/\\]/g, ' ').slice(0, 31));
    const ids = sheets.map((_, i) => i + 1);
    triggerDownload(zipStore([
        ['[Content_Types].xml', `${X}<Types xmlns="${NS}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${ids.map((i) => `<Override PartName="/xl/worksheets/sheet${i}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
        ['_rels/.rels', `${X}<Relationships xmlns="${NS}package/2006/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
        ['xl/workbook.xml', `${X}<workbook xmlns="${NS}spreadsheetml/2006/main" xmlns:r="${REL}"><sheets>${sheets.map(([n], i) => `<sheet name="${nm(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
        ['xl/_rels/workbook.xml.rels', `${X}<Relationships xmlns="${NS}package/2006/relationships">${ids.map((i) => `<Relationship Id="rId${i}" Type="${REL}/worksheet" Target="worksheets/sheet${i}.xml"/>`).join('')}<Relationship Id="rIdS" Type="${REL}/styles" Target="styles.xml"/></Relationships>`],
        ['xl/styles.xml', `${X}<styleSheet xmlns="${NS}spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>`
                + `<fills count="6"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${['FFFFF2C2', 'FFE3F4E8', 'FFFDF1CF', 'FFFBE1DE'].map((c) => `<fill><patternFill patternType="solid"><fgColor rgb="${c}"/><bgColor indexed="64"/></patternFill></fill>`).join('')}</fills>`
                + `<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border>${['left', 'right', 'top', 'bottom'].map((b) => `<${b} style="thin"><color rgb="FFD9D4C7"/></${b}>`).join('')}<diagonal/></border></borders>`
                + `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="6"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>`
                + [[1, 2], [0, 0], [0, 3], [0, 4], [0, 5]].map(([f, fill]) => `<xf numFmtId="0" fontId="${f}" fillId="${fill}" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>`).join('')
                + `</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
        ...sheets.map(([, rows], i) => [`xl/worksheets/sheet${i + 1}.xml`, wsXml(rows)]),
    ]), filename);
}
function haversine(a, b) {
    const R = 6371000, toR = (d) => d * Math.PI / 180;
    const dLat = toR(b.lat - a.lat), dLng = toR(b.lng - a.lng);
    const s = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a.lat)) * Math.cos(toR(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(s));
}
function getPos(near) {
    if (simGPS())
        return Promise.resolve(near && near.lat != null ? { lat: near.lat + 25 / 111320, lng: near.lng, acc: 8 } : { ...DEMO_POS });
    return new Promise((res, rej) => {
        if (!navigator.geolocation)
            return rej(new Error('Geolocation is not supported on this device.'));
        navigator.geolocation.getCurrentPosition((p) => res({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }), (e) => rej(new Error(e.code === 1 ? 'Location permission denied. Allow location and try again.' : 'Could not get your location. Move outdoors and try again.')), { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 });
    });
}
// One GPS read. If the school has no geofence yet, set it to the measured point
// (on-site, one-time). Returns {ok,dist} or null if aborted.
// Check-in radius for a school: CONFIG.geofenceMeters unless that school has its own.
const fenceM = (s) => (s && CONFIG.fenceBySchool[s.id]) || CONFIG.geofenceMeters;
async function atSchool(school) {
    var _a;
    if (school.lat == null && ((_a = SESSION.get()) === null || _a === void 0 ? void 0 : _a.role) === 'teacher' && !simGPS())
        throw new Error(`${school.name}'s location isn't set yet — ask your coordinator to set it from Google Maps.`);
    const pos = await getPos(school);
    HERE = pos;
    drawFence();
    if (school.lat == null) {
        if (!simGPS() && !confirm(`${school.name} has no geofence yet. Set it to your current location now?`))
            return null;
        STORE.setSchoolLoc(school.id, pos.lat, pos.lng);
    }
    const dist = haversine(pos, { lat: school.lat, lng: school.lng });
    return { ok: dist <= fenceM(school), dist };
}
/* ---------- geofence map: OpenStreetMap (Leaflet) with the fence circle and where you are ---------- */
// Free, no key: drag and pinch/zoom like any map app; the fence and your dot are part of the map, so they
// stay put while it moves. Leaflet is vendored in assets/lib/leaflet (no CDN needed).
// ponytail: tiles from tile.openstreetmap.org — fine at Robobox's volume; for heavy use switch the URL in
// OSM_TILES to a tile provider (MapTiler, Stadia, Thunderforest…) per the OSM tile usage policy.
const OSM_TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
let HERE = null;
let HERE_AT = 0;
let FENCE_SEL = '';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let LM = null;
const fenceSchool = () => { const sel = document.getElementById(FENCE_SEL); return sel ? STORE.school(sel.value) : undefined; };
function fenceStatus(s) {
    if (!HERE)
        return `<span class="fence-status">${ic('pin', 15)}Finding you…</span>`;
    const d = haversine(HERE, s);
    const inside = d <= fenceM(s);
    return `<span class="fence-status ${inside ? 'in' : 'out'}">${ic(inside ? 'check' : 'alert', 15)}${inside ? `Inside the fence · ${Math.round(d)} m from school` : `Outside · ${d >= 1000 ? (d / 1000).toFixed(1) + ' km' : Math.round(d) + ' m'} away — get within ${CONFIG.geofenceMeters} m`}</span>`;
}
const fenceShell = (s) => `<div class="fence" id="fenceMap" data-s="${s.id}" role="region" aria-label="Map of ${esc(s.name)} with its ${fenceM(s)} m check-in area"></div>
    <div class="fence-foot"><span id="fenceStat">${fenceStatus(s)}</span>
      <button class="btn ghost sm" onclick="fenceRecentre()">${ic('target', 15)}Re-centre</button>
      <button class="btn ghost sm" onclick="locateMe(true)">${ic('pin', 15)}Refresh</button></div>`;
// Builds the map once per school, then only moves your dot.
function drawFence() {
    const box = document.getElementById('fenceBox');
    const s = fenceSchool();
    if (!box || !s)
        return;
    if (s.lat == null) {
        box.innerHTML = `<div class="fence-empty">${ic('pin', 18)}<span>${esc(s.name)}'s location isn't set yet — your coordinator sets it.</span></div>`;
        return;
    }
    let el = document.getElementById('fenceMap');
    if (!el || el.dataset.s !== s.id) {
        box.innerHTML = fenceShell(s);
        el = document.getElementById('fenceMap');
    }
    document.getElementById('fenceStat').innerHTML = fenceStatus(s);
    if (typeof L === 'undefined') {
        el.innerHTML = `<p class="fence-off">Map unavailable offline.</p>`;
        return;
    }
    const school = [s.lat, s.lng];
    if (!LM || LM.el !== el) {
        if (LM)
            LM.map.remove(); // the old container left the page on re-render
        const map = L.map(el, { scrollWheelZoom: false, zoomControl: true }).setView(school, 17);
        map.createPane('you').style.zIndex = '650'; // your dot above the school pin, even standing right at it
        map.on('dragstart zoomstart', () => { DIRTY = true; }); // someone exploring the map: don't redraw under them
        // If no street image ever loads (offline, or a host that blocks outside images — like the claude.ai
        // preview), say so instead of showing a blank map. The fence, pin and your dot still work.
        let tiles = 0;
        L.tileLayer(OSM_TILES, { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' })
            .on('tileload', () => { var _a; tiles++; (_a = el.querySelector('.fence-note')) === null || _a === void 0 ? void 0 : _a.remove(); })
            .on('tileerror', () => { if (!tiles && !el.querySelector('.fence-note'))
            el.insertAdjacentHTML('beforeend', `<p class="fence-note">${ic('info', 14)}Street map can't load here — check your connection. Your distance to the school is still measured.</p>`); })
            .addTo(map);
        L.circle(school, { radius: fenceM(s), color: '#F2BE14', weight: 2, fillColor: '#F2BE14', fillOpacity: 0.18, interactive: false, className: 'fence-circle' }).addTo(map);
        L.marker(school, { title: s.name, keyboard: false, icon: L.divIcon({ className: 'school-pin', html: ic('home', 16), iconSize: [32, 32], iconAnchor: [16, 32] }) }).addTo(map);
        LM = { el, map, me: null, acc: null, fitted: false };
    }
    if (!HERE)
        return;
    const me = [HERE.lat, HERE.lng];
    if (!LM.me) {
        LM.acc = L.circle(me, { radius: HERE.acc, color: '#1A73E8', weight: 1, opacity: 0.35, fillColor: '#1A73E8', fillOpacity: 0.12, interactive: false }).addTo(LM.map);
        LM.me = L.circleMarker(me, { radius: 8, color: '#FFFFFF', weight: 3, fillColor: '#1A73E8', fillOpacity: 1, className: 'fence-me', pane: 'you' }).bindTooltip('You are here').addTo(LM.map);
    }
    else {
        LM.me.setLatLng(me);
        LM.acc.setLatLng(me);
        LM.acc.setRadius(HERE.acc);
    }
    if (!LM.fitted) {
        fenceRecentre();
        LM.fitted = true;
    } // once — after that the user drives the map
}
// School at zoom 17; if you're outside but nearby, frame both so the way in is visible.
function fenceRecentre() {
    const s = fenceSchool();
    if (!LM || !s || s.lat == null)
        return;
    const d = HERE ? haversine(HERE, s) : 0;
    if (HERE && d > fenceM(s) && d < 5000)
        LM.map.fitBounds([[s.lat, s.lng], [HERE.lat, HERE.lng]], { padding: [36, 36], maxZoom: 17 });
    else
        LM.map.setView([s.lat, s.lng], 17);
}
const fenceBox = (selectId) => { FENCE_SEL = selectId; setTimeout(() => { drawFence(); if (Date.now() - HERE_AT > 60000)
    locateMe(false); }, 0); return '<div id="fenceBox"></div>'; };
async function locateMe(manual) {
    if (!fenceSchool())
        return;
    HERE_AT = Date.now();
    try {
        HERE = await getPos(fenceSchool());
        if (LM)
            LM.fitted = false;
        drawFence();
    }
    catch (e) {
        if (manual)
            flash('err', e.message);
        const st = document.getElementById('fenceStat');
        if (st)
            st.textContent = e.message;
    }
}
/* ---------- RAG / scoring ---------- */
function visitScore(fb) {
    const vals = Object.values(fb.ratings || {}).filter((v) => typeof v === 'number');
    if (!vals.length)
        return null;
    return vals.reduce((a, b) => a + b, 0) / vals.length;
}
function teacherFeedback(name) {
    return STORE.get('feedback').filter((f) => f.teacher.toLowerCase() === name.toLowerCase())
        .sort((a, b) => b.date.localeCompare(a.date));
}
function teacherRag(name) {
    const fb = teacherFeedback(name);
    if (!fb.length)
        return { key: 'none', avg: null, visits: 0 };
    const scores = fb.map(visitScore).filter((x) => x != null);
    const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null;
    return { key: fb[0].rag, avg, visits: fb.length };
}
// RAG is auto-calculated from the coordinator's ratings + critical standards — never chosen by hand.
// ponytail: default thresholds (avg ≥4 green, ≥3 amber, else red; critical fails & safety escalate).
// Confirm these with Robobox before go-live — this function is the single calibration knob.
function computeRag(ratings, critical) {
    if (critical['N9'] === 'Yes')
        return 'red'; // safety concern → immediate red, regardless of score
    const vals = Object.values(ratings).filter((v) => typeof v === 'number');
    const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
    const fails = ['N1', 'N2', 'N3', 'N4', 'N5', 'N6', 'N7', 'N8'].filter((k) => critical[k] === 'No').length;
    let key = avg == null ? 'amber' : avg >= 4 ? 'green' : avg >= 3 ? 'amber' : 'red';
    if (fails >= 2)
        key = 'red';
    else if (fails === 1 && key === 'green')
        key = 'amber';
    return key;
}
// Change from first to latest scored visit (growth +, degrowth −).
function teacherGrowth(name) {
    const sc = teacherFeedback(name).slice().reverse().map((f) => f.score).filter((x) => x != null);
    return sc.length > 1 ? sc[sc.length - 1] - sc[0] : null;
}
// Coordinator score = mean of their teachers' average scores (teacher-weighted). Parth & Manish only.
function coordScore(mod) {
    const avgs = teachersOfMod(mod).map((t) => teacherRag(t.name).avg).filter((x) => x != null);
    return avgs.length ? avgs.reduce((a, b) => a + b, 0) / avgs.length : null;
}
/* ---------- attendance ---------- */
function teacherAtt(name) { return STORE.get('attendance').filter((a) => a.teacher.toLowerCase() === name.toLowerCase()).sort((a, b) => b.date.localeCompare(a.date)); }
function openPunch(name) { return teacherAtt(name).find((a) => a.date === todayStr() && !a.outTime); }
// Minutes late against the teacher's approved timing for that day (CONFIG.expectedStart until one is approved).
function lateMins(iso, name, school) { const exp = expectedIn(name, isoLocal(new Date(iso)), school); return exp ? Math.max(0, minsAfter(iso, exp)) : 0; }
// A day counts once: a second check-in the same day (e.g. after moving school) is not a second day. Keeps each day's earliest check-in.
function firstIns(recs) {
    const m = new Map();
    recs.forEach((a) => { if (!a.inTime)
        return; const p = m.get(a.date); if (!p || a.inTime < p.inTime)
        m.set(a.date, a); });
    return Array.from(m.values());
}
// Working hours: every closed session counts, so a teacher who signs out by mistake and checks in again keeps all her time.
const sessMins = (a) => a.inTime && a.outTime ? Math.max(0, Math.round((new Date(a.outTime).getTime() - new Date(a.inTime).getTime()) / 60000)) : 0;
const dayMins = (name, d) => teacherAtt(name).filter((a) => a.date === d).reduce((s, a) => s + sessMins(a), 0);
const hm = (m) => m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ''}` : `${m}m`;
const hrs = (m) => Math.round(m / 6) / 10; // minutes → hours, 1 decimal (Excel)
// Totals over [from, to]: average per day worked, and per week (Mon–Sun weeks with any hours).
function workHours(name, from, to) {
    const byDay = new Map();
    teacherAtt(name).filter((a) => a.date >= from && a.date <= to).forEach((a) => { const m = sessMins(a); if (m)
        byDay.set(a.date, (byDay.get(a.date) || 0) + m); });
    const total = Array.from(byDay.values()).reduce((x, y) => x + y, 0);
    const weeks = new Set(Array.from(byDay.keys()).map((d) => addDays(d, -((parseD(d).getDay() + 6) % 7))));
    return { total, days: byDay.size, perDay: byDay.size ? Math.round(total / byDay.size) : 0, perWeek: weeks.size ? Math.round(total / weeks.size) : 0 };
}
const weekStart = () => addDays(todayStr(), -((parseD(todayStr()).getDay() + 6) % 7));
function avgOf(recs) { const ds = firstIns(recs); return ds.length ? Math.round(ds.reduce((s, a) => s + (a.inLate || 0), 0) / ds.length) : 0; }
function avgLate(name) { return avgOf(teacherAtt(name).filter((a) => a.inTime)); }
// Average login delay over a window: rolling 7 days ('week') or current calendar month ('month').
function avgLateWindow(name, window) {
    const from = window === 'week' ? addDays(todayStr(), -6) : todayStr().slice(0, 7);
    return avgOf(teacherAtt(name).filter((a) => a.inTime && (window === 'week' ? a.date >= from : a.date.startsWith(from))));
}
/* ---------- leave & requests helpers ---------- */
const leaveCovers = (l, date) => l.from <= date && date <= l.to;
function leaveOn(name, date = todayStr()) {
    return STORE.get('leaves').find((l) => l.teacher === name && l.status === 'Approved' && leaveCovers(l, date));
}
function reqLines(r) { return r.lines || (r.items ? [{ component: r.items, qty: r.qty || 1 }] : []); }
// Submitted → In progress (operations confirmed an expected date) → Fulfilled. Older Open/Approved/Sent to Ops records map in.
function reqStatus(r) {
    if (r.special && r.status === 'Rejected')
        return 'Not approved';
    if (r.special && !r.decidedAt)
        return 'Awaiting approval';
    if (r.status === 'Fulfilled' || r.fulfilledAt)
        return 'Fulfilled';
    return r.eta || ['Approved', 'Sent to Ops', 'In progress'].includes(r.status) ? 'In progress' : 'Submitted';
}
// Projects: the built-in list, with Operations' edits laid over it (same id) and their new projects after.
const kits = () => { const s = STORE.get('kits'); return [...CONFIG.kits.map((k) => s.find((x) => x.id === k.id) || k), ...s.filter((x) => !CONFIG.kits.some((k) => k.id === x.id))]; };
const kitOf = (id) => kits().find((k) => k.id === id);
const kitLabel = (id) => { const k = kitOf(id); return k ? `${k.name} (${k.id})` : id; };
function nextRef() {
    const d = todayStr().slice(2).replace(/-/g, '');
    const n = STORE.get('requests').filter((r) => (r.ref || '').startsWith('REQ-' + d)).length + 1;
    return `REQ-${d}-${String(n).padStart(3, '0')}`;
}
/* ---------- small UI helpers ---------- */
let toastTimer = 0;
function flash(kind, msg) {
    const el = document.getElementById('toast');
    if (!el)
        return;
    el.innerHTML = `<div class="toast ${kind}">${ic(kind === 'ok' ? 'check' : kind === 'err' ? 'alert' : 'info', 18)}<span>${esc(msg)}</span></div>`;
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { el.innerHTML = ''; }, kind === 'err' ? 5000 : 3500);
}
const badge = (text, tone = 'neutral') => `<span class="badge ${tone}">${esc(text)}</span>`;
const ragPill = (key) => key === 'none' ? badge('Not rated') : `<span class="badge ${key}"><span class="dot"></span>${cap(key)}</span>`;
function pageHead(title, sub = '', actions = '') {
    return `<header class="page-head"><div class="ph-text"><h1 tabindex="-1">${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div>${actions ? `<div class="head-actions">${actions}</div>` : ''}</header>`;
}
const kpi = (label, value, icon, tone = '') => `<div class="stat"><div class="stat-top"><span class="stat-ic ${tone}">${ic(icon, 16)}</span><span class="stat-l">${label}</span></div><div class="stat-n">${value}</div></div>`;
// Progress ring (fills on arrival). `dark` for the charcoal hero.
function ring(value, total, label, size = 64, dark = false) {
    const r = 28, c = 2 * Math.PI * r, f = total ? Math.min(1, value / total) : 0;
    return `<svg class="ring" role="img" aria-label="${esc(label)}" width="${size}" height="${size}" viewBox="0 0 64 64">
    <circle cx="32" cy="32" r="${r}" fill="none" stroke="${dark ? '#3B4048' : '#EFEBE2'}" stroke-width="7"/>
    <circle class="ring-v" cx="32" cy="32" r="${r}" fill="none" stroke="${dark ? '#F2BE14' : '#23262C'}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - f)).toFixed(1)}" style="--c:${c.toFixed(1)}" transform="rotate(-90 32 32)"/>
    <text x="32" y="${dark ? 34 : 37}" text-anchor="middle" class="ring-n" fill="${dark ? '#FFFFFF' : '#23262C'}">${value}</text>${dark ? `<text x="32" y="45" text-anchor="middle" class="ring-of">of ${total}</text>` : ''}</svg>`;
}
// A KPI tile that opens something (Overview → Schools, Teachers…).
const kpiBtn = (label, value, icon, fn) => `<button class="stat tap" onclick="${fn}"><div class="stat-top"><span class="stat-ic">${ic(icon, 16)}</span><span class="stat-l">${label}</span>${ic('chevR', 16)}</div><div class="stat-n">${value}</div></button>`;
function todoList(items, title = 'Needs you') {
    if (!items.length)
        return `<section class="card todo-done">${ic('check', 20)}<span><b>All caught up</b><small>Nothing is waiting on you right now.</small></span></section>`;
    return `<h2 class="section-title">${title} <span class="count">${items.length}</span></h2><div class="card list todo">${items.map((t) => {
        const inner = `<span class="todo-ic ${t.tone || 'brand'}">${ic(t.icon, 18)}</span><span class="row-main"><b>${t.title}</b>${t.sub ? `<small>${t.sub}</small>` : ''}</span>`;
        return t.fn ? `<button class="row-item tap" onclick="${t.fn}">${inner}<span class="row-end">${t.end || ''}${ic('chevR', 18)}</span></button>`
            : `<div class="row-item">${inner}<span class="row-end">${t.end || ''}</span></div>`;
    }).join('')}</div>`;
}
// At a glance: the few figures that matter, in one strip. A cell with fn opens what it counts.
function glance(cells) {
    return `<section class="card glance">${cells.map(([l, v, fn, tone]) => fn
        ? `<button class="g-cell tap${tone ? ' ' + tone : ''}" onclick="${fn}"><span class="g-n">${v}</span><span class="g-l">${l}</span></button>`
        : `<div class="g-cell${tone ? ' ' + tone : ''}"><span class="g-n">${v}</span><span class="g-l">${l}</span></div>`).join('')}</section>`;
}
// A section folded away until it's wanted; it stays open across re-renders.
const FOLD = {};
function fold(key, title, body, meta = '', icon = 'chevR') {
    if (!body.trim())
        return '';
    return `<details class="fold" id="fold_${key}"${FOLD[key] ? ' open' : ''} ontoggle="FOLD['${key}']=this.open"><summary>${ic(icon, 18)}<b>${title}</b>${meta ? `<span class="fold-meta">${meta}</span>` : ''}<span class="fold-chev">${ic('chevR', 18)}</span></summary><div class="fold-body">${body}</div></details>`;
}
function openFold(key, then = '') { FOLD[key] = true; if (then)
    (new Function(then))();
else
    render(); requestAnimationFrame(() => { var _a; return (_a = document.getElementById('fold_' + key)) === null || _a === void 0 ? void 0 : _a.scrollIntoView({ behavior: 'smooth', block: 'start' }); }); }
const empty = (icon, title, hint = '') => `<div class="empty">${ic(icon, 28)}<b>${title}</b>${hint ? `<span>${hint}</span>` : ''}</div>`;
const backLink = (label, fn) => `<button class="back-link" onclick="${fn}">${ic('chevL', 18)}<span>${label}</span></button>`;
function setErr(id, msg) {
    const el = document.getElementById(id);
    if (el)
        el.textContent = msg;
    const input = document.getElementById(id.replace(/Err$/, ''));
    if (input)
        input.setAttribute('aria-invalid', msg ? 'true' : 'false');
}
// In-place list filter (no re-render, so the search box keeps focus).
function filterList(input, containerId) {
    const q = input.value.trim().toLowerCase();
    document.querySelectorAll(`#${containerId} [data-q]`).forEach((el) => { el.hidden = !!q && !(el.dataset.q || '').includes(q); });
}
const segTabs = (label, cur, fn, items) => `<div class="segtabs" role="tablist" aria-label="${label}">${items.map(([k, l, i]) => `<button role="tab" aria-selected="${cur === k}" class="segtab${cur === k ? ' on' : ''}" onclick="${fn}('${k}')">${ic(i, 16)}${l}</button>`).join('')}</div>`;
const searchBox = (target, placeholder) => `<div class="search">${ic('search', 18)}<input type="search" aria-label="${placeholder}" placeholder="${placeholder}" oninput="filterList(this,'${target}')"></div>`;
function schoolsOfTeacher(t) { return (t.schools || []).map((id) => STORE.school(id)).filter((s) => !!s); }
function schoolsOfMod(mod) { return STORE.get('schools').filter((s) => s.mod.toLowerCase() === mod.toLowerCase()); }
function teachersOfMod(mod) { return STORE.get('teachers').filter((t) => t.mod.toLowerCase() === mod.toLowerCase()); }
function teachersAtSchool(id) { const s = STORE.school(id); return (s ? s.teachers : []).map((n) => STORE.teacher(n)).filter((t) => !!t); }
const schoolName = (id) => { var _a; return (id && ((_a = STORE.school(id)) === null || _a === void 0 ? void 0 : _a.name)) || '—'; };
// Max 5 bottom-nav items per role.
function tabsFor(u) {
    if (u.role === 'teacher')
        return [
            { id: 'home', label: 'Home', icon: 'home' }, { id: 'lessons', label: 'Lessons', icon: 'book' },
            { id: 'att', label: 'Attendance', icon: 'clock', short: 'Attend', at: 'xs' }, { id: 'req', label: 'Requests', icon: 'package' },
            { id: 'upd', label: 'Updates', icon: 'megaphone' },
        ];
    if (u.role === 'mod')
        return [
            { id: 'teachers', label: 'Teachers', icon: 'users' }, { id: 'visit', label: 'Visit', icon: 'pin' },
            { id: 'cal', label: 'Calendar', icon: 'calendar' }, { id: 'leave', label: 'Leave', icon: 'calx' },
            { id: 'upd', label: 'Updates', icon: 'megaphone' },
        ];
    if (u.role === 'ops')
        return [{ id: 'req', label: 'Requests', icon: 'package' }, { id: 'upd', label: 'Updates', icon: 'megaphone' }];
    if (u.role === 'hr')
        return [{ id: 'upd', label: 'Updates', icon: 'megaphone' }];
    const t = [{ id: 'overview', label: 'Overview', icon: 'chart' }, { id: 'teachers', label: 'Teachers', icon: 'users' }];
    if (seesAll(u))
        t.push({ id: 'coords', label: 'Coordinators', icon: 'briefcase', short: 'Coords', at: seesOrg(u) ? 'md' : 'sm' });
    if (seesOrg(u))
        t.push({ id: 'att', label: 'Attendance', icon: 'clock', short: 'Attend', at: 'md' });
    if (seesAll(u))
        t.push({ id: 'leave', label: 'Leave', icon: 'calx' });
    t.push({ id: 'upd', label: 'Updates', icon: 'megaphone' });
    return t;
}
const TAB = {};
let SEL = null; // teacher detail opened by a coordinator or leadership
function go(tab) {
    var _a;
    const u = SESSION.get();
    TAB[u.role] = tab;
    SEL = null;
    CSEL = '';
    PROF = false;
    SCH = '';
    ADDM = false;
    ASG = '';
    MODV = false;
    PAGE = '';
    MENU = false;
    render();
    entered();
    (_a = document.querySelector('h1')) === null || _a === void 0 ? void 0 : _a.focus({ preventScroll: true });
}
function openTeacher(name) {
    const u = SESSION.get();
    if (u.role === 'ceo' && !SCH && !CSEL && TAB.ceo !== 'att')
        TAB.ceo = 'teachers'; // from a school or coordinator page, stay there
    SEL = name;
    render();
    entered();
}
// Page-enter motion only on navigation, not on every in-page re-render.
function entered() { var _a; window.scrollTo(0, 0); (_a = document.getElementById('main')) === null || _a === void 0 ? void 0 : _a.classList.add('enter'); }
function closeTeacher() { SEL = null; render(); }
// Changes from other phones redraw the screen — but never while someone is filling something in.
let DIRTY = false;
document.addEventListener('input', () => { DIRTY = true; });
const typing = () => DIRTY || !!(document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName));
function render() {
    var _a, _b;
    DIRTY = false;
    const u = SESSION.get();
    const app = $('app');
    if (!u) {
        app.innerHTML = viewLogin();
        return;
    }
    // Teachers and coordinators must complete My profile before anything else.
    const gate = mustProfile(u) && !((_a = profileOf(u.role, u.name)) === null || _a === void 0 ? void 0 : _a.selfie);
    const tabs = gate ? [] : tabsFor(u);
    const active = gate ? '' : tabs.some((t) => t.id === TAB[u.role]) ? TAB[u.role] : tabs[0].id;
    // Count bubble on Updates for new HR posts and library items; cleared once Updates is opened.
    const unread = active === 'upd' ? 0 : unreadUpdates(u);
    const dot = (t) => t.id === 'upd' && unread ? `<span class="tab-badge" aria-hidden="true">${unread > 9 ? '9+' : unread}</span><span class="sr-only">, ${unread} new</span>` : '';
    const roleLabel = { mod: 'Coordinator', teacher: 'Teacher', ops: 'Operations team', hr: 'Human resources' }[u.role] || ((_b = leaderOf(u.name)) === null || _b === void 0 ? void 0 : _b.title) || 'Leadership';
    app.innerHTML = `
    <header class="topbar">
      <img class="logo-img" src="assets/logo-mark.webp" width="75" height="28" alt="The Robobox">
      <nav class="topnav" aria-label="Main">${tabs.map((t) => `<button class="${t.id === active ? 'on' : ''}" ${t.id === active ? 'aria-current="page"' : ''} onclick="go('${t.id}')">${ic(t.icon, 18)}<span>${t.label}</span>${dot(t)}</button>`).join('')}</nav>
      <button class="user-chip" onclick="toggleMenu()" ${gate ? 'disabled' : ''} aria-haspopup="menu" aria-expanded="${MENU}" aria-label="Menu — ${esc(u.name)}, ${esc(roleLabel)}">${face(u.role, u.name, 'avatar sm')}<span class="who"><b>${esc(u.name)}</b><small>${esc(roleLabel)}</small></span></button>
      ${gate ? '' : menuPop(u)}
    </header>
    ${testBar(u)}<main class="wrap" id="main">${gate || PROF ? profileView(u, gate) : PAGE ? pageView(u) : installCard() + VIEWS[u.role + ':' + active](u)}</main>
    ${gate ? '' : `<nav class="tabbar" aria-label="Main">${tabs.map((t) => `<button class="tab${t.id === active ? ' on' : ''}${t.short ? ' s-' + t.at : ''}" ${t.short ? `aria-label="${t.label}"` : ''} ${t.id === active ? 'aria-current="page"' : ''} onclick="go('${t.id}')">${ic(t.icon, 22)}<span class="lbl">${t.label}</span>${t.short ? `<span class="lbl-s" aria-hidden="true">${t.short}</span>` : ''}${dot(t)}</button>`).join('')}</nav>`}`;
}
function logout() { var _a; OTR = false; MODV = false; PAGE = ''; MENU = false; TMD_KEY = ''; pushOff((_a = SESSION.get()) === null || _a === void 0 ? void 0 : _a.token); SESSION.clear(); try {
    localStorage.removeItem('robobox_tester');
}
catch (e) { /* ignore */ } ASG = ''; NC = 0; NV = { school: '', date: '' }; STORE.setToken(''); Object.keys(TAB).forEach((k) => delete TAB[k]); SEL = null; PROF = false; PF_SELFIE = ''; SCH = ''; ADDM = false; VISIT = null; UPD = 'official'; LM_M = ''; CF = ''; STD_EDIT = false; ATS = 'status'; ATM = 0; CTS = 'teachers'; const t = document.getElementById('toast'); if (t)
    t.innerHTML = ''; render(); }
function people() {
    return [
        ...STORE.get('teachers').map((t) => ({ role: 'teacher', name: t.name, label: 'Teacher', detail: schoolsOfTeacher(t).map((s) => schoolLabel(s.name)).join(', ') })),
        ...STORE.get('moderators').map((m) => ({ role: 'mod', name: m, label: 'Coordinator', detail: plural(schoolsOfMod(m).length, 'school') })),
        ...CONFIG.leaders.map((l) => ({ role: 'ceo', name: l.name, label: l.title, detail: 'Leadership' })),
        { role: 'ops', name: 'Operations', label: 'Operations team', detail: 'Component requests' },
        { role: 'ops', name: 'Test Operations', label: 'Operations team', detail: 'Test account' },
        { role: 'hr', name: 'HR', label: 'Human resources', detail: 'Updates and handbook' },
    ];
}
// 'HARMONY' → 'Harmony', but abbreviations like NES, NHPS, RIS stay as they are.
const schoolLabel = (n) => n.split(' ').map((w) => /^[A-Z.]{1,4}$/.test(w) ? w : titleCase(w)).join(' ');
const shownName = (p) => { var _a; return ((_a = profileOf(p.role, p.name)) === null || _a === void 0 ? void 0 : _a.fullName) || titleCase(p.name); };
// Any word of the login name or the profile's full name starting with what was typed; name-starts first.
function matchPeople(q) {
    const s = q.trim().toLowerCase();
    if (!s)
        return [];
    const words = (p) => { var _a; return `${p.name} ${((_a = profileOf(p.role, p.name)) === null || _a === void 0 ? void 0 : _a.fullName) || ''}`.toLowerCase().split(/[\s.]+/); };
    return people().filter((p) => !isTestName(p.name) || s.startsWith('test')).filter((p) => words(p).some((w) => w.startsWith(s)) || p.name.toLowerCase().startsWith(s))
        .sort((a, b) => Number(!a.name.toLowerCase().startsWith(s)) - Number(!b.name.toLowerCase().startsWith(s)) || a.name.localeCompare(b.name));
}
let LG = { list: [], active: -1, pick: null };
function viewLogin() {
    LG = { list: [], active: -1, pick: null };
    return `<div class="login">
    <span class="orb orb-a" aria-hidden="true"></span><span class="orb orb-b" aria-hidden="true"></span>
    <img class="logo-full" src="assets/logo.webp" width="260" height="123" alt="The Robobox — Teacher Excellence">
    <h1 class="login-title">${(() => { const h = new Date().getHours(); return h < 12 ? 'Good morning.' : h < 17 ? 'Good afternoon.' : 'Good evening.'; })()}<br>Let's get you in.</h1>
    <p class="login-sub">One Robobox classroom, delivered consistently.</p>
    <form class="card login-form" onsubmit="lgSubmit(event)" autocomplete="on">
      <label class="field-l" for="lgName">Name</label>
      <div class="combo"><input id="lgName" name="username" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="lgList" autocomplete="username" autocapitalize="words" spellcheck="false" placeholder="Start typing your name" oninput="lgInput()" onkeydown="lgKey(event)" onblur="setTimeout(lgClose, 120)">
        <ul id="lgList" class="combo-list" role="listbox" aria-label="Matching people" hidden></ul></div>
      <label class="field-l" for="lgPw">Password</label>
      <input id="lgPw" name="password" type="password" autocomplete="current-password" placeholder="Your password">
      <p class="err" id="lgErr" role="alert"></p>
      <button class="btn block lg cta" type="submit">Sign in${ic('arrowR', 18)}</button>
      <p class="hint center">First time? Your password is your name. Change it in your profile.</p>
    </form>
  </div>`;
}
function lgDraw() {
    var _a;
    const ul = document.getElementById('lgList');
    const inp = $('lgName');
    ul.innerHTML = LG.list.map((p, i) => {
        var _a;
        return `<li id="lgo${i}" role="option" aria-selected="${i === LG.active}" data-role="${p.role}" data-name="${esc(p.name)}" onmousedown="event.preventDefault()" onclick="lgPick(${i})">
    <span class="avatar sm" aria-hidden="true">${((_a = profileOf(p.role, p.name)) === null || _a === void 0 ? void 0 : _a.selfie) ? `<img src="${profileOf(p.role, p.name).selfie}" alt="">` : initials(shownName(p))}</span>
    <span class="combo-txt"><b>${esc(shownName(p))}</b><small>${esc(p.label)} · ${esc(p.detail)}</small></span></li>`;
    }).join('');
    ul.hidden = !LG.list.length;
    inp.setAttribute('aria-expanded', String(!!LG.list.length));
    if (LG.active >= 0) {
        inp.setAttribute('aria-activedescendant', 'lgo' + LG.active);
        (_a = document.getElementById('lgo' + LG.active)) === null || _a === void 0 ? void 0 : _a.scrollIntoView({ block: 'nearest' });
    }
    else
        inp.removeAttribute('aria-activedescendant');
}
function lgInput() { LG.pick = null; LG.list = matchPeople($('lgName').value); LG.active = -1; setErr('lgErr', ''); lgDraw(); }
function lgClose() { LG.list = []; LG.active = -1; if (document.getElementById('lgList'))
    lgDraw(); }
function lgPick(i) { const p = LG.list[i]; LG.pick = p; $('lgName').value = shownName(p); lgClose(); $('lgPw').focus(); }
function lgKey(e) {
    if (!LG.list.length)
        return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        LG.active = (LG.active + (e.key === 'ArrowDown' ? 1 : -1) + LG.list.length) % LG.list.length;
        lgDraw();
    }
    else if (e.key === 'Enter' && LG.active >= 0) {
        e.preventDefault();
        lgPick(LG.active);
    }
    else if (e.key === 'Escape')
        lgClose();
}
// ponytail: passwords live on this device (salted SHA-256) — fine for the prototype, but real sign-in must
// move to the backend with the data (see README); anyone with the device's storage can reset them.
const pwKey = (role, name) => `${role}:${name.toLowerCase()}`;
async function pwHash(key, pw) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`robobox|${key}|${pw}`));
    return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}
async function pwOk(p, pw) {
    const rec = STORE.get('passwords').find((x) => x.key === pwKey(p.role, p.name));
    if (!rec)
        return pw.trim().toLowerCase() === p.name.toLowerCase(); // default: their name, any case
    return rec.hash === await pwHash(rec.key, pw);
}
// Sajesh: sign in as a test teacher, coordinator or operations account to see that role. Sign out to come back.
const TESTS = [['teacher', 'Test Teacher', 'Teacher'], ['teacher', 'Test Teacher 2', 'Teacher 2'], ['mod', 'Test Coordinator', 'Coordinator'], ['ops', 'Test Operations', 'Operations'], ['ceo', 'Test Leader', 'Leader (approves)']];
function testCard(u) {
    var _a;
    if (!((_a = leaderOf(u.name)) === null || _a === void 0 ? void 0 : _a.tester))
        return '';
    return `<h2 class="section-title">Users</h2><p class="hint">Switch to a test user to see and show what that role sees. Test users and their data are visible only to you. Sign out to come back.</p>
    <div class="card list">${TESTS.map(([r, n, l]) => `<button class="row-item tap" onclick="tryAs('${r}','${n}')">${face(r, n)}<span class="row-main"><b>${esc(n)}</b><small>${esc(l)}</small></span><span class="row-end"><span class="link-btn">Switch</span>${ic('chevR', 18)}</span></button>`).join('')}</div>`;
}
// While Sajesh is inside a test account, his own session is kept here so he can hop between test accounts and back.
const TESTER_KEY = 'robobox_tester';
function testBar(u) {
    const s = lsGet(TESTER_KEY);
    if (!s)
        return '';
    let back = 'me';
    try {
        back = JSON.parse(s).name;
    }
    catch (e) { /* ignore */ }
    return `<div class="test-bar" role="region" aria-label="Test accounts"><b>Test mode</b>${TESTS.filter(([r, n]) => !(u.role === r && u.name === n)).map(([r, n, l]) => `<button class="chip sm" onclick="tryAs('${r}','${n}')">${l}</button>`).join('')}<button class="chip sm on" onclick="backToTester()">Back to ${esc(back)}</button></div>`;
}
function tryAs(role, name) {
    var _a;
    const p = people().find((x) => x.role === role && x.name === name);
    if (!p)
        return;
    const cur = SESSION.get();
    const saved = lsGet(TESTER_KEY) || (cur && ((_a = leaderOf(cur.name)) === null || _a === void 0 ? void 0 : _a.tester) ? JSON.stringify(cur) : '');
    if (!saved)
        return;
    logout();
    lsSet(TESTER_KEY, saved);
    LG.pick = p;
    $('lgName').value = name;
    $('lgPw').value = name.toLowerCase();
    void lgSubmit(new Event('submit'));
}
function backToTester() {
    const s = lsGet(TESTER_KEY);
    logout();
    if (!s)
        return;
    const u = JSON.parse(s);
    SESSION.set(u);
    STORE.setToken(u.token || '');
    if (u.token)
        void STORE.sync();
    void pushOn(false);
    render();
    entered();
}
async function lgSubmit(e) {
    e.preventDefault();
    const typed = $('lgName').value.trim().toLowerCase();
    const pw = $('lgPw').value;
    let p = LG.pick;
    if (!p) { // typed without picking: accept an exact, unambiguous name
        const exact = people().filter((x) => x.name.toLowerCase() === typed || shownName(x).toLowerCase() === typed);
        if (exact.length > 1) {
            LG.list = matchPeople($('lgName').value);
            LG.active = -1;
            lgDraw();
            setErr('lgErr', 'More than one person has that name — pick yours from the list.');
            $('lgName').focus();
            return;
        }
        p = exact[0] || null;
    }
    if (!p) {
        setErr('lgErr', typed ? 'No one by that name — pick your name from the suggestions.' : 'Enter your name.');
        $('lgName').focus();
        return;
    }
    const u = { role: p.role, name: p.name };
    if (STORE.shared) { // hosted: the server checks the password and signs a token
        let r;
        try {
            r = await STORE.api('a=login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: p.role, name: p.name, password: pw }) });
        }
        catch (err) {
            setErr('lgErr', 'Can’t reach the server — check your internet and try again.');
            return;
        }
        if (r.status === 401) {
            setErr('lgErr', 'Wrong password. First time? It’s your name.');
            $('lgPw').select();
            return;
        }
        if (!r.ok) {
            setErr('lgErr', 'Sign-in failed — please try again.');
            return;
        }
        u.token = (await r.json()).token;
        STORE.setToken(u.token);
        await STORE.sync(); // this phone's copy is current before the first screen (e.g. a profile done elsewhere)
    }
    else if (!(await pwOk(p, pw))) {
        setErr('lgErr', 'Wrong password. First time? It’s your name.');
        $('lgPw').select();
        return;
    }
    if (p.role === 'teacher')
        u.mod = STORE.teacher(p.name).mod;
    SESSION.set(u);
    render();
    entered();
    void pushOn(false); // already allowed on this phone: now for this person
}
// Profile → change password.
async function changePassword() {
    const u = SESSION.get();
    const cur = $('pwCur').value, nw = $('pwNew').value, again = $('pwNew2').value;
    setErr('pwCurErr', '');
    setErr('pwNewErr', '');
    setErr('pwNew2Err', '');
    if (!STORE.shared && !(await pwOk(u, cur))) {
        setErr('pwCurErr', 'That isn’t your current password.');
        $('pwCur').focus();
        return;
    }
    if (nw.length < 6) {
        setErr('pwNewErr', 'Use at least 6 characters.');
        $('pwNew').focus();
        return;
    }
    if (nw.toLowerCase() === u.name.toLowerCase()) {
        setErr('pwNewErr', 'Choose something other than your name.');
        $('pwNew').focus();
        return;
    }
    if (nw !== again) {
        setErr('pwNew2Err', 'The two passwords don’t match.');
        $('pwNew2').focus();
        return;
    }
    if (STORE.shared) {
        let r;
        try {
            r = await STORE.api('a=password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ current: cur, next: nw }) });
        }
        catch (err) {
            flash('err', 'Can’t reach the server — try again when you’re online.');
            return;
        }
        if (r.status === 403) {
            setErr('pwCurErr', 'That isn’t your current password.');
            $('pwCur').focus();
            return;
        }
        if (!r.ok) {
            flash('err', 'Password not changed — please try again.');
            return;
        }
        ['pwCur', 'pwNew', 'pwNew2'].forEach((id) => { $(id).value = ''; });
        flash('ok', 'Password changed. Use it next time you sign in.');
        return;
    }
    const key = pwKey(u.role, u.name);
    const hash = await pwHash(key, nw);
    const rec = STORE.get('passwords').find((x) => x.key === key);
    if (rec)
        STORE.update('passwords', rec.id, { hash });
    else
        STORE.add('passwords', { key, hash });
    ['pwCur', 'pwNew', 'pwNew2'].forEach((id) => { $(id).value = ''; });
    flash('ok', 'Password changed. Use it next time you sign in.');
}
const passwordCard = () => `<section class="card"><h3 class="card-title">Password</h3>
    <label class="field-l" for="pwCur">Current password</label><input id="pwCur" type="password" autocomplete="current-password"><p class="err" id="pwCurErr" role="alert"></p>
    <label class="field-l" for="pwNew">New password</label><input id="pwNew" type="password" autocomplete="new-password" placeholder="At least 6 characters"><p class="err" id="pwNewErr" role="alert"></p>
    <label class="field-l" for="pwNew2">Repeat new password</label><input id="pwNew2" type="password" autocomplete="new-password"><p class="err" id="pwNew2Err" role="alert"></p>
    <button class="btn ghost block" onclick="changePassword()">${ic('check', 18)}Change password</button></section>`;
/* ================= TEACHER ================= */
async function punch(kind) {
    var _a, _b;
    const u = SESSION.get();
    const t = STORE.teacher(u.name);
    const sel = $('punchSchool');
    const school = STORE.school(sel ? sel.value : t.schools[0]);
    // Signing out well after her time: she says why before the GPS check, so she isn't asked twice.
    let over = 0, overReason = '';
    if (kind === 'out') {
        over = overMins(u.name, new Date().toISOString(), school.id);
        if (over > CONFIG.overtimeGraceMin) {
            overReason = ((_a = document.getElementById('otReason')) === null || _a === void 0 ? void 0 : _a.value.trim()) || '';
            if (overReason.length < 5) {
                OTR = true;
                render();
                setErr('otReasonErr', `You're ${over} min past your out time — say why you worked late.`);
                (_b = document.getElementById('otReason')) === null || _b === void 0 ? void 0 : _b.focus();
                return;
            }
        }
        else
            over = 0;
    }
    flash('warn', `Checking you are within ${fenceM(school)} m of ${school.name}…`);
    try {
        const g = await atSchool(school);
        if (!g) {
            flash('warn', 'Cancelled.');
            return;
        }
        if (!g.ok) {
            flash('err', `You are ${Math.round(g.dist)} m from ${school.name}. Move within ${fenceM(school)} m and try again.`);
            return;
        }
        if (kind === 'in') {
            const now = new Date().toISOString();
            const before = teacherAtt(u.name).filter((a) => a.date === todayStr());
            const lm = before.length ? 0 : lateMins(now, u.name, school.id); // back in the same day: lateness counts once, from the first check-in
            before.forEach((a) => { if (a.outEarly)
                STORE.update('attendance', a.id, { outEarly: null }); });
            STORE.add('attendance', { teacher: u.name, date: todayStr(), inTime: now, inSchool: school.id, inLate: lm, inDist: Math.round(g.dist) });
            flash('ok', before.length ? `Checked in again at ${school.name} — today's hours keep adding up.` : `Checked in at ${school.name}${lm ? ` · ${lm} min late` : ' · on time'}.`);
        }
        else {
            const open = openPunch(u.name);
            if (!open) {
                flash('err', 'No open check-in to close.');
                return;
            }
            const outT = new Date().toISOString();
            STORE.update('attendance', open.id, { outTime: outT, outSchool: school.id, outDist: Math.round(g.dist), outEarly: earlyMins(u.name, outT, school.id), ...(over ? { outOver: over, overReason } : {}) });
            OTR = false;
            flash('ok', `Checked out at ${school.name}.`);
        }
        render();
    }
    catch (e) {
        flash('err', e.message);
    }
}
function tHome(u) {
    var _a, _b;
    const t = STORE.teacher(u.name);
    const covers = coversOn(u.name);
    const schools = [...covers.map((x) => STORE.school(x.school)).filter((s) => !!s), ...schoolsOfTeacher(t)].filter((s, i, a) => a.findIndex((x) => x.id === s.id) === i);
    const nextCover = STORE.get('assignments').filter((x) => x.teachers.includes(u.name) && x.from > todayStr()).sort((a, b) => a.from.localeCompare(b.from))[0];
    const open = openPunch(u.name);
    const lv = leaveOn(u.name);
    const todayRecs = teacherAtt(u.name).filter((a) => a.date === todayStr());
    const todayMins = dayMins(u.name, todayStr());
    const lastOut = open ? undefined : todayRecs.filter((a) => a.outTime).sort((a, b) => b.outTime.localeCompare(a.outTime))[0];
    const tasks = STORE.get('tasks').filter((x) => x.teacher === u.name && x.status !== 'Done');
    const openReqs = STORE.get('requests').filter((r) => r.teacher === u.name && reqStatus(r) !== 'Fulfilled').length;
    const am = attMonth(u.name, todayStr().slice(0, 7));
    // Workdays so far this month — the attendance ring's whole.
    const todos = [
        ...(unreadUpdates(u) ? [{ icon: 'megaphone', title: plural(unreadUpdates(u), 'new update') + ' from Robobox', sub: 'Tap to read', fn: 'openOfficial()' }] : []),
        ...(overdueWeeks(u.name).length ? [{ icon: 'book', tone: 'err', title: plural(overdueWeeks(u.name).length, 'lesson part') + ' overdue', sub: "Tick what's done, or ask to carry it forward", fn: "go('lessons')" }] : []),
        ...(reconDue(u.name) ? [{ icon: 'clock', tone: 'err', title: plural(reconDue(u.name), 'day') + ' without a sign-out', sub: 'Reconcile before the month ends', fn: "go('att')" }] : []),
        ...tasks.map((x) => ({ icon: 'clipboard', title: esc(x.title), sub: `${x.due ? 'Due ' + fmtD(x.due) + ' · ' : ''}from ${esc(x.by)}`, end: `<button class="btn ghost sm" onclick="markTask('${x.id}')">${ic('check', 16)}Done</button>` })),
    ];
    return `<p class="date-line">${esc(fmtLong(todayStr()))}</p>` + pageHead(`Hi, ${esc(cap(u.name.split(' ')[0].toLowerCase()))}`) +
        (lv ? `<div class="notice info">${ic('calx', 18)}<span>You're on approved ${esc(lv.type.toLowerCase())} leave until ${fmtD(lv.to)}.</span></div>` : '') +
        covers.map((x) => `<div class="notice brand">${ic('pin', 18)}<span><b>${x.sat ? `Saturday work today at ${esc(schoolLabel(schoolName(x.school)))} · ${x.in}–${x.out}` : `Today you're at ${esc(schoolLabel(schoolName(x.school)))}`}</b>${!x.sat && x.to !== todayStr() ? ` until ${fmtD(x.to)}` : ''} — ${esc(x.reason)} (${esc(x.by)})</span></div>`).join('') +
        (nextCover ? `<div class="notice info">${ic('calendar', 18)}<span>Coming up: ${nextCover.sat ? `<b>Saturday work</b> at <b>${esc(schoolLabel(schoolName(nextCover.school)))}</b> on ${fmtD(nextCover.from)}, ${nextCover.in}–${nextCover.out}` : `<b>${esc(schoolLabel(schoolName(nextCover.school)))}</b> from ${fmtD(nextCover.from)}${nextCover.to !== nextCover.from ? ' to ' + fmtD(nextCover.to) : ''}`} — ${esc(nextCover.reason)}</span></div>` : '') +
        `<section class="card checkin hero">
      <div class="checkin-status${open ? ' in' : ''}"><span class="status-dot" aria-hidden="true"></span><div>
        <b>${open ? 'Checked in' : lastOut ? 'Checked out' : 'Not checked in'}</b>
        <small>${open ? `${esc(schoolName(open.inSchool))} · since ${fmtT(open.inTime)}${todayRecs.length > 1 ? ` · ${hm(todayMins)} earlier today` : open.inLate ? ` · ${open.inLate} min late` : ' · on time'}`
            : lastOut ? `Left at ${fmtT(lastOut.outTime)} · ${hm(todayMins)} worked today. Signed out by mistake? Check in again — all of today's hours count.` : `${slotsFor(u.name, todayStr()).length ? 'Today: ' + esc(slotText(slotsFor(u.name, todayStr()))) : expectedIn(u.name, todayStr()) ? 'Reporting time ' + expectedIn(u.name, todayStr()) : 'No class today'} · within ${CONFIG.geofenceMeters} m of school`}</small>
      </div></div>
      <label class="field-l" for="punchSchool">School</label>
      <select id="punchSchool" onchange="drawFence();locateMe(false)">${schools.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select>
      ${fenceBox('punchSchool')}
      ${open && (OTR || overMins(u.name, new Date().toISOString(), (_a = schools[0]) === null || _a === void 0 ? void 0 : _a.id) > CONFIG.overtimeGraceMin) ? `<div class="reason-box"><label class="field-l" for="otReason">You're past your out time (${expectedOut(u.name, todayStr(), (_b = schools[0]) === null || _b === void 0 ? void 0 : _b.id)}). Why are you working late? <span class="req-tag">Required</span></label>
        <textarea id="otReason" rows="2" placeholder="e.g. Exhibition preparation with Grade 8"></textarea><p class="err" id="otReasonErr" role="alert"></p></div>` : ''}
      ${open ? `<button class="btn dark block" onclick="punch('out')">${ic('logout', 18)}Check out</button>`
            : `<button class="btn block cta" onclick="punch('in')">${ic('login', 18)}Check in</button>`}
      ${schools.length > 1 ? '<p class="hint">You can check in at one school and check out at another.</p>' : ''}
    </section>` +
        todoList(todos) +
        glance([[`Days present · ${parseD(todayStr()).toLocaleDateString([], { month: 'short' })}`, `${am.present}<small>/${am.workdays}</small>`, "go('att')"], ['Hours this week', hm(workHours(u.name, weekStart(), todayStr()).total), "go('att')"],
            ['Avg delay', avgLateWindow(u.name, 'week') + '<small> min</small>', "go('att')"], ['Open requests', openReqs, "go('req')"]]) +
        comingUp(u);
}
function taskRow(x, canComplete = true) {
    return `<div class="row-item"><span class="row-ic">${ic('clipboard', 18)}</span><span class="row-main"><b>${esc(x.title)}</b><small>${x.detail ? esc(x.detail) + ' · ' : ''}${x.due ? 'Due ' + fmtD(x.due) + ' · ' : ''}from ${esc(x.by)}</small></span>
    <span class="row-end">${x.status === 'Done' ? badge('Done', 'green') : canComplete ? `<button class="btn ghost sm" onclick="markTask('${x.id}')">${ic('check', 16)}Done</button>` : badge('Open', 'amber')}</span></div>`;
}
function markTask(id) { STORE.update('tasks', id, { status: 'Done', doneAt: new Date().toISOString() }); flash('ok', 'Task marked done.'); render(); }
let OTR = false; // ask why she's working late (shown at check-out)
let ATS = 'status';
let ATM = 0; // attendance section + month offset
function setAts(k) { ATS = k; render(); }
function atNav(d) { ATM += d; render(); }
const DAY_LABEL = { present: 'Present', late: 'Late', absent: 'Absent', leave: 'On leave', holiday: 'Holiday', off: 'Weekly off', none: '' };
function dayState(name, iso, first) {
    const rec = firstIns(teacherAtt(name).filter((a) => a.date === iso))[0];
    if (rec)
        return rec.inLate ? 'late' : 'present';
    if (STORE.get('holidays').some((h) => h.date === iso))
        return 'holiday';
    if (!worksOn(name, iso))
        return 'off'; // a day she doesn't work is never leave or absent
    if (leaveOn(name, iso))
        return 'leave';
    // ponytail: absences count only from the teacher's first check-in in the app (not before rollout), never for today.
    return first && iso >= first && iso < todayStr() ? 'absent' : 'none';
}
// Average working hours for a month (all sessions of a day added up) — teacher's Attendance and the teacher page.
function hoursKpis(name, month) {
    const w = workHours(name, month + '-01', lastDayOf(month));
    const wk = workHours(name, weekStart(), todayStr());
    return `<h2 class="section-title">Working hours · ${monthName(month)}</h2>` + glance([['This week', hm(wk.total)], ['Avg per day', w.days ? hm(w.perDay) : '—'], ['Avg per week', w.days ? hm(w.perWeek) : '—']]) +
        `<p class="hint">All of a day's check-ins add up, so a sign-out by mistake loses nothing.</p>`;
}
function tAttendance(u) {
    return pageHead('Attendance', `Late is measured against your approved school timings (My profile). Check in within ${CONFIG.geofenceMeters} m of school.`) +
        segTabs('Attendance', ATS, 'setAts', [['status', 'My attendance', 'calendar'], ['leave', 'Leave', 'calx']]) +
        (ATS === 'leave' ? leaveSection(u) : attStatus(u));
}
function attStatus(u) {
    const recs = teacherAtt(u.name);
    const first = trackFrom(u.name);
    const today = todayStr();
    const base = new Date();
    base.setDate(1);
    base.setMonth(base.getMonth() + ATM);
    const y = base.getFullYear(), m = base.getMonth();
    const dim = new Date(y, m + 1, 0).getDate();
    const lead = (base.getDay() + 6) % 7;
    const counts = {};
    const cells = [];
    for (let i = 0; i < lead; i++)
        cells.push('<span class="cal-pad"></span>');
    for (let d = 1; d <= dim; d++) {
        const iso = isoLocal(new Date(y, m, d));
        const st = iso > today ? 'none' : dayState(u.name, iso, first);
        counts[st] = (counts[st] || 0) + 1;
        cells.push(`<span class="att-day ${st}${iso === today ? ' today' : ''}" role="img" aria-label="${fmtLong(iso)}${DAY_LABEL[st] ? ': ' + DAY_LABEL[st] : ''}">${d}</span>`);
    }
    const prefix = `${y}-${String(m + 1).padStart(2, '0')}`;
    const monthRecs = recs.filter((a) => a.date.startsWith(prefix));
    return `<section class="card cal">
      <div class="cal-head"><button class="icon-btn" aria-label="Previous month" onclick="atNav(-1)">${ic('chevL')}</button>
        <b>${base.toLocaleDateString([], { month: 'long', year: 'numeric' })}</b>
        <button class="icon-btn" aria-label="Next month" onclick="atNav(1)"${ATM >= 0 ? ' disabled' : ''}>${ic('chevR')}</button></div>
      <div class="cal-grid cal-wk">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((w) => `<span>${w}</span>`).join('')}</div>
      <div class="cal-grid">${cells.join('')}</div>
      <div class="att-legend">${['present', 'late', 'absent', 'leave', 'holiday'].map((st) => `<span><i class="att-day ${st}"></i><b>${counts[st] || 0}</b>${DAY_LABEL[st]}</span>`).join('')}</div>
    </section>
    <h2 class="section-title">Average delay</h2>${glance([['This week', avgLateWindow(u.name, 'week') + '<small> min</small>'], ['This month', avgLateWindow(u.name, 'month') + '<small> min</small>'], ['All time', avgLate(u.name) + '<small> min</small>']])}
    ${hoursKpis(u.name, prefix)}
    <h2 class="section-title">Check-ins</h2>
    <div class="card flush">${monthRecs.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>Date</th><th>In</th><th>Out</th><th>Hours</th><th>Delay</th><th>School</th></tr></thead><tbody>
      ${monthRecs.map((a) => `<tr><td>${fmtD(a.date)}</td><td class="num">${fmtT(a.inTime)}</td><td class="num">${fmtT(a.outTime)}${a.outEarly ? `<br><small>${a.outEarly} min early</small>` : ''}${a.outOver ? `<br><small>${a.outOver} min late working</small>` : ''}${reconNote(a)}</td><td class="num">${a.outTime ? hm(sessMins(a)) : '—'}</td><td class="num">${firstIns(monthRecs.filter((x) => x.date === a.date))[0] !== a ? badge('Back in', 'amber') : a.inLate ? a.inLate + ' min' : badge('On time', 'green')}</td>
        <td>${esc(schoolName(a.inSchool))}${a.outSchool && a.outSchool !== a.inSchool ? ' → ' + esc(schoolName(a.outSchool)) : ''}</td></tr>`).join('')}</tbody></table></div>`
        : empty('clock', 'No check-ins this month', 'Check in from Home when you reach school.')}</div>
    ${missCard(u.name, prefix, true)}${fold('rep', 'Monthly report', reportCard(u), 'PDF', 'download')}`;
}
// Leave form + own history. Used by teachers (inside Attendance) and coordinators (Leave tab).
function leaveSection(u) {
    const mine = STORE.get('leaves').filter((l) => l.teacher === u.name).sort((a, b) => b.from.localeCompare(a.from));
    return `<p class="hint" style="margin:0 0 12px">Leave is approved by Parth (CEO) or Manish.</p>
    <section class="card">
      <label class="field-l" for="lvType">Type</label><select id="lvType">${CONFIG.leaveTypes.map((x) => `<option>${x}</option>`).join('')}</select>
      <div class="grid2"><div><label class="field-l" for="lvFrom">From</label><input type="date" id="lvFrom" value="${todayStr()}" min="${todayStr()}"></div>
        <div><label class="field-l" for="lvTo">To</label><input type="date" id="lvTo" value="${todayStr()}" min="${todayStr()}"></div></div>
      <label class="field-l" for="lvReason">Reason</label><textarea id="lvReason" rows="3" placeholder="A short reason helps approval"></textarea>
      <p class="err" id="lvToErr" role="alert"></p>
      <button class="btn block" onclick="submitLeave()">${ic('send', 18)}Apply for leave</button>
    </section>
    <h2 class="section-title">My leave</h2>
    <div class="card list">${mine.length ? mine.map((l) => leaveItem(l, { withdraw: true })).join('') : empty('calx', 'No leave applied', 'Your applications and their status appear here.')}</div>`;
}
function mLeave(u) {
    const names = teachersOfMod(u.name).map((t) => t.name);
    const theirs = STORE.get('leaves').filter((l) => names.includes(l.teacher))
        .sort((a, b) => (a.status === 'Pending' ? 0 : 1) - (b.status === 'Pending' ? 0 : 1) || b.from.localeCompare(a.from));
    return pageHead('Leave', "Apply for your own leave and see your teachers' leave.") + leaveSection(u) +
        `<h2 class="section-title">Your teachers' leave</h2>
    <div class="card list">${theirs.length ? theirs.slice(0, 40).map((l) => leaveItem(l, { who: true })).join('') : empty('calx', 'No leave from your teachers', 'Their applications and approvals appear here — view only.')}</div>`;
}
function leaveItem(l, o) {
    const tone = l.status === 'Approved' ? 'green' : l.status === 'Rejected' ? 'red' : l.status === 'Cancelled' ? 'neutral' : 'amber';
    const days = Math.round((parseD(l.to).getTime() - parseD(l.from).getTime()) / 86400000) + 1;
    return `<div class="row-item wrap-end">${o.who ? `<span class="avatar">${initials(l.teacher)}</span>` : `<span class="row-ic">${ic('calx', 18)}</span>`}
    <span class="row-main"><b>${o.who ? esc(l.teacher) + (l.applicant === 'mod' ? ' (coordinator)' : '') + ' · ' : ''}${esc(l.type)} · ${fmtD(l.from)}${l.to !== l.from ? '–' + fmtD(l.to) : ''} <span class="muted">(${days} day${days > 1 ? 's' : ''})</span></b>
      <small>${l.reason ? esc(l.reason) : 'No reason given'}${o.who && l.mod && l.applicant !== 'mod' ? ' · Coordinator ' + esc(l.mod) : ''}${l.decidedBy ? ` · ${esc(l.status.toLowerCase())} by ${esc(l.decidedBy)}` : ''}</small></span>
    <span class="row-end">${badge(l.status === 'Pending' ? 'Awaiting approval' : l.status, tone)}
      ${o.decide && l.status === 'Pending' ? `<button class="btn sm" onclick="decideLeave('${l.id}','Approved')">${ic('check', 16)}Approve</button><button class="btn ghost sm" onclick="decideLeave('${l.id}','Rejected')">${ic('x', 16)}Reject</button>` : ''}
      ${o.withdraw && l.status === 'Pending' ? `<button class="btn ghost sm" onclick="withdrawLeave('${l.id}')">Withdraw</button>` : ''}</span></div>`;
}
function submitLeave() {
    const u = SESSION.get();
    const from = $('lvFrom').value, to = $('lvTo').value;
    if (!from || !to || to < from) {
        setErr('lvToErr', 'The end date must be on or after the start date.');
        return;
    }
    setErr('lvToErr', '');
    const isMod = u.role === 'mod';
    STORE.add('leaves', { teacher: u.name, mod: isMod ? u.name : u.mod, applicant: isMod ? 'mod' : undefined, type: $('lvType').value, from, to, reason: $('lvReason').value.trim(), status: 'Pending' });
    notify([...topKeys(), isMod ? '' : modKey(u.name)], `Leave request · ${u.name}`, `${$('lvType').value} · ${fmtD(from)}${to !== from ? '–' + fmtD(to) : ''}`);
    flash('ok', 'Leave applied — awaiting approval from Parth or Manish.');
    render();
}
function withdrawLeave(id) { STORE.update('leaves', id, { status: 'Cancelled' }); flash('ok', 'Leave request withdrawn.'); render(); }
function decideLeave(id, status) {
    const u = SESSION.get();
    if (!isTop(u)) {
        flash('err', 'Only Parth or Manish can approve leave.');
        return;
    }
    STORE.update('leaves', id, { status, decidedBy: u.name, decidedAt: new Date().toISOString() });
    const l = STORE.get('leaves').find((x) => x.id === id);
    if (l)
        notify([(l.applicant === 'mod' ? 'mod:' : 'teacher:') + l.teacher, ...(l.applicant === 'mod' || status !== 'Approved' ? [] : [modKey(l.teacher)])], `Leave ${status.toLowerCase()}${l.applicant === 'mod' ? '' : ' · ' + l.teacher}`, `${l.type} · ${fmtD(l.from)}${l.to !== l.from ? '–' + fmtD(l.to) : ''} · by ${u.name}`);
    flash('ok', `Leave ${status.toLowerCase()}.`);
    render();
}
/* ---- component requests (teacher) ----
   Draft lives in RQ and is updated in place by the steppers, so typing a count never re-renders the page. */
let RQ = { project: '', counts: {}, done: null };
function rqPick(id) { RQ = { project: id, counts: {}, done: null }; render(); }
function rqApply(i, n) {
    var _a;
    const kit = kitOf(RQ.project);
    const comp = kit.items[i][0];
    n = Math.max(0, Math.min(999, Math.floor(n) || 0));
    RQ.counts[comp] = n;
    const input = document.getElementById('q_' + i);
    if (input)
        input.value = String(n);
    (_a = document.getElementById('kr_' + i)) === null || _a === void 0 ? void 0 : _a.classList.toggle('picked', n > 0);
    const lines = Object.values(RQ.counts).filter((x) => x > 0);
    const sum = document.getElementById('rqSum');
    if (sum)
        sum.textContent = lines.length ? `${lines.length} selected · ${lines.reduce((a, b) => a + b, 0)} pcs` : 'None selected';
    if (lines.length)
        setErr('rqErr', '');
}
function rqStep(i, d) { rqApply(i, (RQ.counts[kitOf(RQ.project).items[i][0]] || 0) + d); }
function rqSet(el, i) { rqApply(i, parseInt(el.value, 10)); }
function rqReset() { RQ = { project: RQ.project, counts: {}, done: null }; render(); }
function submitReq() {
    const u = SESSION.get();
    const kit = kitOf(RQ.project);
    const lines = kit.items.map(([c]) => ({ component: c, qty: RQ.counts[c] || 0 })).filter((l) => l.qty > 0);
    if (!lines.length) {
        setErr('rqErr', 'Add a quantity for at least one component.');
        flash('err', 'Add at least one component.');
        return;
    }
    const special = !reqWindowOpen();
    const why = special ? $('rqWhy').value.trim() : '';
    if (special && why.length < 10) {
        setErr('rqWhyErr', 'Requests after the 5th need a reason — a sentence is enough.');
        $('rqWhy').focus();
        return;
    }
    const ref = nextRef();
    STORE.add('requests', { ref, teacher: u.name, mod: u.mod, school: $('rqSchool').value, project: kit.id, lines, note: $('rqNote').value.trim(), status: special ? 'Awaiting approval' : 'Submitted', createdAt: new Date().toISOString(),
        ...(special ? { special: true, specialReason: why } : {}) });
    RQ = { project: kit.id, counts: {}, done: ref };
    if (special)
        notify(topKeys(), `Special component request · ${u.name}`, `${ref} · ${why}`);
    else
        notify(['ops:*'], 'New component request', `${ref} · ${u.name} · ${kit.name}`);
    flash('ok', special ? `Request ${ref} sent to Parth and Manish for approval.` : `Request ${ref} sent to the operations team.`);
    render();
    window.scrollTo(0, 0);
}
function tRequests(u) {
    const t = STORE.teacher(u.name);
    if (!kitOf(RQ.project))
        RQ.project = kits()[0].id;
    const kit = kitOf(RQ.project);
    const mine = STORE.get('requests').filter((r) => r.teacher === u.name).sort((a, b) => (b.createdAt || b.id || '').localeCompare(a.createdAt || a.id || ''));
    const done = RQ.done ? mine.find((r) => r.ref === RQ.done) : undefined;
    const ack = done ? `<section class="card ack" role="status">
      <div class="ack-head"><span class="ack-ic">${ic('check', 22)}</span><div><b>Request raised · ${esc(done.ref)}</b><small>${done.special ? 'A special case: once Parth or Manish approve it, it goes to the operations team.' : "Sent to the operations team. You'll see their expected date below once they confirm it."}</small></div></div>
      <ul class="ack-lines">${reqLines(done).map((l) => `<li><span>${esc(l.component)}</span><b>×${l.qty}</b></li>`).join('')}</ul>
      <button class="btn ghost block" onclick="rqReset()">${ic('plus', 18)}Raise another request</button></section>` : '';
    const counted = Object.values(RQ.counts).filter((x) => x > 0);
    const win = reqWindowOpen();
    return pageHead('Component requests', 'Pick a project, set the quantity you need, and send it to the operations team.') + ack +
        `<div class="notice ${win ? 'info' : 'err'}">${ic(win ? 'calendar' : 'alert', 18)}<span>${win ? `Requests are open until the <b>5th</b> of each month.` : `Requests close on the 5th. A request now is a <b>special case</b>: give the reason, and Parth or Manish must approve it before it goes to Operations.`}</span></div>` +
        `<section class="card">
      <span class="field-l" id="projL">Project</span>
      <div class="seg-grid" role="radiogroup" aria-labelledby="projL">${kits().map((k) => `<button role="radio" aria-checked="${k.id === RQ.project}" class="seg-card${k.id === RQ.project ? ' on' : ''}" onclick="rqPick('${k.id}')"><b>${esc(k.name)}</b><small>${k.id} · ${k.items.length} components</small></button>`).join('')}</div>
    </section>
    <section class="card">
      <div class="card-head"><b>${esc(kit.name)}</b><span class="muted" id="rqSum">${counted.length ? `${counted.length} selected · ${counted.reduce((a, b) => a + b, 0)} pcs` : 'None selected'}</span></div>
      <div class="kit-list">${kit.items.map(([c, q], i) => {
            const n = RQ.counts[c] || 0;
            return `<div class="kit-row${n ? ' picked' : ''}" id="kr_${i}">
        <span class="kit-name"><b>${esc(c)}</b>${q !== '' ? `<small>Kit qty: ${esc(q)}</small>` : ''}</span>
        <span class="stepper"><button aria-label="Decrease ${esc(c)}" onclick="rqStep(${i},-1)">${ic('minus', 18)}</button><input id="q_${i}" type="number" inputmode="numeric" min="0" max="999" value="${n}" aria-label="${esc(c)} quantity" onchange="rqSet(this,${i})"><button aria-label="Increase ${esc(c)}" onclick="rqStep(${i},1)">${ic('plus', 18)}</button></span></div>`;
        }).join('')}</div>
    </section>
    <section class="card">
      <label class="field-l" for="rqSchool">Deliver to</label><select id="rqSchool">${schoolsOfTeacher(t).map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select>
      <label class="field-l" for="rqNote">Note for operations</label><textarea id="rqNote" rows="2" placeholder="Optional — e.g. needed before Monday's class"></textarea>
      ${win ? '' : `<label class="field-l" for="rqWhy">Why is this needed after the 5th? <span class="req-tag">Required</span></label><textarea id="rqWhy" rows="2" placeholder="e.g. Kit parts broke during Tuesday's class"></textarea><p class="err" id="rqWhyErr" role="alert"></p>`}
      <p class="err" id="rqErr" role="alert"></p>
      <button class="btn block" onclick="submitReq()">${ic('send', 18)}${win ? 'Send request' : 'Send for approval'}</button>
    </section>
    <h2 class="section-title">My requests</h2>
    <div class="card list">${mine.length ? mine.map((r) => reqItem(r)).join('') : empty('package', 'No requests yet', 'Requests you send appear here with their status.')}</div>`;
}
// Where an open request stands. On time (1st–5th): straight to Operations. After the 5th: Parth/Manish approve first, then Operations.
function reqStage(r) {
    if (r.fulfilledAt || r.status === 'Fulfilled')
        return 'Fulfilled';
    if (r.special && r.status === 'Rejected')
        return `Late request · not approved${r.decidedBy ? ' by ' + r.decidedBy : ''}`;
    if (r.special && !r.decidedAt)
        return 'Late request (after the 5th) · needs approval from Parth or Manish, then fulfilment from Operations';
    const ops = r.eta ? `fulfilment pending from Operations · expected by ${fmtD(r.eta)}${r.eta < todayStr() ? ' · running late' : ''}` : 'fulfilment pending from Operations · no expected date yet';
    return `${r.special ? `Late request · approved${r.decidedBy ? ' by ' + r.decidedBy : ''}` : 'Raised on time'} · ${ops}`;
}
// Dashboard: open requests split by route, each tile opens its list.
let REQK = '';
function setReqk(k) { REQK = REQK === k ? '' : k; render(); }
function pendingReqsCard(u, names) {
    const open = STORE.get('requests').filter((r) => (!names || names.includes(r.teacher)) && !r.fulfilledAt && r.status !== 'Fulfilled' && !(r.special && r.status === 'Rejected'))
        .sort((a, b) => (a.createdAt || '').localeCompare(b.createdAt || ''));
    const g = { ontime: open.filter((r) => !r.special), approval: open.filter((r) => r.special && !r.decidedAt), approved: open.filter((r) => r.special && r.decidedAt), overdue: forOps(open).filter(reqOverdue) };
    const tile = (k, route, stage, tone) => `<button class="stat tap${REQK === k ? ' on' : ''}" aria-expanded="${REQK === k}" onclick="setReqk('${k}')"><div class="stat-top"><span class="stat-ic ${g[k].length ? tone : ''}">${ic('package', 16)}</span><span class="stat-l">${route}</span></div><div class="stat-n">${g[k].length}</div><small class="stage">${stage}</small></button>`;
    const rows = (rs) => rs.length ? `<div class="list">${rs.map((r) => {
        const placed = (r.createdAt || '').slice(0, 10);
        return `<div class="row-item wrap-end"><span class="avatar">${initials(r.teacher)}</span><span class="row-main"><b>${esc(r.teacher)} · ${esc(r.ref || '')}</b>
      <small>Raised ${placed ? fmtD(placed) : '—'}${placed ? ` · ${plural(dayDiff(placed, todayStr()), 'day')} ago` : ''} · ${esc(kitLabel(r.project))} · ${esc(reqLines(r).map((l) => `${l.component} ×${l.qty}`).join(', '))}</small>
      ${r.special ? `<small>Reason for late request: ${esc(r.specialReason || '')}</small>` : ''}<small class="track">${ic('clock', 14)}${esc(reqStage(r))}</small>${reqOverdue(r) ? `<small><b style="color:var(--red)">Overdue${r.eta ? ' since ' + fmtD(r.eta) : ` — open more than ${CONFIG.opsSlaDays} days`}</b></small>` : ''}</span>
      <span class="row-end">${r.special && !r.decidedAt && isTop(u) ? `<button class="btn sm" onclick="decideReq('${r.id}',true)">${ic('check', 16)}Approve</button><button class="btn ghost sm" onclick="decideReq('${r.id}',false)">${ic('x', 16)}Reject</button>` : ''}</span></div>`;
    }).join('')}</div>`
        : '<p class="hint">Nothing here.</p>';
    return `<h2 class="section-title">Pending component requests · ${open.length}</h2>
    <div class="kpis tracker reqs">${tile('ontime', 'Raised on time (1st–5th)', 'Fulfilment pending from Operations', 'blue')}${tile('approval', 'After the 5th', 'Needs approval — late request', 'amber')}${tile('approved', 'After the 5th · approved', 'Fulfilment pending from Operations', 'blue')}${g.overdue.length ? tile('overdue', 'Overdue', 'Past the expected date — chase Operations', 'amber') : ''}</div>
    ${REQK ? `<section class="card tracker-list">${rows(g[REQK])}</section>` : '<p class="hint">Tap a card to see the requests.</p>'}`;
}
function reqTone(st) { return st === 'Fulfilled' ? 'green' : st === 'In progress' ? 'blue' : st === 'Not approved' ? 'red' : 'amber'; }
function reqItem(r) {
    var _a;
    const lines = reqLines(r);
    const st = reqStatus(r);
    const summary = lines.slice(0, 3).map((l) => `${l.component} ×${l.qty}`).join(', ') + (lines.length > 3 ? ` +${lines.length - 3} more` : '');
    const placed = r.createdAt ? r.createdAt.slice(0, 10) : '';
    const track = r.fulfilledAt ? `Fulfilled ${fmtD(r.fulfilledAt)}${placed ? ' · ' + plural(dayDiff(placed, r.fulfilledAt.slice(0, 10)), 'day') : ''}`
        : reqStage(r);
    return `<div class="row-item"><span class="row-ic">${ic('package', 18)}</span><span class="row-main"><b>${esc(r.ref || 'Request')} · ${esc(((_a = kitOf(r.project)) === null || _a === void 0 ? void 0 : _a.id) || r.project)}</b>
    <small>${placed ? 'Placed ' + fmtD(placed) + ' · ' : ''}${esc(summary)}</small>${r.special ? `<small>Special case: ${esc(r.specialReason || '')}${r.decidedBy ? ` · ${r.status === 'Rejected' ? 'not approved' : 'approved'} by ${esc(r.decidedBy)}` : ''}</small>` : ''}
    <small class="track">${ic(r.fulfilledAt ? 'check' : 'clock', 14)}${esc(track)}</small>${r.opsNote ? `<small>Operations: ${esc(r.opsNote)}</small>` : ''}</span>
    <span class="row-end">${badge(st, reqTone(st))}</span></div>`;
}
function libraryInner(u) {
    const mats = STORE.get('materials').slice().reverse();
    const canAdd = canComms(u);
    return (canAdd ? `<section class="card"><h3 class="card-title">Add a resource</h3>
      <label class="field-l" for="mtTitle">Title</label><input id="mtTitle" placeholder="e.g. Teacher Handbook v2">
      <label class="field-l" for="mtLink">Link</label><input id="mtLink" type="url" inputmode="url" placeholder="https://… (Drive, website)">
      <label class="field-l" for="mtFile">Or upload a file</label><input id="mtFile" type="file"><p class="hint">Up to 20 MB.</p>
      <label class="field-l" for="mtNote">Note</label><input id="mtNote" placeholder="Optional">
      <p class="err" id="mtTitleErr" role="alert"></p>
      <button class="btn block" onclick="addMaterial()">${ic('upload', 18)}Publish</button></section>` : '') +
        `<div class="card list">${mats.length ? mats.map((m) => {
            const isFile = m.kind === 'file';
            const meta = isFile ? `${esc(m.fileName)} · ${((m.size || 0) / 1048576).toFixed(1)} MB` : esc(m.link);
            const action = isFile ? `<button class="btn ghost sm" onclick="openFile('${m.id}')">${ic('download', 16)}Download</button>`
                : `<a class="btn ghost sm" href="${esc(m.link)}" target="_blank" rel="noopener">${ic('link', 16)}Open</a>`;
            return `<div class="row-item"><span class="row-ic tile">${ic(isFile ? 'file' : 'link', 18)}</span><span class="row-main"><b>${esc(m.title)}</b><small>${m.note ? esc(m.note) + ' · ' : ''}${meta} · by ${esc(m.by)}</small></span><span class="row-end">${action}${canDelete(u) ? twoTap(m.id, `delMaterial('${m.id}')`, 'Delete from library') : ''}</span></div>`;
        }).join('') : empty('book', 'Nothing here yet', canAdd ? 'Publish the handbook or curriculum above.' : 'Resources from Robobox will appear here.')}</div>`;
}
async function addMaterial() {
    const u = SESSION.get();
    const title = $('mtTitle').value.trim();
    if (!title) {
        setErr('mtTitleErr', 'Give the resource a title.');
        return;
    }
    const fileInput = $('mtFile');
    const file = fileInput.files && fileInput.files[0];
    if (file) {
        if (file.size > MAX_FILE) {
            setErr('mtTitleErr', `That file is ${(file.size / 1048576).toFixed(1)} MB — the limit is 20 MB.`);
            return;
        }
        const id = 'mat_file_' + Date.now();
        try {
            await fileSave(id, file);
        }
        catch (e) {
            flash('err', 'Could not store the file on this device.');
            return;
        }
        STORE.add('materials', { id, title, note: $('mtNote').value, by: u.name, kind: 'file', fileName: file.name, size: file.size, mime: file.type, createdAt: new Date().toISOString() });
    }
    else {
        STORE.add('materials', { title, note: $('mtNote').value, by: u.name, kind: 'link', link: $('mtLink').value || '#', createdAt: new Date().toISOString() });
    }
    notify(['*'], 'New in the library', title);
    flash('ok', 'Published to the library.');
    render();
}
async function openFile(id) {
    var _a, _b;
    const blob = await fileGet(id);
    if (!blob) {
        flash('err', 'File not found on this device.');
        return;
    }
    triggerDownload(blob, ((_a = STORE.get('materials').find((m) => m.id === id)) === null || _a === void 0 ? void 0 : _a.fileName) || ((_b = STORE.get('notices').find((n) => n.fileId === id)) === null || _b === void 0 ? void 0 : _b.fileName) || 'file');
}
/* ================= UPDATES: official comms, holidays, school events, library ================= */
let UPD = 'official';
let PENDING_DEL = ''; // two-tap delete — avoids native confirm(), which sandboxed previews block
// Official updates and the library: HR, coordinators, and leaders with posts (Parth, Manish, Sajesh).
const canComms = (u) => { var _a; return u.role === 'hr' || u.role === 'mod' || (u.role === 'ceo' && !!((_a = leaderOf(u.name)) === null || _a === void 0 ? void 0 : _a.posts)); };
// Delete any update or library item: coordinators, Parth, Manish and Sajesh (leaders with posts).
const canDelete = (u) => { var _a; return u.role === 'mod' || (u.role === 'ceo' && !!((_a = leaderOf(u.name)) === null || _a === void 0 ? void 0 : _a.posts)); };
function delMaterial(id) { if (!canDelete(SESSION.get()))
    return; STORE.remove('materials', id); PENDING_DEL = ''; flash('ok', 'Removed from the library.'); render(); }
// Pin anyone's post, and keep the holiday list (it changes everyone's working days): HR, Parth and Manish.
const canManage = (u) => u.role === 'hr' || isTop(u);
function setUpd(k) { UPD = k; PENDING_DEL = ''; render(); }
function openOfficial() { UPD = 'official'; go('upd'); }
const seenKey = (u) => `robobox_seen_${u.role}_${u.name}`;
function unreadUpdates(u) {
    let seen = '';
    try {
        seen = localStorage.getItem(seenKey(u)) || '';
    }
    catch (e) { /* ignore */ }
    return STORE.get('notices').filter((n) => n.createdAt > seen && n.by !== u.name).length
        + STORE.get('materials').filter((m) => (m.createdAt || '') > seen && m.by !== u.name).length;
}
function markSeen(u) { try {
    localStorage.setItem(seenKey(u), new Date().toISOString());
}
catch (e) { /* ignore */ } }
function armDel(id) { PENDING_DEL = id; render(); }
const twoTap = (id, fn, label) => PENDING_DEL === id
    ? `<button class="btn sm danger" onclick="${fn}">${ic('trash', 16)}Tap again to delete</button>`
    : `<button class="icon-btn sm" aria-label="${label}" onclick="armDel('${id}')">${ic('trash', 18)}</button>`;
const dateChip = (iso) => `<span class="date-chip" aria-hidden="true"><b>${parseD(iso).getDate()}</b><small>${parseD(iso).toLocaleDateString([], { month: 'short' })}</small></span>`;
function updatesView(u) {
    markSeen(u);
    return pageHead('Updates', 'Company communications, holidays, school events and the handbook.') +
        segTabs('Updates', UPD, 'setUpd', [['official', 'Official', 'megaphone'], ['events', 'School events', 'flag'], ['library', 'Library', 'book']]) +
        (UPD === 'official' ? officialInner(u) : UPD === 'events' ? eventsInner(u) : libraryInner(u));
}
function officialInner(u) {
    const can = canComms(u);
    const boss = canManage(u);
    const today = todayStr();
    const year = today.slice(0, 4);
    const notices = STORE.get('notices').slice().sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.createdAt.localeCompare(a.createdAt));
    const hols = STORE.get('holidays').filter((h) => h.date.slice(0, 4) >= year).sort((a, b) => a.date.localeCompare(b.date));
    const next = hols.find((h) => h.date >= today);
    return (can ? `<section class="card"><h3 class="card-title">Post an official update</h3>
      <label class="field-l" for="ntTitle">Title</label><input id="ntTitle" placeholder="e.g. Revised reporting time from 1 December">
      <label class="field-l" for="ntBody">Message</label><textarea id="ntBody" rows="4" placeholder="Goes to every teacher, coordinator and leadership member"></textarea>
      <label class="field-l" for="ntFile">Attachment</label><input id="ntFile" type="file"><p class="hint">Optional · circular, PDF or image, up to 20 MB.</p>
      <p class="err" id="ntFileErr" role="alert"></p>
      <label class="switch-row tight"><input type="checkbox" id="ntPin"><span><b>Pin to top</b><small>Keeps it above newer updates</small></span></label>
      <p class="err" id="ntTitleErr" role="alert"></p>
      <button class="btn block" onclick="postNotice()">${ic('megaphone', 18)}Publish to everyone</button></section>` : '') +
        `<h2 class="section-title">Official communications</h2>
    ${notices.length ? notices.map((n) => `<article class="card notice-card${n.pinned ? ' pinned' : ''}">
      <div class="nc-head"><span class="row-ic tile">${ic(n.pinned ? 'pinI' : 'megaphone', 18)}</span><span class="row-main"><b>${esc(n.title)}</b><small>${fmtD(n.createdAt)} · ${esc(n.by)}${n.pinned ? ' · Pinned' : ''}</small></span>
        ${boss || n.by === u.name || canDelete(u) ? `<span class="row-end">${boss || n.by === u.name ? `<button class="icon-btn sm" aria-label="${n.pinned ? 'Unpin' : 'Pin to top'}" aria-pressed="${!!n.pinned}" onclick="pinNotice('${n.id}')">${ic('pinI', 18)}</button>` : ''}${canDelete(u) ? twoTap(n.id, `delNotice('${n.id}')`, 'Delete update') : ''}</span>` : ''}</div>
      ${n.body ? `<p class="nc-body">${esc(n.body)}</p>` : ''}
      ${n.fileId ? `<button class="btn ghost sm" onclick="openFile('${n.fileId}')">${ic('download', 16)}${esc(n.fileName)} · ${((n.fileSize || 0) / 1048576).toFixed(1)} MB</button>` : ''}
    </article>`).join('') : `<div class="card">${empty('megaphone', 'No official updates yet', can ? 'Publish the first one above.' : 'Communications from Robobox appear here.')}</div>`}
    <h2 class="section-title">Holidays ${year}</h2>
    ${next ? `<div class="notice brand">${ic('sun', 18)}<span>Next holiday: <b>${esc(next.name)}</b> · ${fmtLong(next.date)}</span></div>` : ''}
    ${boss ? `<section class="card"><div class="grid2"><div><label class="field-l" for="hdDate">Date</label><input type="date" id="hdDate"></div>
        <div><label class="field-l" for="hdName">Holiday</label><input id="hdName" placeholder="e.g. Diwali"></div></div>
      <p class="err" id="hdNameErr" role="alert"></p>
      <button class="btn ghost block" onclick="addHoliday()">${ic('plus', 18)}Add holiday</button></section>` : ''}
    <div class="card list">${hols.length ? hols.map((h) => `<div class="row-item compact${h.date < today ? ' past' : ''}">${dateChip(h.date)}
      <span class="row-main"><b>${esc(h.name)}</b><small>${parseD(h.date).toLocaleDateString([], { weekday: 'long', year: h.date.slice(0, 4) !== year ? 'numeric' : undefined })}</small></span>
      ${boss ? `<span class="row-end">${twoTap(h.id, `delHoliday('${h.id}')`, 'Remove holiday')}</span>` : ''}</div>`).join('')
            : empty('sun', 'Holiday list not published yet', boss ? 'Add each holiday above.' : 'HR will publish the yearly holiday list here.')}</div>`;
}
async function postNotice() {
    const u = SESSION.get();
    if (!canComms(u))
        return;
    const title = $('ntTitle').value.trim();
    if (!title) {
        setErr('ntTitleErr', 'Add a title.');
        return;
    }
    const fi = $('ntFile');
    const file = fi.files && fi.files[0];
    const n = { title, body: $('ntBody').value.trim(), by: u.name, createdAt: new Date().toISOString(), pinned: $('ntPin').checked };
    if (file) {
        if (file.size > MAX_FILE) {
            setErr('ntFileErr', `That file is ${(file.size / 1048576).toFixed(1)} MB — the limit is 20 MB.`);
            return;
        }
        n.fileId = 'ntc_file_' + Date.now();
        n.fileName = file.name;
        n.fileSize = file.size;
        try {
            await fileSave(n.fileId, file);
        }
        catch (e) {
            flash('err', 'Could not store the attachment on this device.');
            return;
        }
    }
    STORE.add('notices', n);
    markSeen(u);
    notify(['*'], 'New update from Robobox', title);
    flash('ok', 'Published to everyone.');
    render();
}
const mayEdit = (n) => { const u = SESSION.get(); return !!(u && n && (canManage(u) || n.by === u.name)); };
function pinNotice(id) { const n = STORE.get('notices').find((x) => x.id === id); if (mayEdit(n) && n)
    STORE.update('notices', id, { pinned: !n.pinned }); render(); }
function delNotice(id) { if (!canDelete(SESSION.get()))
    return; STORE.remove('notices', id); PENDING_DEL = ''; flash('ok', 'Update deleted.'); render(); }
function addHoliday() {
    if (!canManage(SESSION.get()))
        return;
    const date = $('hdDate').value, name = $('hdName').value.trim();
    if (!date || !name) {
        setErr('hdNameErr', 'Add both the date and the holiday name.');
        return;
    }
    STORE.add('holidays', { date, name });
    flash('ok', `${name} added to the holiday list.`);
    render();
}
function delHoliday(id) { if (!canManage(SESSION.get()))
    return; STORE.remove('holidays', id); PENDING_DEL = ''; flash('ok', 'Holiday removed.'); render(); }
/* ---- school events (teachers post; their coordinator and leadership see them) ---- */
const evEnd = (e) => e.to || e.date;
const eventOn = (e, iso) => e.date <= iso && iso <= evEnd(e);
function eventsFor(u) {
    const mine = u.role === 'teacher' ? STORE.teacher(u.name).schools : u.role === 'mod' ? schoolsOfMod(u.name).map((s) => s.id) : null; // null = all schools
    return STORE.get('events').filter((e) => !mine || mine.includes(e.school));
}
const evTone = (t) => t === 'Exams' ? 'amber' : t === 'PTA meeting' ? 'blue' : t === 'Exhibition' ? 'brand' : t === 'School holiday' ? 'green' : 'neutral';
function eventRow(u, e) {
    const own = u.role === 'teacher' && e.teacher === u.name;
    return `<div class="row-item${own ? ' wrap-end' : ''}${evEnd(e) < todayStr() ? ' past' : ''}" data-q="${esc((e.title + ' ' + e.type + ' ' + schoolName(e.school)).toLowerCase())}">${dateChip(e.date)}
    <span class="row-main"><b>${esc(e.title || e.type)}</b><small>${esc(schoolName(e.school))} · ${fmtD(e.date)}${e.to && e.to !== e.date ? '–' + fmtD(e.to) : ''} · added by ${esc(e.teacher)}</small>${e.note ? `<small>${esc(e.note)}</small>` : ''}</span>
    <span class="row-end">${badge(e.type, evTone(e.type))}${own ? twoTap(e.id, `delEvent('${e.id}')`, 'Delete event') : ''}</span></div>`;
}
function eventsInner(u) {
    const today = todayStr();
    const all = eventsFor(u);
    const upcoming = all.filter((e) => evEnd(e) >= today).sort((a, b) => a.date.localeCompare(b.date));
    const past = all.filter((e) => evEnd(e) < today).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);
    const t = u.role === 'teacher' ? STORE.teacher(u.name) : null;
    return (t ? `<section class="card"><h3 class="card-title">Add a school event</h3>
      <div class="grid2"><div><label class="field-l" for="evSchool">School</label><select id="evSchool">${schoolsOfTeacher(t).map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select></div>
        <div><label class="field-l" for="evType">Type</label><select id="evType">${CONFIG.eventTypes.map((x) => `<option>${x}</option>`).join('')}</select></div></div>
      <label class="field-l" for="evTitle">Title</label><input id="evTitle" placeholder="e.g. Annual science exhibition">
      <div class="grid2"><div><label class="field-l" for="evDate">From</label><input type="date" id="evDate" value="${today}"></div>
        <div><label class="field-l" for="evTo">To</label><input type="date" id="evTo"></div></div>
      <p class="hint">Leave "To" empty for a one-day event.</p>
      <label class="field-l" for="evNote">Details</label><textarea id="evNote" rows="2" placeholder="Optional — timings, classes affected, anything needed from Robobox"></textarea>
      <p class="err" id="evToErr" role="alert"></p>
      <button class="btn block" onclick="addEvent()">${ic('plus', 18)}Add event</button></section>` : '') +
        `<h2 class="section-title">Upcoming${u.role === 'mod' ? ' at your schools' : t ? ` at your school${t.schools.length > 1 ? 's' : ''}` : ''}</h2>
    ${u.role === 'ceo' && upcoming.length > 5 ? searchBox('evList', 'Search school or event') : ''}
    <div class="card list" id="evList">${upcoming.length ? upcoming.map((e) => eventRow(u, e)).join('') : empty('flag', 'No upcoming school events', t ? 'Add exhibitions, PTAs, exams and other school dates above.' : 'Teachers add exhibitions, PTAs and exams here.')}</div>
    ${past.length ? `<h2 class="section-title">Past</h2><div class="card list">${past.map((e) => eventRow(u, e)).join('')}</div>` : ''}`;
}
function addEvent() {
    const u = SESSION.get();
    const date = $('evDate').value, to = $('evTo').value;
    if (!date) {
        setErr('evToErr', 'Pick the event date.');
        return;
    }
    if (to && to < date) {
        setErr('evToErr', 'The end date must be on or after the start date.');
        return;
    }
    const type = $('evType').value;
    STORE.add('events', { school: $('evSchool').value, teacher: u.name, type, title: $('evTitle').value.trim() || type, date, to: to || undefined, note: $('evNote').value.trim(), createdAt: new Date().toISOString() });
    flash('ok', 'Event added — your coordinator can see it.');
    render();
}
function delEvent(id) { STORE.remove('events', id); PENDING_DEL = ''; flash('ok', 'Event deleted.'); render(); }
// Teacher home: next company holiday + the next few events at their schools.
function comingUp(u) {
    const today = todayStr();
    const hol = STORE.get('holidays').filter((h) => h.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0];
    const evs = eventsFor(u).filter((e) => evEnd(e) >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);
    if (!hol && !evs.length)
        return '';
    return `<h2 class="section-title">Coming up</h2><div class="card list">
    ${hol ? `<div class="row-item compact">${dateChip(hol.date)}<span class="row-main"><b>${esc(hol.name)}</b><small>Company holiday · ${parseD(hol.date).toLocaleDateString([], { weekday: 'long' })}</small></span><span class="row-end">${badge('Holiday', 'red')}</span></div>` : ''}
    ${evs.map((e) => eventRow(u, e)).join('')}</div>`;
}
/* ================= LESSON PLANS (CURRICULUM, from Lesson_Plan_of_2026.xlsx) =================
   Each month, each standard has a module and 4 weeks; every week is a Theory part and an Activity part.
   A teacher ticks each part when it's done. A part she can't finish goes to next month only when her
   coordinator approves the carry-forward (with her reason). Months before PLAN_FROM count as complete. */
const PLAN_FROM = '2026-11';
const STDS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const PARTS = [['theory', 'Theory'], ['activity', 'Activity']];
const weekOf = (iso) => { const d = parseD(iso); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return isoLocal(d); };
const gradeNum = (g) => parseInt((g.match(/\d+/) || ['999'])[0], 10);
const nextMonth = (m) => { const d = parseD(m + '-01'); d.setMonth(d.getMonth() + 1); return isoLocal(d).slice(0, 7); };
// Week w of a month: days 1–7, 8–14, 15–21, 22–end.
const wkStart = (m, w) => `${m}-${String(1 + 7 * (w - 1)).padStart(2, '0')}`;
const wkEnd = (m, w) => w === 4 ? lastDayOf(m) : addDays(wkStart(m, w), 6);
const wkLabel = (m, w) => `${parseD(wkStart(m, w)).getDate()}–${parseD(wkEnd(m, w)).getDate()} ${parseD(wkStart(m, w)).toLocaleDateString([], { month: 'short' })}`;
// 'BUILDING MECHANICS- II' → 'Building Mechanics- II': Roman numerals and short abbreviations (LFR, WCR, AI) stay as written.
const modName = (s) => s.split(' ').map((w, i) => i && /^(TO|OF|AND|IN|WITH|THE|FOR|ON|BY)$/.test(w) ? w.toLowerCase() : /^[A-Z.()]{1,4}$/.test(w) || /[a-z]/.test(w) ? w : titleCase(w)).join(' ');
// The Excel plan plus modules added in the app. Each added lesson is its own row, starting when the one before ends.
function customRows() {
    const out = [];
    // One row per lesson, standard and part (Theory, Practical), each with its own dates.
    STORE.get('planModules').forEach((M) => {
        const sp = lessonSpans(M.start, M.lessons, M.std);
        M.lessons.forEach((L, i) => {
            const n = lessonNorm(L, M.std);
            n.stds.forEach((std) => [['t', sp[i].t], ['a', sp[i].a]].forEach(([k, span]) => {
                if (!span)
                    return;
                const w = Math.min(4, Math.ceil(Number(span[0].slice(8, 10)) / 7));
                const weeks = [{}, {}, {}, {}];
                weeks[w - 1] = { [k]: n.name };
                out.push({ m: span[0].slice(0, 7), std, module: M.name, weeks, src: `${M.id}_${i}`, from: span[0], to: span[1], lesson: `Lesson ${i + 1} of ${M.lessons.length}: ${n.name}`, teachers: M.teachers, scopeMod: M.scopeMod });
            }));
        });
    });
    return out;
}
// The Excel plan with any approved edits (planEdits) laid over it, then modules added in the app.
const planRows = () => {
    const ed = new Map(STORE.get('planEdits').filter((e) => e.applied).map((e) => [e.m + '|' + e.std, e.applied]));
    return CURRICULUM.map((r) => { const a = ed.get(r.m + '|' + r.std); return a ? { ...r, module: a.module, weeks: a.weeks } : r; }).concat(customRows());
};
// An added module goes to the teachers picked for it, or else to every teacher of that standard in its coordinator's team (Manish's: everyone's).
const appliesTo = (name, r, stds) => {
    var _a;
    return r.src
        ? (r.teachers && r.teachers.length ? r.teachers.includes(name) : stds.includes(r.std) && (!r.scopeMod || ((_a = STORE.teacher(name)) === null || _a === void 0 ? void 0 : _a.mod) === r.scopeMod))
        : stds.includes(r.std);
};
const planMonths = () => Array.from(new Set(planRows().map((r) => r.m))).sort();
// The standards a teacher teaches: chosen on the Lessons tab; until then, from the grades she was added with.
function stdsOf(name) {
    var _a, _b;
    const p = profileOf('teacher', name);
    if ((_a = p === null || p === void 0 ? void 0 : p.stds) === null || _a === void 0 ? void 0 : _a.length)
        return p.stds;
    const g = (((_b = STORE.teacher(name)) === null || _b === void 0 ? void 0 : _b.grades) || []).map((x) => STDS[gradeNum(x) - 1]).filter(Boolean);
    return g.length ? Array.from(new Set(g)) : TEST_NAMES.includes(name) ? ['III', 'IV'] : [];
}
const pmId = (teacher, m, std, w, part, src = '') => ('pm_' + (src ? [teacher, 'c', src, std, part] : [teacher, m, std, w, part]).join('_')).replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 110);
// Ticks made on an added lesson before lessons had several standards were saved without the standard: still found.
const markOf = (teacher, m, std, w, part, src = '') => {
    const ms = STORE.get('planMarks');
    const id = pmId(teacher, m, std, w, part, src);
    return ms.find((x) => x.id === id) || (src ? ms.find((x) => x.id === ('pm_' + [teacher, 'c', src, part].join('_')).replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 110)) : undefined);
};
// Every lesson part for a teacher in the given months (by the month it was planned for).
function planItems(name, m0 = '0000-00', m1 = '9999-99') {
    const stds = stdsOf(name);
    const today = todayStr();
    const out = [];
    planRows().filter((r) => r.m >= m0 && r.m <= m1 && appliesTo(name, r, stds)).forEach((r) => r.weeks.forEach((wk, i) => {
        if (wk.brk)
            return;
        const w = i + 1;
        const src = r.src || '';
        const from = r.from || wkStart(r.m, w), to = r.to || wkEnd(r.m, w);
        PARTS.forEach(([part]) => {
            const text = (part === 'theory' ? wk.t : wk.a) || '';
            if (!text)
                return;
            const mark = markOf(name, r.m, r.std, w, part, src);
            const carriedTo = (mark === null || mark === void 0 ? void 0 : mark.carry) === 'Approved' ? mark.to : undefined;
            const due = carriedTo ? lastDayOf(carriedTo) : to;
            const st = r.m < PLAN_FROM || (mark === null || mark === void 0 ? void 0 : mark.state) === 'done' ? 'done' : (mark === null || mark === void 0 ? void 0 : mark.carry) === 'Pending' ? 'asked' : carriedTo && due >= today ? 'carried'
                : due < today ? 'overdue' : from <= today ? 'due' : 'later';
            out.push({ m: r.m, std: r.std, module: r.module, week: w, part, text, from, to, due, mark, st, src, lesson: r.lesson });
        });
    }));
    return out;
}
const overdueWeeks = (name) => planItems(name, PLAN_FROM).filter((x) => x.st === 'overdue'); // kept name: callers only use .length
const ST_LABEL = { done: 'Done', asked: 'Carry-forward asked', carried: 'Carried forward', overdue: 'Overdue', due: 'This week', later: 'Coming up' };
/* ---- teacher: the month's plan, one tap per part ---- */
let LM_M = '';
let CF = ''; // month on screen · lesson whose carry-forward form is open (std|week)
const lessonMonth = () => { const ms = planMonths().filter((m) => m >= PLAN_FROM); const cur = todayStr().slice(0, 7); return LM_M || (ms.includes(cur) ? cur : ms[ms.length - 1] || cur); };
function setLM(d) { const ms = planMonths().filter((m) => m >= PLAN_FROM); const i = ms.indexOf(lessonMonth()) + d; if (ms[i]) {
    LM_M = ms[i];
    CF = '';
    render();
} }
function tLessons(u) {
    const stds = stdsOf(u.name);
    if (!stds.length || STD_EDIT)
        return pageHead('Lesson plan', 'Pick every standard you teach. You can change this later.') + stdPicker(stds);
    const m = lessonMonth();
    const ms = planMonths().filter((x) => x >= PLAN_FROM);
    const i = ms.indexOf(m);
    const items = planItems(u.name, m, m);
    const done = items.filter((x) => x.st === 'done').length;
    const carriedIn = planItems(u.name, PLAN_FROM).filter((x) => { var _a; return ((_a = x.mark) === null || _a === void 0 ? void 0 : _a.carry) === 'Approved' && x.mark.to === m; });
    const late = planItems(u.name, PLAN_FROM).filter((x) => x.st === 'overdue' && x.m < m);
    const rows = planRows().filter((r) => r.m === m && appliesTo(u.name, r, stds)).sort((a, b) => STDS.indexOf(a.std) - STDS.indexOf(b.std) || (a.src || '').localeCompare(b.src || ''));
    const curWeek = todayStr().slice(0, 7) === m ? Math.min(4, Math.ceil(Number(todayStr().slice(8, 10)) / 7)) : m < todayStr().slice(0, 7) ? 5 : 0;
    return pageHead('Lesson plan', `Tap <b>Theory</b> or <b>Activity</b> when you've finished it. Standards ${stds.join(', ')} · <button class="link-btn inline" onclick="editStds()">change</button>`) +
        `<section class="card week-nav"><button class="icon-btn" aria-label="Previous month" onclick="setLM(-1)"${i <= 0 ? ' disabled' : ''}>${ic('chevL')}</button>
      <div><b>${monthName(m)}</b><small>${done} of ${items.length} done</small></div>
      <button class="icon-btn" aria-label="Next month" onclick="setLM(1)"${i >= ms.length - 1 ? ' disabled' : ''}>${ic('chevR')}</button></section>
    <div class="bar lp-bar"><span style="width:${items.length ? Math.round((100 * done) / items.length) : 0}%;background:var(--green)"></span></div>` +
        (late.length ? `<div class="notice err">${ic('alert', 18)}<span><b>${plural(late.length, 'part')} from earlier months still open.</b> Tick them below, or ask to carry them forward.</span></div>${lessonBlock(u, 'Still open from earlier', late, true)}` : '') +
        (carriedIn.length ? lessonBlock(u, `Carried forward into ${monthName(m)}`, carriedIn, true) : '') +
        [1, 2, 3, 4].map((w) => {
            var _a;
            const brk = (_a = rows.find((r) => { var _a; return !r.src && ((_a = r.weeks[w - 1]) === null || _a === void 0 ? void 0 : _a.brk); })) === null || _a === void 0 ? void 0 : _a.weeks[w - 1].brk;
            const its = items.filter((x) => { var _a; return x.week === w && !(((_a = x.mark) === null || _a === void 0 ? void 0 : _a.carry) === 'Approved' && x.st !== 'done'); });
            const gone = items.filter((x) => { var _a; return x.week === w && ((_a = x.mark) === null || _a === void 0 ? void 0 : _a.carry) === 'Approved' && x.st !== 'done'; });
            // A holiday week has no Excel lessons, but a module added in the app may still run through it.
            const added = brk ? cardsFor(u, rows.filter((r) => r.src), w, its, gone) : '';
            if (brk)
                return `<div class="lp-week brk"><b>Week ${w}</b><span>${wkLabel(m, w)} · ${esc(brk)} — no plan lessons</span></div>` + (added ? `<details class="lp-week" open><summary><b>Week ${w}</b><span>Added modules</span></summary>${added}</details>` : '');
            const open = its.filter((x) => x.st !== 'done').length;
            return `<details class="lp-week"${w === curWeek || (w < curWeek && open) ? ' open' : ''}><summary><b>Week ${w}</b><span>${wkLabel(m, w)}</span>${open ? badge(`${open} to do`, w < curWeek ? 'red' : 'neutral') : badge('All done', 'green')}</summary>
        ${cardsFor(u, rows, w, its, gone)}</details>`;
        }).join('') +
        `<button class="btn ghost block lp-dl" onclick="dlMyLessons()">${ic('download', 18)}Download my progress (Excel) — every month</button>`;
}
// One card per lesson and standard for week w (an added lesson's Theory and Practical rows share it).
function cardsFor(u, rows, w, its, gone) {
    const seen = new Set();
    return rows.filter((r) => { const k = r.std + '|' + (r.src || r.module); if (seen.has(k))
        return false; seen.add(k); return true; }).map((r) => {
        const mine = (x) => x.std === r.std && x.src === (r.src || '');
        const a = its.filter(mine), g = gone.filter(mine);
        const all = [...a, ...g];
        const when = r.lesson && all.length ? `${esc(r.lesson)} · ${fmtD(all.map((x) => x.from).sort()[0])}–${fmtD(all.map((x) => x.to).sort().pop())}` : '';
        return lessonCard(u, r.std, r.module, w, a, g, when);
    }).join('');
}
function lessonBlock(u, title, its, showWhen) {
    const keys = Array.from(new Set(its.map((x) => `${x.m}|${x.std}|${x.week}|${x.src}`)));
    return `<h2 class="section-title">${title}</h2>` + keys.map((k) => {
        const [m, std, w] = k.split('|');
        const g = its.filter((x) => `${x.m}|${x.std}|${x.week}|${x.src}` === k);
        return lessonCard(u, std, g[0].module, Number(w), g, [], showWhen ? (g[0].lesson ? `${esc(g[0].lesson)} · ${fmtD(g[0].from)}–${fmtD(g[0].to)}` : `${monthName(m)} · Week ${w}`) : '');
    }).join('');
}
// One lesson (a standard's week): a big tick per part, and "carry forward" for what's left.
function lessonCard(u, std, module, w, its, gone, when = '') {
    if (!its.length && !gone.length)
        return '';
    const m = (its[0] || gone[0]).m;
    const src = (its[0] || gone[0]).src;
    const key = `${m}|${std}|${w}|${src}`;
    const left = its.filter((x) => x.st !== 'done' && x.st !== 'asked');
    return `<article class="lp-card"><div class="lp-head"><span class="grade-chip">Std ${esc(std)}</span><b>${esc(modName(module))}</b>${when ? `<small>${when}</small>` : ''}</div>
    ${its.map((x) => `<button class="lp-part ${x.st}" aria-pressed="${x.st === 'done'}" onclick="tickPart('${x.m}','${x.std}',${x.week},'${x.part}','${x.src}')"${x.st === 'asked' ? ' disabled' : ''}>
      <span class="lp-tick" aria-hidden="true">${x.st === 'done' ? ic('check', 18) : ''}</span>
      <span class="lp-text"><small>${x.part === 'theory' ? 'Theory' : 'Activity'}${x.st === 'done' ? ' · done' : x.st === 'asked' ? ' · carry-forward asked' : x.st === 'overdue' ? ' · overdue' : x.st === 'carried' ? ` · carried to ${monthName(x.mark.to)}` : ''}</small>${esc(x.text)}</span></button>`).join('')}
    ${gone.map((x) => `<p class="lp-gone">${ic('arrowR', 14)}${x.part === 'theory' ? 'Theory' : 'Activity'} carried to ${monthName(x.mark.to)} (approved by ${esc(x.mark.decidedBy || '')})</p>`).join('')}
    ${its.filter((x) => { var _a; return ((_a = x.mark) === null || _a === void 0 ? void 0 : _a.carry) === 'Rejected' && x.st !== 'done'; }).map((x) => `<p class="lp-gone no">${x.part === 'theory' ? 'Theory' : 'Activity'}: carry-forward not approved by ${esc(x.mark.decidedBy || '')}</p>`).join('')}
    ${left.length ? CF === key ? `<div class="lp-cf"><b>Carry forward to ${monthName(nextMonth(m >= todayStr().slice(0, 7) ? m : todayStr().slice(0, 7)))}</b>
        <div class="picks">${left.map((x) => pick('cfPart', x.part, x.part === 'theory' ? 'Theory' : 'Activity', true)).join('')}</div>
        <label class="field-l" for="cfWhy">Why can't it be finished? <span class="req-tag">Required</span></label><textarea id="cfWhy" rows="2" placeholder="e.g. School exams took two periods"></textarea>
        <p class="err" id="cfErr" role="alert"></p>
        <div class="btn-row"><button class="btn sm" onclick="askCarry('${m}','${std}',${w},'${src}')">${ic('send', 16)}Send for approval</button><button class="btn ghost sm" onclick="openCF('')">Cancel</button></div></div>`
        : `<button class="link-btn lp-cf-open" onclick="openCF('${key}')">Can't finish? Carry forward</button>` : ''}</article>`;
}
function openCF(k) { CF = k; render(); if (k)
    setTimeout(() => { var _a; return (_a = document.getElementById('cfWhy')) === null || _a === void 0 ? void 0 : _a.focus(); }, 30); }
function tickPart(m, std, w, part, src = '') {
    const u = SESSION.get();
    const x = markOf(u.name, m, std, w, part, src);
    const id = (x === null || x === void 0 ? void 0 : x.id) || pmId(u.name, m, std, w, part, src);
    if (x && x.carry === 'Pending')
        return;
    if ((x === null || x === void 0 ? void 0 : x.state) === 'done') {
        if (x.carry)
            STORE.update('planMarks', id, { state: 'carry', doneAt: undefined });
        else
            STORE.remove('planMarks', id);
    } // tap again = undo
    else if (x)
        STORE.update('planMarks', id, { state: 'done', doneAt: new Date().toISOString() });
    else
        STORE.add('planMarks', { id, teacher: u.name, month: m, std, week: w, part: part, ...(src ? { src } : {}), state: 'done', at: new Date().toISOString(), doneAt: new Date().toISOString() });
    render();
}
function askCarry(m, std, w, src = '') {
    const u = SESSION.get();
    const parts = picked('cfPart');
    const why = $('cfWhy').value.trim();
    if (!parts.length) {
        setErr('cfErr', 'Tick what you want to carry forward.');
        return;
    }
    if (why.length < 10) {
        setErr('cfErr', 'Give the reason — a sentence is enough.');
        $('cfWhy').focus();
        return;
    }
    const to = nextMonth(m >= todayStr().slice(0, 7) ? m : todayStr().slice(0, 7));
    const at = new Date().toISOString();
    parts.forEach((part) => {
        var _a;
        const id = ((_a = markOf(u.name, m, std, w, part, src)) === null || _a === void 0 ? void 0 : _a.id) || pmId(u.name, m, std, w, part, src);
        const rec = { state: 'carry', reason: why, carry: 'Pending', to, at, decidedBy: undefined, decidedAt: undefined };
        if (STORE.get('planMarks').some((x) => x.id === id))
            STORE.update('planMarks', id, rec);
        else
            STORE.add('planMarks', { id, teacher: u.name, month: m, std, week: w, part, ...(src ? { src } : {}), ...rec });
    });
    notify([modKey(u.name)], `Carry-forward request · ${u.name}`, `Std ${std}, ${monthName(m)} week ${w}: ${why}`);
    CF = '';
    flash('ok', `Sent to ${u.mod || 'your coordinator'} for approval.`);
    render();
}
let STD_EDIT = false;
function editStds() { STD_EDIT = true; render(); }
function cancelStds() { STD_EDIT = false; render(); }
function stdPicker(cur) {
    return `<section class="card"><div class="picks">${STDS.map((s) => pick('stdPick', s, 'Std ' + s, cur.includes(s))).join('')}</div><p class="err" id="stdErr" role="alert"></p>
    <button class="btn block cta" onclick="saveStds()">${ic('check', 18)}Save my standards</button>${cur.length ? `<button class="link-btn" onclick="cancelStds()">Cancel</button>` : ''}</section>`;
}
function saveStds() {
    const u = SESSION.get();
    const stds = picked('stdPick');
    if (!stds.length) {
        setErr('stdErr', 'Pick at least one standard.');
        return;
    }
    const p = profileOf('teacher', u.name);
    if (!p)
        return;
    STORE.update('profiles', p.id, { stds });
    STD_EDIT = false;
    flash('ok', 'Saved — your lesson plan is below.');
    render();
}
/* ---- coordinator: carry-forward approvals ---- */
function carryCard(u) {
    const names = teachersOfMod(u.name).map((t) => t.name);
    const xs = STORE.get('planMarks').filter((x) => x.carry === 'Pending' && names.includes(x.teacher)).sort((a, b) => a.at.localeCompare(b.at));
    if (!xs.length)
        return '';
    const groups = Array.from(new Set(xs.map((x) => `${x.teacher}|${x.month}|${x.std}|${x.week}|${x.src || ''}`)));
    return `<h2 class="section-title">Carry-forward requests · ${groups.length}</h2>` + groups.map((g) => {
        const [t, m, std, w, src] = g.split('|');
        const its = xs.filter((x) => `${x.teacher}|${x.month}|${x.std}|${x.week}|${x.src || ''}` === g);
        const row = planRows().find((r) => src ? r.src === src : !r.src && r.m === m && r.std === std);
        return `<section class="card"><b>${esc(t)} · Std ${esc(std)} · ${its.map((x) => x.part === 'theory' ? 'Theory' : 'Activity').join(' + ')}</b>
      <p class="hint" style="margin-top:4px">${esc(modName((row === null || row === void 0 ? void 0 : row.module) || ''))} · ${monthName(m)} week ${w} → <b>${monthName(its[0].to || '')}</b></p>
      <p class="req-note">“${esc(its[0].reason || '')}”</p>
      <div class="btn-row"><button class="btn sm" onclick="decideCarry('${esc(g)}',true)">${ic('check', 16)}Approve</button><button class="btn ghost sm" onclick="decideCarry('${esc(g)}',false)">${ic('x', 16)}Not approved</button></div></section>`;
    }).join('');
}
function decideCarry(g, ok) {
    var _a, _b, _c;
    const u = SESSION.get();
    const [t, m, std, w, src] = g.split('|');
    if (((_a = STORE.teacher(t)) === null || _a === void 0 ? void 0 : _a.mod) !== u.name)
        return;
    const its = STORE.get('planMarks').filter((x) => x.carry === 'Pending' && x.teacher === t && x.month === m && x.std === std && x.week === Number(w) && (x.src || '') === (src || ''));
    its.forEach((x) => STORE.update('planMarks', x.id, { carry: ok ? 'Approved' : 'Rejected', decidedBy: u.name, decidedAt: new Date().toISOString() }));
    notify(['teacher:' + t], ok ? 'Carry-forward approved' : 'Carry-forward not approved', `Std ${std}, ${monthName(m)} week ${w}${ok ? ' → ' + monthName(((_b = its[0]) === null || _b === void 0 ? void 0 : _b.to) || '') : ''} · ${u.name}`);
    flash('ok', ok ? `Approved — it moves to ${monthName(((_c = its[0]) === null || _c === void 0 ? void 0 : _c.to) || '')} for ${t}.` : `Not approved — ${t} sees it as still to do.`);
    render();
}
/* ---- coordinator / leadership views ---- */
function planRowFor(n) {
    const m = todayStr().slice(0, 7);
    const its = planItems(n, m, m);
    const all = planItems(n, PLAN_FROM);
    return { n, stds: stdsOf(n), done: its.filter((x) => x.st === 'done').length, total: its.length, overdue: all.filter((x) => x.st === 'overdue').length, carried: all.filter((x) => x.st === 'carried' || x.st === 'asked').length };
}
// This month, per teacher: done of planned, overdue, carried. Teachers without standards are named so they get set up.
function complianceCard(names) {
    if (!names.length)
        return '';
    const rows = names.map(planRowFor);
    const none = rows.filter((r) => !r.stds.length);
    const shown = rows.filter((r) => r.stds.length).sort((a, b) => b.overdue - a.overdue || a.done / (a.total || 1) - b.done / (b.total || 1));
    return `<section class="card"><div class="card-head"><b>${ic('book', 18)} Lesson plan · ${monthName(todayStr().slice(0, 7))}</b><span class="muted">${rows.reduce((s, r) => s + r.overdue, 0)} overdue</span></div>
    ${shown.length ? `<div class="table-wrap"><table class="tbl clickable"><thead><tr><th>Teacher</th><th class="num">Done</th><th class="num">Overdue</th><th class="num">Carried</th></tr></thead><tbody>
      ${shown.slice(0, 40).map((r) => `<tr tabindex="0" onclick="openTeacher('${esc(r.n)}')"><td>${esc(r.n)}</td><td class="num">${r.done}/${r.total}</td><td class="num">${r.overdue || '—'}</td><td class="num">${r.carried || '—'}</td></tr>`).join('')}</tbody></table></div>` : ''}
    ${none.length ? `<p class="hint">Haven't picked their standards yet (Lessons tab): ${none.map((r) => `<button class="link-btn" onclick="openTeacher('${esc(r.n)}')">${esc(r.n)}</button>`).join(', ')}</p>` : ''}
    <button class="btn ghost block" onclick="dlTeamLessons()">${ic('download', 18)}Download lesson progress (Excel) — month by month</button></section>`;
}
// Teacher page: this month's progress and what's open.
function planHistory(name) {
    const m = todayStr().slice(0, 7);
    const open = planItems(name, PLAN_FROM).filter((x) => x.st === 'overdue' || x.st === 'asked' || x.st === 'carried');
    return `<h2 class="section-title">Lesson plan · standards ${esc(stdsOf(name).join(', ') || 'not chosen yet')}</h2>${progressCard([name], todayStr(), monthName(m))}
    ${open.length ? `<div class="card list">${open.slice(0, 20).map((x) => { var _a; return `<div class="row-item"><span class="row-ic">${ic('book', 18)}</span><span class="row-main"><b>Std ${esc(x.std)} · ${monthName(x.m)} wk ${x.week} · ${x.part === 'theory' ? 'Theory' : 'Activity'}</b><small>${esc(x.text)}</small>${((_a = x.mark) === null || _a === void 0 ? void 0 : _a.reason) ? `<small>Reason: ${esc(x.mark.reason)}</small>` : ''}</span><span class="row-end">${badge(ST_LABEL[x.st], x.st === 'overdue' ? 'red' : 'amber')}</span></div>`; }).join('')}</div>` : ''}`;
}
let CTS = 'teachers'; // leadership Teachers tab section
function setCts(k) { CTS = k; PENDING_DEL = ''; render(); }
function plansAdmin(_u) {
    const all = STORE.get('teachers').map((t) => t.name);
    return progressCard(all, todayStr(), 'All teachers') + STORE.get('moderators').map((m) => progressCard(teachersOfMod(m).map((t) => t.name), todayStr(), `${esc(m)}'s teachers`)).join('') + complianceCard(all) +
        `<p class="hint">The plan comes from Robobox's lesson plan Excel (June 2026 – March 2027, standards I–X). October and earlier count as complete. To change the plan, send the updated Excel to be loaded.</p>`;
}
function planProgress(names, from, to) {
    const r = { done: 0, partly: 0, not: 0, pending: 0 };
    names.forEach((n) => planItems(n, from.slice(0, 7), to.slice(0, 7)).filter((x) => x.to >= from && x.from <= to).forEach((x) => {
        r[x.st === 'done' ? 'done' : x.st === 'carried' || x.st === 'asked' ? 'partly' : x.st === 'overdue' ? 'not' : 'pending']++;
    }));
    return r;
}
function progBar(label, p) {
    const t = p.done + p.partly + p.not + p.pending;
    if (!t)
        return '';
    const seg = (k, v, l) => v ? `<span class="seg-${k}" style="width:${(v / t) * 100}%" title="${l}: ${v}"></span>` : '';
    return `<div class="prog"><div class="prog-top"><b>${label}</b><span>${p.done} of ${t} done</span></div>
    <div class="stack" role="img" aria-label="${label}: ${p.done} done, ${p.partly} carried forward, ${p.not} overdue, ${p.pending} not due yet">${seg('green', p.done, 'Done')}${seg('amber', p.partly, 'Carried forward')}${seg('red', p.not, 'Overdue')}${seg('none', p.pending, 'Not due yet')}</div>
    <div class="legend tight"><span><i class="seg-green"></i><b>${p.done}</b>Done</span><span><i class="seg-amber"></i><b>${p.partly}</b>Carried</span><span><i class="seg-red"></i><b>${p.not}</b>Overdue</span><span><i class="seg-none"></i><b>${p.pending}</b>Not due yet</span></div></div>`;
}
// This week's parts + this month's parts (Theory and Activity counted separately).
function progressCard(names, day = todayStr(), title = 'Lesson plan progress') {
    const m = day.slice(0, 7);
    const w = Math.min(4, Math.ceil(Number(day.slice(8, 10)) / 7));
    const bars = progBar(`Week ${w} · ${wkLabel(m, w)}`, planProgress(names, wkStart(m, w), wkEnd(m, w))) + progBar(monthName(m), planProgress(names, m + '-01', lastDayOf(m)));
    return bars ? `<section class="card"><h3 class="card-title">${title}</h3>${bars}</section>` : '';
}
function sessionsOf(name, from, to) {
    return planItems(name, from.slice(0, 7), to.slice(0, 7)).filter((x) => x.from >= from.slice(0, 10) && x.from <= to)
        .map((x) => { var _a, _b; return ({ std: x.std, module: modName(x.module), week: x.week, part: x.part === 'theory' ? 'Theory' : 'Activity', text: x.text, date: x.from, st: ST_LABEL[x.st], reason: ((_a = x.mark) === null || _a === void 0 ? void 0 : _a.reason) || '', at: ((_b = x.mark) === null || _b === void 0 ? void 0 : _b.doneAt) || '' }); });
}
// A module = a standard's module in a month. Completed when all its parts are done; in progress once any is done.
function modulesOf(name, from, to) {
    const its = planItems(name, from.slice(0, 7), to.slice(0, 7));
    const keys = Array.from(new Set(its.map((x) => `${x.std}|${x.module}`)));
    return keys.map((k) => {
        const g = its.filter((x) => `${x.std}|${x.module}` === k);
        const done = g.filter((x) => x.st === 'done').length;
        return { name: `Std ${k.split('|')[0]} · ${modName(k.split('|')[1])}`, sessions: g.length, done, status: done === g.length ? 'Completed' : done || g.some((x) => x.st === 'carried' || x.st === 'asked') ? 'In progress' : 'Not started' };
    });
}
/* ================= MY PROFILE + BIRTHDAYS ================= */
const mustProfile = (u) => u.role === 'teacher' || u.role === 'mod'; // can't use the app until saved
const canSeeProfiles = (u) => { var _a; return u.role === 'ceo' && !!((_a = leaderOf(u.name)) === null || _a === void 0 ? void 0 : _a.profiles); }; // Parth
const profileOf = (role, name) => STORE.get('profiles').find((p) => p.role === role && p.name.toLowerCase() === name.toLowerCase());
// Profile photo where there is one, initials otherwise.
const face = (role, name, cls = 'avatar') => {
    const p = profileOf(role, name);
    return `<span class="${cls}" aria-hidden="true">${(p === null || p === void 0 ? void 0 : p.selfie) ? `<img src="${p.selfie}" alt="">` : initials(name)}</span>`;
};
const titleCase = (s) => s.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());
let PROF = false;
let PF_SELFIE = ''; // selfie picked but not yet saved
function openProfile() { PROF = true; PF_SELFIE = ''; render(); entered(); }
function closeProfile() { PROF = false; PF_SELFIE = ''; render(); entered(); }
// Square-crops and shrinks the photo on the device (~20 KB) so it fits in storage.
// ponytail: stored inline in the profile; move to object storage with the backend.
async function pickSelfie(input) {
    var _a;
    const f = (_a = input.files) === null || _a === void 0 ? void 0 : _a[0];
    input.value = '';
    if (!f)
        return;
    try {
        const img = await createImageBitmap(f);
        const side = Math.min(img.width, img.height), S = 320;
        const c = document.createElement('canvas');
        c.width = c.height = S;
        c.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, S, S);
        PF_SELFIE = c.toDataURL('image/jpeg', 0.8);
        document.getElementById('pfPreview').innerHTML = `<img src="${PF_SELFIE}" alt="Your photo">`;
        setErr('pfPhotoErr', '');
    }
    catch (e) {
        setErr('pfPhotoErr', 'Couldn’t read that photo — try again.');
    }
}
function profileView(u, gate) {
    if (!mustProfile(u))
        return backLink('Back', 'closeProfile()') + pageHead('My profile', esc(u.name)) + testCard(u) + passwordCard() + notifCard();
    const p = profileOf(u.role, u.name);
    const h = (u.role === 'teacher' && SEED.profileHints[u.name]) || {};
    if (!PF_SELFIE)
        PF_SELFIE = (p === null || p === void 0 ? void 0 : p.selfie) || '';
    const field = (id, label, val, extra) => `<label class="field-l" for="${id}">${label}</label><input id="${id}" value="${esc(val)}" ${extra}><p class="err" id="${id}Err" role="alert"></p>`;
    return (gate ? '' : backLink('Back', 'closeProfile()')) +
        pageHead('My profile', gate ? `Welcome, ${esc(modName(u.name))}. Complete your profile to start using the portal — it takes a minute.` : 'Keep your details up to date.') +
        `<section class="card">
      <span class="field-l">Photo</span>
      <div class="selfie"><span class="selfie-pv" id="pfPreview">${PF_SELFIE ? `<img src="${PF_SELFIE}" alt="Your photo">` : ic('camera', 32)}</span>
        <div class="selfie-btns"><button class="btn ghost sm" onclick="$('pfCam').click()">${ic('camera', 16)}Take a selfie</button>
          <button class="btn ghost sm" onclick="$('pfPhoto').click()">${ic('image', 16)}Choose from library</button></div></div>
      <input type="file" id="pfCam" accept="image/*" capture="user" hidden onchange="pickSelfie(this)">
      <input type="file" id="pfPhoto" accept="image/*" hidden onchange="pickSelfie(this)"><p class="err" id="pfPhotoErr" role="alert"></p>
      ${field('pfName', 'Full name', (p === null || p === void 0 ? void 0 : p.fullName) || modName(u.name), 'autocomplete="name" placeholder="First and last name"')}
      ${field('pfEdu', 'Education', (p === null || p === void 0 ? void 0 : p.education) || h.education || '', 'placeholder="e.g. B.Tech, Electronics"')}
      ${field('pfBday', 'Birthday', (p === null || p === void 0 ? void 0 : p.birthday) || '', `type="date" max="${todayStr()}"`)}
      ${field('pfLoc', 'Location', (p === null || p === void 0 ? void 0 : p.location) || h.location || '', 'autocomplete="address-level2" placeholder="Area, city — e.g. Dombivli, Thane"')}
      <button class="btn block" onclick="saveProfile()">${ic('check', 18)}${gate ? 'Save and continue' : 'Save profile'}</button>
      ${p ? `<p class="hint">Last updated ${fmtD(p.updatedAt.slice(0, 10))}.</p>` : ''}
    </section>${gate ? '' : passwordCard() + notifCard()}`;
}
function saveProfile() {
    const u = SESSION.get();
    const val = (id) => $(id).value.trim().replace(/\s+/g, ' ');
    const f = { fullName: val('pfName'), education: val('pfEdu'), birthday: $('pfBday').value, location: val('pfLoc'), selfie: PF_SELFIE };
    const age = f.birthday ? dayDiff(f.birthday, todayStr()) / 365.25 : 0;
    const errs = [
        ['pfPhoto', f.selfie ? '' : 'A photo is required — take a selfie or choose one from your library.'],
        ['pfName', f.fullName.length >= 2 ? '' : 'Enter your full name.'],
        ['pfEdu', f.education ? '' : 'Enter your highest qualification.'],
        ['pfBday', !f.birthday ? 'Enter your date of birth.' : age < 16 || age > 80 ? 'Check the year — that date gives an age outside 16–80.' : ''],
        ['pfLoc', f.location ? '' : 'Enter where you live (area, city).'],
    ];
    errs.forEach(([id, m]) => setErr(id + 'Err', m));
    const bad = errs.find(([, m]) => m);
    if (bad) {
        $(bad[0]).focus();
        return;
    }
    const p = profileOf(u.role, u.name);
    const rec = { ...f, updatedAt: new Date().toISOString() };
    if (p)
        STORE.update('profiles', p.id, rec);
    else
        STORE.add('profiles', { role: u.role, name: u.name, ...rec });
    PROF = false;
    PF_SELFIE = '';
    flash('ok', (p === null || p === void 0 ? void 0 : p.selfie) ? 'Profile updated.' : 'Profile saved — welcome!');
    render();
    entered();
}
// Next occurrence on or after `from`. 29 Feb birthdays fall on 28 Feb in non-leap years.
function nextBirthday(bday, from) {
    const m = Number(bday.slice(5, 7)), d = Number(bday.slice(8, 10));
    const on = (y) => isoLocal(new Date(y, m - 1, m === 2 && d === 29 && new Date(y, 1, 29).getMonth() !== 1 ? 28 : d));
    const y = Number(from.slice(0, 4));
    return on(y) >= from ? on(y) : on(y + 1);
}
// Coordinators: their own teachers. Parth: every teacher and coordinator.
function birthdaysFor(u, from = todayStr()) {
    const mine = u.role === 'mod' ? teachersOfMod(u.name).map((t) => t.name.toLowerCase()) : null;
    return STORE.get('profiles').filter((p) => p.birthday && (mine ? p.role === 'teacher' && mine.includes(p.name.toLowerCase()) : mustProfile(p)))
        .map((p) => { const next = nextBirthday(p.birthday, from); return { p, next, age: Number(next.slice(0, 4)) - Number(p.birthday.slice(0, 4)) }; })
        .sort((a, b) => a.next.localeCompare(b.next));
}
const whoLine = (p) => { var _a; return p.role === 'mod' ? 'Coordinator' : `Teacher · ${esc(((_a = STORE.teacher(p.name)) === null || _a === void 0 ? void 0 : _a.mod) || '')}`; };
function bdayRow(b) {
    const today = todayStr();
    const days = dayDiff(today, b.next);
    return `<div class="row-item">${dateChip(b.next)}<span class="row-main"><b>${esc(b.p.fullName)}</b><small>${whoLine(b.p)} · turns ${b.age}</small></span>
    <span class="row-end">${days === 0 ? badge('Today', 'brand') : days === 1 ? badge('Tomorrow', 'blue') : `<span class="muted">in ${days} days</span>`}</span></div>`;
}
function birthdayCard(u, days) {
    const until = addDays(todayStr(), days);
    const bs = birthdaysFor(u).filter((b) => b.next <= until);
    return `<h2 class="section-title">Birthdays · next ${days} days</h2><div class="card list">${bs.length ? bs.slice(0, 8).map(bdayRow).join('')
        : empty('gift', 'No birthdays coming up', 'Birthdays appear once teachers complete their profile.')}</div>`;
}
function profileBlock(name) {
    const p = profileOf('teacher', name);
    return `<h2 class="section-title">Profile</h2><section class="card">${p ? `${p.selfie ? `<img class="selfie-lg" src="${p.selfie}" alt="Selfie of ${esc(p.fullName)}">` : ''}<dl class="kv">
      <dt>Full name</dt><dd>${esc(p.fullName)}</dd><dt>Education</dt><dd>${esc(p.education)}</dd>
      <dt>Birthday</dt><dd>${parseD(p.birthday).toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' })}</dd><dt>Location</dt><dd>${esc(p.location)}</dd></dl>`
        : `<p class="hint" style="margin:0">Profile not completed yet — ${esc(name)} will be asked to fill it in at their next sign-in.</p>`}</section>`;
}
// Parth: the profile repository (teachers + coordinators) and the birthday calendar for the year ahead.
function profilesAdmin() {
    const people = [...STORE.get('moderators').map((m) => ['mod', m]), ...STORE.get('teachers').map((t) => ['teacher', t.name])];
    people.sort(([r1, n1], [r2, n2]) => Number(!profileOf(r1, n1)) - Number(!profileOf(r2, n2))); // missing last
    const done = people.filter(([r, n]) => profileOf(r, n)).length;
    const all = birthdaysFor(SESSION.get());
    let month = '';
    const cal = all.map((b) => { const mo = parseD(b.next).toLocaleDateString([], { month: 'long', year: 'numeric' }); const head = mo !== month ? `<p class="list-group">${mo}</p>` : ''; month = mo; return head + bdayRow(b); }).join('');
    return `<div class="kpis">${kpi('Profiles complete', `${done}/${people.length}`, 'users')}${kpi('Missing', people.length - done, 'alert', people.length - done ? 'amber' : '')}</div>
    <h2 class="section-title">Birthday calendar</h2><div class="card list">${cal || empty('gift', 'No birthdays yet', 'They fill in as profiles are completed.')}</div>
    <h2 class="section-title">Profile repository</h2>${searchBox('pfList', 'Search name, education or location')}
    <div class="card list" id="pfList">${people.map(([r, n]) => {
        var _a;
        const p = profileOf(r, n);
        return `<div class="row-item" data-q="${esc([n, p === null || p === void 0 ? void 0 : p.fullName, p === null || p === void 0 ? void 0 : p.education, p === null || p === void 0 ? void 0 : p.location].join(' ').toLowerCase())}">${face(r, n)}
        <span class="row-main"><b>${esc((p === null || p === void 0 ? void 0 : p.fullName) || n)}</b><small>${r === 'mod' ? 'Coordinator' : 'Teacher · ' + esc(((_a = STORE.teacher(n)) === null || _a === void 0 ? void 0 : _a.mod) || '')}${p ? ` · ${esc(p.education)} · ${esc(p.location)} · born ${fmtD(p.birthday)}` : ''}</small></span>
        <span class="row-end">${p ? '' : badge('Missing', 'red')}</span></div>`;
    }).join('')}</div>`;
}
function reportProfiles() {
    if (!canSeeProfiles(SESSION.get()))
        return;
    const rows = [['Login name', 'Full name', 'Role', 'Coordinator', 'Schools', 'Education', 'Birthday', 'Next birthday', 'Location', 'Profile updated']];
    const add = (r, n, coord, schools) => {
        const p = profileOf(r, n);
        rows.push([n, (p === null || p === void 0 ? void 0 : p.fullName) || '', r === 'mod' ? 'Coordinator' : 'Teacher', coord, schools, (p === null || p === void 0 ? void 0 : p.education) || '', (p === null || p === void 0 ? void 0 : p.birthday) || '', p ? nextBirthday(p.birthday, todayStr()) : '', (p === null || p === void 0 ? void 0 : p.location) || '', p ? p.updatedAt.slice(0, 10) : 'MISSING']);
    };
    STORE.get('moderators').forEach((m) => add('mod', m, '', schoolsOfMod(m).map((s) => s.name).join('; ')));
    STORE.get('teachers').forEach((t) => add('teacher', t.name, t.mod, schoolsOfTeacher(t).map((s) => s.name).join('; ')));
    downloadXLSX(`robobox-profiles-${todayStr()}.xlsx`, rows, 'Profiles');
}
/* ================= READING AN UPLOADED .xlsx (no library) ================= */
// Unzips just the workbook parts we need; deflated entries go through the browser's DecompressionStream.
async function unzipXml(buf) {
    const v = new DataView(buf), u8 = new Uint8Array(buf), out = {}, td = new TextDecoder();
    let e = buf.byteLength - 22;
    while (e >= 0 && v.getUint32(e, true) !== 0x06054b50)
        e--;
    if (e < 0)
        throw new Error('Not an .xlsx file');
    for (let i = 0, p = v.getUint32(e + 16, true); i < v.getUint16(e + 10, true); i++) {
        const method = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), off = v.getUint32(p + 42, true);
        const name = td.decode(u8.subarray(p + 46, p + 46 + nl));
        p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
        if (!/^xl\/(sharedStrings|worksheets\/sheet\d+)\.xml$/.test(name))
            continue;
        const start = off + 30 + v.getUint16(off + 26, true) + v.getUint16(off + 28, true);
        const raw = u8.slice(start, start + size);
        out[name] = td.decode(method === 0 ? raw : await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    }
    return out;
}
const colIndex = (ref) => (ref.match(/^[A-Z]+/) || ['A'])[0].split('').reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1;
// Excel stores dates as day serials (1 = 1900-01-01, with the 1900 leap-year bug → epoch 1899-12-30).
const excelDate = (n) => new Date(Date.UTC(1899, 11, 30) + Math.round(n) * 86400000).toISOString().slice(0, 10);
function xlsxRows(files) {
    const xml = (s) => new DOMParser().parseFromString(s, 'application/xml');
    const text = (el) => Array.from(el.getElementsByTagName('t')).map((t) => t.textContent || '').join('');
    const ss = files['xl/sharedStrings.xml'] ? Array.from(xml(files['xl/sharedStrings.xml']).getElementsByTagName('si')).map(text) : [];
    const sheet = Object.keys(files).filter((k) => k.includes('worksheets')).sort((a, b) => parseInt(a.replace(/\D/g, ''), 10) - parseInt(b.replace(/\D/g, ''), 10))[0];
    if (!sheet)
        throw new Error('No worksheet found');
    return Array.from(xml(files[sheet]).getElementsByTagName('row')).map((r) => {
        const row = [];
        Array.from(r.getElementsByTagName('c')).forEach((c, i) => {
            var _a;
            const t = c.getAttribute('t'), v = ((_a = c.getElementsByTagName('v')[0]) === null || _a === void 0 ? void 0 : _a.textContent) || '';
            row[c.getAttribute('r') ? colIndex(c.getAttribute('r')) : i] = t === 's' ? ss[Number(v)] || '' : t === 'inlineStr' ? text(c) : v;
        });
        return Array.from(row, (x) => x || '');
    });
}
/* ================= SCHOOL LOCATIONS (Google Maps → geofence centre) ================= */
// Coordinates from a full Google Maps link or a plain "lat, lng". The place pin (!3d…!4d…) wins over the map centre (@lat,lng).
function parseLatLng(raw) {
    let s = raw.trim();
    try {
        s = decodeURIComponent(s);
    }
    catch (e) { /* keep raw */ }
    const n = '(-?\\d{1,3}\\.\\d+)';
    const m = s.match(new RegExp(`!3d${n}!4d${n}`)) || s.match(new RegExp(`[?&](?:q|query|ll|destination|center)=${n},\\s*${n}`))
        || s.match(new RegExp(`@${n},${n}`)) || s.match(new RegExp(`^${n}\\s*,\\s*${n}$`));
    if (!m)
        return null;
    const lat = Number(m[1]), lng = Number(m[2]);
    return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null;
}
// Google Maps embed needs no API key. Inside a closed <details>, loading="lazy" means it loads only when opened.
const mapEmbed = (s) => `<iframe class="map" loading="lazy" title="Map of ${esc(s.name)}" src="https://maps.google.com/maps?q=${s.lat},${s.lng}&z=17&output=embed"></iframe>`;
const mapsHref = (s) => `https://www.google.com/maps/search/?api=1&query=${s.lat},${s.lng}`;
function schoolLocations(schools) {
    return `<div class="card list">${schools.map((s) => `<details class="loc"><summary class="row-item tap"><span class="row-ic">${ic('pin', 18)}</span>
      <span class="row-main"><b>${esc(s.name)}</b><small>${s.lat != null ? `${s.lat.toFixed(5)}, ${s.lng.toFixed(5)}` : 'Geofence not set — teachers cannot check in'}</small></span>
      <span class="row-end">${s.lat != null ? badge('Set', 'green') : badge('Not set', 'red')}</span></summary>
      <div class="loc-body">${s.lat != null ? mapEmbed(s) + `<a class="btn ghost sm" href="${mapsHref(s)}" target="_blank" rel="noopener">${ic('link', 16)}Open in Google Maps</a>` : ''}
        ${s.mapLink ? `<p class="hint">Link from the school sheet: <a href="${esc(s.mapLink)}" target="_blank" rel="noopener">open it</a>, then copy the full address-bar link (or long-press the pin to copy its coordinates) and paste below.</p>` : ''}
        <label class="field-l" for="loc_${s.id}">Google Maps link or coordinates</label><input id="loc_${s.id}" placeholder="https://www.google.com/maps/place/… or 19.0760, 72.8777">
        <p class="err" id="loc_${s.id}Err" role="alert"></p>
        <div class="btn-row"><button class="btn sm" onclick="setSchoolLink('${s.id}')">${ic('check', 16)}Save location</button>
          <button class="btn ghost sm" onclick="setSchoolHere('${s.id}')">${ic('pin', 16)}Use my current location</button></div></div></details>`).join('')}</div>`;
}
function setSchoolLink(id) {
    const v = $('loc_' + id).value;
    const p = parseLatLng(v);
    if (!p) {
        setErr(`loc_${id}Err`, /goo\.gl|maps\.app/.test(v) ? 'Short links can’t be read here — open it in Google Maps and copy the full link from the address bar.' : 'Paste a Google Maps link with a pin, or coordinates like 19.0760, 72.8777.');
        return;
    }
    STORE.setSchoolLoc(id, p.lat, p.lng);
    flash('ok', `${schoolName(id)}: geofence set (${CONFIG.geofenceMeters} m).`);
    render();
}
async function setSchoolHere(id) {
    try {
        const p = await getPos();
        STORE.setSchoolLoc(id, p.lat, p.lng);
        flash('ok', `${schoolName(id)}: geofence set to where you are (±${Math.round(p.acc)} m).`);
        render();
    }
    catch (e) {
        flash('err', e.message);
    }
}
/* ================= OPERATIONS: component request fulfilment ================= */
// Fulfilment KPI. ponytail: SLA = CONFIG.opsSlaDays calendar days from request to fulfilment; tune with Robobox.
// Open past its expected date (or the ops target when no date is set yet).
const reqOverdue = (r) => reqStatus(r) !== 'Fulfilled' && !!r.createdAt && (r.eta || addDays(r.createdAt.slice(0, 10), CONFIG.opsSlaDays)) < todayStr();
function opsKpi(rs) {
    const today = todayStr();
    const placed = (r) => (r.createdAt || '').slice(0, 10);
    const done = rs.filter((r) => r.fulfilledAt && r.createdAt);
    const turn = done.map((r) => dayDiff(placed(r), r.fulfilledAt.slice(0, 10)));
    const withEta = done.filter((r) => r.eta);
    const open = rs.filter((r) => reqStatus(r) !== 'Fulfilled' && r.createdAt);
    const pct = (a, b) => b ? Math.round((100 * a) / b) : null;
    return {
        avgDays: turn.length ? turn.reduce((a, b) => a + b, 0) / turn.length : null,
        slaPct: pct(turn.filter((d) => d <= CONFIG.opsSlaDays).length, turn.length),
        etaPct: pct(withEta.filter((r) => r.fulfilledAt.slice(0, 10) <= r.eta).length, withEta.length),
        open: open.length,
        overdue: open.filter(reqOverdue).length,
    };
}
function opsKpiCards(onOverdue = '') {
    const k = opsKpi(forOps(STORE.get('requests')));
    return `<div class="kpis">${kpi('Avg time to fulfil', k.avgDays == null ? '—' : k.avgDays.toFixed(1) + ' days', 'clock')}
    ${kpi(`Within ${CONFIG.opsSlaDays}-day target`, k.slaPct == null ? '—' : k.slaPct + '%', 'target', k.slaPct != null && k.slaPct < 80 ? 'amber' : '')}
    ${kpi('Expected dates kept', k.etaPct == null ? '—' : k.etaPct + '%', 'check')}
    ${onOverdue && k.overdue ? kpiBtn('Open · overdue', `${k.open} · ${k.overdue}`, 'package', onOverdue) : kpi('Open · overdue', `${k.open} · ${k.overdue}`, 'package', k.overdue ? 'amber' : '')}</div>`;
}
let OPF = 'Submitted';
function setOPF(k) { OPF = k; render(); }
function opsRequests(u) {
    const all = forOps(STORE.get('requests')).sort((a, b) => (b.createdAt || b.id || '').localeCompare(a.createdAt || a.id || ''));
    const open = all.filter((r) => reqStatus(r) !== 'Fulfilled').length;
    const today = todayStr();
    const list = OPF === 'All' ? all : all.filter((r) => reqStatus(r) === OPF);
    const chip = (k, label) => `<button class="chip${OPF === k ? ' on' : ''}" aria-pressed="${OPF === k}" onclick="setOPF('${k}')">${label} <span>${k === 'All' ? all.length : all.filter((r) => reqStatus(r) === k).length}</span></button>`;
    return pageHead('Component requests', 'Confirm an expected date, then mark it fulfilled.', `<button class="btn ghost sm" onclick="dlRequests()">${ic('download', 16)}Excel (${open})</button><button class="btn ghost sm" onclick="openPage('kits')">${ic('package', 16)}Projects</button>`) +
        (() => {
            const k = opsKpi(all);
            return glance([['Overdue', `${k.overdue}<small>/${k.open} open</small>`, undefined, k.overdue ? 'red' : ''],
                ['Avg days to fulfil', k.avgDays == null ? '—' : k.avgDays.toFixed(1)], [`Within ${CONFIG.opsSlaDays} days`, k.slaPct == null ? '—' : k.slaPct + '%'], ['Expected dates kept', k.etaPct == null ? '—' : k.etaPct + '%']]);
        })() +
        `
    <div class="chips">${chip('Submitted', 'New')}${chip('In progress', 'In progress')}${chip('Fulfilled', 'Fulfilled')}${chip('All', 'All')}</div>
    ${list.length ? list.map((r) => {
            const st = reqStatus(r);
            const placed = (r.createdAt || '').slice(0, 10);
            const due = r.eta || (placed ? addDays(placed, CONFIG.opsSlaDays) : '');
            const teacher = STORE.teacher(r.teacher);
            return `<section class="card req">
        <div class="req-head"><span class="avatar">${initials(r.teacher)}</span><span class="row-main"><b>${esc(r.teacher)}</b><small>${esc(r.ref || 'Request')}${placed ? ' · placed ' + fmtD(placed) : ''}${r.school ? ' · ' + esc(schoolName(r.school)) : ''}${teacher ? ' · ' + esc(teacher.mod) : ''}</small></span>${badge(st, reqTone(st))}</div>
        <p class="req-proj">${ic('package', 16)}${esc(kitLabel(r.project))}</p>
        <table class="tbl lines"><thead><tr><th>Component</th><th class="num">Qty</th></tr></thead><tbody>${reqLines(r).map((l) => `<tr><td>${esc(l.component)}</td><td class="num">${l.qty}</td></tr>`).join('')}</tbody></table>
        ${r.note ? `<p class="req-note">“${esc(r.note)}”</p>` : ''}
        ${st === 'Fulfilled' ? `<p class="req-note">${ic('check', 16)} Fulfilled ${fmtD(r.fulfilledAt)}${placed && r.fulfilledAt ? ' · ' + plural(dayDiff(placed, r.fulfilledAt.slice(0, 10)), 'day') + ' after it was placed' : ''}${r.eta && r.fulfilledAt ? (r.fulfilledAt.slice(0, 10) <= r.eta ? ' · on the promised date' : ' · after the promised date') : ''}</p>`
                : `${due && due < today ? `<p class="err">Overdue — ${r.eta ? 'expected ' + fmtD(r.eta) : `${CONFIG.opsSlaDays}-day target passed`}</p>` : ''}
        <div class="grid2"><div><label class="field-l" for="eta_${r.id}">Expected by</label><input type="date" id="eta_${r.id}" value="${r.eta || ''}" min="${placed || today}"></div>
          <div><label class="field-l" for="on_${r.id}">Note to teacher</label><input id="on_${r.id}" value="${esc(r.opsNote || '')}" placeholder="Optional"></div></div>
        <p class="err" id="eta_${r.id}Err" role="alert"></p>
        <div class="btn-row"><button class="btn ghost" onclick="setEta('${r.id}')">${ic('calendar', 16)}${r.eta ? 'Update date' : 'Confirm date'}</button><button class="btn" onclick="fulfil('${r.id}')">${ic('check', 16)}Mark fulfilled</button></div>`}
      </section>`;
        }).join('') : `<div class="card">${empty('package', OPF === 'Submitted' ? 'No new requests' : 'Nothing here', 'Teacher requests appear here as they come in.')}</div>`}`;
}
function setEta(id) {
    const eta = $('eta_' + id).value;
    if (!eta) {
        setErr('eta_' + id + 'Err', 'Pick the expected date.');
        return;
    }
    STORE.update('requests', id, { eta, opsNote: $('on_' + id).value.trim(), status: 'In progress' });
    const r = STORE.get('requests').find((x) => x.id === id);
    if (r)
        notify(['teacher:' + r.teacher], `${r.ref || 'Request'}: expected by ${fmtD(eta)}`, $('on_' + id).value.trim());
    flash('ok', `Expected date ${fmtD(eta)} shared with the teacher.`);
    render();
}
function fulfil(id) { STORE.update('requests', id, { fulfilledAt: new Date().toISOString(), status: 'Fulfilled' }); const r = STORE.get('requests').find((x) => x.id === id); if (r)
    notify(['teacher:' + r.teacher], `${r.ref || 'Request'} fulfilled`, 'Your components are ready.'); flash('ok', 'Marked fulfilled — the teacher can see it.'); render(); }
function dlRequests() {
    const reqs = forOps(STORE.get('requests')).filter((r) => reqStatus(r) !== 'Fulfilled');
    if (!reqs.length) {
        flash('warn', 'No open requests to download.');
        return;
    }
    const rows = [['Ref', 'Placed', 'Teacher', 'School', 'Coordinator', 'Project', 'Component', 'Quantity', 'Expected by', 'Note']];
    reqs.forEach((r) => reqLines(r).forEach((l) => { var _a; return rows.push([r.ref || '', (r.createdAt || '').slice(0, 10), r.teacher, schoolName(r.school), ((_a = STORE.teacher(r.teacher)) === null || _a === void 0 ? void 0 : _a.mod) || '', kitLabel(r.project), l.component, l.qty, r.eta || '', r.note]); }));
    downloadXLSX(`robobox-component-requests-open-${todayStr()}.xlsx`, rows, 'Open requests');
}
// School events in the next two weeks, for the coordinator's and leadership's main screens.
function eventsCard(u, title) {
    const today = todayStr(), until = addDays(today, 14);
    const evs = eventsFor(u).filter((e) => evEnd(e) >= today && e.date <= until).sort((a, b) => a.date.localeCompare(b.date));
    return evs.length ? `<h2 class="section-title">${title}</h2><div class="card list">${evs.slice(0, 6).map((e) => eventRow(u, e)).join('')}</div>` : '';
}
/* ================= COORDINATOR ================= */
function mTeachers(u) {
    const ts = teachersOfMod(u.name);
    const names = ts.map((t) => t.name);
    const today = todayStr();
    const reqs = pendingReqsCard(u, names);
    const away = STORE.get('leaves').filter((l) => names.includes(l.teacher) && l.status === 'Approved' && l.to >= today).sort((a, b) => a.from.localeCompare(b.from));
    const pending = STORE.get('leaves').filter((l) => names.includes(l.teacher) && l.status === 'Pending');
    const leaveCard = (away.length || pending.length) ? `<section class="card">
      <div class="card-head"><b>${ic('calx', 18)} Teachers on leave</b><span class="muted">${away.filter((l) => leaveCovers(l, today)).length} today</span></div>
      ${away.map((l) => `<div class="row-item compact"><span class="avatar">${initials(l.teacher)}</span><span class="row-main"><b>${esc(l.teacher)}</b><small>${esc(l.type)} · ${fmtD(l.from)}${l.to !== l.from ? '–' + fmtD(l.to) : ''}</small></span><span class="row-end">${leaveCovers(l, today) ? badge('On leave today', 'amber') : badge('Upcoming', 'neutral')}</span></div>`).join('')}
      ${pending.length ? `<p class="hint">${pending.length} awaiting approval from Parth or Manish: ${pending.map((l) => esc(l.teacher)).join(', ')}.</p>` : ''}
    </section>` : '';
    const month = todayStr().slice(0, 7), prev = prevMonth(month);
    const vs = visitStats(u.name);
    const pv = visitStats(u.name, prev);
    const visitDue = (prev >= CONFIG.visitsFrom && pv.target > 0 && pv.done < pv.target && !reasonFor(u.name, prev)) || (todayStr() === lastDayOf(month) && vs.done < vs.target && !reasonFor(u.name, month));
    const sOpen = STORE.get('feedback').filter((f) => f.safety && !f.safetyFix && names.includes(f.teacher)).sort((a, b) => b.date.localeCompare(a.date));
    const needs = (sOpen.length ? todoList(sOpen.map((f) => ({ icon: 'alert', tone: 'err', title: `Safety concern · ${esc(f.teacher)}`, sub: `${esc(schoolLabel(schoolName(f.school)))} · ${fmtD(f.date)}${f.note ? ` · “${esc(f.note)}”` : ''}`, fn: `openTeacher('${esc(f.teacher)}')`, end: '<span class="link-btn">Resolve</span>' })), 'Needs you') : '')
        + (visitDue ? visitTargetCard(u) : '') + reconCard(u) + timingsCard(u) + carryCard(u);
    const nIn = names.filter((n) => teacherAtt(n).some((a) => a.date === today && a.inTime)).length;
    const openReqs = STORE.get('requests').filter((r) => names.includes(r.teacher) && !r.fulfilledAt && r.status !== 'Fulfilled' && !(r.special && r.status === 'Rejected')).length;
    return pageHead('My teachers', `${ts.length} teachers · ${schoolsOfMod(u.name).length} schools`, `<button class="btn ghost sm" onclick="openAddMember()">${ic('plus', 16)}Add teacher</button><button class="btn ghost sm" onclick="openAssign()">${ic('pin', 16)}School change</button>`) +
        (needs ? (sOpen.length ? needs : `<h2 class="section-title">Needs you</h2>${needs}`) : todoList([])) +
        glance([['Signed in today', `${nIn}<small>/${names.length}</small>`, "TRK='in';openFold('sign','render()')"], ['Not signed in', notInToday(names).length, "TRK='notin';openFold('sign','render()')", notInToday(names).length ? 'amber' : ''],
            ['Schools visited', `${vs.done}<small>/${vs.target}</small>`, "openFold('visits')"], ['Open requests', openReqs, "openFold('reqs')"]]) +
        coverTodayCard(u, names) +
        `<h2 class="section-title">Your teachers</h2>` + searchBox('tList', 'Search teachers') +
        `<div class="card list" id="tList">${ts.map((t) => {
            const rag = teacherRag(t.name);
            const lv = leaveOn(t.name);
            return `<button class="row-item tap" data-q="${esc(t.name.toLowerCase())}" onclick="openTeacher('${esc(t.name)}')">${face('teacher', t.name)}
        <span class="row-main"><b>${esc(t.name)}</b><small>${esc(schoolsOfTeacher(t).map((s) => schoolLabel(s.name)).join(', '))}${avgLate(t.name) ? ` · avg delay ${avgLate(t.name)} min` : ''}</small></span>
        <span class="row-end">${lv ? badge('On leave', 'amber') : ''}${overdueWeeks(t.name).length ? badge('Plan not updated', 'red') : ''}${rag.avg != null ? `<span class="score">${rag.avg.toFixed(1)}</span>` : ''}${ragPill(rag.key)}${ic('chevR', 18)}</span></button>`;
        }).join('')}</div>` +
        fold('sign', 'Sign-ins', trackerCard(names, 'Sign-in tracker'), '', 'clock') +
        fold('visits', 'School visits', visitDue ? '' : visitTargetCard(u), `${vs.done} of ${vs.target}`, 'pin') +
        fold('reqs', 'Component requests', reqs, String(openReqs), 'package') +
        fold('leave', 'Leave', leaveCard, '', 'calx') +
        fold('plan', 'Lesson plan', complianceCard(names) + progressCard(names), '', 'book') +
        fold('soon', 'Coming up', eventsCard(u, 'School events · next 2 weeks') + birthdayCard(u, 30), '', 'calendar') +
        fold('dl', 'Reports & downloads', `<button class="btn ghost block" onclick="reportCoordTeachers('${esc(u.name)}')">${ic('download', 18)}All my teachers (Excel)</button>` + scoresDl(names) + reportCard(u), '', 'download');
}
// Cover happening today that involves a coordinator's teachers or schools.
function coverTodayCard(u, names) {
    const xs = STORE.get('assignments').filter((x) => { var _a; return x.from <= todayStr() && todayStr() <= x.to && (x.teachers.some((n) => names.includes(n)) || ((_a = STORE.school(x.school)) === null || _a === void 0 ? void 0 : _a.mod) === u.name); });
    return xs.length ? `<h2 class="section-title">School changes today</h2><div class="card list">${xs.map((x) => coverRow(x, false)).join('')}</div>` : '';
}
// Performance block (KPIs + visit history with action plans). Coordinators and leadership only —
// The whole review, point by point: every rating, the must-haves, the coordinator's judgement and notes.
function reviewPoints(f) {
    const rv = (v) => v == null || v === '' ? '—' : v === 'na' ? 'N/A' : String(v);
    const tone = (v) => typeof v === 'number' ? (v >= 4 ? 'g' : v >= 3 ? 'a' : 'r') : '';
    return `<details class="points"${f.safety ? " open" : ""}><summary>${ic('clipboard', 16)}See every point</summary>
    ${CONFIG.pillars.map((p) => `<p class="pt-head">${esc(p.name)}</p>${p.q.map((q) => `<div class="pt"><span>${esc(q[1])}</span><b class="${tone(f.ratings[q[0]])}">${rv(f.ratings[q[0]])}</b></div>`).join('')}`).join('')}
    <p class="pt-head">Must-haves</p>${CONFIG.critical.map((c) => `<div class="pt"><span>${esc(c[1])}</span><b class="${f.critical[c[0]] === 'No' ? 'r' : f.critical[c[0]] === 'Yes' ? 'g' : ''}">${rv(f.critical[c[0]])}</b></div>`).join('')}
    <p class="pt-head">Judgement</p>
    <div class="pt"><span>Can teach independently?</span><b>${esc(f.judgement.independence || '—')}</b></div>
    <div class="pt"><span>Area to improve</span><b>${esc(f.judgement.improvement || '—')}</b></div>
    <div class="pt"><span>Action</span><b>${esc(f.judgement.action || '—')}</b></div>
    ${f.students ? `<div class="pt"><span>Students in class</span><b>${f.students}</b></div>` : ''}${f.safety ? `<div class="pt"><span>Safety concern</span><b class="${f.safetyFix ? 'g' : 'r'}">${f.safetyFix ? 'Resolved' : 'Flagged'}</b></div>${f.safetyFix ? `<p class="pt-note"><b>Resolved by ${esc(f.safetyFix.by)} · ${fmtD(f.safetyFix.at.slice(0, 10))}</b> ${esc(f.safetyFix.note)}</p>` : ''}` : ''}
    ${f.note ? `<p class="pt-note"><b>Observation</b> ${esc(f.note)}</p>` : ''}</details>`;
}
// teachers never see scores.
function perfInner(name) {
    var _a, _b;
    const fb = teacherFeedback(name).slice().reverse(); // oldest first
    const scored = fb.filter((f) => f.score != null);
    const first = (_a = scored[0]) === null || _a === void 0 ? void 0 : _a.score;
    const last = (_b = scored[scored.length - 1]) === null || _b === void 0 ? void 0 : _b.score;
    const trend = (first != null && last != null && scored.length > 1)
        ? (last > first + 0.1 ? `<span class="trend up">${ic('up', 16)}Improving</span>` : last < first - 0.1 ? `<span class="trend down">${ic('down', 16)}Declining</span>` : '<span class="trend">Steady</span>')
        : '<span class="trend">Needs 2+ visits</span>';
    let prev = null;
    const rows = fb.map((f) => {
        const s = f.score;
        const delta = (s != null && prev != null) ? s - prev : null;
        if (s != null)
            prev = s;
        const dstr = delta == null ? '' : delta > 0.05 ? `<span class="delta up">+${delta.toFixed(1)}</span>` : delta < -0.05 ? `<span class="delta down">−${Math.abs(delta).toFixed(1)}</span>` : '<span class="delta">±0</span>';
        return `<div class="visit">
      <div class="visit-top"><span class="row-main"><b>${fmtD(f.date)} · ${esc(schoolName(f.school))}</b><small>${esc(f.judgement.improvement)} · by ${esc(f.mod)}</small>${f.inAt ? `<small class="geo-ok">${ic('pin', 13)}Checked in at ${fmtT(f.inAt)} · ${f.inDist} m from the school</small>` : ''}</span>
        <span class="row-end"><span class="score">${s != null ? s.toFixed(1) : '—'}</span>${dstr}${ragPill(f.rag)}</span></div>
      <div class="bar"><span style="width:${s != null ? Math.round((s / 5) * 100) : 0}%;background:var(--${f.rag})"></span></div>
      ${f.grade || f.module ? `<p class="visit-what">${esc(f.grade)}${f.grade && f.module ? ' · ' : ''}${esc(f.module)}</p>` : ''}
      <div class="pillars">${CONFIG.pillars.map((p) => { const v = pillarAvg(f, p.id); return `<span class="pillar ${v == null ? '' : v >= 4 ? 'g' : v >= 3 ? 'a' : 'r'}"><b>${v == null ? '—' : v.toFixed(1)}</b>${esc(p.name)}</span>`; }).join('')}</div>
      ${f.actionPlan ? `<div class="plan">${ic('target', 16)}<div><b>Action plan</b><p>${esc(f.actionPlan)}</p>${f.nextVisit ? `<small>Next visit: ${fmtLong(f.nextVisit)}</small>` : ''}</div></div>` : ''}
      ${reviewPoints(f)}
    </div>`;
    }).reverse().join(''); // newest visit first
    return `${glance([['Trend', `<span class="g-trend">${trend}</span>`], ['Avg score', scored.length ? (scored.reduce((a, b) => a + b.score, 0) / scored.length).toFixed(1) : '—'],
        ['Delay this week', avgLateWindow(name, 'week') + '<small> min</small>'], ['Delay this month', avgLateWindow(name, 'month') + '<small> min</small>']])}
    ${hoursKpis(name, todayStr().slice(0, 7))}
    <h2 class="section-title">Visit history · newest first</h2>
    <div class="card">${fb.length ? rows : empty('pin', 'No visits yet', 'Scores and action plans appear after a classroom visit.')}</div>`;
}
/* ---- visit scores: a heading's score = average of its points (N/A left out) ---- */
function pillarAvg(f, id) {
    const p = CONFIG.pillars.find((x) => x.id === id);
    const vs = (p ? p.q : []).map((q) => f.ratings[q[0]]).filter((v) => typeof v === 'number');
    return vs.length ? vs.reduce((a, b) => a + b, 0) / vs.length : null;
}
// Date-filtered scores download. One teacher (teacher page) or a group (coordinator: hers · leadership: all).
let SC_NAMES = [];
function scoresDl(names, one) {
    SC_NAMES = names;
    return `<section class="card"><h3 class="card-title">${one ? `Download ${esc(one)}'s visit scores` : 'Download visit scores'}</h3>
    <p class="hint" style="margin-top:0">Excel with every heading and every point under it, visit by visit. Leave the dates empty for all visits.</p>
    <div class="grid2"><div><label class="field-l" for="scFrom">From</label><input type="date" id="scFrom"></div><div><label class="field-l" for="scTo">To</label><input type="date" id="scTo" max="${todayStr()}"></div></div>
    <p class="err" id="scErr" role="alert"></p>
    <button class="btn ghost block" onclick="dlScores()">${ic('download', 18)}Download scores (Excel)${one ? '' : ` — ${plural(names.length, 'teacher')}`}</button></section>`;
}
function dlScores() {
    const from = $('scFrom').value || '0000-01-01', to = $('scTo').value || '9999-12-31';
    if (to < from) {
        setErr('scErr', 'The end date must be on or after the start date.');
        return;
    }
    const fbs = STORE.get('feedback').filter((f) => SC_NAMES.includes(f.teacher) && f.date >= from && f.date <= to).sort((a, b) => a.teacher.localeCompare(b.teacher) || a.date.localeCompare(b.date));
    if (!fbs.length) {
        setErr('scErr', 'No visits in those dates.');
        return;
    }
    setErr('scErr', '');
    const P = CONFIG.pillars;
    const fx = (v) => v == null ? '' : Number(v.toFixed(2));
    const heads = [['Teacher', 'Date', 'Coordinator', 'School', 'Standards', 'Lesson / topic', 'Students', 'Overall score', 'Status', ...P.map((p) => p.name), 'Independent?', 'Improvement area', 'Action', 'Action plan', 'Next visit']];
    const every = [['Teacher', 'Date', 'Coordinator', 'School', ...P.flatMap((p) => [`${p.id} · ${p.name} (heading)`, ...p.q.map((q) => `${q[0]} · ${q[1]}`)]), ...CONFIG.critical.map((c) => `${c[0]} · ${c[1]}`)]];
    const avg = [['Teacher', 'Coordinator', 'Visits', 'Overall average', ...P.map((p) => p.name), 'First visit', 'Last visit']];
    fbs.forEach((f) => {
        heads.push([f.teacher, f.date, f.mod, schoolName(f.school), f.grade, f.module, f.students, fx(f.score), cap(f.rag), ...P.map((p) => fx(pillarAvg(f, p.id))), f.judgement.independence, f.judgement.improvement, f.judgement.action, f.actionPlan || '', f.nextVisit || '']);
        every.push([f.teacher, f.date, f.mod, schoolName(f.school), ...P.flatMap((p) => [fx(pillarAvg(f, p.id)), ...p.q.map((q) => { var _a; return (_a = f.ratings[q[0]]) !== null && _a !== void 0 ? _a : 'N/A'; })]), ...CONFIG.critical.map((c) => f.critical[c[0]] || '')]);
    });
    Array.from(new Set(fbs.map((f) => f.teacher))).forEach((n) => {
        var _a;
        const g = fbs.filter((f) => f.teacher === n);
        const mean = (xs) => { const v = xs.filter((x) => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
        avg.push([n, ((_a = STORE.teacher(n)) === null || _a === void 0 ? void 0 : _a.mod) || '', g.length, fx(mean(g.map((f) => f.score))), ...P.map((p) => fx(mean(g.map((f) => pillarAvg(f, p.id))))), g[0].date, g[g.length - 1].date]);
    });
    const tag = SC_NAMES.length === 1 ? SC_NAMES[0].replace(/\W+/g, '-').toLowerCase() : 'teachers';
    downloadBook(`robobox-visit-scores-${tag}-${from === '0000-01-01' ? 'all' : from}-to-${to === '9999-12-31' ? todayStr() : to}.xlsx`, [['Scores by heading', heads], ['Every parameter', every], ['Teacher averages', avg]]);
}
function teacherDetail(u, name) {
    const t = STORE.teacher(name);
    const lv = leaveOn(name);
    const tasks = STORE.get('tasks').filter((x) => x.teacher === name).slice().reverse();
    return backLink(u.role === 'mod' ? 'My teachers' : CSEL ? CSEL : SCH && SCH !== '*' ? schoolLabel(schoolName(SCH)) : TAB[u.role] === 'att' ? 'Attendance' : 'All teachers', 'closeTeacher()') +
        pageHead(esc(name), esc(schoolsOfTeacher(t).map((s) => s.name).join(', ')) + (u.role === 'ceo' ? ` · Coordinator ${esc(t.mod)}` : '')) +
        (lv ? `<div class="notice info">${ic('calx', 18)}<span>On approved ${esc(lv.type.toLowerCase())} leave until ${fmtD(lv.to)}.</span></div>` : '') +
        (coversOn(name).length ? `<div class="notice info">${ic('pin', 18)}<span>School change: at <b>${esc(coversOn(name).map((x) => schoolLabel(schoolName(x.school))).join(', '))}</b> today.</span></div>` : '') +
        safetyCard(u, name) + perfInner(name) + missCard(name, todayStr().slice(0, 7), false) + timingNow(name) + (u.role === 'mod' || canSeeProfiles(u) ? profileBlock(name) : '') + planHistory(name) +
        fold('tdl', 'Downloads', (u.role === 'mod' || isTop(u) ? `<button class="btn ghost block" onclick="reportTeacher('${esc(name)}')">${ic('download', 18)}${esc(name)}'s Excel — everything</button>` : '') + scoresDl([name], name), 'Excel', 'download') +
        (u.role === 'mod' ? `<h2 class="section-title">Tasks</h2>
      <section class="card"><label class="field-l" for="tkTitle">Assign a task</label><input id="tkTitle" placeholder="e.g. Submit Module 3 lesson plan">
        <div class="grid2"><div><label class="field-l" for="tkDue">Due</label><input id="tkDue" type="date" min="${todayStr()}"></div><div><label class="field-l" for="tkDetail">Detail</label><input id="tkDetail" placeholder="Optional"></div></div>
        <p class="err" id="tkTitleErr" role="alert"></p>
        <button class="btn block" onclick="addTask('${esc(name)}')">${ic('send', 18)}Send to ${esc(name)}</button></section>
      ${tasks.length ? `<div class="card list">${tasks.map((x) => taskRow(x, false)).join('')}</div>` : ''}` : '');
}
function addTask(teacher) {
    const u = SESSION.get();
    const title = $('tkTitle').value.trim();
    if (!title) {
        setErr('tkTitleErr', 'Give the task a title.');
        return;
    }
    STORE.add('tasks', { teacher, title, detail: $('tkDetail').value, due: $('tkDue').value, by: u.name, status: 'Assigned' });
    notify(['teacher:' + teacher], `New task from ${u.name}`, title);
    flash('ok', `Task sent to ${teacher}.`);
    render();
}
/* ---- visit + feedback form ---- */
let VISIT = null;
// The coordinator's latest check-in today, if any — reviews are written under it.
const checkinToday = (mod) => STORE.get('modCheckins').filter((c) => c.mod === mod && c.date === todayStr()).sort((a, b) => b.at.localeCompare(a.at))[0];
function mVisit(u) {
    const schools = schoolsOfMod(u.name);
    const ci = checkinToday(u.name);
    const todays = STORE.get('plans').filter((p) => p.mod === u.name && p.status === 'Planned' && p.date === todayStr());
    const evToday = eventsFor(u).filter((e) => eventOn(e, todayStr()));
    const inNow = !!ci && !ci.outAt;
    const pre = ci ? ci.school : (todays[0] || { school: '' }).school;
    return pageHead('School visit', `Check in when you reach the school and check out when you leave (within ${CONFIG.geofenceMeters} m). The review form opens after you've checked in.`) +
        (evToday.length ? `<div class="notice info">${ic('flag', 18)}<span>Today at your schools: ${evToday.map((e) => `<b>${esc(e.title || e.type)}</b> at ${esc(schoolName(e.school))}`).join(', ')}</span></div>` : '') +
        (todays.length ? `<div class="notice brand">${ic('calendar', 18)}<span>Planned today: <b>${todays.map((p) => esc(schoolName(p.school))).join(', ')}</b></span></div>` : '') +
        (ci ? `<section class="card checkin hero"><div class="checked"><span class="tick" aria-hidden="true"><span class="burst"></span>${ic('check', 26)}</span><div>
        <b>${ci.outAt ? 'Visit done at' : 'Checked in at'} ${esc(schoolName(ci.school))}</b><small>${fmtLong(ci.date)} · reached at ${fmtT(ci.at)}${ci.outAt ? ` · left at ${fmtT(ci.outAt)} · ${stayText(ci)} at the school` : ` · ${ci.dist} m from the school`}</small></div></div>
        ${ci.outAt ? '' : `<button class="btn block cta" onclick="startReview('${ci.id}')">${ic('clipboard', 18)}Review a teacher here</button>`}</section>` : '') +
        `<section class="card"><h3 class="card-title">${inNow ? 'Leaving the school?' : ci ? 'Next school' : 'Check in at a school'}</h3>
      <label class="field-l" for="vSchool">School</label>
      <select id="vSchool" onchange="drawFence();locateMe(false)"${inNow ? ' disabled' : ''}>${schools.map((s) => `<option value="${s.id}"${s.id === pre ? ' selected' : ''}>${esc(s.name)}</option>`).join('')}</select>
      ${fenceBox('vSchool')}
      ${inNow ? `<button class="btn block dark" onclick="checkOutSchool('${ci.id}')">${ic('logout', 18)}Check out of ${esc(schoolLabel(schoolName(ci.school)))}</button>`
            : `<button class="btn block cta" onclick="checkInSchool()">${ic('login', 18)}Check in at this school</button>`}
    </section>
    ${fold('nv', "Couldn't visit a school?", notVisitedCard(u), '', 'alert')}
    ${fold('locs', 'School locations', `<p class="hint">Check-ins work only within ${CONFIG.geofenceMeters} m of these points. Paste the school's Google Maps link, or stand at the gate and use your location.</p>${schoolLocations(schools)}`, `${schools.filter((s) => s.lat != null).length} of ${schools.length} set`, 'pin')}
    <h2 class="section-title">Recent check-ins</h2>
    <div class="card list">${STORE.get('modCheckins').filter((c) => c.mod === u.name).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 6).map(checkinRow).join('') || empty('pin', 'No check-ins yet', 'Each school you check in at appears here with the time you reached it.')}</div>
    <h2 class="section-title">Recent reviews</h2>
    <div class="card list">${STORE.get('feedback').filter((f) => f.mod === u.name).slice(-8).reverse().map(visitRow).join('') || empty('clipboard', 'No reviews yet', 'Reviews you submit appear here.')}</div>`;
}
const checkinRow = (c) => `<div class="row-item">${dateChip(c.date)}<span class="row-main"><b>${esc(schoolName(c.school))}</b><small>Reached at ${fmtT(c.at)}${c.outAt ? ` · left at ${fmtT(c.outAt)} (${stayText(c)})` : c.date === todayStr() ? ' · not checked out yet' : ' · no check-out'}${STORE.get('feedback').some((f) => f.mod === c.mod && f.school === c.school && f.date === c.date) ? ` · ${plural(STORE.get('feedback').filter((f) => f.mod === c.mod && f.school === c.school && f.date === c.date).length, 'review')}` : ''}</small></span></div>`;
function visitRow(f) {
    return `<button class="row-item tap" onclick="openTeacherTab('${esc(f.teacher)}')"><span class="avatar">${initials(f.teacher)}</span>
    <span class="row-main"><b>${esc(f.teacher)}</b><small>${esc(schoolName(f.school))} · ${fmtD(f.date)}${f.nextVisit ? ' · next ' + fmtD(f.nextVisit) : ''}</small></span>
    <span class="row-end"><span class="score">${f.score != null ? f.score.toFixed(1) : '—'}</span>${ragPill(f.rag)}</span></button>`;
}
function openTeacherTab(name) { const u = SESSION.get(); TAB[u.role] = 'teachers'; openTeacher(name); }
const stayMins = (c) => c.outAt ? Math.max(0, Math.round((new Date(c.outAt).getTime() - new Date(c.at).getTime()) / 60000)) : null;
const stayText = (c) => { const m = stayMins(c); return m == null ? '' : m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };
// Leaving the school: geofenced like the check-in, it records when she left.
async function checkOutSchool(id) {
    const c = STORE.get('modCheckins').find((x) => x.id === id);
    const school = c && STORE.school(c.school);
    if (!c || !school || c.outAt)
        return;
    flash('warn', `Checking you're at ${school.name}…`);
    try {
        const g = await atSchool(school);
        if (!g) {
            flash('warn', 'Cancelled.');
            return;
        }
        if (!g.ok) {
            flash('err', `You are ${Math.round(g.dist)} m from ${school.name} — check out within ${fenceM(school)} m of the school.`);
            return;
        }
        STORE.update('modCheckins', id, { outAt: new Date().toISOString(), outDist: Math.round(g.dist) });
        VISIT = null;
        flash('ok', `Checked out of ${school.name} · ${stayText(STORE.get('modCheckins').find((x) => x.id === id))} at the school.`);
        render();
        window.scrollTo(0, 0);
    }
    catch (e) {
        flash('err', e.message);
    }
}
async function checkInSchool() {
    const u = SESSION.get();
    const school = STORE.school($('vSchool').value);
    flash('warn', `Checking you're at ${school.name}…`);
    try {
        const g = await atSchool(school);
        if (!g) {
            flash('warn', 'Cancelled.');
            return;
        }
        if (!g.ok) {
            flash('err', `You are ${Math.round(g.dist)} m from ${school.name} — check in within ${fenceM(school)} m of the school.`);
            return;
        }
        const c = STORE.add('modCheckins', { mod: u.name, school: school.id, date: todayStr(), at: new Date().toISOString(), dist: Math.round(g.dist) });
        flash('ok', `Checked in at ${school.name} · ${fmtT(c.at)}.`);
        startReview(c.id);
    }
    catch (e) {
        flash('err', e.message);
    }
}
function startReview(checkinId) {
    const c = STORE.get('modCheckins').find((x) => x.id === checkinId);
    if (!c || c.date !== todayStr()) {
        render();
        return;
    }
    VISIT = { school: c.school, teacher: null, ratings: {}, critical: {}, judgement: {}, step: 'pickTeacher', inAt: c.at, inDist: c.dist };
    render();
    window.scrollTo(0, 0);
}
function mForm() {
    const v = VISIT;
    const school = STORE.school(v.school);
    if (v.step === 'pickTeacher') {
        const u = SESSION.get();
        const done = (n) => STORE.get('feedback').filter((f) => f.mod === u.name && f.teacher === n && f.school === v.school && f.date === todayStr());
        return backLink('Visit', 'cancelVisit()') + pageHead(esc(school.name), `Checked in at ${fmtT(v.inAt)} — pick the teacher you observed. Write one review per class you watch; pick the same teacher again for the next one.`) +
            `<div class="card list">${teachersAtSchool(school.id).map((t) => `<button class="row-item tap" onclick="pickVisitTeacher('${esc(t.name)}')"><span class="avatar">${initials(t.name)}</span><span class="row-main"><b>${esc(t.name)}</b>${done(t.name).length ? `<small>${plural(done(t.name).length, 'review')} today · ${esc(done(t.name).map((f) => f.grade + ' · ' + f.module).join(' | '))}</small>` : ''}</span><span class="row-end">${done(t.name).length ? badge('Reviewed', 'green') : ''}${leaveOn(t.name) ? badge('On leave', 'amber') : ''}${ic('chevR', 18)}</span></button>`).join('')}</div>
      <button class="btn ghost block" onclick="cancelVisit()">Back to Visit</button>`;
    }
    const rq = (id, label) => `<div class="q"><div class="qt">${esc(label)}</div>
    <div class="rate" role="group" aria-label="${esc(label)}">${CONFIG.ratingScale.map((r) => `<button title="${r.label}" aria-label="${r.v} — ${r.label}" onclick="setRate(this,'${id}',${r.v})">${r.v}</button>`).join('')}<button class="na" onclick="setRate(this,'${id}','na')">N/A</button></div></div>`;
    const cq = (id, label, opts) => `<div class="q"><div class="qt">${esc(label)}</div>
    <div class="rate" role="group" aria-label="${esc(label)}">${opts.map((o) => { const cls = o === 'Yes' ? 'yes' : o === 'No' ? 'no' : ''; return `<button class="${cls}${v.critical[id] === o ? ' on' : ''}" onclick="setCritical(this,'${id}','${o}')">${o}</button>`; }).join('')}</div></div>`;
    const today = todayStr();
    return backLink('Teachers', 'backToPickTeacher()') + pageHead('Visit feedback', `${esc(v.teacher)} · ${esc(school.name)} · ${fmtD(today)}`) +
        `<section class="card">
      <span class="field-l">Standards observed <span class="req-tag">Pick all that apply</span></span><div class="picks">${MEMBER_GRADES.map((g) => { var _a; return pick('vGrade', g, g, (((_a = STORE.teacher(v.teacher)) === null || _a === void 0 ? void 0 : _a.grades) || []).length === 1 && STORE.teacher(v.teacher).grades[0] === g); }).join('')}</div><p class="err" id="vGradeErr" role="alert"></p>
      <label class="field-l" for="vMod">Module <span class="muted">(optional)</span></label><select id="vMod"><option value="">Not tied to a module</option>${visitModules().map((x) => `<option>${esc(x)}</option>`).join('')}</select>
      <label class="field-l" for="vTopic">Lesson or topic observed <span class="muted">(optional)</span></label><input id="vTopic" placeholder="Anything — e.g. Line follower assembly, revision, a school project">
      <label class="field-l" for="vStudents">Students present</label><input id="vStudents" type="number" inputmode="numeric" min="0" value="0"></section>
    <div class="rag-sticky"><span><b>Auto status</b><small>Calculated from your ratings — not set manually</small></span><span id="ragLive">${ragLiveHtml(v)}</span></div>
    ${CONFIG.pillars.map((p) => `<h2 class="section-title">${p.id} · ${p.name}</h2><section class="card">${p.q.map((q) => rq(q[0], q[0] + '. ' + q[1])).join('')}</section>`).join('')}
    <h2 class="section-title">Critical standards</h2><section class="card">${CONFIG.critical.map((c) => cq(c[0], c[0] + '. ' + c[1], c[2])).join('')}</section>
    <h2 class="section-title">Coordinator judgement</h2><section class="card">
      <label class="field-l" for="jInd">Comfortable with this teacher handling the class independently?</label><select id="jInd">${CONFIG.judgement.independence.map((o) => `<option>${o}</option>`).join('')}</select>
      <label class="field-l" for="jImp">Main improvement area</label><select id="jImp">${CONFIG.judgement.improvement.map((o) => `<option>${o}</option>`).join('')}</select>
      <label class="field-l" for="jAct">Action required</label><select id="jAct">${CONFIG.judgement.action.map((o) => `<option>${o}</option>`).join('')}</select>
      <label class="field-l" for="jNote">Observation / evidence</label><textarea id="jNote" rows="2" placeholder="One short example, especially for a 1 or 2"></textarea></section>
    <h2 class="section-title">Action plan & next visit</h2><section class="card">
      <label class="field-l" for="jPlan">Action plan for ${esc(v.teacher)} <span class="req-tag">Required</span></label>
      <textarea id="jPlan" rows="4" placeholder="What will the teacher work on before your next visit, and what support will you give?"></textarea>
      <p class="err" id="jPlanErr" role="alert"></p>
      <label class="field-l" for="jNext">Next visit date <span class="req-tag">Required</span></label>
      <div class="chips">${[[7, '+1 week'], [14, '+2 weeks'], [30, '+1 month']].map(([n, l]) => `<button class="chip" onclick="setNext(${n})">${l}</button>`).join('')}</div>
      <input id="jNext" type="hidden" value="">
      <div class="cal mini" id="ncBox">${nextCal()}</div>
      <p class="hint" id="jNextShow">Tap a date above. It's added to your calendar automatically.</p>
      <p class="err" id="jNextErr" role="alert"></p></section>
    <button class="btn block lg" onclick="submitVisit()">${ic('check', 18)}Submit feedback</button>`;
}
// Modules in this month's plan (the Excel plan and modules added in the app), for the optional pick on a visit.
function visitModules() {
    const m = todayStr().slice(0, 7);
    const rows = planRows();
    const cur = rows.filter((r) => r.m === m);
    return Array.from(new Set((cur.length ? cur : rows).map((r) => modName(r.module)))).sort();
}
function ragLiveHtml(v) {
    const hasInput = Object.values(v.ratings).some((x) => typeof x === 'number') || Object.values(v.critical).some((x) => x && x !== '');
    return hasInput ? ragPill(computeRag(v.ratings, v.critical)) : badge('Awaiting ratings');
}
function setNext(days) { ncPick(addDays(todayStr(), days)); }
function updateRagLive() { const el = document.getElementById('ragLive'); if (el && VISIT)
    el.innerHTML = ragLiveHtml(VISIT); }
function pickVisitTeacher(name) { NC = 0; VISIT.teacher = name; VISIT.step = 'form'; render(); window.scrollTo(0, 0); }
function backToPickTeacher() { VISIT.step = 'pickTeacher'; render(); }
function cancelVisit() { VISIT = null; render(); }
// Taps toggle in place (no re-render, so other fields aren't wiped) and refresh the live RAG.
function pickIn(btn) { btn.parentElement.querySelectorAll('button').forEach((b) => b.classList.remove('on')); btn.classList.add('on'); }
function setCritical(btn, id, value) { VISIT.critical[id] = value; pickIn(btn); updateRagLive(); }
function setRate(btn, id, v) { VISIT.ratings[id] = v; pickIn(btn); updateRagLive(); }
function submitVisit() {
    const u = SESSION.get();
    const v = VISIT;
    const today = todayStr();
    const actionPlan = $('jPlan').value.trim();
    const nextVisit = $('jNext').value;
    const grades = picked('vGrade');
    const topic = [$('vMod').value, $('vTopic').value.trim()].filter(Boolean).join(' · '); // module optional, plus any lesson or topic
    const planErr = actionPlan.length < 10 ? 'Write a short action plan — at least a sentence.' : '';
    const nextErr = !nextVisit ? 'Pick the next visit date.' : nextVisit <= today ? 'The next visit must be after today.' : '';
    setErr('vGradeErr', grades.length ? '' : 'Pick the standard(s) you observed.');
    setErr('jPlanErr', planErr);
    setErr('jNextErr', nextErr);
    if (!grades.length) {
        flash('err', 'Pick the standards you observed.');
        window.scrollTo(0, 0);
        return;
    }
    if (planErr || nextErr) {
        (planErr ? $('jPlan') : $('ncBox')).scrollIntoView({ block: 'center' });
        flash('err', 'Add the action plan and next visit date.');
        return;
    }
    const ratings = {};
    Object.entries(v.ratings).forEach(([k, val]) => { if (typeof val === 'number')
        ratings[k] = val; });
    const safety = v.critical['N9'] === 'Yes';
    const fb = {
        mod: u.name, teacher: v.teacher, school: v.school, date: today,
        grade: grades.join(', '), module: topic, grades, ...(topic ? { modules: [topic] } : {}), students: +$('vStudents').value || 0,
        ratings, critical: v.critical,
        judgement: { independence: $('jInd').value, improvement: $('jImp').value, action: $('jAct').value },
        rag: computeRag(v.ratings, v.critical), note: $('jNote').value, safety, score: null, actionPlan, nextVisit,
        inAt: v.inAt, inDist: v.inDist,
    };
    fb.score = visitScore(fb);
    STORE.add('feedback', fb);
    // Close today's planned visit to this school, and put the follow-up on the calendar.
    const plan = STORE.get('plans').find((p) => p.mod === u.name && p.school === fb.school && p.date === today && p.status === 'Planned');
    if (plan)
        STORE.update('plans', plan.id, { status: 'Done' });
    STORE.add('plans', { mod: u.name, school: fb.school, date: nextVisit, teacher: fb.teacher, note: `Follow-up: ${fb.teacher}`, status: 'Planned' });
    if (safety)
        notify(topKeys(), `Safety concern · ${schoolLabel(schoolName(fb.school))}`, `${u.name} flagged a safety concern in ${fb.teacher}'s class.`);
    VISIT = { ...v, teacher: null, ratings: {}, critical: {}, judgement: {}, step: 'pickTeacher' }; // still at this school: review another class or teacher
    flash(safety ? 'warn' : 'ok', `Review saved · next visit ${fmtD(nextVisit)} added to your calendar${safety ? ' · safety concern flagged' : ''}.`);
    render();
    window.scrollTo(0, 0);
}
/* ---- calendar ---- */
let CAL = { offset: 0, day: '' };
function calNav(d) { CAL.offset += d; render(); }
function calPick(iso) { CAL.day = iso; render(); }
function mCalendar(u) {
    const today = todayStr();
    const day = CAL.day || today;
    const base = new Date();
    base.setDate(1);
    base.setMonth(base.getMonth() + CAL.offset);
    const y = base.getFullYear(), m = base.getMonth();
    const dim = new Date(y, m + 1, 0).getDate();
    const lead = (base.getDay() + 6) % 7; // Monday first
    const plans = STORE.get('plans').filter((p) => p.mod === u.name);
    const visits = STORE.get('feedback').filter((f) => f.mod === u.name);
    const names = teachersOfMod(u.name).map((t) => t.name);
    const leaves = STORE.get('leaves').filter((l) => names.includes(l.teacher) && l.status === 'Approved');
    const events = eventsFor(u);
    const hols = STORE.get('holidays');
    const bdays = birthdaysFor(u);
    const cells = [];
    for (let i = 0; i < lead; i++)
        cells.push('<span class="cal-pad"></span>');
    for (let d = 1; d <= dim; d++) {
        const iso = isoLocal(new Date(y, m, d));
        const p = plans.some((x) => x.date === iso && x.status === 'Planned'), v = visits.some((x) => x.date === iso), l = leaves.some((x) => leaveCovers(x, iso));
        const e = events.some((x) => eventOn(x, iso)), h = hols.some((x) => x.date === iso), b = bdays.some((x) => nextBirthday(x.p.birthday, iso) === iso);
        cells.push(`<button class="cal-day${iso === today ? ' today' : ''}${iso === day ? ' sel' : ''}" onclick="calPick('${iso}')" aria-label="${fmtLong(iso)}${p ? ', visit planned' : ''}${v ? ', visited' : ''}${l ? ', teacher on leave' : ''}${e ? ', school event' : ''}${h ? ', holiday' : ''}${b ? ', birthday' : ''}" ${iso === day ? 'aria-pressed="true"' : ''}>
      <span>${d}</span><span class="cal-dots">${p ? '<i class="d-plan"></i>' : ''}${v ? '<i class="d-visit"></i>' : ''}${e ? '<i class="d-event"></i>' : ''}${h ? '<i class="d-hol"></i>' : ''}${l ? '<i class="d-leave"></i>' : ''}${b ? '<i class="d-bday"></i>' : ''}</span></button>`);
    }
    const dayPlans = plans.filter((p) => p.date === day);
    const dayVisits = visits.filter((f) => f.date === day);
    const dayLeaves = leaves.filter((l) => leaveCovers(l, day));
    const dayEvents = events.filter((e) => eventOn(e, day));
    const dayHols = hols.filter((h) => h.date === day);
    const dayBdays = birthdaysFor(u, day).filter((x) => x.next === day);
    const upcoming = plans.filter((p) => p.status === 'Planned' && p.date >= today).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 8);
    const planRow = (p, showDate) => `<div class="row-item"><span class="row-ic">${ic(p.teacher ? 'target' : 'pin', 18)}</span>
    <span class="row-main"><b>${esc(schoolName(p.school))}</b><small>${showDate ? fmtLong(p.date) + (p.note ? ' · ' : '') : ''}${p.note ? esc(p.note) : ''}</small>${p.reason ? `<small>Not visited: ${esc(p.reason)}</small>` : ''}</span>
    <span class="row-end">${p.status === 'Done' ? badge('Done', 'green') : p.status === 'Not visited' ? badge('Not visited', 'amber') : p.date < today ? `${badge('Missed', 'red')}<button class="btn ghost sm" onclick="notVisitedFor('${p.id}')">Give reason</button>`
        : `<button class="btn ghost sm" onclick="donePlan('${p.id}')">${ic('check', 16)}Done</button><button class="btn ghost sm" onclick="notVisitedFor('${p.id}')">Can't go</button><button class="icon-btn sm" aria-label="Remove plan" onclick="delPlan('${p.id}')">${ic('x', 18)}</button>`}</span></div>`;
    return pageHead('Calendar', 'Plan your visits for the month. Follow-ups from visit feedback are added here automatically.') +
        `<section class="card cal">
      <div class="cal-head"><button class="icon-btn" aria-label="Previous month" onclick="calNav(-1)">${ic('chevL')}</button>
        <b>${base.toLocaleDateString([], { month: 'long', year: 'numeric' })}</b>
        <button class="icon-btn" aria-label="Next month" onclick="calNav(1)">${ic('chevR')}</button></div>
      <div class="cal-grid cal-wk">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((w) => `<span>${w}</span>`).join('')}</div>
      <div class="cal-grid">${cells.join('')}</div>
      <div class="cal-legend"><span><i class="d-plan"></i>Planned</span><span><i class="d-visit"></i>Visited</span><span><i class="d-event"></i>School event</span><span><i class="d-hol"></i>Holiday</span><span><i class="d-leave"></i>Teacher on leave</span><span><i class="d-bday"></i>Birthday</span></div>
    </section>
    <h2 class="section-title">${fmtLong(day)}</h2>
    <div class="card list">${dayHols.map((h) => `<div class="row-item"><span class="row-ic tile">${ic('sun', 18)}</span><span class="row-main"><b>${esc(h.name)}</b><small>Company holiday</small></span><span class="row-end">${badge('Holiday', 'red')}</span></div>`).join('')}
      ${dayBdays.map(bdayRow).join('')}
      ${dayEvents.map((e) => eventRow(u, e)).join('')}
      ${dayPlans.map((p) => planRow(p, false)).join('')}
      ${dayVisits.map(visitRow).join('')}
      ${dayLeaves.map((l) => `<div class="row-item"><span class="avatar">${initials(l.teacher)}</span><span class="row-main"><b>${esc(l.teacher)}</b><small>${esc(l.type)} leave · until ${fmtD(l.to)}</small></span><span class="row-end">${badge('On leave', 'amber')}</span></div>`).join('')}
      ${dayPlans.length + dayVisits.length + dayLeaves.length + dayEvents.length + dayHols.length + dayBdays.length ? '' : empty('calendar', 'Nothing on this day', day >= today ? 'Plan a visit below.' : '')}</div>
    <section class="card"><h3 class="card-title">Plan a visit</h3>
      <label class="field-l" for="plSchool">School</label><select id="plSchool">${schoolsOfMod(u.name).map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select>
      <div class="grid2"><div><label class="field-l" for="plDate">Date</label><input type="date" id="plDate" value="${day >= today ? day : today}" min="${today}"></div>
        <div><label class="field-l" for="plNote">Note</label><input id="plNote" placeholder="Optional"></div></div>
      <button class="btn block" onclick="addPlan()">${ic('plus', 18)}Add to calendar</button></section>
    <h2 class="section-title">Upcoming</h2>
    <div class="card list">${upcoming.length ? upcoming.map((p) => planRow(p, true)).join('') : empty('calendar', 'No upcoming visits', 'Add one above, or submit a visit to schedule its follow-up.')}</div>`;
}
function addPlan() {
    const u = SESSION.get();
    const date = $('plDate').value;
    if (!date) {
        flash('err', 'Pick a date.');
        return;
    }
    STORE.add('plans', { mod: u.name, school: $('plSchool').value, date, note: $('plNote').value, status: 'Planned' });
    CAL.day = date;
    flash('ok', `Visit added for ${fmtD(date)}.`);
    render();
}
function donePlan(id) { STORE.update('plans', id, { status: 'Done' }); render(); }
function delPlan(id) { STORE.remove('plans', id); flash('ok', 'Plan removed.'); render(); }
/* ================= LEADERSHIP (Parth, Manish, Outsight) ================= */
function ragCounts(teachers) {
    const c = { green: 0, amber: 0, red: 0, none: 0 };
    teachers.forEach((t) => { c[teacherRag(t.name).key]++; });
    return c;
}
function cOverview(u) {
    const ts = STORE.get('teachers');
    const c = ragCounts(ts);
    const n = ts.length || 1;
    const today = todayStr();
    const visits = STORE.get('feedback');
    const safety = visits.filter((f) => f.safety && !f.safetyFix);
    const month = visits.filter((f) => f.date.startsWith(today.slice(0, 7))).length;
    const attention = ts.map((t) => ({ t, fb: teacherFeedback(t.name)[0] })).filter((x) => x.fb && (x.fb.rag === 'red' || x.fb.rag === 'amber'))
        .sort((a, b) => (a.fb.rag === 'red' ? 0 : 1) - (b.fb.rag === 'red' ? 0 : 1));
    const leaves = STORE.get('leaves');
    const onLeave = leaves.filter((l) => l.status === 'Approved' && leaveCovers(l, today));
    const pending = leaves.filter((l) => l.status === 'Pending');
    const seg = (k, label) => c[k] ? `<span class="seg-${k}" style="width:${(c[k] / n) * 100}%" title="${label}: ${c[k]}"></span>` : '';
    const modWait = isTop(u) ? STORE.get('planModules').filter((M) => M.pending).length + STORE.get('planEdits').filter((e) => e.pending).length : 0;
    const present = presentToday(ts.map((t) => t.name));
    const late = isTop(u) ? STORE.get('requests').filter((r) => r.special && !r.decidedAt && r.status !== 'Rejected' && !r.fulfilledAt).length : 0;
    const overdue = forOps(STORE.get('requests').filter((r) => !r.fulfilledAt && r.status !== 'Fulfilled')).filter(reqOverdue).length;
    const todos = [
        ...(isTop(u) && pending.length ? [{ icon: 'calx', title: plural(pending.length, 'leave request') + ' to approve', sub: pending.slice(0, 3).map((l) => esc(l.teacher)).join(', ') + (pending.length > 3 ? '…' : ''), fn: "go('leave')" }] : []),
        ...(late ? [{ icon: 'package', title: plural(late, 'late component request') + ' to approve', sub: 'Raised after the 5th', fn: "REQK='approval';openFold('reqs','render()')" }] : []),
        ...(modWait ? [{ icon: 'clipboard', title: plural(modWait, 'lesson plan change') + ' to approve', fn: "openPage('modules')" }] : []),
        ...(overdue ? [{ icon: 'clock', tone: 'err', title: plural(overdue, 'component request') + ' overdue with Operations', sub: 'Past the expected date', fn: "REQK='overdue';openFold('reqs','render()')" }] : []),
    ];
    const safetyRows = safety.slice().sort((a, b) => b.date.localeCompare(a.date)).map((f) => ({ icon: 'alert', tone: 'err', title: `Safety concern · ${esc(f.teacher)}`, sub: `${esc(schoolLabel(schoolName(f.school)))} · ${fmtD(f.date)} · flagged by ${esc(f.mod)}${f.note ? ` · “${esc(f.note)}”` : ''}`, fn: `openTeacher('${esc(f.teacher)}')`, end: `<span class="badge neutral">With ${esc(f.mod)}</span>` }));
    return pageHead('Network overview', `All schools · ${fmtLong(today)}`) +
        todoList(todos) +
        (safetyRows.length ? todoList(safetyRows, 'Open safety concerns') : '') +
        glance([['Present today', `${present}<small>/${ts.length}</small>`, 'openSchools()'], ['On leave', onLeave.length, seesAll(u) ? "openFold('leave')" : undefined],
            ['Visits this month', month, seesAll(u) ? "openFold('visits')" : undefined], ['Schools', STORE.get('schools').length, 'openSchools()']]) +
        `    <h2 class="section-title">Teacher status</h2>
    <section class="card"><div class="stack" role="img" aria-label="Green ${c.green}, Amber ${c.amber}, Red ${c.red}, Not rated ${c.none}">${seg('green', 'Green')}${seg('amber', 'Amber')}${seg('red', 'Red')}${seg('none', 'Not rated')}</div>
      <div class="legend">${['green', 'amber', 'red', 'none'].map((k) => `<span><i class="seg-${k}"></i><b>${c[k]}</b>${k === 'green' ? 'On track' : k === 'amber' ? 'Coaching needed' : k === 'red' ? 'Urgent' : 'Not rated'}</span>`).join('')}</div></section>
    <h2 class="section-title">Teachers needing attention</h2>
    <div class="card list">${attention.length ? attention.slice(0, 10).map(({ t, fb }) => `<button class="row-item tap" onclick="openTeacher('${esc(t.name)}')"><span class="avatar">${initials(t.name)}</span>
      <span class="row-main"><b>${esc(t.name)}</b><small>${esc(t.mod)} · ${esc(fb.judgement.action)} · ${fmtD(fb.date)}</small></span><span class="row-end">${ragPill(fb.rag)}${ic('chevR', 18)}</span></button>`).join('')
            : empty('check', 'No amber or red teachers', 'Teachers flagged in their latest visit appear here.')}</div>` +
        (seesAll(u) ? fold('visits', 'Coordinator visits', coordVisitsCard(), String(STORE.get('moderators').length), 'briefcase') + fold('sign', 'Sign-ins', trackerCard(ts.map((t) => t.name), 'Sign-in tracker · all teachers'), `${present} of ${ts.length} in`, 'clock')
            + fold('leave', 'Leave', `<section class="card split"><div>${kpi('On leave today', onLeave.length, 'calx')}</div><div>${kpi(isTop(u) ? 'Awaiting you' : 'Awaiting approval', pending.length, 'clock', pending.length ? 'amber' : '')}</div>
        <button class="btn block${isTop(u) ? '' : ' ghost'}" onclick="go('leave')">${isTop(u) ? 'Review leave' : 'See leave'}</button></section>`, String(pending.length || ''), 'calx') : '') +
        fold('reqs', 'Component requests', pendingReqsCard(u) + `<h2 class="section-title">Operations · fulfilment</h2>${opsKpiCards("REQK='';setReqk('overdue')")}` + (seesAll(u) ? specialReqCard(u) : ''), '', 'package') +
        fold('soon', 'Coming up', eventsCard(u, 'School events · next 2 weeks') + (canSeeProfiles(u) ? birthdayCard(u, 14) : ''), '', 'calendar') +
        fold('data', 'Data & backups', backupCard(u), '', 'download');
}
function cTeachers(u) {
    const order = { red: 0, amber: 1, green: 2, none: 3 };
    const ts = STORE.get('teachers').map((t) => ({ t, rag: teacherRag(t.name) })).sort((a, b) => order[a.rag.key] - order[b.rag.key]);
    const tabs = segTabs('Teachers', CTS, 'setCts', [['teachers', 'Performance', 'chart'], ['plans', 'Lesson plans', 'book'], ...(canSeeProfiles(u) ? [['profiles', 'Profiles', 'users']] : [])]);
    if (CTS === 'profiles' && canSeeProfiles(u))
        return pageHead('Teachers', 'Profiles of every teacher and coordinator, and upcoming birthdays.', `<button class="btn ghost sm" onclick="reportProfiles()">${ic('download', 16)}Profiles</button>`) + tabs + profilesAdmin();
    if (CTS === 'plans')
        return pageHead('Teachers', 'Lesson plan progress — Theory and Activity ticked separately, by standard. Add modules from the menu (tap your photo) → Modules.') + tabs + plansAdmin(u);
    return pageHead('Teachers', 'Sorted by risk — red first. Tap a teacher for their trend.', `${isTop(u) ? `<button class="btn ghost sm" onclick="openAddMember()">${ic('plus', 16)}Add member</button><button class="btn ghost sm" onclick="openAssign()">${ic('pin', 16)}School change</button>` : ''}`) +
        tabs + searchBox('tTable', 'Search teacher or coordinator') +
        `<div class="card flush"><div class="table-wrap"><table class="tbl clickable"><thead><tr><th>Teacher</th><th>Coordinator</th><th class="num">Visits</th><th class="num">Score</th><th class="num">Growth</th><th>Status</th></tr></thead><tbody id="tTable">
    ${ts.map(({ t, rag }) => {
            const g = teacherGrowth(t.name);
            return `<tr tabindex="0" data-q="${esc((t.name + ' ' + t.mod).toLowerCase())}" onclick="openTeacher('${esc(t.name)}')" onkeydown="if(event.key==='Enter')openTeacher('${esc(t.name)}')">
      <td><b>${esc(t.name)}</b></td><td>${esc(t.mod)}</td><td class="num">${rag.visits}</td><td class="num">${rag.avg != null ? rag.avg.toFixed(1) : '—'}</td>
      <td class="num">${g == null ? '—' : `<span class="delta ${g > 0.05 ? 'up' : g < -0.05 ? 'down' : ''}">${g > 0 ? '+' : ''}${g.toFixed(1)}</span>`}</td><td>${ragPill(rag.key)}</td></tr>`;
        }).join('')}
    </tbody></table></div></div>${fold('cdl', 'Downloads', `<div class="btn-row"><button class="btn ghost sm" onclick="reportAllTeachers()">${ic('download', 16)}All teachers (Excel)</button><button class="btn ghost sm" onclick="reportVisits()">${ic('download', 16)}Visit log (Excel)</button></div>` + scoresDl(STORE.get('teachers').map((t) => t.name)), 'Excel', 'download')}`;
}
function cCoords(u) {
    if (!seesAll(u))
        return empty('shield', 'Not available', 'Coordinator scores are visible to leadership only.');
    const month = todayStr().slice(0, 7);
    return pageHead('Coordinators', "Score = average of their teachers' scores.", `<button class="btn ghost sm" onclick="reportCoords()">${ic('download', 16)}Coordinators</button>`) +
        `<div class="coord-grid">${STORE.get('moderators').map((m) => {
            const sc = coordScore(m);
            const vs = STORE.get('feedback').filter((f) => f.mod === m);
            const c = ragCounts(teachersOfMod(m));
            const upcoming = STORE.get('plans').filter((p) => p.mod === m && p.status === 'Planned' && p.date >= todayStr()).length;
            return `<section class="card coord tap" role="button" tabindex="0" onclick="openCoord('${esc(m)}')" onkeydown="if(event.key==='Enter')openCoord('${esc(m)}')"><div class="coord-head"><span class="avatar lg">${initials(m)}</span><span class="row-main"><b>${esc(m)}</b><small>${teachersOfMod(m).length} teachers · ${schoolsOfMod(m).length} schools</small></span>
        <span class="coord-score"><b>${sc != null ? sc.toFixed(1) : '—'}</b><small>score</small></span></div>
        <div class="mini-stats"><span><b>${visitStats(m).done}/${visitStats(m).target}</b>schools visited</span><span><b>${vs.filter((f) => f.date.startsWith(month)).length}</b>visits this month</span><span><b>${upcoming}</b>planned ahead</span></div>
        ${pctBar(visitStats(m).done, visitStats(m).target)}
        ${(() => { const c = STORE.get('modCheckins').filter((x) => x.mod === m).sort((a, b) => b.at.localeCompare(a.at))[0]; return c ? `<p class="hint">${ic('pin', 14)} Last check-in: <b>${esc(schoolName(c.school))}</b> · ${fmtD(c.date)}, ${fmtT(c.at)}</p>` : ''; })()}
        <div class="legend tight">${['green', 'amber', 'red'].map((k) => `<span><i class="seg-${k}"></i><b>${c[k]}</b>${cap(k)}</span>`).join('')}</div></section>`;
        }).join('')}</div>
    ${isTop(u) ? fold('locs', 'School locations', schoolLocations(STORE.get('schools')), `${STORE.get('schools').filter((s) => s.lat != null).length} of ${STORE.get('schools').length} set`, 'pin') : ''}`;
}
let LVF = 'Pending';
function setLVF(k) { LVF = k; render(); }
function cLeave(u) {
    if (!seesAll(u))
        return empty('shield', 'Not available', 'Leave is approved by Parth and Manish only.');
    const all = STORE.get('leaves').slice().sort((a, b) => (a.status === 'Pending' ? 0 : 1) - (b.status === 'Pending' ? 0 : 1) || b.from.localeCompare(a.from));
    const list = LVF === 'All' ? all : all.filter((l) => l.status === LVF);
    const chip = (k, label) => `<button class="chip${LVF === k ? ' on' : ''}" aria-pressed="${LVF === k}" onclick="setLVF('${k}')">${label} <span>${k === 'All' ? all.length : all.filter((l) => l.status === k).length}</span></button>`;
    return pageHead('Leave approvals', 'Teachers and coordinators. Approved teacher leave is shown to their coordinator.') +
        `<div class="chips">${chip('Pending', 'Awaiting')}${chip('Approved', 'Approved')}${chip('Rejected', 'Rejected')}${chip('All', 'All')}</div>
    ${isTop(u) ? '' : `<div class="notice info">${ic('info', 18)}<span>View only — Parth or Manish approve leave.</span></div>`}
    <div class="card list">${list.length ? list.map((l) => leaveItem(l, { who: true, decide: isTop(u) })).join('') : empty('calx', LVF === 'Pending' ? 'No leave awaiting approval' : 'Nothing here')}</div>`;
}
/* ================= MEMBERS: Parth/Manish add teachers and coordinators; a coordinator adds teachers ================= */
const MEMBER_GRADES = ['Pre-primary', ...Array.from({ length: 10 }, (_, i) => `Grade ${i + 1}`), 'Grade 11-12'];
let ADDM = false;
let ADDM_ROLE = 'teacher';
function openAddMember() { ADDM = true; ADDM_ROLE = 'teacher'; SEL = null; render(); entered(); }
function closeAddMember() { ADDM = false; PENDING_DEL = ''; render(); entered(); }
function setAddRole(r) { ADDM_ROLE = r === 'mod' ? 'mod' : 'teacher'; render(); }
function memberForm(u) {
    const mine = u.role === 'mod';
    const role = mine ? 'teacher' : ADDM_ROLE;
    const schools = (mine ? schoolsOfMod(u.name) : STORE.get('schools')).slice().sort((a, b) => a.name.localeCompare(b.name));
    const added = STORE.get('members').filter((m) => !mine || m.addedBy === u.name);
    return backLink(mine ? 'My teachers' : 'Teachers', 'closeAddMember()') +
        pageHead(mine ? 'Add a teacher' : 'Add a member', 'They sign in with the name you enter here. Their first password is the same name.') +
        (mine ? '' : segTabs('Role', role, 'setAddRole', [['teacher', 'Teacher', 'cap'], ['mod', 'Coordinator', 'pin']])) +
        `<section class="card">
      <label class="field-l" for="amName">Name</label><input id="amName" autocomplete="off" autocapitalize="words" placeholder="e.g. Priya Sharma"><p class="err" id="amNameErr" role="alert"></p>
      <label class="field-l" for="amPhone">Phone <span class="muted">(optional)</span></label><input id="amPhone" type="tel" inputmode="tel" autocomplete="off" placeholder="10-digit mobile">
      <span class="field-l">${role === 'mod' ? 'Schools they coordinate <span class="muted">(optional — you can assign later)</span>' : 'School'}</span>
      <div class="picks" id="amSchools">${schools.map((s) => pick('amSchool', s.id, schoolLabel(s.name) + (role === 'mod' && s.mod ? ` · now ${s.mod}` : ''))).join('')}</div><p class="err" id="amSchoolsErr" role="alert"></p>
      ${role === 'teacher' ? `<span class="field-l">Grades they teach</span><div class="picks" id="amGrades">${MEMBER_GRADES.map((g) => pick('amGrade', g, g)).join('')}</div><p class="err" id="amGradesErr" role="alert"></p>` : ''}
      <button class="btn block" onclick="saveMember()">${ic('plus', 18)}Add ${role === 'mod' ? 'coordinator' : 'teacher'}</button>
    </section>
    <h2 class="section-title">${mine ? 'Teachers you added' : 'Added in the app'}</h2>
    <div class="card list">${added.length ? added.map((m) => `<div class="row-item wrap-end">${face(m.role, m.name)}<span class="row-main"><b>${esc(m.name)}</b><small>${m.role === 'mod' ? 'Coordinator' : 'Teacher'} · ${esc(m.role === 'mod' ? schoolsOfMod(m.name).map((s) => schoolLabel(s.name)).join(', ') || 'no schools yet' : m.schools.map((id) => schoolLabel(schoolName(id))).join(', '))}${m.grades.length ? ' · ' + esc(m.grades.join(', ')) : ''} · added by ${esc(m.addedBy)}</small></span><span class="row-end">${twoTap('mb' + m.id, `removeMember('${m.id}')`, 'Remove')}</span></div>`).join('')
            : empty('users', 'No one added yet', 'People you add appear here and in every list straight away.')}</div>`;
}
function saveMember() {
    const u = SESSION.get();
    const role = u.role === 'mod' ? 'teacher' : ADDM_ROLE;
    if (!(isTop(u) || (u.role === 'mod' && role === 'teacher')))
        return;
    const name = $('amName').value.trim().replace(/\s+/g, ' ');
    const allowed = new Set((u.role === 'mod' ? schoolsOfMod(u.name) : STORE.get('schools')).map((s) => s.id));
    const schools = picked('amSchool').filter((id) => allowed.has(id)), grades = picked('amGrade');
    const taken = role === 'teacher' ? !!STORE.teacher(name) : STORE.get('moderators').some((m) => m.toLowerCase() === name.toLowerCase());
    const reserved = CONFIG.leaders.some((l) => l.name.toLowerCase() === name.toLowerCase()) || /^(operations|hr)$/i.test(name);
    const errs = [
        ['amNameErr', name.length < 2 ? 'Enter their name.' : name.length > 60 ? 'Keep the name under 60 characters.' : reserved ? 'That name is already a leadership or team sign-in.'
                : taken ? `There's already a ${role === 'mod' ? 'coordinator' : 'teacher'} called ${name} — add their surname.` : ''],
        ['amSchoolsErr', role === 'teacher' && !schools.length ? 'Pick their school.' : ''],
        ['amGradesErr', role === 'teacher' && !grades.length ? 'Pick at least one grade.' : ''],
    ];
    errs.forEach(([id, m]) => setErr(id, m));
    if (errs.some(([, m]) => m))
        return;
    STORE.add('members', { role, name, schools: role === 'mod' ? [] : schools, grades, phone: $('amPhone').value.trim() || undefined, addedBy: u.name, createdAt: new Date().toISOString() });
    if (role === 'mod')
        schools.forEach((id) => STORE.update('schools', id, { mod: name })); // their schools (and those schools' teachers) move to them
    flash('ok', `${name} added. They sign in as “${name}” with the password “${name.toLowerCase()}”.`);
    render();
}
function removeMember(id) {
    const m = STORE.get('members').find((x) => x.id === id);
    PENDING_DEL = '';
    if (m && m.role === 'mod' && schoolsOfMod(m.name).length) {
        flash('err', `Give ${m.name}'s schools to another coordinator first (Overview → Schools).`);
        render();
        return;
    }
    STORE.remove('members', id);
    flash('ok', `${m ? m.name : 'Member'} removed. Their past records stay.`);
    render();
}
/* ================= SCHOOLS (leadership): all schools → one school → its teachers ================= */
let SCH = ''; // '' = overview · '*' = all schools · otherwise a school id
function openSchools() { SCH = '*'; SEL = null; render(); entered(); }
function openSchool(id) { SCH = id; SEL = null; render(); entered(); }
function closeSchool() { SCH = SCH === '*' ? '' : '*'; render(); entered(); }
const presentToday = (names) => names.filter((n) => teacherAtt(n).some((a) => a.date === todayStr() && !!a.inTime)).length;
const monthName = (m) => parseD(m + '-01').toLocaleDateString([], { month: 'long', year: 'numeric' });
const prevMonth = (m) => { const d = parseD(m + '-01'); d.setMonth(d.getMonth() - 1); return isoLocal(d).slice(0, 7); };
const lastDayOf = (m) => isoLocal(new Date(Number(m.slice(0, 4)), Number(m.slice(5, 7)), 0));
// Target: one visit per school per month. "Done" = schools visited at least once that month.
function visitStats(mod, month = todayStr().slice(0, 7)) {
    const schools = schoolsOfMod(mod);
    const ci = STORE.get('modCheckins').filter((c) => c.mod === mod && c.date.startsWith(month));
    const seen = new Set([...ci.map((c) => c.school), ...STORE.get('feedback').filter((f) => f.mod === mod && f.date.startsWith(month)).map((f) => f.school)]);
    return { target: schools.length, done: schools.filter((s) => seen.has(s.id)).length, visits: ci.length,
        planned: STORE.get('plans').filter((p) => p.mod === mod && p.date.startsWith(month)).length, missing: schools.filter((s) => !seen.has(s.id)) };
}
// Dates a school was visited: coordinator check-ins (plus reviews logged before check-ins existed).
const schoolVisitDates = (id) => [...STORE.get('modCheckins').filter((c) => c.school === id).map((c) => c.date), ...STORE.get('feedback').filter((f) => f.school === id && !f.inAt).map((f) => f.date)].sort();
const reasonFor = (mod, month) => STORE.get('visitReasons').find((r) => r.mod === mod && r.month === month);
const pctBar = (done, target) => `<div class="bar"><span style="width:${target ? Math.min(100, Math.round((100 * done) / target)) : 0}%;background:var(--${done >= target ? 'green' : 'brand'})"></span></div>`;
function schoolsList(u) {
    const ss = STORE.get('schools').slice().sort((a, b) => a.name.localeCompare(b.name));
    const month = todayStr().slice(0, 7);
    return backLink('Overview', 'closeSchool()') +
        pageHead('Schools', `${ss.length} schools · ${STORE.get('teachers').length} teachers · ${STORE.get('moderators').length} coordinators`, seesAll(u) ? `<button class="btn ghost sm" onclick="reportSchools()">${ic('download', 16)}All schools (Excel)</button>` : '') +
        searchBox('scList', 'Search school or coordinator') +
        `<div class="card list" id="scList">${ss.map((s) => {
            const visited = schoolVisitDates(s.id).some((d) => d.startsWith(month));
            return `<button class="row-item tap" data-q="${esc((s.name + ' ' + s.mod).toLowerCase())}" onclick="openSchool('${s.id}')"><span class="row-ic">${ic('home', 18)}</span>
        <span class="row-main"><b>${esc(schoolLabel(s.name))}</b><small>${esc(s.mod)} · ${plural(s.teachers.length, 'teacher')} · ${presentToday(s.teachers)} present today</small></span>
        <span class="row-end">${visited ? badge('Visited', 'green') : badge('Not visited', 'neutral')}${ic('chevR', 18)}</span></button>`;
        }).join('')}</div>`;
}
function schoolDetail(u, id) {
    const s = STORE.school(id);
    if (!s) {
        SCH = '*';
        return schoolsList(u);
    }
    const ts = teachersAtSchool(id);
    const names = ts.map((t) => t.name);
    const month = todayStr().slice(0, 7);
    const vs = schoolVisitDates(id).reverse(); // newest first
    return backLink('All schools', 'closeSchool()') + pageHead(esc(schoolLabel(s.name)), `Coordinator ${esc(s.mod)} · ${plural(ts.length, 'teacher')}`) +
        `<div class="kpis">${kpi('Teachers', ts.length, 'users')}${kpi('Present today', `${presentToday(names)}/${ts.length}`, 'check')}${kpi('Visits · this month', vs.filter((d) => d.startsWith(month)).length, 'pin')}${kpi('Last visit', vs[0] ? fmtD(vs[0]) : '—', 'calendar')}</div>` +
        (isTop(u) ? `<section class="card"><label class="field-l" for="scMod" style="margin-top:0">Coordinator for this school</label><select id="scMod" onchange="setSchoolCoord('${id}', this.value)">${STORE.get('moderators').map((m) => `<option${m === s.mod ? ' selected' : ''}>${esc(m)}</option>`).join('')}</select></section>` : '') +
        progressCard(names, todayStr(), 'Lesson plan progress') +
        `<h2 class="section-title">Teachers</h2><div class="card list">${ts.length ? ts.map((t) => {
            var _a;
            const rag = teacherRag(t.name);
            const today = teacherAtt(t.name).find((a) => a.date === todayStr() && a.inTime);
            const lv = leaveOn(t.name);
            return `<button class="row-item tap" onclick="openTeacher('${esc(t.name)}')">${face('teacher', t.name)}
        <span class="row-main"><b>${esc(((_a = profileOf('teacher', t.name)) === null || _a === void 0 ? void 0 : _a.fullName) || t.name)}</b><small>${today ? `In at ${fmtT(today.inTime)}${today.inLate ? ` · ${today.inLate} min late` : ' · on time'}` : lv ? 'On leave today' : 'Not checked in'} · avg late ${avgLate(t.name)} min${t.grades && t.grades.length ? ' · ' + esc(t.grades.join(', ')) : ''}</small></span>
        <span class="row-end">${overdueWeeks(t.name).length ? badge('Plan not updated', 'red') : ''}${rag.avg != null ? `<span class="score">${rag.avg.toFixed(1)}</span>` : ''}${ragPill(rag.key)}${ic('chevR', 18)}</span></button>`;
        }).join('') : empty('users', 'No teachers at this school yet')}</div>`;
}
function setSchoolCoord(id, mod) {
    if (!isTop(SESSION.get()))
        return;
    STORE.update('schools', id, { mod });
    flash('ok', `${schoolLabel(schoolName(id))} now belongs to ${mod}, with its teachers.`);
    render();
}
// Leadership: each coordinator's visits this month against the target, and last month's reason if it was missed.
// Leadership: one coordinator's visits month by month → each school visit → the teachers reviewed → (tap) their page with every point.
let CSEL = '';
let CSM = 0;
function openCoord(m) { CSEL = m; CSM = 0; SEL = null; render(); entered(); }
function coordDetail(u, m) {
    const base = new Date();
    base.setDate(1);
    base.setMonth(base.getMonth() + CSM);
    const month = isoLocal(base).slice(0, 7);
    const v = visitStats(m, month);
    const fbs = STORE.get('feedback').filter((f) => f.mod === m && f.date.startsWith(month));
    const cis = STORE.get('modCheckins').filter((c) => c.mod === m && c.date.startsWith(month));
    // One entry per school visit (date + school): its check-in, if any, and the reviews written there.
    const keys = Array.from(new Set([...cis.map((c) => c.date + '|' + c.school), ...fbs.map((f) => f.date + '|' + f.school)])).sort().reverse();
    const sc = fbs.filter((f) => f.score != null);
    const avg = sc.length ? (sc.reduce((a, f) => a + f.score, 0) / sc.length).toFixed(1) : '—';
    const teachers = new Set(fbs.map((f) => f.teacher));
    return backLink(TAB.ceo === 'coords' ? 'Coordinators' : 'Overview', "CSEL='';render();entered()") +
        pageHead(esc(m), `Coordinator · ${plural(schoolsOfMod(m).length, 'school')} · ${plural(teachersOfMod(m).length, 'teacher')}`) +
        `<section class="card week-nav"><button class="icon-btn" aria-label="Previous month" onclick="CSM--;render()">${ic('chevL')}</button><div><b>${monthName(month)}</b><small>${plural(keys.length, 'school visit')}</small></div>
      <button class="icon-btn" aria-label="Next month" onclick="CSM++;render()"${CSM >= 0 ? ' disabled' : ''}>${ic('chevR')}</button></section>
    <div class="kpis">${kpi('Schools visited', `${v.done}<small> of ${v.target}</small>`, 'home')}${kpi('Reviews', fbs.length, 'clipboard')}${kpi('Teachers reviewed', teachers.size, 'users')}${kpi('Avg score', avg, 'target')}</div>
    ${notVisited(m, month).map((p) => `<div class="notice info">${ic('alert', 18)}<span>Not visited <b>${esc(schoolLabel(schoolName(p.school)))}</b> · ${fmtD(p.date)} — ${esc(p.reason || '')}</span></div>`).join('')}
    <h2 class="section-title">Visits · newest first</h2>
    ${keys.length ? keys.map((k) => {
            const [d, s] = k.split('|');
            const c = cis.filter((x) => x.date === d && x.school === s).sort((a, b) => a.at.localeCompare(b.at))[0];
            const rs = fbs.filter((f) => f.date === d && f.school === s);
            return `<section class="card cvisit"><div class="card-head"><span class="row-main"><b>${esc(schoolLabel(schoolName(s)))}</b><small>${fmtLong(d)}${c ? ` · reached ${fmtT(c.at)}${c.outAt ? ` · left ${fmtT(c.outAt)} (${stayText(c)})` : ''}` : ' · no check-in'}</small></span>${badge(plural(rs.length, 'review'), rs.length ? 'blue' : 'neutral')}</div>
        ${rs.length ? `<div class="list">${rs.map((f) => `<button class="row-item tap" onclick="openTeacher('${esc(f.teacher)}')"><span class="avatar">${initials(f.teacher)}</span>
          <span class="row-main"><b>${esc(f.teacher)}</b><small>${esc([f.grade, f.module].filter(Boolean).join(' · ') || 'Class observed')}</small></span>
          <span class="row-end"><span class="score">${f.score != null ? f.score.toFixed(1) : '—'}</span>${ragPill(f.rag)}${ic('chevR', 18)}</span></button>`).join('')}</div>` : '<p class="hint">Checked in, no review written.</p>'}</section>`;
        }).join('')
            : `<div class="card">${empty('pin', 'No visits this month', `${esc(m)} hasn't checked in at a school in ${monthName(month)}.`)}</div>`}`;
}
function coordVisitsCard() {
    const month = todayStr().slice(0, 7), prev = prevMonth(month);
    return `<h2 class="section-title">Coordinator visits · ${monthName(month)}</h2><section class="card">${STORE.get('moderators').map((m) => {
        const v = visitStats(m);
        const pv = visitStats(m, prev);
        const r = reasonFor(m, prev);
        const missedLast = prev >= CONFIG.visitsFrom && (r ? r.done < r.target : pv.done < pv.target);
        return `<button class="prog tap" onclick="openCoord('${esc(m)}')"><div class="prog-top"><b>${esc(m)}</b><span>${v.done}/${v.target} schools · ${plural(v.visits, 'visit')} · ${v.planned} planned</span>${ic('chevR', 16)}</div>${pctBar(v.done, v.target)}
      ${notVisited(m, month).map((p) => `<p class="hint">${ic('alert', 14)} Not visited ${esc(schoolLabel(schoolName(p.school)))} · ${fmtD(p.date)} — ${esc(p.reason || '')}</p>`).join('')}
      ${missedLast ? `<p class="hint">${monthName(prev)}: ${r ? `${r.done}/${r.target} — reason: ${esc(r.reason)}` : `${pv.done}/${pv.target} — <b>no reason given yet</b>`}</p>` : ''}</button>`;
    }).join('') || empty('briefcase', 'No coordinators yet')}</section>`;
}
// Coordinator: this month's visits; on the last day, or when last month fell short, a reason is required.
function visitTargetCard(u) {
    const month = todayStr().slice(0, 7), prev = prevMonth(month);
    const v = visitStats(u.name);
    const pv = visitStats(u.name, prev);
    if (!v.target && !pv.target)
        return '';
    const ask = (m, st) => `<label class="field-l" for="vrReason">Why weren't all your schools visited in ${monthName(m)}?</label>
    <textarea id="vrReason" rows="3" placeholder="e.g. Exams at two schools; both rescheduled to the first week"></textarea><p class="err" id="vrReasonErr" role="alert"></p>
    <button class="btn block" onclick="saveVisitReason('${m}', ${st.done}, ${st.target})">${ic('send', 18)}Submit reason</button>`;
    const prevDue = prev >= CONFIG.visitsFrom && pv.target > 0 && pv.done < pv.target && !reasonFor(u.name, prev);
    const nowDue = todayStr() === lastDayOf(month) && v.done < v.target && !reasonFor(u.name, month);
    return (prevDue ? `<div class="notice err">${ic('alert', 18)}<span><b>${monthName(prev)}: ${pv.done} of ${pv.target} schools visited.</b> Please add the reason below.</span></div>` : '') +
        `<section class="card"><div class="card-head"><b>${ic('pin', 18)} School visits · ${monthName(month)}</b><span class="muted">${v.done}/${v.target} schools</span></div>${pctBar(v.done, v.target)}
      <p class="hint">${v.done >= v.target ? 'Every school visited this month.' : `Still to visit: ${v.missing.map((s) => esc(schoolLabel(s.name))).join(', ')}.`} Target: one visit per school each month.</p>
      ${prevDue ? ask(prev, pv) : nowDue ? `<p class="hint"><b>It's the last day of the month</b> and ${v.target - v.done} school${v.target - v.done === 1 ? ' is' : 's are'} still unvisited.</p>` + ask(month, v) : ''}</section>`;
}
function saveVisitReason(month, done, target) {
    const u = SESSION.get();
    const reason = $('vrReason').value.trim();
    if (reason.length < 10) {
        setErr('vrReasonErr', 'Add a short reason — a few words is enough.');
        $('vrReason').focus();
        return;
    }
    STORE.add('visitReasons', { id: `vr_${u.name}_${month}`.replace(/[^A-Za-z0-9_-]/g, '_'), mod: u.name, month, done, target, reason, at: new Date().toISOString() });
    flash('ok', 'Reason saved — leadership can see it.');
    render();
}
/* ================= Backups (Parth) ================= */
const canBackup = (u) => { var _a; return u.role === 'ceo' && !!((_a = leaderOf(u.name)) === null || _a === void 0 ? void 0 : _a.backup); };
function backupCard(u) {
    if (!canBackup(u))
        return '';
    return `<h2 class="section-title">Data &amp; backups</h2><section class="card">
    <p class="hint" style="margin-top:0">${STORE.shared ? `Everything is saved on the server as it happens. The server also keeps a copy of each day's data for 30 days. Download a full backup now and then, and keep it somewhere safe.` : 'This copy runs on this device only.'}</p>
    <div class="btn-row"><button class="btn ghost sm" onclick="downloadBackup()">${ic('download', 16)}Full backup</button><button class="btn ghost sm" onclick="downloadAllData()">${ic('download', 16)}All data (Excel)</button></div>
    <p class="hint">Full backup = the server's data file exactly as stored, for restoring. Excel = the same records, one sheet each, for reading. Uploaded files (handbook etc.) stay on the server.</p></section>`;
}
// The server's data file, byte for byte (restorable as robobox-data/state.json). On-device copies export the local records.
async function downloadBackup() {
    const u = SESSION.get();
    if (!canBackup(u))
        return;
    if (STORE.shared) {
        try {
            const r = await STORE.api('a=backup');
            if (!r.ok) {
                flash('err', 'Backup not available — please sign in again.');
                return;
            }
            triggerDownload(await r.blob(), `robobox-backup-${todayStr()}.json`);
            flash('ok', 'Backup downloaded.');
        }
        catch (e) {
            flash('err', 'Can’t reach the server — try again when you’re online.');
        }
        return;
    }
    const data = {};
    Object.keys(STORE_COLLS).forEach((k) => { data[k] = STORE.get(k); });
    triggerDownload(new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), data }, null, 1)], { type: 'application/json' }), `robobox-backup-${todayStr()}.json`);
}
const STORE_COLLS = {
    attendance: 'Attendance', modCheckins: 'Coordinator check-ins', feedback: 'Reviews', leaves: 'Leave', planMarks: 'Lesson progress', planUpdates: 'Lesson updates (old)',
    lessons: 'Lesson plans', requests: 'Requests', tasks: 'Tasks', profiles: 'Profiles', members: 'Added members', events: 'School events',
    notices: 'Official updates', holidays: 'Holidays', materials: 'Library', plans: 'Visit plans', visitReasons: 'Visit reasons', schools: 'Schools', teachers: 'Teachers',
};
// Every record, one sheet per kind. Nested values are written as text; photos are noted, not embedded (Excel cells hold 32k characters).
async function downloadAllData() {
    const u = SESSION.get();
    if (!canBackup(u))
        return;
    await STORE.sync();
    const cell = (v) => { if (v == null)
        return ''; if (typeof v === 'object')
        v = JSON.stringify(v); const s = String(v); return s.length > 32000 ? s.slice(0, 32000) + '…' : v; };
    const sheets = [];
    Object.keys(STORE_COLLS).forEach((k) => {
        const recs = STORE.get(k);
        const cols = [];
        recs.forEach((r) => Object.keys(r).forEach((c) => { if (!cols.includes(c))
            cols.push(c); }));
        if (!cols.length)
            cols.push('(no records yet)');
        sheets.push([STORE_COLLS[k], [cols.map((c) => c === 'selfie' ? 'photo' : c), ...recs.map((r) => cols.map((c) => c === 'selfie' ? (r[c] ? 'yes' : '') : cell(r[c])))]]);
    });
    downloadBook(`robobox-all-data-${todayStr()}.xlsx`, sheets);
    flash('ok', 'All data downloaded.');
}
/* ================= All-schools workbook (leadership) ================= */
function reportSchools() {
    if (!seesAll(SESSION.get()))
        return;
    const today = todayStr(), month = today.slice(0, 7), pm = prevMonth(month);
    const avgIn = (name) => {
        const mins = firstIns(teacherAtt(name)).map((a) => { const d = new Date(a.inTime); return d.getHours() * 60 + d.getMinutes(); });
        if (!mins.length)
            return '';
        const m = Math.round(mins.reduce((a, b) => a + b, 0) / mins.length);
        return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    };
    const leaveDays = (name) => { let n = 0; for (let d = month + '-01'; d <= lastDayOf(month); d = addDays(d, 1))
        if (leaveOn(name, d))
            n++; return n; };
    const schools = STORE.get('schools').slice().sort((a, b) => a.name.localeCompare(b.name));
    const sRows = [['School', 'Coordinator', 'Teachers', 'Teacher names', 'Present today', 'Visits this month', 'Last visit', 'Geofence set']];
    schools.forEach((s) => {
        const vs = schoolVisitDates(s.id);
        sRows.push([s.name, s.mod, s.teachers.length, s.teachers.join(', '), presentToday(s.teachers), vs.filter((d) => d.startsWith(month)).length, vs[vs.length - 1] || '', s.lat != null ? 'Yes' : 'No']);
    });
    const tRows = [['School', 'Coordinator', 'Teacher', 'Full name', 'Grades', 'Education', 'Location', 'Lesson sessions to date', 'Done', 'Partly done', 'Not done', 'Not updated', '% done',
            'Avg score', 'Latest RAG', 'Growth', 'Visits', 'Reporting time', 'Avg check-in time', 'Avg late (min)', 'Avg late this month (min)', 'Days present this month', 'Leave days this month', 'Open component requests']];
    schools.forEach((s) => s.teachers.forEach((n) => {
        const t = STORE.teacher(n);
        if (!t || t.schools[0] !== s.id)
            return; // one row per teacher, under their first school
        const p = planProgress([n], '0000-01-01', today);
        const tot = p.done + p.partly + p.not + p.pending;
        const r = teacherRag(n);
        const g = teacherGrowth(n);
        const pf = profileOf('teacher', n);
        tRows.push([t.schools.map((id) => schoolName(id)).join(', '), t.mod, n, (pf === null || pf === void 0 ? void 0 : pf.fullName) || '', (t.grades || []).join(', '), (pf === null || pf === void 0 ? void 0 : pf.education) || '', (pf === null || pf === void 0 ? void 0 : pf.location) || '',
            tot, p.done, p.partly, p.not, p.pending, tot ? Math.round((100 * p.done) / tot) : '', r.avg != null ? r.avg.toFixed(2) : '', r.key === 'none' ? 'Unrated' : r.key, g != null ? g.toFixed(2) : '', r.visits,
            expectedIn(n, today) || 'No class today', avgIn(n), avgLate(n), avgLateWindow(n, 'month'), `${attMonth(n, month).present} of ${attMonth(n, month).workdays}`, leaveDays(n),
            STORE.get('requests').filter((q) => q.teacher === n && reqStatus(q) !== 'Fulfilled').length]);
    }));
    const cRows = [['Coordinator', 'Schools', 'Teachers', 'Coordinator score', 'Schools visited this month', 'Visit target', 'Visits this month', 'Visits planned this month', `Visited in ${monthName(pm)}`, `Reason (${monthName(pm)})`]];
    STORE.get('moderators').forEach((m) => {
        var _a;
        const v = visitStats(m);
        const pv = visitStats(m, pm);
        const sc = coordScore(m);
        cRows.push([m, schoolsOfMod(m).map((s) => s.name).join(', '), teachersOfMod(m).length, sc != null ? sc.toFixed(2) : '', v.done, v.target, v.visits, v.planned, `${pv.done} of ${pv.target}`, ((_a = reasonFor(m, pm)) === null || _a === void 0 ? void 0 : _a.reason) || '']);
    });
    downloadBook(`robobox-all-schools-${today}.xlsx`, [['Schools', sRows], ['Teachers', tRows], ['Coordinators', cRows]]);
}
/* ================= report downloads (.xlsx) ================= */
function reportCoordTeachers(mod) { teacherBook(teachersOfMod(mod).map((t) => t.name), `robobox-${mod.toLowerCase()}-teachers-${todayStr()}.xlsx`); }
function reportAllTeachers() { teacherBook(STORE.get('teachers').map((t) => t.name), `robobox-all-teachers-${todayStr()}.xlsx`); }
function reportCoords() {
    if (!seesAll(SESSION.get()))
        return;
    const rows = [['Coordinator', 'Teachers', 'Schools', 'Visits', 'Coordinator score', 'Green', 'Amber', 'Red']];
    STORE.get('moderators').forEach((m) => {
        const sc = coordScore(m);
        const c = ragCounts(teachersOfMod(m));
        rows.push([m, teachersOfMod(m).length, schoolsOfMod(m).length, STORE.get('feedback').filter((f) => f.mod === m).length, sc != null ? sc.toFixed(2) : '', c.green, c.amber, c.red]);
    });
    downloadXLSX(`robobox-coordinators-${todayStr()}.xlsx`, rows, 'Coordinators');
}
function reportVisits() {
    const rows = [['Date', 'Coordinator', 'Teacher', 'School', 'Grade', 'Lesson / topic', 'Students', 'Score', 'RAG', 'Improvement', 'Action', 'Action plan', 'Next visit', 'Checked in at', 'Distance at check-in (m)']];
    STORE.get('feedback').slice().sort((a, b) => a.date.localeCompare(b.date)).forEach((f) => {
        var _a;
        rows.push([f.date, f.mod, f.teacher, schoolName(f.school), f.grade, f.module, f.students, f.score != null ? f.score.toFixed(2) : '', f.rag, f.judgement.improvement, f.judgement.action, f.actionPlan || '', f.nextVisit || '',
            f.inAt ? fmtT(f.inAt) : '', (_a = f.inDist) !== null && _a !== void 0 ? _a : '']);
    });
    const checkins = [['Date', 'Time reached', 'Time left', 'Time at school (min)', 'Coordinator', 'School', 'Distance from school (m)', 'Reviews written']];
    STORE.get('modCheckins').slice().sort((a, b) => a.at.localeCompare(b.at)).forEach((c) => {
        var _a;
        return checkins.push([c.date, fmtT(c.at), c.outAt ? fmtT(c.outAt) : 'No check-out', (_a = stayMins(c)) !== null && _a !== void 0 ? _a : '', c.mod, schoolName(c.school), c.dist,
            STORE.get('feedback').filter((f) => f.mod === c.mod && f.school === c.school && f.date === c.date).length]);
    });
    const nv = [['Date', 'Coordinator', 'School', 'Reason', 'Given at']];
    STORE.get('plans').filter((p) => p.status === 'Not visited').sort((a, b) => a.date.localeCompare(b.date)).forEach((p) => nv.push([p.date, p.mod, schoolName(p.school), p.reason || '', (p.reasonAt || '').slice(0, 10)]));
    downloadBook(`robobox-visits-${todayStr()}.xlsx`, [['Reviews', rows], ['School check-ins', checkins], ['Not visited', nv]]);
}
/* ================= multi-pick chips (checkbox pills) ================= */
const pick = (name, value, label, on = false) => `<label class="pick"><input type="checkbox" name="${name}" value="${esc(value)}"${on ? ' checked' : ''}><span>${esc(label)}</span></label>`;
const picked = (n) => Array.from(document.querySelectorAll(`input[name="${n}"]:checked`)).map((x) => x.value);
const lsGet = (k) => { try {
    return localStorage.getItem(k) || '';
}
catch (e) {
    return '';
} };
const lsSet = (k, v) => { try {
    localStorage.setItem(k, v);
}
catch (e) { /* ignore */ } };
/* ================= phone notifications (Web Push) + home-screen app ================= */
// Who hears about what is decided here; api.php stores the note and wakes every matching phone.
// Keys are role:name, role:* (everyone in a role) or * (everyone).
const topKeys = () => CONFIG.leaders.filter((l) => l.top).map((l) => 'ceo:' + l.name);
const modKey = (teacher) => { var _a; const m = (_a = STORE.teacher(teacher)) === null || _a === void 0 ? void 0 : _a.mod; return m ? 'mod:' + m : ''; };
function notify(to, title, body = '') {
    var _a;
    // ponytail: fire-and-forget; a note made while offline is not retried.
    const me = ((_a = SESSION.get()) === null || _a === void 0 ? void 0 : _a.name) || '';
    const keys = isTestName(me) ? to.map((k) => k === 'ops:*' ? 'ops:Test Operations' : k).filter((k) => isTestName(k.slice(k.indexOf(':') + 1))) : to;
    const list = Array.from(new Set(keys.filter((x) => x && !x.endsWith(':'))));
    if (!STORE.shared || !list.length)
        return;
    STORE.api('a=notify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ to: list, title, body }) }).catch(() => undefined);
}
const pushable = () => STORE.shared && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const b64uBytes = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4)), (c) => c.charCodeAt(0));
// Subscribes this phone for the signed-in person. ask = may show the browser's permission prompt (needs a tap).
async function pushOn(ask) {
    if (!pushable())
        return false;
    if (Notification.permission !== 'granted' && (!ask || (await Notification.requestPermission()) !== 'granted'))
        return false;
    try {
        const reg = await navigator.serviceWorker.register('sw.js');
        await navigator.serviceWorker.ready;
        let sub = await reg.pushManager.getSubscription();
        if (!sub) {
            const { key } = await (await STORE.api('a=vapid')).json();
            sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64uBytes(key) });
        }
        return (await STORE.api('a=subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint }) })).ok;
    }
    catch (e) {
        return false;
    }
}
// Sign-out: the server forgets which person this phone was. Uses the token explicitly — logout clears it right after.
function pushOff(token) {
    if (!pushable() || !token)
        return;
    navigator.serviceWorker.getRegistration().then((reg) => reg && reg.pushManager.getSubscription()).then((sub) => {
        if (sub)
            return STORE.api('a=subscribe&token=' + encodeURIComponent(token), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint, off: true }) });
    }).catch(() => undefined);
}
async function turnOnPush() {
    const ok = await pushOn(true);
    flash(ok ? 'ok' : 'warn', ok ? 'Notifications are on for this phone.' : Notification.permission === 'denied' ? 'Notifications are blocked — allow them for this site in your browser settings.' : 'Notifications could not be turned on here.');
    render();
}
// Install prompt: Chrome/Android hands us its prompt; iPhone needs Share → Add to Home Screen.
let BIP = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); BIP = e; if (SESSION.get())
    render(); });
window.addEventListener('appinstalled', () => { BIP = null; lsSet('robobox_a2hs', 'done'); render(); });
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
async function installApp() { if (!BIP)
    return; await BIP.prompt(); BIP = null; lsSet('robobox_a2hs', 'done'); render(); }
function dismissInstall() { lsSet('robobox_a2hs', 'later'); lsSet('robobox_push_ask', 'later'); render(); }
function installCard() {
    const install = !standalone() && !lsGet('robobox_a2hs');
    const push = pushable() && Notification.permission === 'default' && !lsGet('robobox_push_ask');
    if (!install && !push)
        return '';
    const how = BIP ? `<button class="btn block cta" onclick="installApp()">${ic('download', 18)}Add to home screen</button>`
        : isIOS() ? `<ol class="a2hs-steps"><li>Tap <b>Share</b> ${ic('upload', 16)} at the bottom of Safari</li><li>Choose <b>Add to Home Screen</b></li><li>Open Robobox from your home screen${'PushManager' in window ? '' : ' to turn on notifications'}</li></ol>`
            : `<p class="hint">Open your browser menu <b>⋮</b> and tap <b>Add to Home screen</b> or <b>Install app</b>.</p>`;
    return `<section class="card a2hs" role="region" aria-label="Get the app"><div class="a2hs-head"><img src="assets/icon-192.png" width="44" height="44" alt=""><div>
      <b>${install ? 'Add Robobox to your home screen' : 'Turn on notifications'}</b><small>${install ? 'It opens like an app, full screen, and can notify you about leave, requests and updates.' : 'Hear about leave, requests, tasks and updates as they happen.'}</small></div></div>
    ${install ? how : ''}${push ? `<button class="btn block${install ? ' ghost' : ' cta'}" onclick="turnOnPush()">${ic('megaphone', 18)}Turn on notifications</button>` : ''}
    <button class="link-btn" onclick="dismissInstall()">Not now</button></section>`;
}
function notifCard() {
    if (!pushable())
        return '';
    const st = Notification.permission;
    return `<section class="card"><h3 class="card-title">Notifications on this phone</h3>
    <p class="hint">${st === 'granted' ? 'On — you get leave, request, task and update alerts here.' : st === 'denied' ? 'Blocked in your browser settings. Allow notifications for this site to turn them on.' : 'Off.'}</p>
    ${st === 'default' ? `<button class="btn block" onclick="turnOnPush()">${ic('megaphone', 18)}Turn on notifications</button>` : ''}</section>`;
}
/* ================= month helpers ================= */
const monthOf = (offset) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + offset); return isoLocal(d).slice(0, 7); };
const daysIn = (month) => { const out = []; for (let d = month + '-01'; d <= lastDayOf(month); d = addDays(d, 1))
    out.push(d); return out; };
// A month grid (Monday first). cell(iso, dayNumber) draws each day.
function monthGrid(month, cell) {
    const lead = (parseD(month + '-01').getDay() + 6) % 7;
    return `<div class="cal-grid cal-wk">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((w) => `<span>${w}</span>`).join('')}</div>
    <div class="cal-grid">${'<span class="cal-pad"></span>'.repeat(lead)}${daysIn(month).map((iso, i) => cell(iso, i + 1)).join('')}</div>`;
}
/* ================= next-visit calendar (visit form) ================= */
let NC = 0; // months ahead shown
function nextCal() {
    var _a;
    const u = SESSION.get();
    const month = monthOf(NC);
    const min = addDays(todayStr(), 1);
    const sel = ((_a = document.getElementById('jNext')) === null || _a === void 0 ? void 0 : _a.value) || '';
    const plans = STORE.get('plans').filter((p) => p.mod === u.name && p.status === 'Planned');
    const hols = STORE.get('holidays');
    return `<div class="cal-head"><button type="button" class="icon-btn" aria-label="Previous month" onclick="ncNav(-1)"${NC <= 0 ? ' disabled' : ''}>${ic('chevL')}</button>
      <b>${monthName(month)}</b><button type="button" class="icon-btn" aria-label="Next month" onclick="ncNav(1)"${NC >= 11 ? ' disabled' : ''}>${ic('chevR')}</button></div>` +
        monthGrid(month, (iso, d) => {
            const p = plans.some((x) => x.date === iso), h = hols.some((x) => x.date === iso);
            return `<button type="button" class="cal-day${iso === todayStr() ? ' today' : ''}${iso === sel ? ' sel' : ''}" ${iso < min ? 'disabled' : `onclick="ncPick('${iso}')"`} aria-label="${fmtLong(iso)}${p ? ', visit planned' : ''}${h ? ', holiday' : ''}"${iso === sel ? ' aria-pressed="true"' : ''}>
        <span>${d}</span><span class="cal-dots">${p ? '<i class="d-plan"></i>' : ''}${h ? '<i class="d-hol"></i>' : ''}</span></button>`;
        }) +
        `<div class="cal-legend"><span><i class="d-plan"></i>Already planned</span><span><i class="d-hol"></i>Holiday</span></div>`;
}
function ncNav(d) { NC = Math.max(0, Math.min(11, NC + d)); $('ncBox').innerHTML = nextCal(); }
function ncPick(iso) {
    $('jNext').value = iso;
    setErr('jNextErr', '');
    NC = (Number(iso.slice(0, 4)) - new Date().getFullYear()) * 12 + Number(iso.slice(5, 7)) - 1 - new Date().getMonth();
    $('ncBox').innerHTML = nextCal();
    $('jNextShow').innerHTML = `Next visit: <b>${fmtLong(iso)}</b>`;
}
/* ================= coordinator: a visit that didn't happen ================= */
let NV = { school: '', date: '' }; // prefilled from a missed plan on the calendar
function notVisitedFor(id) { const p = STORE.get('plans').find((x) => x.id === id); if (p)
    NV = { school: p.school, date: p.date }; go('visit'); setTimeout(() => { var _a; return (_a = document.getElementById('nvReason')) === null || _a === void 0 ? void 0 : _a.focus(); }, 50); }
function notVisitedCard(u) {
    const today = todayStr();
    const sel = NV.school;
    const date = NV.date || today;
    return `<section class="card" id="nvCard"><h3 class="card-title">Couldn't visit a school?</h3>
    <p class="hint">Tell Parth and Manish why — for today, a missed plan, or a visit you can't make.</p>
    <label class="field-l" for="nvSchool">School</label><select id="nvSchool">${schoolsOfMod(u.name).map((s) => `<option value="${s.id}"${s.id === sel ? ' selected' : ''}>${esc(s.name)}</option>`).join('')}</select>
    <label class="field-l" for="nvDate">Date of the visit</label><input id="nvDate" type="date" value="${date}">
    <label class="field-l" for="nvReason">Reason <span class="req-tag">Required</span></label><textarea id="nvReason" rows="3" placeholder="e.g. School closed for exams; moved to Thursday"></textarea>
    <p class="err" id="nvReasonErr" role="alert"></p>
    <button class="btn block ghost" onclick="saveNotVisited()">${ic('send', 18)}Send update</button></section>`;
}
function saveNotVisited() {
    const u = SESSION.get();
    const school = $('nvSchool').value, date = $('nvDate').value, reason = $('nvReason').value.trim();
    if (!date) {
        setErr('nvReasonErr', 'Pick the date.');
        return;
    }
    if (reason.length < 10) {
        setErr('nvReasonErr', 'Add a short reason — a sentence is enough.');
        $('nvReason').focus();
        return;
    }
    const at = new Date().toISOString();
    const plan = STORE.get('plans').find((p) => p.mod === u.name && p.school === school && p.date === date && p.status === 'Planned');
    if (plan)
        STORE.update('plans', plan.id, { status: 'Not visited', reason, reasonAt: at });
    else
        STORE.add('plans', { mod: u.name, school, date, status: 'Not visited', reason, reasonAt: at });
    notify(topKeys(), `${u.name} couldn't visit ${schoolLabel(schoolName(school))}`, `${fmtD(date)} · ${reason}`);
    NV = { school: '', date: '' };
    flash('ok', 'Update sent to Parth and Manish.');
    render();
}
const notVisited = (mod, month) => STORE.get('plans').filter((p) => p.mod === mod && p.status === 'Not visited' && p.date.startsWith(month));
/* ================= sign-in / sign-out tracker ================= */
// Tracked from the day the app went live (the first check-in anyone made), or from when a teacher was added if later.
// Holidays, weekly offs and approved leave never count. Today counts once the day is over.
let LIVE = '';
function trackFrom(name) {
    var _a;
    if (!LIVE)
        LIVE = STORE.get('attendance').reduce((m, a) => (!m || a.date < m ? a.date : m), '');
    const added = (((_a = STORE.get('members').find((x) => x.role === 'teacher' && x.name === name)) === null || _a === void 0 ? void 0 : _a.createdAt) || '').slice(0, 10);
    return LIVE && added > LIVE ? added : LIVE;
}
function misses(name, from, to) {
    const start = trackFrom(name);
    if (!start)
        return [];
    const recs = teacherAtt(name);
    const out = [];
    const end = to < todayStr() ? to : addDays(todayStr(), -1);
    for (let d = from < start ? start : from; d <= end; d = addDays(d, 1)) {
        const day = recs.filter((a) => a.date === d && a.inTime);
        if (day.length) {
            if (day.some((a) => !a.outTime))
                out.push({ date: d, kind: 'out' });
        }
        else if (dayState(name, d, start) === 'absent')
            out.push({ date: d, kind: 'in' });
    }
    return out;
}
const workingToday = (name) => worksOn(name, todayStr()) && !STORE.get('holidays').some((h) => h.date === todayStr()) && !leaveOn(name);
const notInToday = (names) => names.filter((n) => workingToday(n) && !teacherAtt(n).some((a) => a.date === todayStr() && a.inTime));
function lastWorkday() { let d = addDays(todayStr(), -1); for (let i = 0; i < 10 && (!CONFIG.workDays.includes(parseD(d).getDay()) || STORE.get('holidays').some((h) => h.date === d)); i++)
    d = addDays(d, -1); return d; }
const missLabel = (m) => m.kind === 'in' ? 'No sign-in' : 'No sign-out';
// One person's misses in a month (teacher's attendance, and the teacher page for coordinators and leadership).
// Reconciling a missed sign-out: the time she left, why it wasn't recorded (a fixed choice) and a sentence about it.
let REC = '';
// From the 25th, Home reminds a teacher of this month's days with no sign-out (a push goes out the same day, from the server).
const reconDue = (name) => Number(todayStr().slice(8)) >= 25 ? misses(name, todayStr().slice(0, 7) + '-01', todayStr()).filter((m) => { var _a, _b; return m.kind === 'out' && ((_b = (_a = openOn(name, m.date)) === null || _a === void 0 ? void 0 : _a.recon) === null || _b === void 0 ? void 0 : _b.status) !== 'Pending'; }).length : 0;
const RECON_TYPES = ['Forgot to sign out', 'Network issue'];
const openOn = (name, d) => teacherAtt(name).filter((a) => a.date === d && a.inTime && !a.outTime).sort((a, b) => b.inTime.localeCompare(a.inTime))[0];
function openRecon(d) { REC = d; render(); setTimeout(() => { var _a; return (_a = $('rcTime')) === null || _a === void 0 ? void 0 : _a.focus(); }, 0); }
function reconForm(name, d) {
    const a = openOn(name, d);
    const exp = expectedOut(name, d);
    return `<section class="recon-form"><b>Sign-out for ${fmtLong(d)}</b><small class="hint">You signed in at ${fmtT(a === null || a === void 0 ? void 0 : a.inTime)}${exp ? ` · your out time is ${exp}` : ''}. Your coordinator approves it before it counts.</small>
    <label class="field-l" for="rcTime">Time you left</label><input type="time" id="rcTime" value="${exp || ''}">
    <label class="field-l" for="rcType">Why wasn't it recorded?</label><select id="rcType"><option value="">Choose…</option>${RECON_TYPES.map((t) => `<option>${t}</option>`).join('')}</select>
    <label class="field-l" for="rcWhy">Tell us what happened <span class="req-tag">Required</span></label><textarea id="rcWhy" rows="2" placeholder="e.g. Left in a hurry for a parent meeting and the app didn't load"></textarea>
    <p class="err" id="rcErr" role="alert"></p>
    <div class="btn-row"><button class="btn sm" onclick="saveRecon('${d}')">${ic('send', 16)}Send to coordinator</button><button class="btn ghost sm" onclick="REC='';render()">Cancel</button></div></section>`;
}
function saveRecon(d) {
    const u = SESSION.get();
    const a = openOn(u.name, d);
    if (!a) {
        REC = '';
        render();
        return;
    }
    const tm = $('rcTime').value;
    const type = $('rcType').value;
    const why = $('rcWhy').value.trim();
    if (!tm) {
        setErr('rcErr', 'Enter the time you left.');
        return;
    }
    if (!type) {
        setErr('rcErr', 'Choose why it wasn\'t recorded.');
        return;
    }
    if (why.length < 5) {
        setErr('rcErr', 'Add a short reason — a sentence is enough.');
        return;
    }
    const out = new Date(`${d}T${tm}:00`);
    if (out.getTime() <= new Date(a.inTime).getTime()) {
        setErr('rcErr', `The time you left must be after you signed in (${fmtT(a.inTime)}).`);
        return;
    }
    const outT = out.toISOString();
    STORE.update('attendance', a.id, { recon: { type, reason: why, at: new Date().toISOString(), out: outT, status: 'Pending' } });
    notify([modKey(u.name)], `Sign-out correction to approve · ${u.name}`, `${fmtD(d)} · left at ${fmtT(outT)} · ${type}: ${why}`);
    REC = '';
    flash('ok', `Sent to your coordinator. ${fmtD(d)} counts once they approve it.`);
    render();
}
// Coordinator approves → the sign-out is registered (hours, left-early). Not approved → the day stays unsigned-out and she can try again.
function decideRecon(id, ok) {
    var _a;
    const u = SESSION.get();
    const a = STORE.get('attendance').find((x) => x.id === id);
    if (!a || !a.recon || a.recon.status !== 'Pending')
        return;
    if (!(u.role === 'mod' && ((_a = STORE.teacher(a.teacher)) === null || _a === void 0 ? void 0 : _a.mod) === u.name) && !isTop(u)) {
        flash('err', "Only the teacher's coordinator can approve this.");
        return;
    }
    const recon = { ...a.recon, status: ok ? 'Approved' : 'Rejected', by: u.name };
    STORE.update('attendance', id, ok ? { outTime: a.recon.out, outSchool: a.inSchool, outEarly: earlyMins(a.teacher, a.recon.out, a.inSchool), recon } : { recon });
    notify(['teacher:' + a.teacher], `Sign-out correction ${ok ? 'approved' : 'not approved'} · ${fmtD(a.date)}`, ok ? `Left at ${fmtT(a.recon.out)} is now on your attendance.` : `By ${u.name} — talk to them, or send a corrected time.`);
    flash('ok', ok ? `Approved — ${a.teacher}'s sign-out for ${fmtD(a.date)} is registered.` : 'Not approved — the teacher can send it again.');
    render();
}
function reconCard(u) {
    const names = teachersOfMod(u.name).map((t) => t.name);
    const xs = STORE.get('attendance').filter((a) => { var _a; return ((_a = a.recon) === null || _a === void 0 ? void 0 : _a.status) === 'Pending' && names.includes(a.teacher); }).sort((a, b) => a.date.localeCompare(b.date));
    if (!xs.length)
        return '';
    return `<h2 class="section-title">Sign-out corrections to approve · ${xs.length}</h2><div class="card list">${xs.map((a) => `<div class="row-item wrap-end"><span class="avatar">${initials(a.teacher)}</span>
    <span class="row-main"><b>${esc(a.teacher)} · ${fmtD(a.date)}</b><small>Signed in ${fmtT(a.inTime)} · says she left at <b>${fmtT(a.recon.out)}</b> (${hm(sessMins({ ...a, outTime: a.recon.out }))})${expectedOut(a.teacher, a.date) ? ` · out time ${expectedOut(a.teacher, a.date)}` : ''}</small>
      <small>${esc(a.recon.type)}: “${esc(a.recon.reason)}”</small></span>
    <span class="row-end"><button class="btn sm" onclick="decideRecon('${a.id}',true)">${ic('check', 16)}Approve</button><button class="btn ghost sm" onclick="decideRecon('${a.id}',false)">${ic('x', 16)}Not approved</button></span></div>`).join('')}</div>`;
}
// Shown under a reconciled sign-out wherever check-ins are listed.
const reconNote = (a) => !a.recon ? '' : `<br><small class="recon-tag">${a.recon.status === 'Pending' ? `Correction to ${fmtT(a.recon.out)} awaiting coordinator` : a.recon.status === 'Rejected' ? 'Correction not approved' : `Reconciled${a.recon.by ? ' · approved by ' + esc(a.recon.by) : ''}`} · ${esc(a.recon.type)}: ${esc(a.recon.reason)}</small>`;
function missCard(name, month, mine) {
    const ms = misses(name, month + '-01', lastDayOf(month));
    const nIn = ms.filter((m) => m.kind === 'in').length;
    const todayLine = month === todayStr().slice(0, 7) && notInToday([name]).length ? `<div class="notice brand">${ic('clock', 18)}<span>${mine ? "You haven't" : 'Has not'} signed in today yet.</span></div>` : '';
    return `<h2 class="section-title">Sign-in tracker · ${monthName(month)}</h2>${todayLine}<section class="card">
    <div class="card-head"><b>${ms.length ? `${nIn} missed sign-in${nIn === 1 ? '' : 's'} · ${ms.length - nIn} missed sign-out${ms.length - nIn === 1 ? '' : 's'}` : 'Nothing missed'}</b></div>
    ${ms.length ? `<div class="list">${ms.slice().reverse().map((m) => { var _a, _b, _c, _d, _e; return `<div class="row-item compact wrap-end">${dateChip(m.date)}<span class="row-main"><b>${missLabel(m)}</b><small>${parseD(m.date).toLocaleDateString([], { weekday: 'long' })}${m.kind === 'out' ? ` · signed in ${fmtT((_a = openOn(name, m.date)) === null || _a === void 0 ? void 0 : _a.inTime)}` : ''}</small></span><span class="row-end">${((_c = (_b = openOn(name, m.date)) === null || _b === void 0 ? void 0 : _b.recon) === null || _c === void 0 ? void 0 : _c.status) === 'Pending' ? badge('Awaiting coordinator', 'blue') : mine && m.kind === 'out' && REC !== m.date ? `<button class="btn sm" onclick="openRecon('${m.date}')">${ic('clock', 16)}${((_e = (_d = openOn(name, m.date)) === null || _d === void 0 ? void 0 : _d.recon) === null || _e === void 0 ? void 0 : _e.status) === 'Rejected' ? 'Send again' : 'Reconcile'}</button>` : badge(m.kind === 'in' ? 'Absent' : 'Not signed out', m.kind === 'in' ? 'red' : 'amber')}</span></div>${mine && REC === m.date ? reconForm(name, m.date) : ''}`; }).join('')}</div>`
        : `<p class="hint">${mine ? 'You signed in and out' : 'Signed in and out'} on every working day this month.</p>`}</section>`;
}
// A group's tracker (coordinator: her teachers · leadership: everyone).
function trackerCard(names, title) {
    if (!names.length)
        return '';
    const month = todayStr().slice(0, 7);
    const lw = lastWorkday();
    const notIn = notInToday(names);
    const notOut = names.filter((n) => teacherAtt(n).some((a) => a.date === lw && a.inTime && !a.outTime));
    const rows = names.map((n) => { const ms = misses(n, month + '-01', lastDayOf(month)); return { n, i: ms.filter((m) => m.kind === 'in').length, o: ms.filter((m) => m.kind === 'out').length }; })
        .filter((r) => r.i + r.o).sort((a, b) => b.i + b.o - (a.i + a.o));
    const inToday = names.filter((n) => teacherAtt(n).some((a) => a.date === todayStr() && a.inTime));
    const who = (ns, none) => ns.length ? `<div class="list">${ns.map((n) => `<button class="row-item tap compact" onclick="openTeacher('${esc(n)}')"><span class="avatar">${initials(n)}</span><span class="row-main"><b>${esc(n)}</b></span>${ic('chevR', 18)}</button>`).join('')}</div>` : `<p class="hint">${none}</p>`;
    const tile = (k, label, n, icon, tone = '') => `<button class="stat tap${TRK === k ? ' on' : ''}" aria-expanded="${TRK === k}" onclick="setTrk('${k}')"><div class="stat-top"><span class="stat-ic ${tone}">${ic(icon, 16)}</span><span class="stat-l">${label}</span></div><div class="stat-n">${n}</div></button>`;
    const list = TRK === 'in' ? who(inToday, 'Nobody has signed in yet today.') : TRK === 'notin' ? who(notIn, 'Everyone due today has signed in.') : TRK === 'out' ? who(notOut, 'Everyone signed out.')
        : TRK === 'month' ? (rows.length ? `<div class="table-wrap"><table class="tbl clickable"><thead><tr><th>Teacher</th><th class="num">No sign-in</th><th class="num">No sign-out</th></tr></thead><tbody>
      ${rows.map((r) => `<tr tabindex="0" onclick="openTeacher('${esc(r.n)}')"><td>${esc(r.n)}</td><td class="num">${r.i}</td><td class="num">${r.o}</td></tr>`).join('')}</tbody></table></div>` : '<p class="hint">Nothing missed this month.</p>') : '';
    return `<h2 class="section-title">${title}</h2>
    <div class="kpis tracker">${tile('in', 'Signed in today', `${inToday.length}<small> of ${names.length}</small>`, 'check', 'green')}${tile('notin', 'Not signed in', notIn.length, 'clock', notIn.length ? 'amber' : '')}
      ${tile('out', `No sign-out · ${fmtD(lw)}`, notOut.length, 'logout', notOut.length ? 'amber' : '')}${tile('month', `Missed in ${monthName(month).split(' ')[0]}`, `${rows.length}<small> teachers</small>`, 'calendar', rows.length ? 'red' : '')}</div>
    ${list ? `<section class="card tracker-list">${list}</section>` : '<p class="hint">Tap a card to see who.</p>'}`;
}
let TRK = '';
function setTrk(k) { TRK = TRK === k ? '' : k; render(); }
/* ---- lesson progress workbook: month by month, every part, with reasons (teacher: own · coordinator: her teachers · leadership: all) ---- */
function lessonProgressBook(names, filename) {
    const m1 = todayStr().slice(0, 7);
    const months = planMonths().filter((m) => m >= PLAN_FROM && m <= m1);
    const multi = names.length > 1;
    const T = (n) => multi ? [n] : [];
    const pct = (a, b) => b ? Math.round((100 * a) / b) : '';
    const summary = [[...(multi ? ['Teacher'] : []), 'Month', 'Standards', 'Lesson parts', 'Done', 'Carried forward', 'Overdue', 'Not due yet', 'Done (%)', 'Modules completed', 'Modules in progress']];
    const lessons = [[...(multi ? ['Teacher'] : []), 'Month', 'Week', 'Dates', 'Std', 'Module', 'Part', 'Lesson', 'Status', 'Done on', 'Reason (carry forward)', 'Carried to', 'Decided by']];
    const modules = [[...(multi ? ['Teacher'] : []), 'Month', 'Std', 'Module', 'Theory done', 'Activity done', 'Parts done', 'Status']];
    const carries = [[...(multi ? ['Teacher'] : []), 'Asked on', 'From', 'Std', 'Week', 'Part', 'Reason', 'Decision', 'By', 'Moved to']];
    names.forEach((n) => {
        months.forEach((m) => {
            const its = planItems(n, m, m);
            if (!its.length)
                return;
            const c = (...k) => its.filter((x) => k.includes(x.st)).length;
            const mods = modulesOf(n, m + '-01', lastDayOf(m));
            summary.push([...T(n), monthName(m), Array.from(new Set(its.map((x) => x.std))).join(', '), its.length, c('done'), c('carried', 'asked'), c('overdue'), c('due', 'later'), pct(c('done'), its.length),
                mods.filter((x) => x.status === 'Completed').length, mods.filter((x) => x.status === 'In progress').length]);
            its.forEach((x) => {
                var _a, _b, _c, _d;
                return lessons.push([...T(n), monthName(m), x.week, wkLabel(m, x.week), x.std, modName(x.module), x.part === 'theory' ? 'Theory' : 'Activity', x.text, ST_LABEL[x.st],
                    x.st === 'done' && ((_a = x.mark) === null || _a === void 0 ? void 0 : _a.doneAt) ? fmtD(x.mark.doneAt.slice(0, 10)) : '', ((_b = x.mark) === null || _b === void 0 ? void 0 : _b.reason) || '', ((_c = x.mark) === null || _c === void 0 ? void 0 : _c.carry) === 'Approved' && x.mark.to ? monthName(x.mark.to) : '', ((_d = x.mark) === null || _d === void 0 ? void 0 : _d.decidedBy) || '']);
            });
            Array.from(new Set(its.map((x) => `${x.std}|${x.module}`))).forEach((k) => {
                const g = its.filter((x) => `${x.std}|${x.module}` === k);
                const ok = (p) => g.filter((x) => x.part === p);
                const done = g.filter((x) => x.st === 'done').length;
                modules.push([...T(n), monthName(m), k.split('|')[0], modName(k.split('|')[1]), `${ok('theory').filter((x) => x.st === 'done').length} of ${ok('theory').length}`, `${ok('activity').filter((x) => x.st === 'done').length} of ${ok('activity').length}`,
                    `${done} of ${g.length}`, done === g.length ? 'Completed' : done || g.some((x) => x.st === 'carried' || x.st === 'asked') ? 'In progress' : 'Not started']);
            });
        });
        STORE.get('planMarks').filter((x) => x.teacher === n && x.carry).sort((a, b) => a.at.localeCompare(b.at)).forEach((x) => carries.push([...T(n), fmtD(x.at.slice(0, 10)), monthName(x.month), x.std, x.week, x.part === 'theory' ? 'Theory' : 'Activity',
            x.reason || '', x.carry === 'Pending' ? 'Pending' : x.carry === 'Approved' ? 'Approved' : 'Not approved', x.decidedBy || '', x.carry === 'Approved' && x.to ? monthName(x.to) : '']));
    });
    downloadBook(filename, [['Month by month', summary], ['Every lesson', lessons], ['Modules', modules], ['Carry-forward requests', carries]]);
}
function dlMyLessons() { const u = SESSION.get(); lessonProgressBook([u.name], `robobox-lesson-progress-${u.name.replace(/\W+/g, '-').toLowerCase()}-${todayStr()}.xlsx`); }
function dlTeamLessons() {
    const u = SESSION.get();
    const names = (u.role === 'mod' ? teachersOfMod(u.name) : STORE.get('teachers')).map((t) => t.name).filter((n) => stdsOf(n).length);
    if (!names.length) {
        flash('warn', 'No teacher has picked their standards yet.');
        return;
    }
    lessonProgressBook(names, `robobox-lesson-progress-${u.role === 'mod' ? u.name.replace(/\W+/g, '-').toLowerCase() : 'all-teachers'}-${todayStr()}.xlsx`);
}
/* ================= monthly summary (printable → Save as PDF) ================= */
function printDoc(html) {
    let el = document.getElementById('print');
    if (!el) {
        el = document.createElement('div');
        el.id = 'print';
        document.body.appendChild(el);
    }
    el.innerHTML = html;
    document.body.classList.add('printing');
    const done = () => { document.body.classList.remove('printing'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    const img = el.querySelector('img');
    const fire = () => setTimeout(() => window.print(), 60);
    if (img && !img.complete) {
        img.onload = fire;
        img.onerror = fire;
    }
    else
        fire();
}
function reportCard(u) {
    return `<section class="card"><h3 class="card-title">Monthly report</h3>
    <p class="hint">A one-page summary${u.role === 'teacher' ? ' of your attendance, classes and modules' : ' of your visits and your teachers'}. In the print window choose <b>Save as PDF</b>.</p>
    <label class="field-l" for="rpMonth">Month</label><input id="rpMonth" type="month" value="${todayStr().slice(0, 7)}" max="${todayStr().slice(0, 7)}">
    <button class="btn ghost block" onclick="downloadMonthReport()">${ic('download', 18)}Download report (PDF)</button></section>`;
}
function downloadMonthReport() {
    const u = SESSION.get();
    const month = ($('rpMonth').value || todayStr().slice(0, 7)).slice(0, 7);
    printDoc(u.role === 'teacher' ? teacherMonthHtml(u.name, month) : coordMonthHtml(u.name, month));
}
const rpTable = (head, rows, empty = 'Nothing this month.') => rows.length
    ? `<table><thead><tr>${head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${esc(String(c !== null && c !== void 0 ? c : ''))}</td>`).join('')}</tr>`).join('')}</tbody></table>` : `<p class="rp-empty">${empty}</p>`;
const rpKpis = (xs) => `<div class="rp-kpis">${xs.map(([l, v]) => `<div><b>${esc(String(v))}</b><span>${esc(l)}</span></div>`).join('')}</div>`;
const rpHead = (title, who, sub, month) => `<header class="rp-head"><img src="assets/logo.webp" alt="The Robobox"><div><h1>${esc(title)} · ${esc(monthName(month))}</h1><p><b>${esc(who)}</b> · ${esc(sub)}</p></div></header>`;
// Attendance numbers for one teacher in one whole calendar month (home ring, reports, Excel).
// workdays = every day of the month she works (her approved timings, else Mon–Sat) minus company holidays, plus any
// other day they actually checked in — so present can never exceed it. Leave stays in: it's their choice, shown on its own.
function attMonth(name, month) {
    const start = trackFrom(name);
    const today = todayStr();
    const ds = daysIn(month);
    const st = ds.map((d) => d <= today ? dayState(name, d, start)
        : STORE.get('holidays').some((h) => h.date === d) ? 'holiday' : !worksOn(name, d) ? 'off' : leaveOn(name, d) ? 'leave' : 'none');
    const n = (k) => st.filter((x) => x === k).length;
    const ms = misses(name, month + '-01', lastDayOf(month));
    return { workdays: st.filter((x) => !['holiday', 'off'].includes(x)).length, present: n('present') + n('late'), late: n('late'), absent: n('absent'), leave: n('leave'), holiday: n('holiday'),
        noOut: ms.filter((m) => m.kind === 'out').length, avgDelay: avgOf(teacherAtt(name).filter((a) => a.inTime && a.date.startsWith(month))) };
}
function teacherMonthHtml(name, month) {
    var _a;
    const t = STORE.teacher(name);
    const from = month + '-01', to = lastDayOf(month);
    const a = attMonth(name, month);
    const wh = workHours(name, from, to);
    const ss = sessionsOf(name, from, to);
    const mods = modulesOf(name, from, to);
    const c = (k) => ss.filter((s) => s.st === k).length;
    const recs = teacherAtt(name).filter((r) => r.date.startsWith(month)).reverse();
    const visits = STORE.get('feedback').filter((f) => f.teacher === name && f.date.startsWith(month));
    const leaves = STORE.get('leaves').filter((l) => l.teacher === name && l.from <= to && l.to >= from && l.status !== 'Cancelled');
    const reqs = STORE.get('requests').filter((r) => r.teacher === name && (r.createdAt || '').startsWith(month));
    const covers = STORE.get('assignments').filter((x) => x.teachers.includes(name) && x.from <= to && x.to >= from);
    return rpHead('Monthly summary', ((_a = profileOf('teacher', name)) === null || _a === void 0 ? void 0 : _a.fullName) || name, `Teacher · ${schoolsOfTeacher(t).map((s) => schoolLabel(s.name)).join(', ')} · Coordinator ${t.mod}`, month) +
        `<h2>Attendance</h2>${rpKpis([['Working days', a.workdays], ['Present', a.present], ['Late', a.late], ['No sign-in', a.absent], ['No sign-out', a.noOut], ['On leave', a.leave], ['Avg delay (min)', a.avgDelay], ['Hours worked', hm(wh.total)], ['Avg hours / day', hm(wh.perDay)], ['Avg hours / week', hm(wh.perWeek)]])}
    ${rpTable(['Date', 'In', 'Out', 'Hours', 'Delay', 'School'], recs.map((r) => { var _a; return [fmtD(r.date), fmtT(r.inTime), r.outTime ? fmtT(r.outTime) + (r.recon ? ` (reconciled · ${r.recon.type}: ${r.recon.reason}${r.recon.by ? ' · approved by ' + r.recon.by : ''})` : '') : ((_a = r.recon) === null || _a === void 0 ? void 0 : _a.status) === 'Pending' ? 'Correction awaiting coordinator' : 'Not signed out', r.outTime ? hm(sessMins(r)) : '', firstIns(recs.filter((x) => x.date === r.date))[0] !== r ? 'Back in' : r.inLate ? r.inLate + ' min' : 'On time', schoolLabel(schoolName(r.inSchool))]; }), 'No check-ins this month.')}
    <h2>Classes</h2>${rpKpis([['Lesson parts planned', ss.length], ['Done', c('Done')], ['Carried forward', c('Carried forward') + c('Carry-forward asked')], ['Overdue', c('Overdue')], ['Not due yet', c('This week') + c('Coming up')], ['% done', ss.length ? Math.round((100 * c('Done')) / ss.length) + '%' : '—']])}
    <h2>Modules</h2>${rpKpis([['Completed', mods.filter((m) => m.status === 'Completed').length], ['In progress', mods.filter((m) => m.status === 'In progress').length], ['Not started', mods.filter((m) => m.status === 'Not started').length]])}
    ${rpTable(['Module', 'Status', 'Sessions done'], mods.map((m) => [m.name, m.status, `${m.done} of ${m.sessions}`]), 'No modules scheduled this month.')}
    ${rpTable(['Week', 'Std', 'Part', 'Lesson', 'Status', 'Reason'], ss.map((s) => [`Wk ${s.week}`, s.std, s.part, s.text, s.st, s.reason]), 'No lessons this month.')}
    <h2>Coordinator visits</h2>${rpTable(['Date', 'Coordinator', 'School', 'Standards', 'Lesson / topic'], visits.map((f) => [fmtD(f.date), f.mod, schoolLabel(schoolName(f.school)), f.grade, f.module]), 'No visits this month.')}
    ${covers.length ? `<h2>School changes</h2>${rpTable(['School', 'From', 'To', 'Reason'], covers.map((x) => [schoolLabel(schoolName(x.school)), fmtD(x.from), fmtD(x.to), x.reason]))}` : ''}
    <h2>Leave</h2>${rpTable(['Type', 'From', 'To', 'Status'], leaves.map((l) => [l.type, fmtD(l.from), fmtD(l.to), l.status]), 'No leave this month.')}
    <h2>Component requests</h2>${rpTable(['Ref', 'Project', 'Status'], reqs.map((r) => [r.ref || '', kitLabel(r.project), reqStatus(r)]), 'No requests this month.')}
    <p class="rp-foot">Robobox Teacher Excellence · generated ${fmtLong(todayStr())}</p>`;
}
function coordMonthHtml(mod, month) {
    var _a;
    const from = month + '-01', to = lastDayOf(month);
    const v = visitStats(mod, month);
    const cis = STORE.get('modCheckins').filter((c) => c.mod === mod && c.date.startsWith(month)).sort((a, b) => a.at.localeCompare(b.at));
    const fbs = STORE.get('feedback').filter((f) => f.mod === mod && f.date.startsWith(month));
    const nv = notVisited(mod, month);
    const r = reasonFor(mod, month);
    const ts = teachersOfMod(mod);
    return rpHead('Monthly summary', ((_a = profileOf('mod', mod)) === null || _a === void 0 ? void 0 : _a.fullName) || mod, `Coordinator · ${plural(v.target, 'school')} · ${plural(ts.length, 'teacher')}`, month) +
        `<h2>School visits</h2>${rpKpis([['Schools visited', `${v.done} of ${v.target}`], ['Check-ins', cis.length], ['Reviews', fbs.length], ['Not visited (with reason)', nv.length]])}
    ${v.missing.length ? `<p>Not visited: ${esc(v.missing.map((s) => schoolLabel(s.name)).join(', '))}${r ? ` — reason: ${esc(r.reason)}` : ''}</p>` : ''}
    ${rpTable(['Date', 'School', 'Reached at', 'Left at', 'Reviews'], cis.map((c) => [fmtD(c.date), schoolLabel(schoolName(c.school)), fmtT(c.at), c.outAt ? `${fmtT(c.outAt)} (${stayText(c)})` : 'No check-out', fbs.filter((f) => f.school === c.school && f.date === c.date).length]), 'No check-ins this month.')}
    ${nv.length ? `<h2>Visits that didn't happen</h2>${rpTable(['Date', 'School', 'Reason'], nv.map((p) => [fmtD(p.date), schoolLabel(schoolName(p.school)), p.reason || '']))}` : ''}
    <h2>Teachers</h2>${rpTable(['Teacher', 'Present', 'No sign-in', 'No sign-out', 'Leave', 'Avg delay', 'Avg hours / day', 'Classes taken', '% done', 'Modules done', 'In progress', 'Reviews'], ts.map((t) => {
            const a = attMonth(t.name, month);
            const ss = sessionsOf(t.name, from, to);
            const d = ss.filter((s) => s.st === 'Done').length;
            const ms = modulesOf(t.name, from, to);
            return [t.name, `${a.present}/${a.workdays}`, a.absent, a.noOut, a.leave, a.avgDelay + ' min', hm(workHours(t.name, from, to).perDay), d, ss.length ? Math.round((100 * d) / ss.length) + '%' : '—', ms.filter((m) => m.status === 'Completed').length, ms.filter((m) => m.status === 'In progress').length, fbs.filter((f) => f.teacher === t.name).length];
        }))}
    <p class="rp-foot">Robobox Teacher Excellence · generated ${fmtLong(todayStr())}</p>`;
}
/* ================= teacher Excel: everything, for one teacher or many ================= */
function teacherBook(names, filename) {
    const today = todayStr(), month = today.slice(0, 7);
    const qids = CONFIG.pillars.flatMap((p) => p.q.map((q) => q[0]));
    const summary = [['Teacher', 'Full name', 'Coordinator', 'Schools', 'Grades', 'Phone', 'Standards', 'Lesson parts to date', 'Done', 'Carried forward', 'Overdue', 'Not due yet', '% done', 'Modules completed', 'Modules in progress',
            'Visits', 'Avg score', 'Latest RAG', 'Growth', 'Avg delay (min)', `Present (${monthName(month)})`, `No sign-in (${monthName(month)})`, `No sign-out (${monthName(month)})`, `Hours worked (${monthName(month)})`, `Avg hours / day (${monthName(month)})`, `Avg hours / week (${monthName(month)})`, 'Open requests']];
    const lessons = [['Teacher', 'Week starting', 'Week', 'Std', 'Module', 'Part', 'Lesson', 'Status', 'Reason', 'Done at']];
    const modules = [['Teacher', 'Module', 'Lesson parts', 'Done', 'Status']];
    const att = [['Teacher', 'Date', 'Day', 'Status', 'Expected in', 'Expected out', 'In', 'Out', 'Hours', 'Late (min)', 'Left early (min)', 'Worked late (min)', 'Why late', 'Reconciled sign-out', 'School in', 'School out', 'Distance in (m)']];
    const reviews = [['Teacher', 'Date', 'Coordinator', 'School', 'Standards', 'Lesson / topic', 'Students', 'Score', 'RAG', 'Independent?', 'Improvement area', 'Action', 'Observation', 'Action plan', 'Next visit', ...qids, ...CONFIG.critical.map((c) => c[0])]];
    const leave = [['Teacher', 'Type', 'From', 'To', 'Reason', 'Status', 'Decided by']];
    const reqs = [['Teacher', 'Ref', 'Placed', 'School', 'Project', 'Components', 'Status', 'Special case', 'Special reason', 'Decided by', 'Expected', 'Fulfilled']];
    const tasks = [['Teacher', 'Task', 'Detail', 'Due', 'From', 'Status', 'Done at']];
    const cover = [['Teacher', 'School', 'From', 'To', 'Reason', 'Assigned by']];
    names.forEach((n) => {
        var _a;
        const t = STORE.teacher(n);
        if (!t)
            return;
        const ss = sessionsOf(n, '0000-01-01', today);
        const c = (k) => ss.filter((s) => s.st === k).length;
        const ms = modulesOf(n, '0000-01-01', today);
        const r = teacherRag(n);
        const g = teacherGrowth(n);
        const a = attMonth(n, month);
        const wh = workHours(n, month + '-01', lastDayOf(month));
        summary.push([n, ((_a = profileOf('teacher', n)) === null || _a === void 0 ? void 0 : _a.fullName) || '', t.mod, schoolsOfTeacher(t).map((s) => s.name).join(', '), (t.grades || []).join(', '), t.phone || '', stdsOf(n).join(', '), ss.length, c('Done'), c('Carried forward') + c('Carry-forward asked'), c('Overdue'), c('This week') + c('Coming up'),
            ss.length ? Math.round((100 * c('Done')) / ss.length) : '', ms.filter((m) => m.status === 'Completed').length, ms.filter((m) => m.status === 'In progress').length,
            r.visits, r.avg != null ? r.avg.toFixed(2) : '', r.key === 'none' ? 'Unrated' : r.key, g != null ? g.toFixed(2) : '', avgLate(n), `${a.present}/${a.workdays}`, a.absent, a.noOut, hrs(wh.total), hrs(wh.perDay), hrs(wh.perWeek),
            STORE.get('requests').filter((q) => q.teacher === n && reqStatus(q) !== 'Fulfilled').length]);
        ss.forEach((s) => lessons.push([n, s.date, s.week, s.std, s.module, s.part, s.text, s.st, s.reason, s.at ? s.at.slice(0, 16).replace('T', ' ') : '']));
        ms.forEach((m) => modules.push([n, m.name, m.sessions, m.done, m.status]));
        const start = trackFrom(n);
        const recs = teacherAtt(n);
        if (start)
            for (let d = start; d <= today; d = addDays(d, 1)) {
                const st = dayState(n, d, start);
                const day = recs.filter((x) => x.date === d && x.inTime);
                if (st === 'off' && !day.length)
                    continue;
                if (day.length)
                    day.forEach((x) => { var _a, _b; return att.push([n, d, parseD(d).toLocaleDateString([], { weekday: 'short' }), x.outTime ? (x.inLate ? 'Late' : 'Present') : d < today ? 'No sign-out' : 'Signed in', expectedIn(n, d), expectedOut(n, d), fmtT(x.inTime), x.outTime ? fmtT(x.outTime) : '', x.outTime ? hrs(sessMins(x)) : '', x.inLate, (_a = x.outEarly) !== null && _a !== void 0 ? _a : '', (_b = x.outOver) !== null && _b !== void 0 ? _b : '', x.overReason || '', x.recon ? `${x.recon.status === 'Pending' ? 'Awaiting coordinator' : x.recon.status === 'Rejected' ? 'Not approved' : 'Approved' + (x.recon.by ? ' by ' + x.recon.by : '')} · ${x.recon.type}: ${x.recon.reason}${x.recon.out && !x.outTime ? ' · asked ' + fmtT(x.recon.out) : ''}` : '', schoolName(x.inSchool), x.outSchool ? schoolName(x.outSchool) : '', x.inDist]); });
                else
                    att.push([n, d, parseD(d).toLocaleDateString([], { weekday: 'short' }), st === 'absent' ? 'No sign-in' : DAY_LABEL[st] || (d === today ? 'Not signed in yet' : ''), expectedIn(n, d), expectedOut(n, d), '', '', '', '', '', '', '', '', '', '', '']);
            }
        teacherFeedback(n).slice().reverse().forEach((f) => reviews.push([n, f.date, f.mod, schoolName(f.school), f.grade, f.module, f.students, f.score != null ? f.score.toFixed(2) : '', f.rag,
            f.judgement.independence, f.judgement.improvement, f.judgement.action, f.note, f.actionPlan || '', f.nextVisit || '', ...qids.map((q) => { var _a; return (_a = f.ratings[q]) !== null && _a !== void 0 ? _a : ''; }), ...CONFIG.critical.map((c) => f.critical[c[0]] || '')]));
        STORE.get('leaves').filter((l) => l.teacher === n).forEach((l) => leave.push([n, l.type, l.from, l.to, l.reason, l.status, l.decidedBy || '']));
        STORE.get('requests').filter((q) => q.teacher === n).forEach((q) => reqs.push([n, q.ref || '', (q.createdAt || '').slice(0, 10), schoolName(q.school), kitLabel(q.project), reqLines(q).map((l) => `${l.component} ×${l.qty}`).join(', '),
            reqStatus(q), q.special ? 'Yes' : '', q.specialReason || '', q.decidedBy || '', q.eta || '', (q.fulfilledAt || '').slice(0, 10)]));
        STORE.get('tasks').filter((x) => x.teacher === n).forEach((x) => tasks.push([n, x.title, x.detail, x.due, x.by, x.status, (x.doneAt || '').slice(0, 10)]));
        STORE.get('assignments').filter((x) => x.teachers.includes(n)).forEach((x) => cover.push([n, schoolName(x.school), x.from, x.to, x.reason, x.by]));
    });
    downloadBook(filename, [['Summary', summary], ['Lessons', lessons], ['Modules', modules], ['Attendance', att], ['Reviews', reviews], ['Leave', leave], ['Requests', reqs], ['Tasks', tasks], ['School changes', cover]]);
}
function reportTeacher(name) { teacherBook([name], `robobox-${name.replace(/\W+/g, '-').toLowerCase()}-${todayStr()}.xlsx`); }
/* ================= component requests: 1st–5th, then special cases ================= */
const reqWindowOpen = (d = todayStr()) => Number(d.slice(8, 10)) <= 5;
// Operations sees normal requests and special ones Parth or Manish approved.
const forOps = (rs) => rs.filter((r) => !r.special || (r.decidedAt && r.status !== 'Rejected'));
function decideReq(id, ok) {
    const u = SESSION.get();
    if (!isTop(u)) {
        flash('err', 'Only Parth or Manish can approve special requests.');
        return;
    }
    const r = STORE.get('requests').find((x) => x.id === id);
    if (!r)
        return;
    STORE.update('requests', id, { status: ok ? 'Submitted' : 'Rejected', decidedBy: u.name, decidedAt: new Date().toISOString() });
    notify(['teacher:' + r.teacher], `Special request ${ok ? 'approved' : 'not approved'}`, `${r.ref || ''} · ${ok ? 'sent to Operations' : 'by ' + u.name}`);
    if (ok)
        notify(['ops:*'], 'New component request', `${r.ref || ''} · ${r.teacher} · special case approved by ${u.name}`);
    flash('ok', ok ? 'Approved — sent to Operations.' : 'Not approved.');
    render();
}
function specialReqCard(u) {
    const sp = STORE.get('requests').filter((r) => r.special).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    if (!sp.length)
        return '';
    const months = Array.from(new Set(sp.map((r) => (r.createdAt || '').slice(0, 7)))).filter(Boolean).slice(0, 6);
    return `<h2 class="section-title">Special component requests</h2>
    <section class="card"><div class="card-head"><b>Asked after the 5th, by month</b></div><div class="table-wrap"><table class="tbl"><thead><tr><th>Month</th><th class="num">Asked</th><th class="num">Approved</th><th class="num">Fulfilled</th><th>Teachers</th></tr></thead><tbody>
      ${months.map((m) => {
        const rs = sp.filter((r) => (r.createdAt || '').startsWith(m));
        const byT = {};
        rs.forEach((r) => { byT[r.teacher] = (byT[r.teacher] || 0) + 1; });
        return `<tr><td>${monthName(m)}</td><td class="num">${rs.length}</td><td class="num">${rs.filter((r) => r.decidedAt && r.status !== 'Rejected').length}</td><td class="num">${rs.filter((r) => r.fulfilledAt).length}</td>
          <td>${Object.entries(byT).map(([t, n]) => `${esc(t)}${n > 1 ? ' ×' + n : ''}`).join(', ')}</td></tr>`;
    }).join('')}</tbody></table></div></section>`;
}
/* ================= cover: teachers sent to another school for some days ================= */
let ASG = ''; // school change form, or Saturday work form
function openAssign() { ASG = 'change'; SEL = null; ADDM = false; render(); entered(); }
function closeAssign() { ASG = ''; PAGE = ''; render(); entered(); }
const satOn = (name, date = todayStr()) => STORE.get('assignments').find((x) => x.sat && x.teachers.includes(name) && x.from <= date && date <= x.to);
const nextSat = () => { let d = addDays(todayStr(), 1); while (parseD(d).getDay() !== 6)
    d = addDays(d, 1); return d; };
const canAssign = (u) => u.role === 'mod' || isTop(u);
const coversOn = (name, date = todayStr()) => STORE.get('assignments').filter((x) => x.teachers.includes(name) && x.from <= date && date <= x.to);
function coverRow(x, canDel) {
    return `<div class="row-item wrap-end"><span class="row-ic">${ic('pin', 18)}</span><span class="row-main"><b>${esc(x.teachers.join(', '))} → ${esc(schoolLabel(schoolName(x.school)))}</b>
    <small>${x.sat ? `Saturday ${fmtD(x.from)} · ${x.in}–${x.out}` : `${fmtD(x.from)}${x.to !== x.from ? '–' + fmtD(x.to) : ''}`} · ${esc(x.reason)} · by ${esc(x.by)}</small></span>
    <span class="row-end">${x.from <= todayStr() && todayStr() <= x.to ? badge('Today', 'blue') : ''}${canDel ? twoTap('as' + x.id, `delAssign('${x.id}')`, 'Remove school change') : ''}</span></div>`;
}
function assignForm(u) {
    const ts = (u.role === 'mod' ? teachersOfMod(u.name) : STORE.get('teachers')).slice().sort((a, b) => a.name.localeCompare(b.name));
    const mine = new Set(ts.map((t) => t.name));
    const today = todayStr();
    const sat = ASG === 'sat';
    const list = STORE.get('assignments').filter((x) => { var _a; return !!x.sat === sat && x.to >= today && (u.role !== 'mod' || x.teachers.some((n) => mine.has(n)) || ((_a = STORE.school(x.school)) === null || _a === void 0 ? void 0 : _a.mod) === u.name); }).sort((a, b) => a.from.localeCompare(b.from));
    return backLink('Back', 'closeAssign()') +
        (sat ? pageHead('Saturday work', 'Saturdays are worked only when needed. The Saturday you assign becomes a working day for these teachers — counted in their attendance, with the times you set.')
            : pageHead('School change', 'Send teachers to another school for some days. That school opens for their check-in on those days only.')) +
        `<section class="card">
      <span class="field-l">Teachers</span><div class="picks">${ts.map((t) => pick('asT', t.name, t.name)).join('')}</div><p class="err" id="asTErr" role="alert"></p>
      <label class="field-l" for="asSchool">${sat ? 'School' : 'School they go to'}</label><select id="asSchool">${STORE.get('schools').slice().sort((a, b) => a.name.localeCompare(b.name)).map((s) => `<option value="${s.id}">${esc(schoolLabel(s.name))}</option>`).join('')}</select>
      ${sat ? `<label class="field-l" for="asFrom">Saturday</label><input type="date" id="asFrom" value="${nextSat()}" min="${today}" step="7">
      <div class="grid2"><div><label class="field-l" for="asIn">In time</label><input type="time" id="asIn" value="09:00"></div><div><label class="field-l" for="asOut">Out time</label><input type="time" id="asOut" value="13:00"></div></div>` : `<div class="grid2"><div><label class="field-l" for="asFrom">From</label><input type="date" id="asFrom" value="${today}" min="${today}"></div><div><label class="field-l" for="asTo">To</label><input type="date" id="asTo" value="${today}" min="${today}"></div></div>`}
      <label class="field-l" for="asReason">Reason <span class="req-tag">Required</span></label><textarea id="asReason" rows="2" placeholder="${sat ? 'e.g. Annual day rehearsal' : 'e.g. Covering for Mayuri, on leave'}"></textarea>
      <p class="err" id="asReasonErr" role="alert"></p>
      <button class="btn block" onclick="saveAssign()">${ic('send', 18)}${sat ? 'Assign Saturday work' : 'Assign'}</button></section>
    <h2 class="section-title">Current and upcoming</h2>
    <div class="card list">${list.length ? list.map((x) => coverRow(x, isTop(u) || x.by === u.name)).join('') : empty('pin', sat ? 'No Saturday work assigned' : 'No school changes', 'Assignments appear here and on the teacher’s home screen.')}</div>`;
}
function saveAssign() {
    var _a;
    const u = SESSION.get();
    if (!canAssign(u))
        return;
    const allowed = new Set((u.role === 'mod' ? teachersOfMod(u.name) : STORE.get('teachers')).map((t) => t.name));
    const sat = ASG === 'sat';
    const teachers = picked('asT').filter((n) => allowed.has(n));
    const school = $('asSchool').value, from = $('asFrom').value, to = sat ? from : $('asTo').value, reason = $('asReason').value.trim();
    const tin = sat ? $('asIn').value : '', tout = sat ? $('asOut').value : '';
    const errs = [['asTErr', teachers.length ? '' : 'Pick at least one teacher.'],
        ['asReasonErr', !from || !to || to < from ? 'The end date must be on or after the start date.' : sat && parseD(from).getDay() !== 6 ? `${fmtLong(from)} isn't a Saturday — pick a Saturday.`
                : sat && (!tin || !tout || tout <= tin) ? 'Set the in and out time (out after in).' : reason.length < 5 ? 'Give the reason.' : '']];
    errs.forEach(([id, m]) => setErr(id, m));
    if (errs.some(([, m]) => m))
        return;
    STORE.add('assignments', { teachers, school, from, to, reason, by: u.name, at: new Date().toISOString(), ...(sat ? { sat: true, in: tin, out: tout } : {}) });
    const sn = schoolLabel(schoolName(school));
    const when = sat ? `Saturday ${fmtD(from)}, ${tin}–${tout}` : `${fmtD(from)}${to !== from ? '–' + fmtD(to) : ''}`;
    notify(teachers.map((n) => 'teacher:' + n), `You're at ${sn} · ${when}`, `${reason} — check in there on these days.`);
    notify([...teachers.map(modKey), 'mod:' + (((_a = STORE.school(school)) === null || _a === void 0 ? void 0 : _a.mod) || '')], `${sat ? 'Saturday work' : 'School change'}: ${teachers.join(', ')} → ${sn}`, `${when} · ${reason}`);
    flash('ok', `${teachers.join(', ')} assigned to ${sn} · ${when}.`);
    render();
}
function delAssign(id) { STORE.remove('assignments', id); PENDING_DEL = ''; flash('ok', 'School change removed.'); render(); }
/* ================= school timings: a teacher's days and in/out times per school, approved by their coordinator ================= */
// An approved timing applies from its month onward, until a later month's timing is approved.
// Her approved timings decide her working days (a day with no school = she doesn't go that day) and her in/out times.
// A day can hold one slot per school (e.g. Harmony 08:00–11:00, Prime 12:00–15:00). Before any is approved: Mon–Fri at CONFIG.expectedStart.
// Saturdays are never in timings: a Saturday is worked only when assigned as Saturday work, with its own times.
const WEEK = [[1, 'Monday'], [2, 'Tuesday'], [3, 'Wednesday'], [4, 'Thursday'], [5, 'Friday']];
const timingFor = (name, iso) => STORE.get('timings').filter((t) => t.teacher === name && t.status === 'Approved' && t.month <= iso.slice(0, 7))
    .sort((a, b) => b.month.localeCompare(a.month) || (b.decidedAt || '').localeCompare(a.decidedAt || ''))[0];
// A weekday's slots, earliest first. Older records hold a single slot instead of a list.
function slotsOn(x, d) {
    if (!WEEK.some(([w]) => w === d))
        return []; // e.g. a Saturday saved before Saturdays moved to Saturday work
    const v = x === null || x === void 0 ? void 0 : x.days[String(d)];
    return (Array.isArray(v) ? v : v ? [v] : []).filter((s) => s.in && s.out).sort((a, b) => a.in.localeCompare(b.in));
}
const slotsFor = (name, iso) => { const sa = satOn(name, iso); return sa ? [{ school: sa.school, in: sa.in || CONFIG.expectedStart, out: sa.out || '' }] : slotsOn(timingFor(name, iso), parseD(iso).getDay()); };
// The slot for the school she's at (or her first of the day).
const slotFor = (name, iso, school) => { const ss = slotsFor(name, iso); return (school && ss.find((s) => s.school === school)) || ss[0]; };
function worksOn(name, iso) { if (satOn(name, iso))
    return true; const t = timingFor(name, iso); return t ? slotsOn(t, parseD(iso).getDay()).length > 0 : CONFIG.workDays.includes(parseD(iso).getDay()); }
const expectedIn = (name, iso, school) => { var _a; return satOn(name, iso) || timingFor(name, iso) ? ((_a = slotFor(name, iso, school)) === null || _a === void 0 ? void 0 : _a.in) || '' : CONFIG.expectedStart; };
// Expected out: that school's slot, else her last slot of the day.
const expectedOut = (name, iso, school) => { var _a; const ss = slotsFor(name, iso); return ((_a = ((school && ss.find((s) => s.school === school)) || ss[ss.length - 1])) === null || _a === void 0 ? void 0 : _a.out) || ''; };
const minsAfter = (iso, hhmm) => { const [h, m] = hhmm.split(':').map(Number); const t = new Date(iso); const e = new Date(t); e.setHours(h, m, 0, 0); return Math.round((t.getTime() - e.getTime()) / 60000); };
const earlyMins = (name, iso, school) => { const out = expectedOut(name, iso.slice(0, 10), school); return out ? Math.max(0, -minsAfter(iso, out)) : 0; };
const overMins = (name, iso, school) => { const out = expectedOut(name, iso.slice(0, 10), school); return out ? Math.max(0, minsAfter(iso, out)) : 0; };
// Working days in a month for a weekly pattern (weekday numbers), minus company holidays.
const daysFor = (month, wds) => daysIn(month).filter((d) => wds.includes(parseD(d).getDay()) && !STORE.get('holidays').some((h) => h.date === d)).length;
const workPattern = (x) => x ? WEEK.filter(([d]) => slotsOn(x, d).length).map(([d]) => d) : CONFIG.workDays;
const dayNames = (wds) => WEEK.filter(([d]) => wds.includes(d)).map(([, l]) => l.slice(0, 3)).join(', ');
const slotText = (ss) => ss.length ? ss.map((s) => `${schoolLabel(schoolName(s.school))} ${s.in}–${s.out}`).join(' + ') : 'Day off';
/* ---- teacher: the timings form. Pick a school, set its days and times; pick the next school. The draft survives switching. ---- */
let TMM = '';
let TMS = '';
let TMD = {};
let TMD_KEY = '';
function setTMM(m) { TMM = m; TMD_KEY = ''; render(); }
function setTMS(id) { TMS = id; render(); }
function tmSet(d, k, v) { ((TMD[TMS] = TMD[TMS] || {})[String(d)] = TMD[TMS][String(d)] || { in: '', out: '' })[k] = v; tmCountLive(); }
const tmPattern = () => WEEK.filter(([d]) => Object.values(TMD).some((s) => !!s[String(d)])).map(([d]) => d); // ticked days, at any school
// Tick or untick a day she works at the selected school.
function tmDay(d) { const s = (TMD[TMS] = TMD[TMS] || {}); if (s[String(d)])
    delete s[String(d)];
else
    s[String(d)] = { in: '', out: '' }; render(); setTimeout(() => { var _a; return (_a = document.getElementById(`tmI${d}`)) === null || _a === void 0 ? void 0 : _a.focus(); }, 30); }
const tmCountText = (month, wds) => wds.length ? `You work <b>${plural(wds.length, 'day')} a week</b> (${dayNames(wds)}) — <b>${daysFor(month, wds)} working days</b> in ${monthName(month)}, after holidays.` : 'Tick the days you work.';
function tmSummary() {
    return Object.keys(TMD).map((id) => { const ds = WEEK.filter(([d]) => TMD[id][String(d)]); return ds.length ? `<li><b>${esc(schoolLabel(schoolName(id)))}</b> · ${ds.map(([d, l]) => `${l.slice(0, 3)} ${TMD[id][String(d)].in || '…'}–${TMD[id][String(d)].out || '…'}`).join(', ')}</li>` : ''; }).join('');
}
function tmCountLive() {
    const el = document.getElementById('tmCount');
    if (el)
        el.innerHTML = tmCountText(TMM || todayStr().slice(0, 7), tmPattern());
    const sm = document.getElementById('tmSum');
    if (sm)
        sm.innerHTML = tmSummary();
}
function timingCard(u) {
    var _a, _b;
    const t = STORE.teacher(u.name);
    if (!t)
        return '';
    const month = TMM || todayStr().slice(0, 7);
    const schools = schoolsOfTeacher(t);
    const own = STORE.get('timings').filter((x) => x.teacher === u.name && x.month === month).sort((a, b) => b.at.localeCompare(a.at))[0];
    const base = own || timingFor(u.name, month + '-28');
    if (TMD_KEY !== u.name + month) { // fill the draft from what's saved
        TMD = {};
        TMD_KEY = u.name + month;
        WEEK.forEach(([d]) => slotsOn(base, d).forEach((s) => { (TMD[s.school] = TMD[s.school] || {})[String(d)] = { in: s.in, out: s.out }; }));
    }
    if (!schools.some((s) => s.id === TMS))
        TMS = ((_a = schools[0]) === null || _a === void 0 ? void 0 : _a.id) || '';
    const cur = TMD[TMS] || {};
    const status = own ? (own.status === 'Approved' ? badge(`Approved by ${own.decidedBy}`, 'green') : own.status === 'Pending' ? badge(`Awaiting ${t.mod}`, 'amber') : badge('Not approved — change and send again', 'red')) : '';
    return `<section class="card" id="tmCard"><div class="card-head"><h3 class="card-title" style="margin:0">My school timings</h3>${status}</div>
    <p class="hint">The days you go to school and your times. Your working days, late and early-leaving all come from these once ${esc(t.mod)} approves them. They stay until you send new ones.</p>
    <label class="field-l" for="tmMonth">From month</label><input id="tmMonth" type="month" value="${month}" min="${todayStr().slice(0, 7)}" onchange="setTMM(this.value)">
    ${schools.length > 1 ? `<label class="field-l" for="tmSchool">School</label><select id="tmSchool" onchange="setTMS(this.value)">${schools.map((x) => { const n = WEEK.filter(([d]) => { var _a; return (_a = TMD[x.id]) === null || _a === void 0 ? void 0 : _a[String(d)]; }).length; return `<option value="${x.id}"${x.id === TMS ? ' selected' : ''}>${esc(schoolLabel(x.name))}${n ? ` · ${plural(n, 'day')}` : ''}</option>`; }).join('')}</select>
      <p class="hint">Set the days and times for this school, then pick your other school.</p>` : `<p class="tm-school">${ic('home', 16)}${esc(schoolLabel(((_b = schools[0]) === null || _b === void 0 ? void 0 : _b.name) || ''))}</p>`}
    <span class="field-l">Days I am working${schools.length > 1 ? ' at this school' : ''}</span>
    <div class="tm-days" role="group" aria-label="Days I am working">${WEEK.map(([d, label]) => `<button class="chip${cur[String(d)] ? ' on' : ''}" aria-pressed="${!!cur[String(d)]}" onclick="tmDay(${d})">${label.slice(0, 3)}</button>`).join('')}</div>
    ${WEEK.some(([d]) => cur[String(d)]) ? `<span class="field-l">In and out time</span>` : ''}
    <div class="tm-list">${WEEK.filter(([d]) => cur[String(d)]).map(([d, label]) => {
        const s = cur[String(d)];
        return `<div class="tm-row"><b>${label}</b><span class="tm-times"><input type="time" id="tmI${d}" value="${(s === null || s === void 0 ? void 0 : s.in) || ''}" aria-label="${label} in time" oninput="tmSet(${d},'in',this.value)"><span aria-hidden="true">–</span><input type="time" id="tmO${d}" value="${(s === null || s === void 0 ? void 0 : s.out) || ''}" aria-label="${label} out time" oninput="tmSet(${d},'out',this.value)"></span></div>`;
    }).join('')}</div>
    <p class="hint">Monday to Friday. Saturdays are assigned by your coordinator when needed.</p>
    ${schools.length > 1 ? `<ul class="tm-sumlist" id="tmSum">${tmSummary()}</ul>` : ''}
    <p class="tm-count" id="tmCount" aria-live="polite">${tmCountText(month, tmPattern())}</p><p class="err" id="tmErr" role="alert"></p>
    <button class="btn block" onclick="saveTiming()">${ic('send', 18)}Send to ${esc(t.mod)} for approval</button></section>`;
}
function saveTiming() {
    const u = SESSION.get();
    const t = STORE.teacher(u.name);
    const month = $('tmMonth').value || todayStr().slice(0, 7);
    const days = {};
    let bad = '';
    Object.keys(TMD).forEach((id) => WEEK.forEach(([d, label]) => {
        const x = TMD[id][String(d)];
        if (!x)
            return;
        const where = `${schoolLabel(schoolName(id))}, ${label}`;
        if (!x.in || !x.out)
            bad = bad || `${where}: add the in and the out time (or untick the day).`;
        else if (x.out <= x.in)
            bad = bad || `${where}: the out time must be after the in time.`;
        else
            (days[String(d)] = days[String(d)] || []).push({ school: id, in: x.in, out: x.out });
    }));
    // Two schools on one day must not overlap.
    if (!bad)
        WEEK.forEach(([d, label]) => {
            const ss = (days[String(d)] || []).slice().sort((a, b) => a.in.localeCompare(b.in));
            ss.forEach((s, i) => { if (i && s.in < ss[i - 1].out)
                bad = bad || `${label}: ${schoolLabel(schoolName(ss[i - 1].school))} and ${schoolLabel(schoolName(s.school))} times overlap.`; });
        });
    if (!bad && !Object.keys(days).length)
        bad = 'Tick the days you work, then add the times.';
    setErr('tmErr', bad);
    if (bad)
        return;
    // One live submission per month: a new one replaces an earlier pending or rejected one.
    STORE.get('timings').filter((x) => x.teacher === u.name && x.month === month && x.status !== 'Approved').forEach((x) => STORE.remove('timings', x.id));
    STORE.add('timings', { teacher: u.name, month, days, status: 'Pending', at: new Date().toISOString() });
    notify([modKey(u.name)], `School timings · ${u.name}`, `From ${monthName(month)} — waiting for your approval`);
    TMD_KEY = '';
    flash('ok', `Sent to ${t.mod} for approval.`);
    render();
}
const workLine = (x, month) => `<p class="tm-count">${plural(workPattern(x).length, 'day')} a week (${dayNames(workPattern(x))}) · <b>${daysFor(month, workPattern(x))} working days</b> in ${monthName(month)}</p>`;
const timingTable = (x) => `<div class="tm-sum">${WEEK.map(([d, l]) => `<span><b>${l.slice(0, 3)}</b>${esc(slotText(slotsOn(x, d)))}</span>`).join('')}</div>`;
// Coordinator: timings waiting for her approval.
function timingsCard(u) {
    const names = teachersOfMod(u.name).map((t) => t.name);
    const xs = STORE.get('timings').filter((x) => x.status === 'Pending' && names.includes(x.teacher)).sort((a, b) => a.at.localeCompare(b.at));
    return xs.length ? `<h2 class="section-title">School timings to approve · ${xs.length}</h2>${xs.map((x) => `<section class="card"><div class="card-head"><b>${esc(x.teacher)} · from ${monthName(x.month)}</b><span class="muted">${fmtD(x.at.slice(0, 10))}</span></div>
    ${timingTable(x)}${workLine(x, x.month)}<div class="btn-row"><button class="btn" onclick="decideTiming('${x.id}',true)">${ic('check', 16)}Approve</button><button class="btn ghost" onclick="decideTiming('${x.id}',false)">${ic('x', 16)}Send back</button></div></section>`).join('')}` : '';
}
function decideTiming(id, ok) {
    var _a;
    const u = SESSION.get();
    const x = STORE.get('timings').find((t) => t.id === id);
    if (!x || ((_a = STORE.teacher(x.teacher)) === null || _a === void 0 ? void 0 : _a.mod) !== u.name)
        return;
    STORE.update('timings', id, { status: ok ? 'Approved' : 'Rejected', decidedBy: u.name, decidedAt: new Date().toISOString() });
    notify(['teacher:' + x.teacher], ok ? 'School timings approved' : 'School timings sent back', `From ${monthName(x.month)} · ${u.name}`);
    flash('ok', ok ? `${x.teacher}'s timings approved.` : `Sent back to ${x.teacher}.`);
    render();
}
// Teacher page (coordinator, leadership): the timing in force now, and this month's late working.
function timingNow(name) {
    const x = timingFor(name, todayStr());
    const p = STORE.get('timings').some((t) => t.teacher === name && t.status === 'Pending');
    const late = teacherAtt(name).filter((a) => a.outOver && a.date.startsWith(todayStr().slice(0, 7)));
    return `<h2 class="section-title">School timings</h2><section class="card">${x ? `<p class="hint" style="margin-top:0">From ${monthName(x.month)} · approved by ${esc(x.decidedBy || '')}</p>${timingTable(x)}${workLine(x, todayStr().slice(0, 7))}` : `<p class="hint">None approved yet — counted Monday to Saturday, late from ${CONFIG.expectedStart}.</p>`}${p ? `<p class="hint">${badge('New timings awaiting approval', 'amber')}</p>` : ''}</section>` +
        (late.length ? `<h2 class="section-title">Worked late · ${monthName(todayStr().slice(0, 7))}</h2><div class="card list">${late.map((a) => `<div class="row-item">${dateChip(a.date)}<span class="row-main"><b>${a.outOver} min after ${expectedOut(name, a.date, a.outSchool) || 'time'} · out ${fmtT(a.outTime)}</b><small>${esc(a.overReason || '')}</small></span></div>`).join('')}</div>` : '');
}
/* ================= Modules & lessons: coordinators (for their teachers) and Manish/Parth (for anyone) add to the plan =================
   Each lesson has its own standards, and its own weeks for Theory and for Practical (Theory first, then Practical).
   A coordinator's edit waits for Parth/Manish to approve; theirs apply at once. */
const canModules = (u) => u.role === 'mod' || isTop(u);
// Coordinators edit or delete the modules of their team (theirs, or ones given to their teachers); Parth and Manish any.
const canEditModule = (u, M) => isTop(u) || (u.role === 'mod' && (M.by === u.name || M.scopeMod === u.name));
// Older lessons had one standard (the module's), Theory/Practical ticks and one week count shared by both.
function lessonNorm(L, std) {
    const old = L.tWeeks == null && L.aWeeks == null;
    return { name: L.name, stds: L.stds && L.stds.length ? L.stds.slice() : [std], tWeeks: old ? (L.theory ? L.weeks || 1 : 0) : L.tWeeks || 0, aWeeks: old ? (L.activity ? L.weeks || 1 : 0) : L.aWeeks || 0, together: old };
}
// Dates of each lesson's Theory and Practical: lessons one after another from `start`, Theory before Practical.
function lessonSpans(start, lessons, std) {
    let d = start;
    return lessons.map((L) => {
        const n = lessonNorm(L, std);
        const span = (from, w) => [from, addDays(from, w * 7 - 1)];
        let t, a;
        if (n.together) {
            const w = Math.max(n.tWeeks, n.aWeeks, 1);
            if (n.tWeeks)
                t = span(d, w);
            if (n.aWeeks)
                a = span(d, w);
            d = addDays(d, w * 7);
        }
        else {
            if (n.tWeeks) {
                t = span(d, n.tWeeks);
                d = addDays(t[1], 1);
            }
            if (n.aWeeks) {
                a = span(d, n.aWeeks);
                d = addDays(a[1], 1);
            }
        }
        return { t, a };
    });
}
const modStds = (M) => Array.from(new Set(M.lessons.flatMap((L) => lessonNorm(L, M.std).stds))).sort((a, b) => STDS.indexOf(a) - STDS.indexOf(b));
function modEnd(M) { const sp = lessonSpans(M.start, M.lessons, M.std); return sp.reduce((e, s) => { var _a, _b; return [e, ((_a = s.t) === null || _a === void 0 ? void 0 : _a[1]) || '', ((_b = s.a) === null || _b === void 0 ? void 0 : _b[1]) || ''].sort().pop() || e; }, M.start); }
const spanText = (s) => [s.t ? `Theory ${fmtD(s.t[0])}–${fmtD(s.t[1])}` : '', s.a ? `Practical ${fmtD(s.a[0])}–${fmtD(s.a[1])}` : ''].filter(Boolean).join(' · ');
const lessonLine = (L, i, std) => { const n = lessonNorm(L, std); return `${i + 1}. ${esc(n.name)} — ${[n.tWeeks ? `Theory ${plural(n.tWeeks, 'week')}` : '', n.aWeeks ? `Practical ${plural(n.aWeeks, 'week')}` : ''].filter(Boolean).join(', ')}`; };
let MODV = false;
const newLesson = () => ({ name: '', stds: [], tWeeks: 1, aWeeks: 1 });
// stds = the grades the whole module applies to (picked once, after the lessons); every lesson gets them.
let MF = { name: '', start: '', stds: [], lessons: [newLesson()] };
const mfReset = () => { MF = { name: '', start: nextMonday(), stds: [], lessons: [newLesson()] }; };
function closeModules() { MODV = false; PAGE = ''; mfReset(); render(); entered(); }
const nextMonday = () => { let d = addDays(todayStr(), 1); while (parseD(d).getDay() !== 1)
    d = addDays(d, 1); return d; };
function editModule(id) {
    const M = STORE.get('planModules').find((x) => x.id === id);
    if (!M || !canEditModule(SESSION.get(), M))
        return;
    const src = M.pending || M; // continue from an edit still waiting for approval
    MF = { name: src.name, start: src.start, stds: modStds({ std: src.std || M.std, lessons: src.lessons }), lessons: src.lessons.map((L) => { const n = lessonNorm(L, M.std); return { name: n.name, stds: n.stds, tWeeks: n.tWeeks, aWeeks: n.aWeeks }; }), edit: id, teachers: src.teachers.slice() };
    render();
    window.scrollTo(0, 0);
}
function cancelEditModule() { mfReset(); render(); }
// The draft lives in MF; inputs write into it, and anything that changes dates or the number of rows redraws.
function mfSet(k, v) { MF[k] = v; if (k !== 'name')
    render(); }
function mfLesson(i, k, v) {
    const L = MF.lessons[i];
    if (!L)
        return;
    if (k === 'name') {
        L.name = v;
        return;
    }
    L[k] = Math.max(0, Math.min(12, Math.round(Number(v)) || 0));
    render();
}
// Grades dropdown: ticking updates the draft and the summaries in place (no redraw, so the dropdown stays open).
function mfStds() {
    MF.stds = STDS.filter((x) => picked('mfStd').includes(x));
    const t = MF.stds.length ? 'Std ' + MF.stds.join(', ') : 'Choose grades';
    const a = document.getElementById('mfStdSum');
    if (a)
        a.textContent = t;
    const b = document.getElementById('mfTotStd');
    if (b)
        b.textContent = MF.stds.length ? 'Std ' + MF.stds.join(', ') : 'no grades yet';
    if (MF.stds.length)
        setErr('mfErr', '');
}
function mfCount(n) { const c = Math.max(1, Math.min(20, Math.round(Number(n)) || 1)); while (MF.lessons.length < c)
    MF.lessons.push(newLesson()); MF.lessons.length = c; render(); }
function modulesView(u) {
    const ts = (u.role === 'mod' ? teachersOfMod(u.name) : STORE.get('teachers')).slice().sort((a, b) => a.name.localeCompare(b.name));
    const draft = { start: MF.start, std: MF.stds[0] || 'I', lessons: MF.lessons.map((L) => ({ ...L, stds: MF.stds.length ? MF.stds : ['I'] })) };
    const sp = MF.start ? lessonSpans(MF.start, draft.lessons, draft.std) : [];
    const mine = STORE.get('planModules').filter((M) => u.role !== 'mod' || M.scopeMod === u.name || !M.scopeMod).sort((a, b) => b.start.localeCompare(a.start));
    const waiting = isTop(u) ? STORE.get('planModules').filter((M) => M.pending) : [];
    const summary = (M) => `<small>${plural(M.lessons.length, 'lesson')} · Std ${modStds(M).join(', ')} · ${fmtD(M.start)} – ${fmtD(modEnd(M))}${M.teachers.length ? ' · ' + esc(M.teachers.join(', ')) : ''}</small><small>${M.lessons.map((L, i) => lessonLine(L, i, M.std)).join('<br>')}</small>`;
    return backLink('Back', 'closeModules()') +
        pageHead('Modules & lessons', 'See and edit the current lesson plan by month and grade, or add a new module. Teachers tick each Theory and Practical as they finish them.') +
        planEditsToApprove(u) +
        (waiting.length ? `<h2 class="section-title">Changes waiting for your approval · ${waiting.length}</h2>${waiting.map((M) => `<section class="card mf-approve">
      <b>${esc(M.name)}</b><p class="hint" style="margin-top:2px">Edited by ${esc(M.pendingBy || '')} · ${fmtD((M.pendingAt || '').slice(0, 10))}</p>
      <div class="mf-diff"><div><span class="lpv-tag">Now</span><b>${esc(M.name)}</b>${summary(M)}</div><div><span class="lpv-tag act">Proposed</span><b>${esc(M.pending.name)}</b>${summary({ ...M.pending, std: M.pending.std || M.std })}</div></div>
      <div class="btn-row"><button class="btn sm" onclick="decideModule('${M.id}',true)">${ic('check', 16)}Approve</button><button class="btn ghost sm" onclick="decideModule('${M.id}',false)">${ic('x', 16)}Not approved</button></div></section>`).join('')}` : '') +
        curPlanSection(u) +
        (MF.edit ? `<div class="notice brand">${ic('clipboard', 18)}<span>Editing <b>${esc(MF.name)}</b>${isTop(u) ? '' : ' — your changes go to Manish for approval; the module stays as it is until then'}.</span></div>` : '') +
        `<section class="card" id="mfCard"><h3 class="card-title">${MF.edit ? 'Edit module' : 'Add a new module'}</h3>
      <label class="field-l" for="mfName">Module name</label><input id="mfName" value="${esc(MF.name)}" placeholder="e.g. Solar car" oninput="mfSet('name',this.value)">
      <label class="field-l" for="mfStart">Starts on</label><input type="date" id="mfStart" value="${MF.start}" onchange="mfSet('start',this.value)">
      <span class="field-l">Teachers <span class="muted">(optional)</span></span>
      <div class="picks">${ts.map((t) => pick('mfT', t.name, t.name, (MF.teachers || []).includes(t.name))).join('')}</div>
      <p class="hint">Leave empty to give each lesson to ${u.role === 'mod' ? 'all your teachers' : 'every teacher'} who teach the grades you pick below.</p>
      <label class="field-l" for="mfCount">Number of lessons</label><input type="number" id="mfCount" min="1" max="20" inputmode="numeric" value="${MF.lessons.length}" onchange="mfCount(this.value)">
      <div class="mf-lessons">${MF.lessons.map((L, i) => `<div class="mf-lesson">
        <div class="mf-top"><b>Lesson ${i + 1}</b><small>${sp[i] ? spanText(sp[i]) : ''}</small></div>
        <label class="field-l" for="mfL${i}">Lesson name</label><input id="mfL${i}" value="${esc(L.name)}" placeholder="e.g. How solar panels work" oninput="mfLesson(${i},'name',this.value)">
        <div class="grid2"><div><label class="field-l" for="mfT${i}">Theory weeks</label><input type="number" id="mfT${i}" min="0" max="12" inputmode="numeric" value="${L.tWeeks}" onchange="mfLesson(${i},'tWeeks',this.value)"></div>
          <div><label class="field-l" for="mfA${i}">Practical weeks</label><input type="number" id="mfA${i}" min="0" max="12" inputmode="numeric" value="${L.aWeeks}" onchange="mfLesson(${i},'aWeeks',this.value)"></div></div>
        <p class="hint">0 = none. Theory runs first, then Practical.</p></div>`).join('')}</div>
      <label class="field-l" for="mfStdDd">Applies to grades <span class="req-tag">One or more</span></label>
      <details class="dd" id="mfStdDd"><summary><span id="mfStdSum">${MF.stds.length ? 'Std ' + MF.stds.join(', ') : 'Choose grades'}</span>${ic('chevR', 18)}</summary>
        <div class="picks" onchange="mfStds()">${STDS.map((x) => pick('mfStd', x, 'Std ' + x, MF.stds.includes(x))).join('')}</div></details>
      ${sp.length ? `<p class="tm-count">${plural(MF.lessons.length, 'lesson')} · <span id="mfTotStd">${MF.stds.length ? 'Std ' + MF.stds.join(', ') : 'no grades yet'}</span> · <b>${fmtD(MF.start)} – ${fmtD(modEnd(draft))}</b></p>` : ''}
      <p class="err" id="mfErr" role="alert"></p>
      <button class="btn block cta" onclick="saveModule()">${ic(MF.edit ? 'check' : 'plus', 18)}${MF.edit ? (isTop(u) ? 'Save changes' : 'Send changes to Manish') : 'Add module to the plan'}</button>${MF.edit ? `<button class="btn ghost block" onclick="cancelEditModule()">Cancel editing</button>` : ''}</section>
    <h2 class="section-title">Modules added in the app · edit or delete</h2>
    <div class="card list">${mine.length ? mine.map((M) => `<div class="row-item wrap-end"><span class="row-ic">${ic('book', 18)}</span><span class="row-main"><b>${esc(M.name)}</b>
        ${summary(M)}<small>by ${esc(M.by)}${M.scopeMod ? ` · ${esc(M.scopeMod)}'s teachers` : ''}</small>${M.pending ? `<small>${badge(`Edit by ${M.pendingBy} awaiting approval`, 'amber')}</small>` : ''}</span>
        <span class="row-end">${canEditModule(u, M) ? `<button class="btn ghost sm" onclick="editModule('${M.id}')">${ic('clipboard', 16)}Edit</button>${twoTap('pmod' + M.id, `delModule('${M.id}')`, 'Delete module')}` : ''}</span></div>`).join('')
            : empty('book', 'No modules added yet', 'Modules you add appear here and in your teachers’ lesson plans.')}</div>`;
}
function saveModule() {
    var _a;
    const u = SESSION.get();
    if (!canModules(u))
        return;
    MF.name = $('mfName').value.trim();
    MF.lessons.forEach((L, i) => { L.name = $('mfL' + i).value.trim(); });
    const allowed = new Set((u.role === 'mod' ? teachersOfMod(u.name) : STORE.get('teachers')).map((t) => t.name));
    const teachers = picked('mfT').filter((n) => allowed.has(n));
    const bad = !MF.name ? 'Give the module a name.' : !MF.start ? 'Pick the start date.'
        : MF.lessons.map((L, i) => !L.name ? `Lesson ${i + 1}: add its name.` : !L.tWeeks && !L.aWeeks ? `Lesson ${i + 1}: give Theory or Practical at least one week.` : '').find(Boolean) || '';
    const bad2 = bad || (!MF.stds.length ? 'Choose the grades this module applies to.' : '');
    setErr('mfErr', bad2);
    if (bad2) {
        if (!bad)
            (_a = document.getElementById('mfStdDd')) === null || _a === void 0 ? void 0 : _a.setAttribute('open', '');
        return;
    }
    const data = { name: MF.name, std: MF.stds[0], start: MF.start, teachers, lessons: MF.lessons.map((L) => ({ name: L.name, stds: MF.stds.slice(), tWeeks: L.tWeeks, aWeeks: L.aWeeks })) };
    if (MF.edit) {
        const old = STORE.get('planModules').find((x) => x.id === MF.edit);
        if (!old || !canEditModule(u, old))
            return;
        if (isTop(u)) {
            STORE.update('planModules', MF.edit, { ...data, pending: null, pendingBy: null, pendingAt: null });
            flash('ok', `${old.name} updated.`);
        }
        else {
            STORE.update('planModules', MF.edit, { pending: data, pendingBy: u.name, pendingAt: new Date().toISOString() });
            notify(topKeys(), `Module edit to approve · ${old.name}`, `By ${u.name}`);
            flash('ok', 'Sent to Manish for approval — the module stays as it is until then.');
        }
        mfReset();
        render();
        return;
    }
    const M = STORE.add('planModules', { ...data, by: u.name, scopeMod: u.role === 'mod' ? u.name : undefined, at: new Date().toISOString() });
    const stds = modStds(M);
    const who = teachers.length ? teachers : Array.from(allowed).filter((n) => stdsOf(n).some((s) => stds.includes(s)));
    notify(who.map((n) => 'teacher:' + n), `New module: ${M.name}`, `${plural(M.lessons.length, 'lesson')} from ${fmtD(M.start)} — in your lesson plan`);
    mfReset();
    flash('ok', `${M.name} added — ${plural(who.length, 'teacher')} will see it in their lesson plan.`);
    render();
}
function decideModule(id, ok) {
    const u = SESSION.get();
    if (!isTop(u))
        return;
    const M = STORE.get('planModules').find((x) => x.id === id);
    if (!M || !M.pending)
        return;
    STORE.update('planModules', id, { ...(ok ? M.pending : {}), pending: null, pendingBy: null, pendingAt: null });
    if (M.pendingBy)
        notify(['mod:' + M.pendingBy], ok ? `Module change approved · ${M.name}` : `Module change not approved · ${M.name}`, `By ${u.name}`);
    flash('ok', ok ? 'Approved — teachers see the new version.' : 'Not approved — the module stays as it was.');
    render();
}
function delModule(id) {
    const u = SESSION.get();
    const M = STORE.get('planModules').find((x) => x.id === id);
    if (!M || !canEditModule(u, M))
        return;
    STORE.remove('planModules', id);
    PENDING_DEL = '';
    flash('ok', 'Module removed from the plan.');
    render();
}
/* ---- Current lesson plan (the Excel plan), edited per month and grade ----
   A coordinator's change waits for Parth/Manish; theirs applies at once. Ticks stay with the same week. */
let CPV_M = '';
let CPV_S = 'I';
let CPE = null;
function setCPV(m, s) { CPV_M = m; CPV_S = s; CPE = null; render(); }
const planEditOf = (m, std) => STORE.get('planEdits').find((x) => x.m === m && x.std === std);
const excelRow = (m, std) => CURRICULUM.find((r) => r.m === m && r.std === std);
const curRow = (m, std) => { const r = excelRow(m, std); const e = planEditOf(m, std); return r && (e === null || e === void 0 ? void 0 : e.applied) ? { ...r, ...e.applied } : r; };
function startCurEdit() {
    const r = curRow(CPV_M, CPV_S);
    if (!r)
        return;
    const e = planEditOf(CPV_M, CPV_S);
    const src = (e === null || e === void 0 ? void 0 : e.pending) || r;
    CPE = { module: src.module, weeks: src.weeks.map((w) => ({ ...w })) };
    render();
}
function cancelCurEdit() { CPE = null; render(); }
function cpeSet(i, k, v) { if (CPE && CPE.weeks[i])
    CPE.weeks[i][k] = v; }
function saveCurEdit() {
    const u = SESSION.get();
    if (!canModules(u) || !CPE)
        return;
    CPE.module = $('cpeMod').value.trim() || CPE.module;
    const data = { module: CPE.module, weeks: CPE.weeks.map((w) => w.brk ? { brk: w.brk } : { t: (w.t || '').trim(), a: (w.a || '').trim() }) };
    const e = planEditOf(CPV_M, CPV_S);
    const rec = isTop(u) ? { applied: data, pending: null, pendingBy: null, pendingAt: null, by: u.name, at: new Date().toISOString() }
        : { pending: data, pendingBy: u.name, pendingAt: new Date().toISOString() };
    if (e)
        STORE.update('planEdits', e.id, rec);
    else
        STORE.add('planEdits', { m: CPV_M, std: CPV_S, ...rec });
    if (!isTop(u))
        notify(topKeys(), `Lesson plan change to approve · Std ${CPV_S}, ${monthName(CPV_M)}`, `By ${u.name}`);
    CPE = null;
    flash('ok', isTop(u) ? 'Lesson plan updated — teachers see it now.' : 'Sent to Manish for approval — the plan stays as it is until then.');
    render();
}
function decidePlanEdit(id, ok) {
    const u = SESSION.get();
    if (!isTop(u))
        return;
    const e = STORE.get('planEdits').find((x) => x.id === id);
    if (!e || !e.pending)
        return;
    STORE.update('planEdits', id, { ...(ok ? { applied: e.pending, by: e.pendingBy || u.name, at: new Date().toISOString() } : {}), pending: null, pendingBy: null, pendingAt: null });
    if (e.pendingBy)
        notify(['mod:' + e.pendingBy], ok ? `Lesson plan change approved · Std ${e.std}, ${monthName(e.m)}` : `Lesson plan change not approved · Std ${e.std}, ${monthName(e.m)}`, `By ${u.name}`);
    flash('ok', ok ? 'Approved — teachers see the new plan.' : 'Not approved — the plan stays as it was.');
    render();
}
const weekLines = (ws, idx) => ws.map((w, k) => w.brk ? `<p class="cp-line muted"><b>Week ${(idx ? idx[k] : k) + 1}</b> ${esc(w.brk)}</p>`
    : `<p class="cp-line"><b>Week ${(idx ? idx[k] : k) + 1}</b><span><span class="lpv-tag">Theory</span>${esc(w.t || '—')}</span><span><span class="lpv-tag act">Activity</span>${esc(w.a || '—')}</span></p>`).join('');
// Parth/Manish: lesson plan changes waiting for approval (only the weeks that change).
function planEditsToApprove(u) {
    if (!isTop(u))
        return '';
    const xs = STORE.get('planEdits').filter((e) => e.pending);
    if (!xs.length)
        return '';
    return `<h2 class="section-title">Lesson plan changes waiting for your approval · ${xs.length}</h2>` + xs.map((e) => {
        const now = curRow(e.m, e.std);
        const p = e.pending;
        const changed = p.weeks.map((w, k) => { var _a, _b; return (w.t || '') !== (((_a = now.weeks[k]) === null || _a === void 0 ? void 0 : _a.t) || '') || (w.a || '') !== (((_b = now.weeks[k]) === null || _b === void 0 ? void 0 : _b.a) || '') ? k : -1; }).filter((k) => k >= 0);
        return `<section class="card mf-approve"><b>Std ${esc(e.std)} · ${monthName(e.m)}</b><p class="hint" style="margin-top:2px">Edited by ${esc(e.pendingBy || '')} · ${fmtD((e.pendingAt || '').slice(0, 10))}</p>
      <div class="mf-diff"><div><span class="lpv-tag">Now</span><b>${esc(modName(now.module))}</b>${weekLines(changed.map((k) => now.weeks[k]), changed) || '<small>No week changes</small>'}</div>
        <div><span class="lpv-tag act">Proposed</span><b>${esc(modName(p.module))}</b>${weekLines(changed.map((k) => p.weeks[k]), changed) || '<small>Only the module name changes</small>'}</div></div>
      <div class="btn-row"><button class="btn sm" onclick="decidePlanEdit('${e.id}',true)">${ic('check', 16)}Approve</button><button class="btn ghost sm" onclick="decidePlanEdit('${e.id}',false)">${ic('x', 16)}Not approved</button></div></section>`;
    }).join('');
}
function curPlanSection(u) {
    const ms = planMonths().filter((x) => CURRICULUM.some((r) => r.m === x));
    const cur = todayStr().slice(0, 7);
    const m = CPV_M || (ms.includes(cur) ? cur : ms[0]);
    CPV_M = m;
    const i = ms.indexOf(m);
    const s = CPV_S;
    const r = curRow(m, s);
    const e = planEditOf(m, s);
    const added = planRows().filter((x) => x.src && x.m === m && x.std === s);
    return `<h2 class="section-title">Current lesson plan</h2>
    <section class="card week-nav"><button class="icon-btn" aria-label="Previous month" onclick="setCPV('${ms[i - 1] || m}','${s}')"${i <= 0 ? ' disabled' : ''}>${ic('chevL')}</button>
      <div><b>${monthName(m)}</b><small>Std ${s}</small></div>
      <button class="icon-btn" aria-label="Next month" onclick="setCPV('${ms[i + 1] || m}','${s}')"${i >= ms.length - 1 ? ' disabled' : ''}>${ic('chevR')}</button></section>
    <div class="chips lpv-stds" role="group" aria-label="Grade">${STDS.map((x) => `<button class="chip${x === s ? ' on' : ''}" aria-pressed="${x === s}" onclick="setCPV('${m}','${x}')">Std ${x}</button>`).join('')}</div>
    ${!r ? `<div class="card">${empty('book', 'Nothing planned', `No lessons for Std ${s} in ${monthName(m)}.`)}</div>`
        : CPE ? `<section class="card" id="cpeCard"><h3 class="card-title">Edit Std ${s} · ${monthName(m)}</h3>
        <label class="field-l" for="cpeMod">Module</label><input id="cpeMod" value="${esc(CPE.module)}">
        ${CPE.weeks.map((w, k) => w.brk ? `<p class="cp-line muted"><b>Week ${k + 1}</b> ${esc(w.brk)} — no lessons</p>` : `<div class="mf-lesson"><div class="mf-top"><b>Week ${k + 1}</b><small>${wkLabel(m, k + 1)}</small></div>
          <label class="field-l" for="cpeT${k}">Theory</label><textarea id="cpeT${k}" rows="2" oninput="cpeSet(${k},'t',this.value)">${esc(w.t || '')}</textarea>
          <label class="field-l" for="cpeA${k}">Activity</label><textarea id="cpeA${k}" rows="2" oninput="cpeSet(${k},'a',this.value)">${esc(w.a || '')}</textarea></div>`).join('')}
        <p class="hint">Leave a box empty to drop that part. Teachers' ticks stay with the same week.</p>
        <button class="btn block cta" onclick="saveCurEdit()">${ic('check', 18)}${isTop(u) ? 'Save changes' : 'Send changes to Manish'}</button><button class="btn ghost block" onclick="cancelCurEdit()">Cancel</button></section>`
            : `<section class="card lpv"><div class="card-head"><h3 class="card-title" style="margin:0">${esc(modName(r.module))}</h3><button class="btn ghost sm" onclick="startCurEdit()">${ic('clipboard', 16)}Edit</button></div>
        ${(e === null || e === void 0 ? void 0 : e.pending) ? `<p>${badge(`Change by ${e.pendingBy} awaiting approval`, 'amber')}</p>` : (e === null || e === void 0 ? void 0 : e.applied) ? `<p class="hint" style="margin-top:0">Changed from the Excel plan by ${esc(e.by || '')}</p>` : ''}
        ${weekLines(r.weeks)}</section>`}
    ${added.length ? `<p class="hint">Also in Std ${s} this month — added in the app: ${Array.from(new Set(added.map((x) => esc(x.module)))).join(', ')} (edit below).</p>` : ''}`;
}
/* ================= profile menu (tap your photo) and the pages it opens ================= */
let MENU = false; // menu open
let PAGE = ''; // '' = the tab · lessonplan · timings · sat · modules · scores (settings = PROF)
function toggleMenu() { MENU = !MENU; render(); if (MENU)
    setTimeout(() => { var _a; return (_a = document.querySelector('.menu-pop button')) === null || _a === void 0 ? void 0 : _a.focus(); }, 0); }
document.addEventListener('click', (e) => { if (MENU && !e.target.closest('.menu-pop, .user-chip')) {
    MENU = false;
    render();
} });
document.addEventListener('keydown', (e) => { var _a; if (MENU && e.key === 'Escape') {
    MENU = false;
    render();
    (_a = document.querySelector('.user-chip')) === null || _a === void 0 ? void 0 : _a.focus();
} });
/* ---- Organisation: Parth > Manish > coordinators > teachers (Parth, Manish, Sajesh) ---- */
const seesOrg = (u) => { var _a; return isTop(u) || !!((_a = leaderOf(u.name)) === null || _a === void 0 ? void 0 : _a.tester); };
function orgView() {
    const real = (n) => !TEST_NAMES.includes(n);
    const node = (role, name, title, where, cls = '') => `<div class="org-node ${cls}">${face(role, name, 'org-face')}<b>${esc(name)}</b><small>${esc(title)}</small>${where ? `<small class="org-where">${esc(where)}</small>` : ''}</div>`;
    const lead = (n) => { const l = leaderOf(n); return l ? node('ceo', n, l.title || 'Leadership', 'All schools', 'lead') : ''; };
    const mods = STORE.get('moderators').filter(real);
    return pageHead('Organisation', 'Who reports to whom. Tap a coordinator to see their teachers.') +
        `<div class="org">${lead('Parth')}<span class="org-line"></span>${lead('Manish')}<span class="org-line"></span>
      <p class="org-tier">Coordinators · ${mods.length}</p>
      <div class="org-mods">${mods.map((m) => {
            const ts = teachersOfMod(m).filter((t) => real(t.name));
            return `<details class="org-group"><summary>${node('mod', m, 'Coordinator', schoolsOfMod(m).map((x) => schoolLabel(x.name)).join(', '))}<span class="org-count">${plural(ts.length, 'teacher')} ${ic('chevR', 14)}</span></summary>
          <div class="org-teachers">${ts.map((t) => node('teacher', t.name, 'Teacher', schoolsOfTeacher(t).map((x) => schoolLabel(x.name)).join(', '))).join('') || '<p class="hint">No teachers yet.</p>'}</div></details>`;
        }).join('')}</div></div>`;
}
function menuItems(u) {
    return [['lessonplan', 'Lesson Plan', 'book'], ['settings', 'Settings', 'shield'],
        ...(u.role === 'teacher' ? [['timings', 'School Timings', 'clock']] : []),
        ...(u.role === 'mod' || isTop(u) ? [['sat', 'Assign Saturday work', 'calendar'], ['modules', 'Modules', 'clipboard']] : []),
        ...(isTop(u) ? [['scores', 'Teacher Scores', 'chart']] : []),
        ...(seesOrg(u) ? [['org', 'Organisation', 'users']] : []),
        ...(u.role === 'ops' ? [['kits', 'Projects & components', 'package']] : [])];
}
function menuPop(u) {
    return MENU ? `<div class="menu-pop" role="menu" aria-label="Menu">${menuItems(u).map(([p, l, i]) => `<button role="menuitem" onclick="openPage('${p}')">${ic(i, 18)}${l}</button>`).join('')}
    <button role="menuitem" class="danger" onclick="logout()">${ic('logout', 18)}Sign out</button></div>` : '';
}
function openPage(p) {
    MENU = false;
    SEL = null;
    ADDM = false;
    PROF = false;
    MODV = false;
    ASG = '';
    PAGE = '';
    KED = '';
    if (p === 'settings') {
        openProfile();
        return;
    }
    if (p === 'sat')
        ASG = 'sat';
    if (p === 'modules') {
        MODV = true;
        if (!MF.start)
            MF.start = nextMonday();
    }
    PAGE = p;
    render();
    entered();
}
function closePage() { PAGE = ''; ASG = ''; MODV = false; render(); entered(); }
function pageView(u) {
    const back = backLink('Back', 'closePage()');
    if (PAGE === 'lessonplan')
        return back + lessonPlanView(u);
    if (PAGE === 'timings' && u.role === 'teacher')
        return back + pageHead('School Timings', 'Your working days and in/out times for each school.') + timingCard(u);
    if (PAGE === 'sat' && canAssign(u))
        return assignForm(u);
    if (PAGE === 'modules' && canModules(u))
        return modulesView(u);
    if (PAGE === 'scores' && isTop(u))
        return back + scoresView();
    if (PAGE === 'org' && seesOrg(u))
        return back + orgView();
    if (PAGE === 'kits' && u.role === 'ops')
        return back + kitsView();
    PAGE = '';
    return VIEWS[u.role + ':' + (TAB[u.role] || tabsFor(u)[0].id)](u);
}
/* ---- Lesson Plan: the whole plan for any month and standard, for everyone (read only) ---- */
let LPV_M = '';
let LPV_S = '';
function setLPV(m, s) { LPV_M = m; LPV_S = s; render(); }
function lessonPlanView(u) {
    const ms = planMonths();
    const cur = todayStr().slice(0, 7);
    const m = LPV_M || (ms.includes(cur) ? cur : ms[0]);
    const i = ms.indexOf(m);
    const s = LPV_S || (u.role === 'teacher' && stdsOf(u.name)[0]) || 'I';
    const rows = planRows().filter((r) => r.m === m && r.std === s);
    const cell = (t) => t ? esc(t) : '<span class="muted">—</span>';
    return pageHead('Lesson Plan', 'The plan for every standard, month by month: Theory and Activity for each week, plus modules added in the app.') +
        `<section class="card week-nav"><button class="icon-btn" aria-label="Previous month" onclick="setLPV('${ms[i - 1] || m}','${s}')"${i <= 0 ? ' disabled' : ''}>${ic('chevL')}</button>
      <div><b>${monthName(m)}</b><small>Std ${s}</small></div>
      <button class="icon-btn" aria-label="Next month" onclick="setLPV('${ms[i + 1] || m}','${s}')"${i >= ms.length - 1 ? ' disabled' : ''}>${ic('chevR')}</button></section>
    <div class="chips lpv-stds" role="group" aria-label="Standard">${STDS.map((x) => `<button class="chip${x === s ? ' on' : ''}" aria-pressed="${x === s}" onclick="setLPV('${m}','${x}')">Std ${x}</button>`).join('')}</div>` +
        (rows.length ? rows.map((r) => `<section class="card lpv"><h3 class="card-title">${esc(modName(r.module))}${r.lesson ? ` <small class="muted">· ${esc(r.lesson)} · ${fmtD(r.from)}–${fmtD(r.to)}</small>` : ''}</h3>
      ${r.weeks.map((w, k) => w.brk ? `<div class="lpv-week brk"><b>Week ${k + 1}</b><span>${esc(w.brk)}</span></div>` : w.t || w.a ? `<div class="lpv-week"><b>Week ${k + 1}<small>${wkLabel(m, k + 1)}</small></b>
        <div><p><span class="lpv-tag">Theory</span>${cell(w.t)}</p><p><span class="lpv-tag act">Activity</span>${cell(w.a)}</p></div></div>` : '').join('')}</section>`).join('')
            : `<div class="card">${empty('book', 'Nothing planned', `No lessons for Std ${s} in ${monthName(m)}.`)}</div>`);
}
/* ---- Teacher Scores (Parth, Manish): every teacher's visit averages, best to lowest ---- */
function scoresView() {
    const fbs = STORE.get('feedback');
    const rows = STORE.get('teachers').map((t) => {
        const g = fbs.filter((f) => f.teacher === t.name);
        const mean = (xs) => { const v = xs.filter((x) => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
        return { t, n: g.length, all: mean(g.map((f) => f.score)), ps: CONFIG.pillars.map((p) => mean(g.map((f) => pillarAvg(f, p.id)))), last: g.map((f) => f.date).sort().pop() || '' };
    })
        .sort((a, b) => { var _a, _b; return ((_a = b.all) !== null && _a !== void 0 ? _a : -1) - ((_b = a.all) !== null && _b !== void 0 ? _b : -1); });
    const f1 = (v) => v == null ? '—' : v.toFixed(1);
    return pageHead('Teacher Scores', 'Average visit scores per teacher — overall and per heading. Tap a teacher for every visit.') +
        searchBox('scTable', 'Search teacher or coordinator') +
        `<div class="card flush"><div class="table-wrap"><table class="tbl clickable"><thead><tr><th>Teacher</th><th class="num">Visits</th><th class="num">Overall</th>${CONFIG.pillars.map((p) => `<th class="num">${esc(p.name)}</th>`).join('')}<th>Last visit</th></tr></thead><tbody id="scTable">
      ${rows.map((r) => `<tr tabindex="0" data-q="${esc((r.t.name + ' ' + r.t.mod).toLowerCase())}" onclick="closePage();openTeacher('${esc(r.t.name)}')"><td><b>${esc(r.t.name)}</b><br><small class="muted">${esc(r.t.mod)}</small></td><td class="num">${r.n}</td><td class="num"><b>${f1(r.all)}</b></td>${r.ps.map((v) => `<td class="num">${f1(v)}</td>`).join('')}<td>${r.last ? fmtD(r.last) : '—'}</td></tr>`).join('')}
    </tbody></table></div></div>${scoresDl(STORE.get('teachers').map((t) => t.name))}`;
}
/* ================= views ================= */
// Keyed by role:tab. A tab only renders if tabsFor(u) offers it, so permission-gated
// tabs (coords, leave) are unreachable for Outsight; the views also re-check.
const VIEWS = {
    'teacher:home': tHome, 'teacher:lessons': tLessons, 'teacher:att': tAttendance, 'teacher:req': tRequests, 'teacher:upd': updatesView,
    'mod:teachers': (u) => ADDM ? memberForm(u) : MODV ? modulesView(u) : ASG ? assignForm(u) : SEL ? teacherDetail(u, SEL) : mTeachers(u), 'mod:visit': (u) => VISIT ? mForm() : mVisit(u),
    'mod:cal': mCalendar, 'mod:leave': mLeave, 'mod:upd': updatesView,
    'ceo:overview': (u) => SEL ? teacherDetail(u, SEL) : CSEL ? coordDetail(u, CSEL) : SCH === '*' ? schoolsList(u) : SCH ? schoolDetail(u, SCH) : cOverview(u),
    'ceo:teachers': (u) => ADDM && isTop(u) ? memberForm(u) : MODV && canModules(u) ? modulesView(u) : ASG && isTop(u) ? assignForm(u) : SEL ? teacherDetail(u, SEL) : cTeachers(u),
    'ceo:att': (u) => SEL ? teacherDetail(u, SEL) : seesOrg(u) ? attTracker() : cOverview(u), 'ceo:coords': (u) => SEL ? teacherDetail(u, SEL) : CSEL ? coordDetail(u, CSEL) : cCoords(u), 'ceo:leave': cLeave, 'ceo:upd': updatesView,
    'ops:req': opsRequests, 'ops:upd': updatesView, 'hr:upd': updatesView,
};
// Start-up: find the server (hosted site) or stay on-device (preview), then draw and keep in step.
STORE.onRemoteChange(() => { if (!typing() && !VISIT)
    render(); });
STORE.onSignedOut(() => { if (SESSION.get()) {
    logout();
    flash('warn', 'Please sign in again.');
} });
// Updates reach everyone: a phone can keep the app open in the background for days (home-screen apps resume
// instead of reloading). So the app asks the server for index.html and compares app.js's version stamp with the one
// it's running. New version → reload straight away if nobody is typing; otherwise a "tap to update" bar.
const MY_V = (((_a = document.querySelector('script[src*="dist/app.js"]')) === null || _a === void 0 ? void 0 : _a.src.match(/[?&]v=(\w+)/)) || [])[1] || '';
async function checkVersion() {
    if (!MY_V || location.protocol === 'file:')
        return;
    try {
        const html = await (await fetch('index.html?_=' + Date.now(), { cache: 'no-store' })).text();
        const v = (html.match(/dist\/app\.js\?v=(\w+)/) || [])[1];
        if (!v || v === MY_V)
            return;
        // Reload once per new version, to an address no cache has seen; if that still didn't take, fall back to the bar.
        if (!typing() && !VISIT && !document.getElementById('cfWhy') && lsGet('robobox_upd') !== v) {
            lsSet('robobox_upd', v);
            location.replace(location.pathname + '?u=' + v);
            return;
        }
        if (!document.getElementById('updBar'))
            document.body.insertAdjacentHTML('beforeend', `<button id="updBar" class="upd-bar" onclick="location.replace(location.pathname + '?u=' + Date.now())">${ic('download', 18)}A new version of the app is ready — tap to update</button>`);
    }
    catch (e) { /* offline: try again later */ }
}
setTimeout(() => { void checkVersion(); }, 3000);
setInterval(() => { void checkVersion(); }, 10 * 60 * 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden)
    void checkVersion(); });
(async () => {
    const shared = await STORE.connect();
    const u = SESSION.get();
    if (shared && u && !u.token)
        SESSION.clear(); // signed in before the server existed: sign in properly
    if (u && u.token) {
        STORE.setToken(u.token);
        void STORE.sync();
        void pushOn(false);
    }
    if (shared && 'serviceWorker' in navigator)
        navigator.serviceWorker.register('sw.js').catch(() => undefined); // lets Chrome offer “Install app”
    render();
    if (shared) {
        setInterval(() => { void STORE.sync(); }, 15000);
        document.addEventListener('visibilitychange', () => { if (!document.hidden)
            void STORE.sync(); });
        window.addEventListener('online', () => { void STORE.sync(); });
    }
})();
/* ---- Operations: projects and their component lists ---- */
let KED = ''; // project being edited · 'new' for a new one
function openKit(id) { KED = id; render(); window.scrollTo(0, 0); }
// One component per line: "name, kit qty" (a tab, as pasted from Excel, works too). Qty is optional.
function parseKitItems(text) {
    return text.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
        const m = l.match(/^(.*?)[,\t]\s*([^,\t]*)$/);
        const name = (m ? m[1] : l).trim(), q = m ? m[2].trim() : '';
        return [name, q === '' ? '' : /^\d+$/.test(q) ? Number(q) : q];
    }).filter(([n]) => n);
}
function kitsView() {
    const k = KED && KED !== 'new' ? kitOf(KED) : undefined;
    if (KED)
        return pageHead(k ? `Edit ${esc(k.name)}` : 'New project', 'One component per line: name, then a comma and the standard kit quantity.') + `<section class="card">
    <label class="field-l" for="kName">Project name</label><input id="kName" value="${esc((k === null || k === void 0 ? void 0 : k.name) || '')}" placeholder="e.g. Line Follower Robot"><p class="err" id="kNameErr" role="alert"></p>
    ${k ? `<p class="hint">Code: <b>${esc(k.id)}</b> (stays the same, so past requests keep their project)</p>` : `<label class="field-l" for="kId">Short code</label><input id="kId" autocapitalize="characters" placeholder="e.g. LFR" maxlength="12"><p class="err" id="kIdErr" role="alert"></p>`}
    <label class="field-l" for="kItems">Components</label><textarea id="kItems" rows="14" placeholder="P5, 8&#10;Motor, 2&#10;Battery holder, 1">${esc(((k === null || k === void 0 ? void 0 : k.items) || []).map(([c, q]) => q === '' ? c : `${c}, ${q}`).join('\n'))}</textarea><p class="err" id="kItemsErr" role="alert"></p>
    <div class="btn-row"><button class="btn" onclick="saveKit()">${ic('check', 18)}Save project</button><button class="btn ghost" onclick="openKit('')">Cancel</button></div></section>`;
    return pageHead('Projects & components', 'What teachers pick from when they raise a component request. Tap a project to edit it.', `<button class="btn sm" onclick="openKit('new')">${ic('plus', 16)}New project</button>`) +
        `<div class="card list">${kits().map((x) => `<button class="row-item tap" onclick="openKit('${esc(x.id)}')"><span class="avatar">${ic('package', 18)}</span>
      <span class="row-main"><b>${esc(x.name)}</b><small>${esc(x.id)} · ${plural(x.items.length, 'component')}${x.by ? ` · edited by ${esc(x.by)}` : ''}</small></span><span class="row-end">${ic('chevR', 18)}</span></button>`).join('')}</div>`;
}
function saveKit() {
    const u = SESSION.get();
    if (u.role !== 'ops')
        return;
    ['kNameErr', 'kIdErr', 'kItemsErr'].forEach((e) => setErr(e, ''));
    const name = $('kName').value.trim();
    const items = parseKitItems($('kItems').value);
    const id = KED === 'new' ? $('kId').value.trim().toUpperCase().replace(/\s+/g, '') : KED;
    if (!name) {
        setErr('kNameErr', 'Give the project a name.');
        $('kName').focus();
        return;
    }
    if (KED === 'new' && !/^[A-Z0-9_-]{2,12}$/.test(id)) {
        setErr('kIdErr', 'Use 2–12 letters or numbers.');
        $('kId').focus();
        return;
    }
    if (KED === 'new' && kitOf(id)) {
        setErr('kIdErr', 'Another project already uses that code.');
        $('kId').focus();
        return;
    }
    if (!items.length) {
        setErr('kItemsErr', 'Add at least one component.');
        $('kItems').focus();
        return;
    }
    const dup = items.map(([c]) => c.toLowerCase()).find((c, i, a) => a.indexOf(c) !== i);
    if (dup) {
        setErr('kItemsErr', `“${dup}” is listed twice.`);
        $('kItems').focus();
        return;
    }
    const rec = { name, items, by: u.name, at: new Date().toISOString() };
    if (STORE.get('kits').some((x) => x.id === id))
        STORE.update('kits', id, rec);
    else
        STORE.add('kits', { id, ...rec });
    KED = '';
    flash('ok', `${name} saved · teachers see it in their request form now.`);
    render();
}
/* ---- Safety concerns: flagged in a review, resolved and closed by the coordinator or Parth/Manish ---- */
// The coordinator who looks after the teacher resolves it with them; leadership follows it.
const canResolveSafety = (u, teacher) => { var _a; return u.role === 'mod' && ((_a = STORE.teacher(teacher)) === null || _a === void 0 ? void 0 : _a.mod) === u.name; };
function safetyCard(u, name) {
    const open = STORE.get('feedback').filter((f) => f.teacher === name && f.safety && !f.safetyFix).sort((a, b) => b.date.localeCompare(a.date));
    if (!open.length)
        return '';
    return open.map((f) => {
        var _a;
        return `<section class="card safety-open"><div class="card-head"><b>${ic('alert', 18)} Safety concern · open</b><span class="muted">${fmtD(f.date)}</span></div>
    <p class="hint" style="margin-top:0">${esc(schoolLabel(schoolName(f.school)))} · flagged by ${esc(f.mod)}${f.note ? ` · “${esc(f.note)}”` : ''}</p>
    ${canResolveSafety(u, name) ? `<label class="field-l" for="sf_${f.id}">What was done to fix it? <span class="req-tag">Required</span></label>
      <textarea id="sf_${f.id}" rows="2" placeholder="e.g. Wiring taped down and moved away from desks; checked with the school on Dec 18"></textarea><p class="err" id="sf_${f.id}Err" role="alert"></p>
      <button class="btn block" onclick="resolveSafety('${f.id}')">${ic('check', 18)}Mark resolved and close</button>`
            : `<p class="hint">With ${esc(((_a = STORE.teacher(name)) === null || _a === void 0 ? void 0 : _a.mod) || 'the coordinator')}, who is resolving it with the teacher and closes it once it's fixed.</p>`}</section>`;
    }).join('');
}
function resolveSafety(id) {
    const u = SESSION.get();
    const f = STORE.get('feedback').find((x) => x.id === id);
    if (!f || !canResolveSafety(u, f.teacher))
        return;
    const note = $('sf_' + id).value.trim();
    if (note.length < 10) {
        setErr('sf_' + id + 'Err', 'Say what was done — a sentence is enough.');
        $('sf_' + id).focus();
        return;
    }
    STORE.update('feedback', id, { safetyFix: { note, by: u.name, at: new Date().toISOString() } });
    notify([...topKeys(), modKey(f.teacher)], `Safety concern resolved · ${schoolLabel(schoolName(f.school))}`, `${f.teacher} · ${note}`);
    flash('ok', 'Safety concern resolved and closed.');
    render();
}
let ATV = 'teachers';
let ATO = 'attention';
let ATMO = 0;
let ATF = null;
function setAtv(k) { ATV = k; ATF = null; render(); }
function setAto(k) { ATO = k; render(); }
function atMonth(d) { ATMO = Math.min(0, ATMO + d); render(); }
function atFilter(kind, id) { ATF = { kind, id }; ATV = 'teachers'; render(); window.scrollTo(0, 0); }
function attStat(name, month) {
    const a = attMonth(name, month);
    const wh = workHours(name, month + '-01', lastDayOf(month));
    return { name, due: a.present + a.absent, onTime: a.present - a.late, late: a.late, missed: a.absent, delayMins: a.avgDelay * a.present, delayDays: a.present,
        perWeek: wh.perWeek, hoursDays: wh.days, inToday: teacherAtt(name).some((x) => x.date === todayStr() && x.inTime) };
}
// A group's figures: days added up across its teachers; hours a week averaged over teachers who logged hours.
function attSum(xs) {
    const due = xs.reduce((s, x) => s + x.due, 0), onTime = xs.reduce((s, x) => s + x.onTime, 0), late = xs.reduce((s, x) => s + x.late, 0), missed = xs.reduce((s, x) => s + x.missed, 0);
    const dd = xs.reduce((s, x) => s + x.delayDays, 0);
    const wk = xs.filter((x) => x.hoursDays);
    return { due, onTime, late, missed, pct: due ? Math.round((100 * onTime) / due) : null, delay: dd ? Math.round(xs.reduce((s, x) => s + x.delayMins, 0) / dd) : null,
        perWeek: wk.length ? Math.round(wk.reduce((s, x) => s + x.perWeek, 0) / wk.length) : null, inToday: xs.filter((x) => x.inToday).length, n: xs.length };
}
function attRow(label, sub, x, fn) {
    const seg = (k, v) => v ? `<span class="seg-${k}" style="flex:${v}"></span>` : '';
    const tone = x.pct == null ? '' : x.pct >= 90 ? 'g' : x.pct >= 75 ? 'a' : 'r';
    return `<button class="row-item tap att-row" data-q="${esc((label + ' ' + sub).toLowerCase())}" onclick="${fn}"><span class="row-main"><b>${esc(label)}</b><small>${esc(sub)}</small>
      <span class="stack mini" role="img" aria-label="${x.onTime} on time, ${x.late} late, ${x.missed} missed">${seg('green', x.onTime)}${seg('amber', x.late)}${seg('red', x.missed)}</span></span>
    <span class="att-figs"><span class="${tone}"><b>${x.pct == null ? '—' : x.pct + '%'}</b><small>on time</small></span><span><b>${x.delay == null ? '—' : x.delay + 'm'}</b><small>delay</small></span><span><b>${x.perWeek == null ? '—' : hrs(x.perWeek) + 'h'}</b><small>per week</small></span></span></button>`;
}
function attTracker() {
    const d = parseD(todayStr());
    d.setDate(1);
    d.setMonth(d.getMonth() + ATMO);
    const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const cur = ATMO === 0;
    const ts = STORE.get('teachers');
    const stats = new Map(ts.map((t) => [t.name, attStat(t.name, month)]));
    const inF = (t) => !ATF || (ATF.kind === 'school' ? (t.schools || []).includes(ATF.id) : t.mod === ATF.id);
    const scope = ts.filter(inF);
    const all = attSum(scope.map((t) => stats.get(t.name)));
    const sorted = (rows) => rows.sort((a, b) => {
        var _a, _b, _c, _d, _e, _f;
        return ATO === 'az' ? a.label.localeCompare(b.label) : ATO === 'delay' ? ((_a = b.x.delay) !== null && _a !== void 0 ? _a : -1) - ((_b = a.x.delay) !== null && _b !== void 0 ? _b : -1) : ATO === 'hours' ? ((_c = a.x.perWeek) !== null && _c !== void 0 ? _c : 1e9) - ((_d = b.x.perWeek) !== null && _d !== void 0 ? _d : 1e9)
            : ((_e = a.x.pct) !== null && _e !== void 0 ? _e : 101) - ((_f = b.x.pct) !== null && _f !== void 0 ? _f : 101) || (b.x.missed - a.x.missed);
    });
    const group = (xs) => attSum(xs.map((t) => stats.get(t.name)));
    const rows = ATV === 'teachers'
        ? scope.map((t) => ({ label: t.name, sub: `${schoolsOfTeacher(t).map((x) => schoolLabel(x.name)).join(', ')} · ${t.mod}`, x: group([t]), fn: `openTeacher('${esc(t.name)}')` }))
        : ATV === 'schools'
            ? STORE.get('schools').map((sc) => { const xs = ts.filter((t) => (t.schools || []).includes(sc.id)); return { label: schoolLabel(sc.name), sub: `${plural(xs.length, 'teacher')} · ${sc.mod}`, x: group(xs), fn: `atFilter('school','${sc.id}')` }; })
            : STORE.get('moderators').map((m) => { const xs = ts.filter((t) => t.mod === m); return { label: m, sub: `${plural(xs.length, 'teacher')} · ${plural(schoolsOfMod(m).length, 'school')}`, x: group(xs), fn: `atFilter('mod','${esc(m)}')` }; });
    const list = sorted(rows.filter((r) => r.x.n)).map((r) => attRow(r.label, r.sub, r.x, r.fn)).join('');
    const fLabel = ATF ? (ATF.kind === 'school' ? schoolLabel(schoolName(ATF.id)) : ATF.id) : '';
    return pageHead('Attendance', 'Sign-ins, delays and hours, every teacher.') +
        `<div class="month-nav"><button class="icon-btn" aria-label="Previous month" onclick="atMonth(-1)">${ic('chevL')}</button><b>${monthName(month)}</b><button class="icon-btn" aria-label="Next month" onclick="atMonth(1)"${cur ? ' disabled' : ''}>${ic('chevR')}</button></div>` +
        segTabs('Group by', ATV, 'setAtv', [['teachers', 'Teachers', 'users'], ['schools', 'Schools', 'home'], ['coords', 'Coordinators', 'briefcase']]) +
        (ATF ? `<div class="att-filter"><span>${ATF.kind === 'school' ? 'School' : 'Coordinator'}: <b>${esc(fLabel)}</b></span><button class="link-btn" onclick="ATF=null;render()">${ic('x', 16)}Show all</button></div>` : '') +
        glance([['On time', all.pct == null ? '—' : `${all.pct}<small>%</small>`, undefined, all.pct != null && all.pct < 75 ? 'red' : all.pct != null && all.pct < 90 ? 'amber' : ''], ['Avg delay', all.delay == null ? '—' : `${all.delay}<small> min</small>`],
            ['Avg per week', all.perWeek == null ? '—' : `${hrs(all.perWeek)}<small>h</small>`], cur ? ['Signed in today', `${all.inToday}<small>/${all.n}</small>`] : ['Days missed', all.missed, undefined, all.missed ? 'amber' : '']]) +
        `<div class="att-bar"><div class="att-legend-row"><span><i class="seg-green"></i>On time</span><span><i class="seg-amber"></i>Late</span><span><i class="seg-red"></i>No sign-in</span></div>
      <label class="att-sort"><span class="sr-only">Sort</span><select onchange="setAto(this.value)">${[['attention', 'Needs attention'], ['delay', 'Most delay'], ['hours', 'Fewest hours'], ['az', 'A–Z']].map(([k, l]) => `<option value="${k}"${ATO === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label></div>` +
        (ATV === 'teachers' ? searchBox('attList', 'Search teacher, school or coordinator') : '') +
        `<div class="card list" id="attList">${list || empty('clock', 'No attendance yet', 'Sign-ins for this month appear here.')}</div>
    <p class="hint">On time = signed in by their reporting time, out of the working days they were due (leave and holidays don't count). Hours a week = all of a day's check-ins added up, averaged over the weeks they worked.</p>`;
}
