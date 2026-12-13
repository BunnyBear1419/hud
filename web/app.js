const IN_GAME = typeof GetParentResourceName === 'function';
const RES = IN_GAME ? GetParentResourceName() : 'xtreme-hud';
const post = (ev, body = {}) => IN_GAME
    ? fetch(`https://${RES}/${ev}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => {})
    : Promise.resolve();

const ICONS = {
    heart: 'M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2 0 3.6 1.1 4.3 2.7h2c.7-1.6 2.3-2.7 4.3-2.7 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z',
    shield: 'M12 2l8 3v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5z',
    burger: 'M4 10h16a8 8 0 0 0-16 0zm-1 2h18v2H3zm1 4h16v1a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z',
    drop: 'M12 2s7 7.6 7 12.5a7 7 0 0 1-14 0C5 9.6 12 2 12 2z',
    brain: 'M9 3a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3h2V3zm6 0a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3h-2V3z',
    bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
    wave: 'M4 10h2v4H4zm4-3h2v10H8zm4-4h2v18h-2zm4 4h2v10h-2zm4 3h2v4h-2z',
    mic: 'M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11z',
    id: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 9a8 8 0 0 1 16 0z',
    clock: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 5h-2v6.2l4.6 2.8 1-1.7-3.6-2.1z',
    job: 'M9 3h6a2 2 0 0 1 2 2v1h4a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h4V5a2 2 0 0 1 2-2zm0 3h6V5H9z',
    cash: 'M2 6h20v12H2zm10 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM5 9v6h1.5V9zm12.5 0v6H19V9z',
    bank: 'M12 2l10 5v2H2V7zM4 11h3v7H4zm6.5 0h3v7h-3zM17 11h3v7h-3zM2 20h20v2H2z',
    fuel: 'M4 3h10v18H4zm2 2v5h6V5zm10 2.5l1.4-1.4 3.6 3.6V18a2.5 2.5 0 0 1-5 0v-3h-1v-2h3v5a.5.5 0 0 0 1 0v-7.5z',
    belt: 'M12 2a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM7 9h10l-1 13H8zm1.6 1.2L15.8 20l1.4-1.1L10 9.1z',
    engine: 'M7 6h6v2h2l2 2h3v7h-3l-2 2H9l-2-2H4v-3H2v-3h2V8h3z',
    lights: 'M14 5c4 0 7 3 7 7s-3 7-7 7zM3 7h8v2H3zm0 4h8v2H3zm0 4h8v2H3z',
    gun: 'M2 7h19v4h-7l-1.5 2h-3L8 17H4l1.2-6H2z',
};
const icon = n => `<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="${ICONS[n]}"/></svg>`;

// key, colour, icon, label
const STATS = [
    ['health', '#ef4444', 'heart', 'Health'],
    ['armor', '#3b82f6', 'shield', 'Armor'],
    ['hunger', '#f59e0b', 'burger', 'Hunger'],
    ['thirst', '#38bdf8', 'drop', 'Thirst'],
    ['stress', '#a855f7', 'brain', 'Stress'],
    ['stamina', '#22c55e', 'bolt', 'Stamina'],
    ['voiceRange', '#d4d4d8', 'wave', 'Voice range'],
];

const STYLES = [
    ['ring', 'Ring circles'], ['percent', 'Percent circles'], ['fill', 'Fill circles'], ['bars', 'Bars grid'],
    ['square', 'Rounded squares'], ['pill', 'Single pill'], ['minimal', 'Minimal'],
];
const OPTIONS = {
    theme: ['Theme', [['dark', 'Dark'], ['light', 'Light']]],
    mapShape: ['Minimap', [['square', 'Square'], ['round', 'Round']]],
    speedoStyle: ['Speedometer', [['arc', 'Arc gauge'], ['digital', 'Digital']]],
    units: ['Units', [['mph', 'MPH'], ['kmh', 'KM/H']]],
};
const NAVS = [['box', 'Boxed'], ['fade', 'Gradient']];
// menu sections of show/hide tiles: [title, [key, label]...]
const TILE_GROUPS = [
    ['Top right', [['serverInfo', 'Server logo'], ['voice', 'Mic'], ['id', 'Player ID'], ['time', 'Clock'], ['job', 'Job'], ['cash', 'Cash'], ['bank', 'Bank']]],
    ['Navigation', [['street', 'Street bar'], ['compass', 'Compass']]],
    ['Status', STATS.map(s => [s[0], s[3]])],
    ['Vehicle & weapon', [['speedo', 'Speedometer'], ['fuel', 'Fuel'], ['seatbelt', 'Seatbelt'], ['indicators', 'Engine & lights'], ['weapon', 'Weapon & ammo']]],
];
const TOGGLES = TILE_GROUPS.flatMap(g => g[1]);
const FLAGS = [['showValues', 'Values under icons'], ['hideFullStatus', 'Hide full / empty stats'], ['mapOnFoot', 'Minimap on foot']];
const ACCENTS = ['#E8261C', '#8b5cf6', '#3b82f6', '#22c55e', '#f59e0b', '#ec4899', '#14b8a6', '#ffffff'];

const SAMPLE_VEH = { speed: 32.2, gear: 3, fuel: 64, hasBelt: true, belt: false, engine: false, lights: true };
const SAMPLE_WEAPON = { clip: 12, ammo: 48 };

let S = null;        // current settings
let DEF = null;      // server defaults
let SRV = { name: 'SERVER', subtitle: '', logo: null, currency: '$', clock: 'game' };
const SAMPLE = { id: 1, time: '15:09', job: 'Civilian - Freelancer', cash: 500, bank: 5370, street: 'San Andreas Ave', zone: 'Pillbox Hill', dir: 'NE', heading: 45, voiceDist: 3 };
const badLogos = new Set(); // URLs that failed to load fall back to text
let D = {};          // latest game data
let MAP = { left: 0, top: 0.754, width: 0.14, bottom: 0.93 };
let editing = false;

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = v => Math.max(0, Math.min(100, Number(v) || 0));
const money = n => esc(SRV.currency) + Math.floor(Number(n) || 0).toLocaleString('en-US');
// only touch the DOM when the markup changed (keeps images and transitions alive)
const setHTML = (el, html) => { if (el._h !== html) { el.innerHTML = html; el._h = html; } };
const tint = (hex, a) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`;
};

// ---------- status ----------
function statText(key, v) {
    return key === 'voiceRange' ? `${Math.round(D.voiceDist ?? 0)}m` : `${Math.round(v)}%`;
}

function hiddenByValue(key, v) {
    if (!S.hideFullStatus) return false;
    if (key === 'armor' || key === 'stress') return v <= 0;
    if (key === 'voiceRange') return false;
    return v >= 100;
}

function statusCell(style, key, color, ic, v, txt, talking) {
    const vars = `style="--c:${color};--tint:${tint(color, .38)}"`;
    const value = S.showValues ? `<small>${txt}</small>` : '';
    const cls = talking ? ' talking' : '';
    switch (style) {
        case 'percent':
            return `<div class="cell${cls}"><div class="st st-percent" ${vars}><span class="ic">${icon(ic)}</span><b>${txt}</b></div></div>`;
        case 'fill':
            return `<div class="cell${cls}"><div class="st st-fill" ${vars}><i style="height:${v}%"></i><span class="ic">${icon(ic)}</span></div>${value}</div>`;
        case 'bars':
            return `<div class="brow${cls}" ${vars}><span class="ic">${icon(ic)}</span><div class="track"><i style="width:${v}%"></i></div><small>${txt}</small></div>`;
        case 'pill':
            return `<div class="pc${cls}" ${vars}><span class="ic">${icon(ic)}</span><div class="track"><i style="width:${v}%"></i></div></div>`;
        case 'minimal':
            return `<div class="mc${cls}"><span class="ic">${icon(ic)}</span>${value}<div class="track"><i style="width:${v}%"></i></div></div>`;
        case 'square':
            return `<div class="cell${cls}"><div class="st" ${vars}><svg class="shape" viewBox="0 0 36 36"><rect class="trk" x="2" y="2" width="32" height="32" rx="9"/><rect class="bar" x="2" y="2" width="32" height="32" rx="9" pathLength="100" stroke-dasharray="${v} 100"/></svg><span class="ic">${icon(ic)}</span></div>${value}</div>`;
        default: // ring
            return `<div class="cell${cls}"><div class="st" ${vars}><svg class="shape ring" viewBox="0 0 36 36"><circle class="trk" cx="18" cy="18" r="16"/><circle class="bar" cx="18" cy="18" r="16" pathLength="100" stroke-dasharray="${v} 100"/></svg><span class="ic">${icon(ic)}</span></div>${value}</div>`;
    }
}

function renderStatus() {
    const el = $('status');
    const style = S.statusStyle;
    const round = S.mapShape === 'round' && !['bars', 'pill'].includes(style);
    const cells = STATS
        .filter(([key]) => S.show[key])
        .map(([key, color, ic]) => [key, color, ic, clamp(D[key])])
        .filter(([key, , , v]) => editing || !hiddenByValue(key, v));
    let html = cells.map(([key, color, ic, v]) => statusCell(style, key, color, ic, v, statText(key, v), key === 'voiceRange' && D.talking)).join('');
    el.className = `grp sw ${style}${round ? ' arc' : ''}`;
    setHTML(el, html);
    if (round) { // curve the column along the round map edge
        const kids = [...el.children], n = kids.length;
        kids.forEach((k, i) => {
            const t = n > 1 ? (i / (n - 1)) * 2 - 1 : 0;
            k.style.marginLeft = `${(1 - t * t) * 1.2}em`;
        });
    }
}

// ---------- top right ----------
function clockText(d = D) {
    if (SRV.clock !== 'real') return esc(d.time);
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function logoSrc() {
    const src = S.logoUrl || SRV.logo;
    return S.logoMode === 'image' && src && !badLogos.has(src) ? src : null;
}

function wordmark() { // lettering-only logo: last word in the accent colour
    const name = esc(SRV.name || 'SERVER');
    const i = name.lastIndexOf(' ');
    return i > 0 ? `${name.slice(0, i)} <em>${name.slice(i + 1)}</em>` : name;
}

// one HTML snippet per info element, used by the HUD and by the menu tiles
function infoParts(d) {
    const src = logoSrc();
    return {
        serverInfo: src
            ? `<img class="srvlogo" src="${esc(src)}" alt="" data-logo="${esc(src)}">`
            : `<div class="chip srv"><span><b>${wordmark()}</b>${SRV.subtitle ? `<small>${esc(SRV.subtitle)}</small>` : ''}</span></div>`,
        voice: `<div class="chip${d.talking ? ' talk' : ''}">${icon('mic')}</div>`,
        id: `<div class="chip idc">${icon('id')}#${esc(d.id)}</div>`,
        time: `<div class="chip">${icon('clock')}${clockText(d)}</div>`,
        job: `<div class="chip job">${icon('job')}${esc(d.job)}</div>`,
        cash: `<div class="chip cash">${icon('cash')}${money(d.cash)}</div>`,
        bank: `<div class="chip bank">${icon('bank')}${money(d.bank)}</div>`,
    };
}

function renderInfo() {
    const sh = S.show, p = infoParts(D);
    const mini = ['voice', 'id', 'time'].filter(k => sh[k]).map(k => p[k]).join('');
    setHTML($('info'), [
        sh.serverInfo && p.serverInfo,
        mini && `<div class="row">${mini}</div>`,
        sh.job && p.job, sh.cash && p.cash, sh.bank && p.bank,
    ].filter(Boolean).join(''));
}

// a logo URL that 404s or is not an image: remember it and show the lettering instead
document.addEventListener('error', e => {
    const src = e.target.dataset && e.target.dataset.logo;
    if (!src || badLogos.has(src)) return;
    badLogos.add(src);
    if (S) { render(); buildMenu(); }
}, true);

function navHTML(style, d) {
    if (style === 'fade') {
        return `<div class="nav nav-fade"><span class="dir">${esc(d.dir)}</span><b>${esc(d.street)}</b></div>`;
    }
    return `<div class="nav nav-box"><span class="dir">${esc(d.dir)}</span><span class="txt"><b>${esc(d.street)}</b><small>${esc(d.zone)}</small></span></div>`;
}

function renderStreet() {
    const el = $('street');
    el.classList.toggle('hidden', !S.show.street);
    setHTML(el, navHTML(S.navStyle, D));
}

// ---------- compass ----------
const DEG = 0.11;   // em per degree on the tape
const SPAN = 160;   // degrees visible
const LABELS = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' };
let tapeCache = '';
function compassTape() { // marks for three turns, so the tape can slide past 0/360 without a gap
    if (tapeCache) return tapeCache;
    for (let a = -360; a <= 720; a += 15) {
        const n = ((a % 360) + 360) % 360;
        tapeCache += LABELS[n] !== undefined
            ? `<span class="mk lbl" style="left:${((a + 360) * DEG).toFixed(2)}em"><b>${LABELS[n]}</b></span>`
            : `<span class="mk" style="left:${((a + 360) * DEG).toFixed(2)}em"></span>`;
    }
    return tapeCache;
}
const degText = h => `${String(Math.round(h) % 360).padStart(3, '0')}°`;
const tapeX = h => `translateX(${((SPAN / 2 - h - 360) * DEG).toFixed(2)}em)`;
function compassHTML(heading) {
    const h = ((Number(heading) || 0) % 360 + 360) % 360;
    return `<div class="cmp" style="width:${SPAN * DEG}em"><div class="tape" style="transform:${tapeX(h)}">${compassTape()}</div><i class="ptr"></i></div><div class="deg">${degText(h)}</div>`;
}
let cmpAcc = 0; // unwrapped heading, so the tape slides the short way round
function renderCompass() {
    const el = $('compass');
    el.classList.toggle('hidden', !S.show.compass);
    if (!S.show.compass) return;
    const h = ((Number(D.heading) || 0) % 360 + 360) % 360;
    if (!el.querySelector('.tape')) { el.innerHTML = compassHTML(h); cmpAcc = h; return; }
    const tape = el.querySelector('.tape');
    if (cmpAcc < 0 || cmpAcc >= 360) { // last move left the middle turn: jump to the identical view without animating
        cmpAcc = ((cmpAcc % 360) + 360) % 360;
        tape.style.transition = 'none';
        tape.style.transform = tapeX(cmpAcc);
        tape.getBoundingClientRect();
        tape.style.transition = '';
    }
    cmpAcc += ((h - cmpAcc) % 360 + 540) % 360 - 180; // shortest way round
    tape.style.transform = tapeX(cmpAcc);
    el.querySelector('.deg').textContent = degText(h);
}

// ---------- vehicle / weapon ----------
function vehParts(v) {
    const kmh = S.units === 'kmh';
    const speed = Math.round((Number(v.speed) || 0) * (kmh ? 3.6 : 2.236936));
    const unit = kmh ? 'KM/H' : 'MPH';
    const gear = v.gear === 0 ? 'R' : esc(v.gear);
    const fuel = Math.round(clamp(v.fuel));
    let speedo;
    if (S.speedoStyle === 'digital') {
        speedo = `<div class="dig"><b>${speed}</b><small>${unit}</small><span class="gear">${gear}</span></div>`;
    } else {
        const frac = Math.min(1, speed / (kmh ? 300 : 190));
        speedo = `<div class="spd"><div class="dial"><svg viewBox="0 0 100 100"><circle class="trk" cx="50" cy="50" r="44" pathLength="100" stroke-dasharray="75 100"/><circle class="bar${frac > .85 ? ' red' : ''}" cx="50" cy="50" r="44" pathLength="100" stroke-dasharray="${(75 * frac).toFixed(1)} 100"/></svg><div class="num"><b>${speed}</b><small>${unit}</small></div></div><div class="gear">${gear}</div></div>`;
    }
    return {
        speedo,
        fuel: `<div class="chip fuel${fuel < 15 ? ' low' : ''}">${icon('fuel')}<div class="track"><i style="width:${fuel}%"></i></div><small>${fuel}%</small></div>`,
        belt: v.hasBelt ? `<span class="${v.belt ? 'ok' : 'warn'}" title="Seatbelt">${icon('belt')}</span>` : '',
        lamps: `<span class="${v.engine ? 'eng' : ''}" title="Engine">${icon('engine')}</span><span class="${v.lights ? 'ok' : ''}" title="Lights">${icon('lights')}</span>`,
    };
}

function renderVehicle() {
    const el = $('vehicle');
    const v = D.veh || (editing ? SAMPLE_VEH : null);
    el.classList.toggle('hidden', !v);
    if (!v) return;
    const sh = S.show, p = vehParts(v);
    const ind = (sh.seatbelt ? p.belt : '') + (sh.indicators ? p.lamps : '');
    setHTML(el, [
        sh.speedo && p.speedo,
        sh.fuel && p.fuel,
        ind && `<div class="chip ind">${ind}</div>`,
    ].filter(Boolean).join(''));
}

const weaponHTML = w => `<div class="chip">${icon('gun')}<b>${esc(w.clip)}</b><small>/ ${esc(w.ammo)}</small></div>`;

function renderWeapon() {
    const el = $('weapon');
    const w = D.weapon || (editing ? SAMPLE_WEAPON : null);
    const show = S.show.weapon && w && (!D.veh || editing);
    el.classList.toggle('hidden', !show);
    if (show) setHTML(el, weaponHTML(w));
}

// ---------- layout ----------
function mapEditorRect() {
    const ml = S.mapLayout || { x: 0, y: 0, width: 1, height: 1 };
    const sx = Math.max(0.65, Math.min(1.6, Number(ml.width) || 1));
    const sy = Math.max(0.65, Math.min(1.6, Number(ml.height) || 1));
    const w = MAP.width * sx;
    const h = (MAP.bottom - MAP.top) * sy;
    const left = MAP.left + (Number(ml.x) || 0);
    const bottom = MAP.bottom - (Number(ml.y) || 0);
    return { left, top: bottom - h, width: w, height: h };
}
function updateMapEditor() {
    const el = $('mapeditor');
    if (!el) return;
    if (!editing) { el.classList.add('hidden'); return; }
    const r = mapEditorRect();
    el.classList.remove('hidden');
    el.style.left = `${r.left * 100}vw`;
    el.style.top = `${r.top * 100}vh`;
    el.style.width = `${r.width * 100}vw`;
    el.style.height = `${r.height * 100}vh`;
}
let mapSaveTimer;
function saveMapLayout() {
    updateMapEditor();
    clearTimeout(mapSaveTimer);
    mapSaveTimer = setTimeout(() => post('mapLayout', S.mapLayout), 100);
}

function applyLayout() {
    document.body.classList.toggle('light', S.theme === 'light');
    document.body.style.setProperty('--accent', S.accent);
    const gap = 0.6; // rem
    const rightOfMap = `calc(${(MAP.left + MAP.width) * 100}vw + ${gap}rem)`;
    let status = { left: `${MAP.left * 100}vw`, top: `calc(${MAP.bottom * 100}vh + ${gap * 0.6}rem)` };
    if (S.statusStyle === 'bars') status = { left: rightOfMap, bottom: `${(1 - MAP.bottom) * 100}vh` }; // too tall for under the map
    else if (S.mapShape === 'round' && S.statusStyle !== 'pill') status = { left: rightOfMap, top: `calc(${MAP.top * 100}vh - 3rem)` };
    const defaults = {
        info: { right: '1.4em', top: '1.4em' },
        street: { left: `${MAP.left * 100}vw`, bottom: `calc(${(1 - MAP.top) * 100}vh + .3rem)` },
        compass: { left: '50vw', top: '1.1em' },
        status,
        vehicle: { right: '1.5em', bottom: '1.5em' },
        // weapon and vehicle never show together in game; while editing, lift the weapon so both can be grabbed
        weapon: { right: '1.5em', bottom: editing ? '14em' : '1.5em' },
    };
    document.querySelectorAll('.grp').forEach(el => {
        const g = el.dataset.g;
        const p = S.positions[g];
        el.style.left = el.style.right = el.style.top = el.style.bottom = '';
        el.style.setProperty('--s', S.scale);
        const size = p || {};
        el.style.scale = `${Math.max(0.5, Math.min(2, Number(size.sx) || 1))} ${Math.max(0.5, Math.min(2, Number(size.sy) || 1))}`;
        if (g === 'street') el.style.width = `${MAP.width * 100}vw`; // the bar spans the minimap
        if (p && p.x !== undefined && p.y !== undefined) {
            el.style.left = `${p.x}vw`;
            el.style.top = `${p.y}vh`;
            el.style.right = el.style.bottom = 'auto';
            el.style.transformOrigin = 'top left';
            el.classList.add('moved');
        } else {
            Object.assign(el.style, defaults[g]);
            el.style.transformOrigin = '';
            el.classList.remove('moved');
        }
    });
    updateMapEditor();
}

function render() {
    if (!S) return;
    $('hud').classList.toggle('off', D.visible === false && !editing);
    renderInfo();
    renderStreet();
    renderCompass();
    renderStatus();
    renderVehicle();
    renderWeapon();
}

// ---------- settings menu ----------
let saveTimer;
function changed(relayout = true) {
    if (relayout) applyLayout();
    render();
    buildMenu();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => post('save', S), 250);
}

// what each show/hide tile looks like: the real HUD markup with live (or sample) values
function tilePreview(key) {
    const d = { ...SAMPLE, ...D };
    const info = infoParts(d);
    if (info[key]) return info[key];
    const stat = STATS.find(st => st[0] === key);
    if (stat) {
        const v = clamp(d[key] ?? 80);
        return `<div class="sw ${S.statusStyle}">${statusCell(S.statusStyle, key, stat[1], stat[2], v, statText(key, v))}</div>`;
    }
    const veh = vehParts(d.veh || SAMPLE_VEH);
    switch (key) {
        case 'street': return navHTML(S.navStyle, d);
        case 'compass': return `<div class="cmpwrap">${compassHTML(d.heading)}</div>`;
        case 'speedo': return veh.speedo;
        case 'fuel': return veh.fuel;
        case 'seatbelt': return `<div class="chip ind"><span class="warn">${icon('belt')}</span></div>`;
        case 'indicators': return `<div class="chip ind">${veh.lamps}</div>`;
        case 'weapon': return weaponHTML(SAMPLE_WEAPON);
    }
    return '';
}

function buildMenu() {
    const m = $('menu');
    if (m.classList.contains('hidden')) return;
    const keepScroll = m.scrollTop;
    const urlDraft = $('logourl') ? $('logourl').value : S.logoUrl;
    const focusUrl = document.activeElement && document.activeElement.id === 'logourl';
    const preview = style => `<div class="sw ${style}">${STATS.slice(0, 3).map(([k, c, ic], i) => statusCell(style, k, c, ic, [90, 60, 35][i], `${[90, 60, 35][i]}%`)).join('')}</div>`;
    const seg = key => {
        const [title, opts] = OPTIONS[key];
        return `<h2>${title}</h2><div class="seg">${opts.map(([v, l]) => `<button type="button" data-set="${key}" data-val="${v}" class="${S[key] === v ? 'on' : ''}">${l}</button>`).join('')}</div>`;
    };
    const d = { ...SAMPLE, ...D };
    const tiles = TILE_GROUPS.map(([title, items]) => `<h2>${title}</h2><div class="tiles">${items.map(([k, l]) =>
        `<button type="button" class="tile${S.show[k] ? ' on' : ''}" data-show="${k}" aria-pressed="${!!S.show[k]}"><span class="tpv">${tilePreview(k)}</span><span class="tl">${l}<i>${S.show[k] ? 'ON' : 'OFF'}</i></span></button>`).join('')}</div>`).join('');
    m.innerHTML = `
        <h1>HUD Settings <button type="button" class="x" data-act="close" aria-label="Close">✕</button></h1>
        <h2>Status style</h2>
        <div class="styles">${STYLES.map(([v, l]) => `<button type="button" data-set="statusStyle" data-val="${v}" class="${S.statusStyle === v ? 'on' : ''}"><span class="pv">${preview(v)}</span>${l}</button>`).join('')}</div>
        <h2>Navbar style</h2>
        <div class="styles navs">${NAVS.map(([v, l]) => `<button type="button" data-set="navStyle" data-val="${v}" class="${S.navStyle === v ? 'on' : ''}"><span class="pv">${navHTML(v, d)}</span>${l}</button>`).join('')}</div>
        <div class="rowf">${['theme', 'mapShape', 'speedoStyle', 'units'].map(k => `<div>${seg(k)}</div>`).join('')}</div>
        <h2>Server logo</h2>
        <div class="rowf logo-row">
            <div class="seg">
                <button type="button" data-set="logoMode" data-val="image" class="${S.logoMode === 'image' ? 'on' : ''}">Logo image</button>
                <button type="button" data-set="logoMode" data-val="text" class="${S.logoMode === 'text' ? 'on' : ''}">Text only</button>
            </div>
            <input type="url" id="logourl" placeholder="https://.../logo.png (empty = server default)" value="${esc(urlDraft)}" spellcheck="false">
            <button type="button" class="btn" data-act="logo">Use</button>
        </div>
        <div class="logo-pv">${infoParts(d).serverInfo}</div>
        ${S.logoUrl && badLogos.has(S.logoUrl) ? '<p class="warn-txt">That link did not load as an image, so the text logo is shown.</p>' : ''}
        <h2>Accent colour & size</h2>
        <div class="rowf">
            ${ACCENTS.map(c => `<button type="button" class="swatch${S.accent === c ? ' on' : ''}" style="background:${c}" data-set="accent" data-val="${c}" aria-label="Accent ${c}"></button>`).join('')}
            <label>Custom <input type="color" id="accent" value="${S.accent}"></label>
            <label>Size <input type="range" id="scale" min="0.7" max="1.4" step="0.05" value="${S.scale}"> ${Math.round(S.scale * 100)}%</label>
        </div>
        <h2>Options</h2>
        <div class="toggles">${FLAGS.map(([k, l]) => `<label class="tg">${l}<input type="checkbox" data-flag="${k}" ${S[k] ? 'checked' : ''}></label>`).join('')}</div>
        <p class="hint">Click a part to show or hide it on your screen.</p>
        ${tiles}
        <div class="acts">
            <button type="button" data-act="edit">Move / resize HUD & minimap</button>
            <button type="button" data-act="resetLayout">Reset positions</button>
            <button type="button" data-act="resetAll">Reset everything</button>
            <button type="button" class="pri" data-act="close">Done</button>
        </div>`;
    m.scrollTop = keepScroll;
    if (focusUrl) $('logourl').focus();
}

function useLogoUrl() {
    const el = $('logourl');
    const v = el.value.trim();
    if (v && !/^https?:\/\/\S+$/i.test(v)) { el.setCustomValidity('Use a full http(s) link to an image'); el.reportValidity(); return; }
    el.setCustomValidity('');
    S.logoUrl = v;
    if (v) { badLogos.delete(v); S.logoMode = 'image'; }
    changed();
}

$('menu').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.set) {
        S[b.dataset.set] = b.dataset.val;
        return changed();
    }
    if (b.dataset.show) {
        S.show[b.dataset.show] = !S.show[b.dataset.show];
        return changed();
    }
    const act = b.dataset.act;
    if (act === 'logo') return useLogoUrl();
    if (act === 'close') return closeMenu();
    if (act === 'edit') return startEdit();
    if (act === 'resetLayout') { S.positions = {}; S.mapLayout = { x: 0, y: 0, width: 1, height: 1 }; saveMapLayout(); return changed(); }
    if (act === 'resetAll') { S = structuredClone(DEF); S.positions = {}; S.mapLayout = { x: 0, y: 0, width: 1, height: 1 }; saveMapLayout(); return changed(); }
});

$('menu').addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.flag) S[t.dataset.flag] = t.checked;
    else if (t.id === 'accent') S.accent = t.value;
    else if (t.id === 'scale') S.scale = Number(t.value);
    else return;
    changed();
});

$('menu').addEventListener('input', e => { // live preview while dragging the slider / colour picker
    if (e.target.id === 'scale') { S.scale = Number(e.target.value); applyLayout(); }
    if (e.target.id === 'accent') { S.accent = e.target.value; applyLayout(); }
});

function openMenu() { $('menu').classList.remove('hidden'); buildMenu(); }
function closeMenu() {
    if (editing) stopEdit();
    $('menu').classList.add('hidden');
    post('save', S);
    post('close');
}

// ---------- layout editor ----------
function startEdit() {
    editing = true;
    $('menu').classList.add('hidden');
    $('editbar').classList.remove('hidden');
    document.body.classList.add('editing');
    applyLayout();
    render();
}
function stopEdit() {
    editing = false;
    $('editbar').classList.add('hidden');
    document.body.classList.remove('editing');
    changed();
    openMenu();
}
$('editdone').addEventListener('click', stopEdit);

let drag = null;
document.addEventListener('pointerdown', e => {
    if (!editing) return;
    const mapEl = e.target.closest('#mapeditor');
    if (mapEl) {
        drag = { kind: e.target.closest('.mapedit-resize') ? 'mapResize' : 'mapMove',
            startX: e.clientX, startY: e.clientY,
            start: { ...(S.mapLayout || { x: 0, y: 0, width: 1, height: 1 }) } };
        mapEl.setPointerCapture(e.pointerId);
        e.preventDefault();
        return;
    }
    const el = e.target.closest('.grp');
    if (!el) return;
    const r = el.getBoundingClientRect();
    const resizing = e.target.matches('::after') || (e.clientX >= r.right - 18 && e.clientY >= r.bottom - 18);
    drag = { kind: resizing ? 'hudResize' : 'hudMove', el, startX: e.clientX, startY: e.clientY,
        dx: e.clientX - r.left, dy: e.clientY - r.top,
        startRect: r, startSize: { sx: Number(S.positions[el.dataset.g]?.sx) || 1, sy: Number(S.positions[el.dataset.g]?.sy) || 1 },
        startPos: { ...(S.positions[el.dataset.g] || {}) } };
    el.setPointerCapture(e.pointerId);
    e.preventDefault();
});
document.addEventListener('pointermove', e => {
    if (!drag) return;
    if (drag.kind === 'mapMove') {
        S.mapLayout.x = +(drag.start.x + (e.clientX - drag.startX) / Math.max(1, innerWidth)).toFixed(4);
        S.mapLayout.y = +(drag.start.y + (e.clientY - drag.startY) / Math.max(1, innerHeight)).toFixed(4);
        saveMapLayout();
    } else if (drag.kind === 'mapResize') {
        const baseWidth = Math.max(1, MAP.width * innerWidth);
        const baseHeight = Math.max(1, (MAP.bottom - MAP.top) * innerHeight);
        S.mapLayout.width = +Math.max(.65, Math.min(1.6, drag.start.width + (e.clientX - drag.startX) / baseWidth)).toFixed(2);
        S.mapLayout.height = +Math.max(.65, Math.min(1.6, drag.start.height + (e.clientY - drag.startY) / baseHeight)).toFixed(2);
        saveMapLayout();
    } else if (drag.kind === 'hudResize') {
        const g = drag.el.dataset.g;
        const sx = Math.max(.5, Math.min(2, drag.startSize.sx + (e.clientX - drag.startX) / Math.max(40, drag.startRect.width)));
        const sy = Math.max(.5, Math.min(2, drag.startSize.sy + (e.clientY - drag.startY) / Math.max(30, drag.startRect.height)));
        S.positions[g] = { ...drag.startPos, sx: +sx.toFixed(2), sy: +sy.toFixed(2) };
        applyLayout();
    } else {
        const x = Math.max(0, Math.min(98, (e.clientX - drag.dx) / innerWidth * 100));
        const y = Math.max(0, Math.min(98, (e.clientY - drag.dy) / innerHeight * 100));
        const g = drag.el.dataset.g;
        S.positions[g] = { ...(S.positions[g] || {}), x: +x.toFixed(2), y: +y.toFixed(2) };
        applyLayout();
    }
});
document.addEventListener('pointerup', () => {
    if (drag && (drag.kind === 'hudMove' || drag.kind === 'hudResize')) post('save', S);
    if (drag?.kind === 'mapMove' || drag?.kind === 'mapResize') post('mapLayout', S.mapLayout);
    drag = null;
});

document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.id === 'logourl') return useLogoUrl();
    if (e.key !== 'Escape') return;
    if (editing) stopEdit();
    else if (!$('menu').classList.contains('hidden')) closeMenu();
});

// ---------- messages from the game ----------
window.addEventListener('message', ({ data: msg }) => {
    switch (msg.action) {
        case 'init':
            DEF = msg.defaults;
            S = msg.settings;
            S.show = { ...DEF.show, ...S.show };
            S.mapLayout = { x: 0, y: 0, width: 1, height: 1, ...(S.mapLayout || {}) };
            // Lua encodes an empty table as [], which would drop string keys
            if (Array.isArray(S.positions)) S.positions = {};
            if (Array.isArray(DEF.positions)) DEF.positions = {};
            SRV = msg.server;
            applyLayout();
            render();
            break;
        case 'map':
            MAP = msg.map;
            if (S) applyLayout();
            break;
        case 'update': {
            const v = msg.data.veh;
            if (v) { v.speed = D.veh ? D.veh.speed : 0; v.gear = D.veh ? D.veh.gear : 0; } // speed/gear arrive separately
            D = msg.data;
            render();
            break;
        }
        case 'speed':
            if (D.veh) { D.veh.speed = msg.speed; D.veh.gear = msg.gear; renderVehicle(); }
            break;
        case 'menu':
            openMenu();
            break;
    }
});

post('ready');

// ---------- browser preview (outside FiveM) ----------
if (!IN_GAME) {
    const defaults = {
        statusStyle: 'ring', theme: 'dark', accent: '#E8261C', mapShape: 'square', speedoStyle: 'arc', units: 'mph',
        navStyle: 'box', logoMode: 'image', logoUrl: '',
        scale: 1, showValues: true, hideFullStatus: false, mapOnFoot: true,
        show: Object.fromEntries(TOGGLES.map(([k]) => [k, true])), positions: [],
    };
    const send = data => window.postMessage(data, '*');
    // stand-in for the GTA minimap so the layout can be judged
    document.body.insertAdjacentHTML('afterbegin', `<div style="position:absolute;left:${MAP.left * 100}vw;top:${MAP.top * 100}vh;width:${MAP.width * 100}vw;height:${(MAP.bottom - MAP.top) * 100}vh;background:#6b7280;opacity:.6"></div>`);
    send({ action: 'init', settings: structuredClone(defaults), defaults, server: { name: 'XTREME SCRIPTS', subtitle: 'xtremescripts.com', logo: 'logo.png', currency: '$', clock: 'game' } });
    let t = 0;
    setInterval(() => {
        t++;
        const onFoot = new URLSearchParams(location.search).has('foot');
        send({
            action: 'update', data: {
                visible: true, health: 100, armor: 100, hunger: 74, thirst: 68, stress: 24, stamina: 100,
                voiceRange: 66, voiceDist: 10, talking: t % 8 < 3, id: 12, time: '15:50', job: 'LSPD - Sergeant',
                cash: 4250, bank: 128900, street: 'Alta St', zone: 'Pillbox Hill', dir: 'NW', heading: (t * 6) % 360,
                veh: onFoot ? false : { speed: 32 + Math.sin(t / 5) * 3, gear: 3, fuel: 84, hasBelt: true, belt: false, engine: false, lights: true },
                weapon: onFoot ? SAMPLE_WEAPON : false,
            },
        });
    }, 250);
    if (location.search.includes('menu')) send({ action: 'menu' });
}
