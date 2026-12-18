// Modulos NFC — GitHub Actions helper
// Usage (workflow): node scripts/helpers.js <login|add|edit|delete> with /tmp/payload.json
// NOTE: ye browser panel (nfcbusinesscp/admin/index.html) ka server-side alternative hai.
// Repo secrets required: ADMIN_USER (Firebase admin email), ADMIN_PASS, GH_TOKEN.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ACTION = process.argv[2];
let PAYLOAD = {};
try { PAYLOAD = JSON.parse(fs.readFileSync('/tmp/payload.json', 'utf8')); } catch(e) {}

function setOutput(name, value) {
  const out = process.env.GITHUB_OUTPUT;
  if (out) fs.appendFileSync(out, `${name}=${value}\n`);
}

function escapeHtml(str) {
  return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function validateToken(token) { return /^[a-f0-9]{64}$/.test(token || ''); }

function generateToken() {
  const ADMIN_USER = process.env.ADMIN_USER;
  const ADMIN_PASS = process.env.ADMIN_PASS;
  const ts = Math.floor(Date.now() / 1000);
  const token = crypto.createHash('sha256').update(`${ADMIN_USER}:${ts}:${ADMIN_PASS}:modulos-secret`).digest('hex');
  return { token, expires: ts + 3600 };
}

function readDb() {
  const dbPath = 'datas/database.json';
  if (!fs.existsSync(dbPath)) return { businesses: [] };
  const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  if (!Array.isArray(db.businesses)) db.businesses = [];
  return db;
}

function writeDb(db) {
  // SECURITY: sirf businesses save hota hai — token/password repo me kabhi nahi jaate
  fs.writeFileSync('datas/database.json', JSON.stringify({ businesses: db.businesses }, null, 2));
}

function renderPage(d) {
  const template = fs.readFileSync('template.html', 'utf8');
  const attr = s => escapeHtml(s);
  const btn = (cond, cls, icon, label, href) => cond
    ? `<a href="${attr(href)}" target="_blank" class="${cls}"><i class="${icon}"></i> ${label}</a>` : '';

  const reviewBtn = d.rev ? `
        <a href="${attr(d.rev)}" target="_blank" class="btn-review">
          <i class="fa-brands fa-google"></i> Leave a Review
        </a>` : '';
  const callBtn = d.phone ? `
        <a href="tel:${attr(d.phone)}" class="btn btn-call">
          <i class="fa-solid fa-phone"></i> Call
        </a>` : '';
  const waBtn = d.wa ? `
        <a href="https://wa.me/${attr(String(d.wa).replace(/\D/g,''))}" target="_blank" class="btn btn-wa">
          <i class="fa-brands fa-whatsapp"></i> WhatsApp
        </a>` : '';
  const mapsBtn = d.maps ? `
        <a href="${attr(d.maps)}" target="_blank" class="btn btn-map">
          <i class="fa-solid fa-location-dot"></i> Maps
        </a>` : '';
  const webBtn = d.web ? `
        <a href="${attr(d.web)}" target="_blank" class="btn btn-web">
          <i class="fa-solid fa-globe"></i> Website
        </a>` : '';

  const socials = [];
  if (d.insta) socials.push(`<a href="${attr(d.insta)}" target="_blank" class="social-icon" aria-label="Instagram"><i class="fa-brands fa-instagram"></i></a>`);
  if (d.fb)    socials.push(`<a href="${attr(d.fb)}" target="_blank" class="social-icon" aria-label="Facebook"><i class="fa-brands fa-facebook-f"></i></a>`);
  if (d.wa)    socials.push(`<a href="https://wa.me/${attr(String(d.wa).replace(/\D/g,''))}" target="_blank" class="social-icon" aria-label="WhatsApp"><i class="fa-brands fa-whatsapp"></i></a>`);
  if (d.web)   socials.push(`<a href="${attr(d.web)}" target="_blank" class="social-icon" aria-label="Website"><i class="fa-solid fa-globe"></i></a>`);

  const nameUrl = encodeURIComponent(d.name || '');
  const logoUrl = d.logo || `https://ui-avatars.com/api/?name=${nameUrl}&background=0047b3&color=fff`;
  const desc = d.desc || 'Tap below to connect with us';

  return template
    .replaceAll('{{NAME}}', escapeHtml(d.name))
    .replaceAll('{{NAME_URL}}', nameUrl)
    .replaceAll('{{DESC}}', escapeHtml(desc))
    .replaceAll('{{LOGO}}', escapeHtml(logoUrl))
    .replaceAll('{{REVIEW_BTN}}', reviewBtn)
    .replaceAll('{{CALL_BTN}}', callBtn)
    .replaceAll('{{WA_BTN}}', waBtn)
    .replaceAll('{{MAPS_BTN}}', mapsBtn)
    .replaceAll('{{WEB_BTN}}', webBtn)
    .replaceAll('{{SOCIAL_LINKS}}', socials.join('\n        '));
}

function handleLogin() {
  if (PAYLOAD.username === process.env.ADMIN_USER && PAYLOAD.password === process.env.ADMIN_PASS) {
    const { token, expires } = generateToken();
    setOutput('success', 'true'); setOutput('message', 'Login successful');
    setOutput('token', token); setOutput('expires', String(expires)); setOutput('changed', 'false');
  } else {
    setOutput('success', 'false'); setOutput('message', 'Invalid credentials'); setOutput('changed', 'false');
  }
}

function handleAdd() {
  if (!validateToken(PAYLOAD.auth_token)) { setOutput('success', 'false'); setOutput('message', 'Unauthorized'); setOutput('changed', 'false'); return; }
  const b = PAYLOAD.business || {};
  const id = String(b.id || '').trim();

  if (!/^[A-Za-z0-9_-]{1,50}$/.test(id)) { setOutput('success', 'false'); setOutput('message', 'Invalid ID'); setOutput('changed', 'false'); return; }

  const db = readDb();
  if (db.businesses.some(x => String(x.id) === id)) { setOutput('success', 'false'); setOutput('message', 'ID already exists'); setOutput('changed', 'false'); return; }

  const record = { ...b, id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  const bizDir = path.join('nfcbusinesscp', id);
  fs.mkdirSync(bizDir, { recursive: true });
  fs.writeFileSync(path.join(bizDir, 'index.html'), renderPage(record));

  db.businesses.push(record);
  writeDb(db);
  setOutput('success', 'true'); setOutput('message', 'Business added'); setOutput('changed', 'true');
}

function handleEdit() {
  if (!validateToken(PAYLOAD.auth_token)) { setOutput('success', 'false'); setOutput('changed', 'false'); return; }
  const b = PAYLOAD.business || {};
  const id = String(b.id || '').trim();

  const db = readDb();
  const idx = db.businesses.findIndex(x => String(x.id) === id);
  if (idx === -1) { setOutput('success', 'false'); setOutput('message', 'Not found'); setOutput('changed', 'false'); return; }

  const record = { ...db.businesses[idx], ...b, id, updatedAt: new Date().toISOString() };
  const bizDir = path.join('nfcbusinesscp', id);
  fs.mkdirSync(bizDir, { recursive: true });
  fs.writeFileSync(path.join(bizDir, 'index.html'), renderPage(record));

  db.businesses[idx] = record;
  writeDb(db);
  setOutput('success', 'true'); setOutput('message', 'Business updated'); setOutput('changed', 'true');
}

function handleDelete() {
  if (!validateToken(PAYLOAD.auth_token)) { setOutput('success', 'false'); setOutput('changed', 'false'); return; }
  const id = String(PAYLOAD.businessId || '').trim();
  const db = readDb();
  const idx = db.businesses.findIndex(x => String(x.id) === id);
  if (idx === -1) { setOutput('success', 'false'); setOutput('message', 'Not found'); setOutput('changed', 'false'); return; }

  db.businesses.splice(idx, 1);
  writeDb(db);

  const bizDir = path.join('nfcbusinesscp', id);
  if (fs.existsSync(bizDir)) fs.rmSync(bizDir, { recursive: true, force: true });

  setOutput('success', 'true'); setOutput('message', 'Deleted'); setOutput('changed', 'true');
}

try {
  switch (ACTION) {
    case 'login': handleLogin(); break;
    case 'add': handleAdd(); break;
    case 'edit': handleEdit(); break;
    case 'delete': handleDelete(); break;
    default: setOutput('success', 'false'); setOutput('changed', 'false');
  }
} catch (err) {
  setOutput('success', 'false'); setOutput('message', `Error: ${err.message}`); setOutput('changed', 'false');
}
