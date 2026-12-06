import fs from 'node:fs';

const html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('src/styles/main.css', 'utf8');
const liveManagerTs = fs.readFileSync('src/engine/LiveWallpaperManager.ts', 'utf8');

const results = [];
function test(name, pass, details = '') {
    results.push({ name, pass, details });
    console.log(`${pass ? '✓' : '✗'} ${name} ${details ? '(' + details + ')' : ''}`);
}

console.log('=== Focusr Static Themes & Zero Animation Verification ===\n');

// 1. DOM Backdrop Purge
test('Backdrop canvas elements completely removed from HTML',
    !html.includes('id="backdrop-canvas"') &&
    !html.includes('id="backdrop-particles"') &&
    !html.includes('class="backdrop-canvas"') &&
    !html.includes('class="backdrop-particles"'),
    'Zero WebGL shader and particle canvas elements'
);

test('Backdrop video element completely removed from HTML',
    !html.includes('id="backdrop-video"') &&
    !html.includes('class="backdrop-video"'),
    'Zero video wallpaper elements'
);

test('Backdrop overlay completely removed from HTML',
    !html.includes('id="backdrop-overlay"') &&
    !html.includes('class="backdrop-overlay"'),
    'Zero murky tint overlays obstructing wallpapers'
);

test('Backdrop wrapper strictly contains only backdrop-image',
    html.includes('<div class="backdrop-wrapper" id="backdrop-wrapper">\n    <div class="backdrop-image" id="backdrop-image"></div>\n</div>') ||
    html.includes('<div class="backdrop-wrapper" id="backdrop-wrapper">\r\n    <div class="backdrop-image" id="backdrop-image"></div>\r\n</div>'),
    'Backdrop wrapper contains only static backdrop-image'
);

// 2. THEMES Array Cleanliness
const matchThemes = html.match(/const THEMES = (\[.*?\]);/s);
const themes = matchThemes ? JSON.parse(matchThemes[1]) : [];
test('All themes in catalog are strictly static (no liveType, shader, or particles)',
    themes.length >= 50 && themes.every(t => !t.liveType && !t.shaderPreset && !t.particlePreset),
    `Verified ${themes.length} themes with 0 shaders/animations`
);

// 3. Engine Neutralization
test('LiveWallpaperManager in TypeScript is neutralized with zero WebGL/render loops',
    !liveManagerTs.includes('WebGLRenderer') &&
    !liveManagerTs.includes('requestAnimationFrame') &&
    liveManagerTs.includes('liveEnabled: false'),
    'TypeScript engine completely dormant'
);

test('Inline LiveWallpaperManager in HTML is neutralized with zero render loops',
    !html.includes('start3DMotion') &&
    !html.includes('loopParticles') &&
    !html.includes('startShader'),
    'HTML inline engine purged of all shaders and physics loops'
);

// 4. CSS Overlays & Orb Animation Elimination
test('CSS hides backdrop video, canvas, particles, and overlay',
    css.includes('.backdrop-video,') &&
    css.includes('.backdrop-canvas,') &&
    css.includes('.backdrop-particles,') &&
    css.includes('.backdrop-overlay') &&
    css.includes('display: none !important;'),
    'Backdrop video, canvas, and overlay display: none'
);

test('CSS background orbs have animations disabled',
    css.includes('.orb{position:fixed;border-radius:50%;filter:blur(130px);pointer-events:none;z-index:0;transition:background .8s ease;animation:none !important}') &&
    css.includes('.orb-1{width:650px;height:650px;background:var(--orb-1-color);top:-220px;right:-220px;animation:none !important}') &&
    css.includes('.orb-2{width:550px;height:550px;background:var(--orb-2-color);bottom:-220px;left:-220px;animation:none !important}') &&
    css.includes('.orb-3{width:420px;height:420px;background:var(--orb-3-color);top:38%;left:38%;animation:none !important}'),
    'Orbs are completely static ambient gradients with zero drift or motion'
);

// 5. Marketplace UI Cleanliness
test('Marketplace UI purged of live video generation, adaptive toggle & fine-tuning drawer',
    !html.includes('id="btn-market-generate-video"') &&
    !html.includes('id="market-adaptive-toggle"') &&
    !html.includes('id="market-tuning-bar"') &&
    !html.includes('market-cat-pill-video') &&
    !html.includes('market-cat-live'),
    'Marketplace has 0 live/video controls, fine-tuning drawer, or live categories'
);

console.log('\n=== Summary ===');
const passed = results.filter(r => r.pass).length;
const total = results.length;
console.log(`Passed: ${passed}/${total} tests`);

if (passed < total) {
    process.exit(1);
} else {
    console.log('Themes are 100% static with zero shaders, zero overlays, and zero animations!');
}
