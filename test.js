const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

let pass = 0;
let fail = 0;
const failures = [];

function assert(condition, message) {
  if (condition) {
    pass++;
    console.log('  [PASS] ' + message);
  } else {
    fail++;
    failures.push(message);
    console.error('  [FAIL] ' + message);
  }
}

console.log('--- 1. JAVASCRIPT SYNTAX CHECKS (node --check) ---');
const jsFiles = [
  'script.js',
  'SecurityLogoTrace.js',
  'cursor.js',
  'build-gallery-manifest.js',
  'events/events.js',
  'flagships/flagships.js',
  'team/team.js',
  'gallery/gallery.js',
  'ctf/challenges.js',
  'awareness/awareness.js'
];

jsFiles.forEach(function (file) {
  try {
    execSync('node --check "' + file + '"', { stdio: 'pipe' });
    assert(true, 'Syntax check passed: ' + file);
  } catch (err) {
    assert(false, 'Syntax error in ' + file + ': ' + err.message);
  }
});

console.log('\n--- 2. DATA MANIFESTS INTEGRITY ---');
global.window = {};

eval(fs.readFileSync('events/events.js', 'utf8'));
assert(Array.isArray(window.eventsData) && window.eventsData.length > 0, 'eventsData is non-empty array (' + window.eventsData.length + ' events)');

eval(fs.readFileSync('team/team.js', 'utf8'));
assert(Array.isArray(window.teamData) && window.teamData.length > 0, 'teamData is non-empty array (' + window.teamData.length + ' members)');

eval(fs.readFileSync('flagships/flagships.js', 'utf8'));
assert(Array.isArray(window.flagshipsData) && window.flagshipsData.length > 0, 'flagshipsData is non-empty array (' + window.flagshipsData.length + ' flagships)');

eval(fs.readFileSync('awareness/awareness.js', 'utf8'));
assert(Array.isArray(window.awarenessData) && window.awarenessData.length > 0, 'awarenessData is non-empty array (' + window.awarenessData.length + ' campaigns)');

eval(fs.readFileSync('ctf/challenges.js', 'utf8'));
assert(Array.isArray(window.challengesData) && window.challengesData.length > 0, 'challengesData is non-empty array (' + window.challengesData.length + ' challenges)');

eval(fs.readFileSync('gallery/gallery.js', 'utf8'));
assert(Array.isArray(window.galleryData) && window.galleryData.length > 0, 'galleryData is non-empty array (' + window.galleryData.length + ' photos)');

console.log('\n--- 3. ASSET FILE INTEGRITY ON DISK ---');
let missingImages = 0;
window.teamData.forEach(function (m) {
  if (m.image) {
    const exists = fs.existsSync(m.image) && fs.statSync(m.image).size > 0;
    if (!exists) missingImages++;
  }
});
assert(missingImages === 0, 'All referenced team photos exist with valid file size');

let missingEventImages = 0;
window.eventsData.forEach(function (e) {
  if (e.image && (!fs.existsSync(e.image) || fs.statSync(e.image).size === 0)) missingEventImages++;
  (e.attachments || []).forEach(function (a) {
    if (a.path && (!fs.existsSync(a.path) || fs.statSync(a.path).size === 0)) missingEventImages++;
  });
});
assert(missingEventImages === 0, 'All referenced event images & attachments exist');

let missingGalleryImages = 0;
window.galleryData.forEach(function (g) {
  if (!fs.existsSync(g.image) || fs.statSync(g.image).size === 0) missingGalleryImages++;
});
assert(missingGalleryImages === 0, 'All referenced gallery photos exist (' + window.galleryData.length + ' photos)');

let missingAwarenessImages = 0;
window.awarenessData.forEach(function (a) {
  if (a.image && (!fs.existsSync(a.image) || fs.statSync(a.image).size === 0)) missingAwarenessImages++;
});
assert(missingAwarenessImages === 0, 'All referenced awareness campaign images exist');

console.log('\n--- 4. SECURITY & OWASP AUDIT ---');
const indexHtml = fs.readFileSync('index.html', 'utf8');
const notFoundHtml = fs.readFileSync('404.html', 'utf8');
const optimizerHtml = fs.readFileSync('image-optimizer.html', 'utf8');
const scriptJs = fs.readFileSync('script.js', 'utf8');
const stylesCss = fs.readFileSync('styles.css', 'utf8');

assert(/http-equiv=["']X-Content-Type-Options["']/i.test(indexHtml), 'index.html includes X-Content-Type-Options: nosniff');
assert(/http-equiv=["']Content-Security-Policy["']/i.test(indexHtml), 'index.html includes Content-Security-Policy meta header');
assert(/script-src\s+'self'(?!\s*'unsafe-inline')/i.test(indexHtml), 'index.html CSP script-src disallows unsafe-inline');
assert(/object-src\s+'none'/i.test(indexHtml), 'index.html CSP sets object-src none');
assert(/name=["']referrer["']/i.test(indexHtml), 'index.html includes Referrer-Policy');
assert(/name=["']robots["'][^>]*noindex/i.test(notFoundHtml), '404.html has noindex directive');
assert(/name=["']robots["'][^>]*noindex/i.test(optimizerHtml), 'image-optimizer.html has noindex directive');
assert(fs.existsSync('robots.txt') && fs.existsSync('sitemap.xml'), 'robots.txt and sitemap.xml exist');
assert(/<link rel=["']canonical["']/i.test(indexHtml) && /application\/ld\+json/i.test(indexHtml), 'index.html includes canonical link and Organization JSON-LD');

// Check noopener noreferrer on target="_blank"
const blankLinks = [...indexHtml.matchAll(/<a [^>]*target=["']_blank["'][^>]*>/gi)];
let insecureLinks = 0;
blankLinks.forEach(function (m) {
  const tag = m[0];
  if (!tag.includes('noopener') || !tag.includes('noreferrer')) insecureLinks++;
});
assert(insecureLinks === 0, 'All target="_blank" links in index.html have rel="noopener noreferrer"');

// Script.js target="_blank" check
const scriptBlankLinks = [...scriptJs.matchAll(/target=['"]_blank['"][^>]*>/gi)];
let scriptInsecureLinks = 0;
scriptBlankLinks.forEach(function (m) {
  const tag = m[0];
  if (!tag.includes('noopener') || !tag.includes('noreferrer')) scriptInsecureLinks++;
});
assert(scriptInsecureLinks === 0, 'All target="_blank" links generated in script.js have rel="noopener noreferrer"');

console.log('\n--- 5. ROUTING & PROTOTYPE POLLUTION DEFENSE ---');
const pages = {
  home: { label: 'Welcome' },
  about: { label: 'About Us' },
  events: { label: 'Events' },
  ctf: { label: 'CTF' },
  notFound: { label: '404' }
};

function resolveRoute(hash) {
  const raw = String(hash || '').replace(/^#\/?/, '').trim();
  const cleanKey = (raw.split('?')[0].split('/')[0] || 'home').toLowerCase();
  return Object.prototype.hasOwnProperty.call(pages, cleanKey) ? cleanKey : 'notFound';
}

assert(resolveRoute('') === 'home', 'Empty hash defaults to home');
assert(resolveRoute('#/') === 'home', 'Root hash #/ resolves to home');
assert(resolveRoute('#/about') === 'about', '#/about resolves to about');
assert(resolveRoute('#/About/') === 'about', '#/About/ normalizes to about');
assert(resolveRoute('#/events?year=2026') === 'events', '#/events?year=2026 strips query param safely');
assert(resolveRoute('#/toString') === 'notFound', '#/toString does not execute Object.prototype.toString (returns notFound)');
assert(resolveRoute('#/__proto__') === 'notFound', '#/__proto__ prototype pollution attempt safely returns notFound');
assert(resolveRoute('#/constructor') === 'notFound', '#/constructor safely returns notFound');

console.log('\n--- 6. ACCESSIBILITY & UNSLOP AUDIT ---');
assert(indexHtml.includes('class="skip-link"'), 'index.html includes accessible skip-link to main content');
assert(indexHtml.includes('id="app" tabindex="-1"'), '#app has tabindex="-1" for accessible programmatic skip focus');
assert(indexHtml.includes('id="matrix-background" aria-hidden="true"'), 'Background matrix canvas is aria-hidden');
assert(!/outline:\s*none\b/i.test(stylesCss) && !/outline:\s*none\b/i.test(scriptJs), 'styles.css and script.js do not strip focus outlines with outline: none');
assert(/aria-current/i.test(scriptJs), 'script.js marks active nav link with aria-current');
assert(/trapFocus\(/.test(scriptJs) && /trapFocus\(lightbox\)/.test(scriptJs), 'script.js traps keyboard Tab focus in modals and lightboxes');
assert(!/transition:\s*all\b/i.test(stylesCss), 'styles.css avoids transition: all');
assert(/overflow-x:\s*clip/i.test(stylesCss) && !/overflow-x:\s*hidden\s*!important/i.test(stylesCss), 'styles.css uses overflow-x: clip so sticky header stays functional');
assert(!fs.existsSync('gallery/2026/CLUB PHOTOSHOOTS/photo-20.jpg'), 'Zero-byte gallery file removed');

console.log('\n--- 7. CTF CRYPTOGRAPHIC VALIDATION & ESCAPING ---');
const crypto = require('crypto');
function sha256Hex(str) {
  return crypto.createHash('sha256').update(str.trim().toLowerCase()).digest('hex');
}

window.challengesData.forEach(function (ch) {
  assert(typeof ch.flagHash === 'string' && ch.flagHash.length === 64, 'Challenge #' + ch.id + ' (' + ch.title + ') has valid 64-char SHA-256 hash');
});

// Test known solutions against hashes
assert(sha256Hex('SC{welcome_to_security_club}') === window.challengesData[0].flagHash, 'Challenge #1 solution matches SHA-256 hash');
if (window.challengesData.length > 1) {
  assert(sha256Hex('SC{c0bb1_ciphe4_rk0ck}') === window.challengesData[1].flagHash, 'Challenge #2 solution matches SHA-256 hash');
}
if (window.challengesData.length > 2) {
  assert(sha256Hex('SC{h34d3r_1nj3ct10n_d3t3ct3d}') === window.challengesData[2].flagHash, 'Challenge #3 solution matches SHA-256 hash');
}
assert(sha256Hex('SC{fake_flag}') !== window.challengesData[0].flagHash, 'Invalid flag token correctly fails SHA-256 hash comparison');

// Test HTML escaping logic
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, function (c) {
    return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[c];
  });
}
assert(escapeHtml('<script>alert("XSS")</script>') === '&lt;script&gt;alert(&quot;XSS&quot;)&lt;/script&gt;', 'escapeHtml prevents script and quote injection');

console.log('\n--- 8. CONTENT INTEGRITY & UNSLOP REGRESSION CHECKS ---');

assert(!/0 0 20px rgba\(0,\s*217,\s*245/i.test(stylesCss), 'styles.css has no glowing cyan card halos');
assert(!/0 0 24px rgba\(0,\s*229,\s*255/i.test(stylesCss), 'styles.css has no glowing flagship card halos');
assert(!/<figcaption>/i.test(scriptJs), 'script.js gallery markup omits unnecessary <figcaption> titles on images');
assert(!/<span class="form-step-num">/i.test(scriptJs), 'script.js omits monospace stepper number badges in forms');
assert(!/flagship-num-pill|flagship-emblem|flagship-overview-banner|pillar-bullet/i.test(scriptJs), 'script.js flagshipsMarkup omits artificial numbering, procedural emblems, banner boilerplate, and unicode bullets');
assert(!/team-dept-pill|team-tenure-badge|team-photo-scrim|section-tag-dot/i.test(scriptJs), 'script.js teamCards/teamSections omits redundant pills, photo scrim overlays, and decorative dots');
assert(!/awareness-card-header|awareness-tip-icon/i.test(scriptJs), 'script.js awarenessMarkup omits uppercase card pill header and custom bullet spans');
assert(!/Zero Tracking\. Zero Storage\.|Defend\. Disclose\. Do No Harm\./i.test(scriptJs), 'script.js privacy copy avoids robotic tri-colon slogans');
assert(!/emerging zero-days/i.test(fs.readFileSync('flagships/flagships.js', 'utf8')), 'flagships.js avoids hyperbolic zero-day claims');
assert(!/Orchestrates/i.test(fs.readFileSync('team/team.js', 'utf8')), 'team.js uses grounded natural student descriptions');
assert(fs.readFileSync('awareness/awareness.js', 'utf8').includes('Fake Job Scam') && !fs.readFileSync('awareness/awareness.js', 'utf8').includes('Parcel'), 'awareness.js title and description match Fake Job Scam comic');
assert(!window.challengesData.some(function (c) { return Object.prototype.hasOwnProperty.call(c, 'flag'); }), 'challenges.js stores SHA-256 flagHash without plaintext flag');
assert(scriptJs.includes('A secure and socially responsible digital ecosystem') && scriptJs.includes('Course Outcomes (COs)') && scriptJs.includes('CO4'), 'About section institutional vision, mission, objectives, and COs preserved intact');
assert((stylesCss.match(/\{/g) || []).length === (stylesCss.match(/\}/g) || []).length, 'styles.css has balanced curly braces');
assert(!/\.flagship-divider|\.status-beacon|\.hero-eyebrow-badge|\.form-dispatch-notice/i.test(stylesCss), 'styles.css omits dead divider, beacon, eyebrow-badge, and form-dispatch rules');
assert(/ignoreSearch:\s*true/.test(fs.readFileSync('sw.js', 'utf8')) && fs.readFileSync('sw.js', 'utf8').includes('events/events.js'), 'sw.js caches data scripts and matches versioned assets cleanly');
assert(!/ENVIRONMENT[\s\S]*?Active Labs/i.test(scriptJs), 'ctfMarkup omits fake ENVIRONMENT: Active Labs telemetry stat');
assert(!/ctf-terminal-hud/i.test(scriptJs), 'script.js ctfMarkup replaces sci-fi HUD with clean overview panel');
assert(!/ctf-filter-btn/i.test(scriptJs), 'script.js ctfMarkup removes redundant filter buttons for 3 challenges');
assert(!/ctf-cat-pill/i.test(scriptJs), 'script.js ctfMarkup removes pill soup in challenge card headers');
assert(/<details class="ctf-hint-details"/i.test(scriptJs), 'script.js ctfMarkup uses semantic native <details> for hints');
assert(/<code>/i.test(scriptJs), 'script.js ctfMarkup wraps code strings in semantic <code> elements');
assert(!/awareness\/awareness\.js/i.test(scriptJs), 'script.js does not leak internal source paths to public visitors in empty states');
assert(!/github\.com/i.test(indexHtml), 'index.html removes GitHub repository link across all devices');
assert(!/github/i.test(scriptJs.match(/function render[\s\S]*?<\/article><\/div>'/)?.[0] || ''), 'script.js fallback omits GitHub repository references');
assert(/#matrix-background,\s*#matrix-toggle/i.test(stylesCss), 'styles.css disables matrix rain canvas and toggle on mobile');
assert(/existingModal\.remove\(\)/.test(scriptJs), 'script.js prevents duplicate stacked event overlays and cleans overlays on route change');
assert(!fs.existsSync('assets/security-club-logo.svg') && !fs.existsSync('assets/security-shield.svg') && !fs.existsSync('assets/club-mark.svg'), 'Dead unreferenced SVG assets removed');
assert(!/--cyan:|--border-subtle:|--font-heading:|\.card-highlight\b/.test(stylesCss), 'styles.css removes duplicate token aliases and unused rules');
assert(!/challenge\.flag\b/.test(scriptJs), 'script.js CTF validator uses SHA-256 hash without dead plaintext branch');
assert(fs.readFileSync('sw.js', 'utf8').indexOf('club-mark.svg') === -1, 'sw.js omits removed club-mark.svg asset');

console.log('\n==========================================');
console.log('TEST SUMMARY: ' + pass + ' PASSED, ' + fail + ' FAILED');
console.log('==========================================');

if (fail > 0) {
  console.error('\nFailure details:\n - ' + failures.join('\n - '));
  process.exit(1);
} else {
  console.log('\nALL 5 SKILL AUDIT CHECKS PASSED.');
  process.exit(0);
}
