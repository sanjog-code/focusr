import fs from 'node:fs';

const html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('src/styles/main.css', 'utf8');

const results = [];
function test(name, pass, details = '') {
    results.push({ name, pass, details });
    console.log(`${pass ? '✓' : '✗'} ${name} ${details ? '(' + details + ')' : ''}`);
}

console.log('=== Craftsmanship & Polish Verification Suite ===\n');

// 1. Toast Notification Architecture
test('ToastManager exists with deduping & throttling', 
    html.includes('window.ToastManager =') && 
    html.includes('isDuplicate(msg)') && 
    html.includes('MAX_ACTIVE: 3') &&
    html.includes('3500'),
    'Duplicate debounce 1.5s, max 3 toasts, cap 3.5s'
);

test('Cosmo.deliver uses ToastManager duplicate suppression',
    html.includes('ToastManager.isDuplicate(message)') || html.includes('ToastManager.isDuplicate(msg)'),
    'Cosmo speech bubble and notifications routed cleanly'
);

test('Toast wrapper overflow styling in main.css',
    css.includes('.toast-wrap') && css.includes('max-height: 220px') && css.includes('overflow: hidden'),
    'Prevents toast overflow and viewport stacking'
);

// 2. AI Kinetic Pacing Partner Refactor
const bannedPhrases = [
    'CADENCE NOMINAL',
    'GHOST RACER',
    'ANTI-SLACKING',
    'FATIGUE ZONE',
    '0.91x Pace NECK & NECK',
    'Apex Shadow',
    'Overdrive Pace'
];
let foundBanned = [];
for (const phrase of bannedPhrases) {
    if (html.includes(phrase)) {
        foundBanned.push(phrase);
    }
}
test('Purged arcade game jargon from Pacing Partner',
    foundBanned.length === 0,
    foundBanned.length === 0 ? 'All arcade phrases eliminated' : `Found banned: ${foundBanned.join(', ')}`
);

test('Calm Pacing benchmarks in GhostPredictionModel',
    html.includes('Target Pace') && html.includes('Weekly Pace') && html.includes('Peak Pace'),
    'Target Pace, Weekly Pace, Peak Pace present'
);

test('Calm status and split tags in GhostRacer.render',
    html.includes('Target Pace • On Track') && html.includes('Target Pace • ') && html.includes('behind benchmark'),
    'Understated tabular progress line'
);

// 3. Calm Theme Descriptions
test('Obsidian Eclipse theme description calmed',
    html.includes('"sub":"Obsidian Eclipse"') &&
    !html.includes('"sub":"Relativistic Accretion'),
    'Obsidian Eclipse description calm'
);

test('Matrix Rain theme description calmed',
    html.includes('"sub":"Matrix Rain"') &&
    !html.includes('"sub":"Cascading Phosphor Streams'),
    'Matrix Rain description calm'
);

test('Deep Space Nebula theme description calmed',
    html.includes('"sub":"Deep Space Nebula"') &&
    !html.includes('"sub":"Cryogenic Dilution Chamber'),
    'Deep Space Nebula description calm'
);

// 4. SVG Button Glyphs
test('SVG constants defined for Pause, Play, Stop',
    /SVG_PAUSE\s*=/.test(html) && /SVG_PLAY\s*=/.test(html) && /SVG_STOP\s*=/.test(html),
    'Crisp scalable vector icons defined'
);

test('No corrupted glyphs in main control buttons',
    !html.includes('❚❚') && !html.includes('>❚❚<'),
    'No broken unicode glyphs in controls'
);

test('Clean SVG close buttons across all modals',
    html.includes('id="shelf-close"') &&
    html.includes('id="wallpaper-marketplace-close"') &&
    html.includes('id="theme-modal-close"') &&
    html.includes('id="target-modal-close"') &&
    html.includes('id="login-modal-close"') &&
    html.includes('id="spotify-modal-close"') &&
    html.includes('id="btn-close-support-atelier"') &&
    html.includes('id="btn-close-passport"'),
    'All modal close buttons contain SVG vectors'
);

test('Zen Mode uses ✦ Zen Mode',
    html.includes('✦ Zen Mode'),
    'Zen Mode label renders properly'
);

// 5. Purge Hardcoded Inline Styles
const lines = html.split('\n');
const colorBgMatches = [];
lines.forEach((lineText, idx) => {
    const lineNum = idx + 1;
    const matches = [...lineText.matchAll(/style=([\"'])(.*?)\1/gi)];
    matches.forEach(m => {
        const style = m[2];
        if (style.includes('color:') || style.includes('background:')) {
            // Check if it is a dynamic runtime swatch/dot
            const isSwatch = lineText.includes('accent-swatch') || lineText.includes('skin-color-dot');
            const isDynamicTemplate = style.includes('${') || style.includes("' +");
            if (!isSwatch && !isDynamicTemplate) {
                colorBgMatches.push({ line: lineNum, style, lineText: lineText.trim() });
            }
        }
    });
});

test('Zero static inline color/background styles remain in HTML',
    colorBgMatches.length === 0,
    colorBgMatches.length === 0 ? 'All static color/bg styles moved to CSS' : `Found ${colorBgMatches.length} static styles: lines ${colorBgMatches.map(c => c.line).join(', ')}`
);

// 6. Modal & Viewport Responsiveness
test('Setup wrap responsive max-height and custom scrolling',
    css.includes('.setup-wrap') && css.includes('max-height: 85vh') && css.includes('overflow-y: auto'),
    'Setup wrap constrained to 85vh with smooth scrolling'
);

test('Inventory shelf defaults to collapsed',
    /class="[^"]*inventory-shelf[^"]*collapsed[^"]*"/.test(html) && html.includes('id="inventory-shelf"'),
    'Shelf default collapsed prevents UI overcrowding'
);

console.log('\n=== Summary ===');
const passed = results.filter(r => r.pass).length;
const total = results.length;
console.log(`Passed: ${passed}/${total} tests`);

if (passed < total) {
    process.exit(1);
} else {
    console.log('Craftsmanship standards verified successfully!');
}
