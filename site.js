/**
 * REGICIDE — Official Dark-Renaissance Showcase Interactive Systems
 * 1. Rain-Lashed Cathedral Skyline Hero Canvas (Torchlight, Embers & Lightning)
 * 2. Interactive Systemic Conspiracy AI Political Graph Sandbox
 * 3. Besieged Districts Parchment Map Schematic & Direct Writ Launcher
 * 4. 3 Real-Time Chiaroscuro Engine Dioramas + Lightbox
 * 5. Crimson Vespers In-Engine Chronicle Cinema Player
 */

(() => {
  const DISTRICTS = [
    {
      id: 0,
      shortName: 'Palazzo Morosini',
      title: 'PALAZZO MOROSINI // THE GILDED CANAL',
      lore: 'Treasurer-General Bellini hoards the late Emperor’s war bonds behind locked courtyard gates. Slip into the envoy study, forge a false assassination writ to make House Valerius and Morosini slaughter each other, eliminate Bellini, and escape by canal gondola.',
      target: 'TREASURER BELLINI',
      bounty: '⚜ 3,500 DUCATS',
      factions: 'VALERIUS vs MOROSINI',
      scars: 'CANAL LOCKDOWN',
      accent: '#d4a656'
    },
    {
      id: 1,
      shortName: 'St. Solomon Cloister',
      title: 'CATHEDRAL OF ST. SOLOMON // ASHEN CLOISTER',
      lore: 'Rain-lashed gothic cloisters patrolled by Iron Synod Zealots and hired Arquebusiers protecting Grand Censor Malakor. Use flintlock smoke and forged heresy warrants to turn mercenaries against the Synod.',
      target: 'CENSOR MALAKOR',
      bounty: '⚜ 7,200 DUCATS',
      factions: 'IRON SYNOD vs MERCENARIES',
      scars: 'HERETIC PYRES',
      accent: '#e03a53'
    },
    {
      id: 2,
      shortName: 'The Imperial Arsenal',
      title: 'THE IMPERIAL ARSENAL // BLACK-POWDER CITADEL',
      lore: 'Packed with volatile black-powder kegs and rival claimants’ elite halberdiers around Regent-Marshal Varga. One flintlock spark or forged succession order detonates total chaos.',
      target: 'MARSHAL VARGA',
      bounty: '⚜ 12,500 DUCATS',
      factions: 'CROWNSGUARD vs VALERIUS',
      scars: 'POWDER CRATERS',
      accent: '#38c28d'
    }
  ];

  let selectedDistrict = 0;
  let gameActive = false;
  window.setRegicideSitePaused = (paused) => { gameActive = paused; };

  // Pre-staged political web bonus carried from website Conspiracy Lab into game!
  window.regicidePreStagedWar = false;

  function refreshCareerDucatsUI() {
    const saved = Number(localStorage.getItem('regicide_career_ducats') || 0);
    const el = document.getElementById('siteCareerDucats');
    if (el) el.textContent = '⚜ ' + Math.round(saved).toLocaleString('en-US');
  }
  window.refreshCareerDucatsUI = refreshCareerDucatsUI;
  refreshCareerDucatsUI();

  // Audio Mute Sync
  const globalMuteBtn = document.getElementById('globalMuteBtn');
  if (globalMuteBtn) {
    globalMuteBtn.addEventListener('click', () => {
      if (window.regicideAudio) {
        const m = window.regicideAudio.toggleMute();
        const txt = m ? 'SFX: OFF' : 'SFX: ON';
        globalMuteBtn.textContent = txt;
        const gBtn = document.getElementById('gameMuteBtn');
        if (gBtn) gBtn.textContent = txt;
      }
    });
  }

  // Toast Notification
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toastBanner');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 4200);
  }

  document.querySelectorAll('.wishlist-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const ed = btn.getAttribute('data-edition');
      if (window.regicideAudio) window.regicideAudio.playGoldCoins();
      showToast(`${ed} sealed in your Inquisitorial Writ queue. Click "Play Vertical Slice" to infiltrate Valengrad right now!`);
    });
  });

  function launchGame(districtIdx = selectedDistrict) {
    if (typeof window.launchRegicideGame === 'function') {
      window.launchRegicideGame(districtIdx);
    }
  }

  ['navPlayBtn', 'heroPlayBtn', 'footerPlayBtn'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener('click', () => launchGame(selectedDistrict));
  });

  // ---------------- 1. RAIN-LASHED CATHEDRAL SKYLINE HERO CANVAS ----------------
  const heroCanvas = document.getElementById('heroCanvas');
  const heroCtx = heroCanvas.getContext('2d');
  let heroW = 0, heroH = 0;
  let mouseX = 0, mouseY = 0;
  let lightningAlpha = 0;

  const rainDrops = Array.from({ length: 130 }, () => ({
    x: Math.random(),
    y: Math.random(),
    len: 14 + Math.random() * 20,
    spd: 0.014 + Math.random() * 0.012
  }));

  const embers = Array.from({ length: 65 }, () => ({
    x: Math.random(),
    y: Math.random(),
    vx: -0.0004 - Math.random() * 0.0007,
    vy: -0.0006 - Math.random() * 0.001,
    r: 1 + Math.random() * 2.3,
    a: 0.35 + Math.random() * 0.6
  }));

  function resizeHero() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    heroW = heroCanvas.clientWidth || window.innerWidth;
    heroH = heroCanvas.clientHeight || window.innerHeight;
    heroCanvas.width = heroW * dpr;
    heroCanvas.height = heroH * dpr;
    heroCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resizeHero);
  window.addEventListener('mousemove', e => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });
  resizeHero();

  function renderHero(now) {
    // Stormy chiaroscuro night sky
    const sky = heroCtx.createLinearGradient(0, 0, 0, heroH);
    sky.addColorStop(0, '#090608');
    sky.addColorStop(0.58, '#1a1013');
    sky.addColorStop(1, '#2a1513');
    heroCtx.fillStyle = sky;
    heroCtx.fillRect(0, 0, heroW, heroH);

    // Distant siege fire glow on horizon
    const fireGlow = heroCtx.createRadialGradient(
      heroW * 0.68 + mouseX * 15, heroH * 0.72, 20,
      heroW * 0.68, heroH * 0.72, heroW * 0.45
    );
    fireGlow.addColorStop(0, 'rgba(218, 88, 34, 0.36)');
    fireGlow.addColorStop(0.5, 'rgba(180, 28, 48, 0.14)');
    fireGlow.addColorStop(1, 'rgba(7, 5, 6, 0)');
    heroCtx.fillStyle = fireGlow;
    heroCtx.fillRect(0, 0, heroW, heroH);

    // Rare dramatic thunderhead flash
    if (Math.random() < 0.004) lightningAlpha = 0.24;
    if (lightningAlpha > 0) {
      heroCtx.fillStyle = `rgba(235, 225, 255, ${lightningAlpha})`;
      heroCtx.fillRect(0, 0, heroW, heroH);
      lightningAlpha = Math.max(0, lightningAlpha - 0.018);
    }

    // Parallax Gothic Cathedral & Belltower Silhouettes of Valengrad
    const px = -mouseX * 18;
    const baseH = heroH * 0.88;
    heroCtx.fillStyle = '#090607';
    heroCtx.beginPath();
    heroCtx.moveTo(0, heroH);
    heroCtx.lineTo(0, baseH - 70);

    const spires = [
      [0.44, 120], [0.51, 210], [0.58, 150],
      [0.67, 320], [0.74, 185], [0.83, 255], [0.92, 140]
    ];
    spires.forEach(([xr, height]) => {
      const sx = heroW * xr + px;
      heroCtx.lineTo(sx - 34, baseH - height * 0.42);
      heroCtx.lineTo(sx - 18, baseH - height * 0.74);
      heroCtx.lineTo(sx, baseH - height);
      heroCtx.lineTo(sx + 18, baseH - height * 0.74);
      heroCtx.lineTo(sx + 34, baseH - height * 0.42);
    });
    heroCtx.lineTo(heroW, baseH - 60);
    heroCtx.lineTo(heroW, heroH);
    heroCtx.closePath();
    heroCtx.fill();

    // Illuminated gothic rose window & belltower torches
    const mainSpireX = heroW * 0.67 + px;
    heroCtx.strokeStyle = 'rgba(242, 192, 98, 0.48)';
    heroCtx.lineWidth = 2;
    heroCtx.beginPath();
    heroCtx.arc(mainSpireX, baseH - 145, 16, 0, Math.PI * 2);
    heroCtx.stroke();

    // Drifting black-powder siege embers
    for (const e of embers) {
      e.x += e.vx;
      e.y += e.vy;
      if (e.x < 0) e.x = 1;
      if (e.y < 0) e.y = 1;
      heroCtx.fillStyle = `rgba(245, 172, 76, ${e.a + Math.sin(now * 0.005 + e.x * 10) * 0.2})`;
      heroCtx.beginPath();
      heroCtx.arc(e.x * heroW, e.y * heroH, e.r, 0, Math.PI * 2);
      heroCtx.fill();
    }

    // Diagonal Renaissance night rain
    heroCtx.strokeStyle = 'rgba(215, 222, 235, 0.13)';
    heroCtx.lineWidth = 1;
    for (const r of rainDrops) {
      r.y += r.spd;
      r.x -= r.spd * 0.18;
      if (r.y > 1) { r.y = -0.05; r.x = Math.random(); }
      if (r.x < 0) r.x = 1;
      const rx = r.x * heroW;
      const ry = r.y * heroH;
      heroCtx.beginPath();
      heroCtx.moveTo(rx, ry);
      heroCtx.lineTo(rx - 4, ry + r.len);
      heroCtx.stroke();
    }
  }

  // ---------------- 2. INTERACTIVE SYSTEMIC CONSPIRACY GRAPH ----------------
  const cCanvas = document.getElementById('conspiracyCanvas');
  const cCtx = cCanvas.getContext('2d');
  const logContainer = document.getElementById('conspiracyLog');

  const NOBLES = [
    { id: 0, name: 'DUKE VALERIUS', role: 'Imperial Claimant', rx: 0.22, ry: 0.28, color: '#f2c977' },
    { id: 1, name: 'IRON SYNOD', role: 'Zealot Cardinal', rx: 0.78, ry: 0.26, color: '#e63950' },
    { id: 2, name: 'BANK OF MOROSINI', role: 'War Financier', rx: 0.50, ry: 0.52, color: '#38c28d' },
    { id: 3, name: 'PIKE BROTHERHOOD', role: 'Mercenary Captains', rx: 0.25, ry: 0.78, color: '#c4b8ab' },
    { id: 4, name: 'CROWNSGUARD', role: 'Palace Garrison', rx: 0.76, ry: 0.78, color: '#d4a656' }
  ];

  let edges = [];
  let garrisonStrength = 100;
  let selectedNode = 0;

  function resetPoliticalWeb() {
    edges = [
      { a: 0, b: 2, state: 'alliance', label: 'WAR LOAN' },
      { a: 1, b: 2, state: 'alliance', label: 'TITHE PACT' },
      { a: 0, b: 3, state: 'alliance', label: 'HIRED PIKES' },
      { a: 1, b: 4, state: 'truce', label: 'TRUCE' },
      { a: 0, b: 1, state: 'feud', label: 'RIVAL CLAIM' },
      { a: 3, b: 4, state: 'truce', label: 'STANDOFF' }
    ];
    garrisonStrength = 100;
    window.regicidePreStagedWar = false;
    logContainer.innerHTML = '<div class="chronicle-entry">Fragile truce holds across Valengrad’s palaces while Morosini gold bankrolls rival claimants.</div>';
    syncConspiracyReadouts();
  }

  function pushChronicle(text, isWar = true) {
    const div = document.createElement('div');
    div.className = 'chronicle-entry' + (isWar ? ' war' : '');
    div.textContent = text;
    logContainer.prepend(div);
  }

  function syncConspiracyReadouts() {
    const feuds = edges.filter(e => e.state === 'feud').length;
    document.getElementById('warsActiveVal').textContent = `${feuds} ACTIVE`;
    const gEl = document.getElementById('garrisonVal');
    gEl.textContent = `${garrisonStrength}% ${garrisonStrength <= 50 ? 'UNDERSTAFFED!' : 'FORTIFIED'}`;
    gEl.style.color = garrisonStrength <= 50 ? '#38c28d' : '#f5d68e';

    // Sync Hero Ledger subtly
    document.getElementById('powerValerius').textContent = `${Math.max(18, 38 - feuds * 3)}% CROWN CLAIM`;
    document.getElementById('powerSynod').textContent = `${Math.min(52, 31 + feuds * 4)}% ZEALOT HOLD`;
  }

  document.getElementById('schemeForgeBtn').addEventListener('click', () => {
    const targetEdge = edges.find(e => e.state !== 'feud') || edges[0];
    targetEdge.state = 'feud';
    targetEdge.label = 'BLOOD FEUD';
    garrisonStrength = Math.max(28, garrisonStrength - 26);
    window.regicidePreStagedWar = true;
    if (window.regicideAudio) window.regicideAudio.playCathedralBell();
    pushChronicle(`Forged blood-sealed letter intercepts ${NOBLES[targetEdge.a].name}! They declare open war on ${NOBLES[targetEdge.b].name}, marching guards out of the citadel!`);
    syncConspiracyReadouts();
  });

  document.getElementById('schemeDaggerBtn').addEventListener('click', () => {
    edges[3].state = 'feud';
    edges[3].label = 'VENDETTA';
    edges[5].state = 'feud';
    edges[5].label = 'STREET WAR';
    garrisonStrength = Math.max(24, garrisonStrength - 32);
    window.regicidePreStagedWar = true;
    if (window.regicideAudio) window.regicideAudio.playParryClang();
    pushChronicle('A Synod stiletto planted on a slain Crownsguard captain ignites open street clashes across the palace gates!');
    syncConspiracyReadouts();
  });

  document.getElementById('schemeBribeBtn').addEventListener('click', () => {
    edges[2].state = 'feud';
    edges[2].label = 'CONTRACT BROKEN';
    garrisonStrength = Math.max(25, garrisonStrength - 22);
    window.regicidePreStagedWar = true;
    if (window.regicideAudio) window.regicideAudio.playGoldCoins();
    pushChronicle('Morosini ducats buy off the Pike Brotherhood! Mercenary halberdiers abandon Duke Valerius’s outer courtyard.');
    syncConspiracyReadouts();
  });

  document.getElementById('schemeResetBtn').addEventListener('click', resetPoliticalWeb);
  document.getElementById('labDeployBtn').addEventListener('click', () => launchGame(selectedDistrict));

  cCanvas.addEventListener('click', e => {
    const rect = cCanvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    NOBLES.forEach((n, idx) => {
      const nx = n.rx * rect.width;
      const ny = n.ry * rect.height;
      if (Math.hypot(mx - nx, my - ny) < 34) {
        selectedNode = idx;
        if (window.regicideAudio) window.regicideAudio.playGoldCoins();
        pushChronicle(`Dossier inspected: ${n.name} (${n.role}) — vulnerable to forged seals and rival framing.`, false);
      }
    });
  });

  function renderConspiracyGraph(now) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = cCanvas.clientWidth || 680;
    const h = cCanvas.clientHeight || 300;
    if (cCanvas.width !== w * dpr || cCanvas.height !== h * dpr) {
      cCanvas.width = w * dpr;
      cCanvas.height = h * dpr;
    }
    cCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    cCtx.fillStyle = '#090708';
    cCtx.fillRect(0, 0, w, h);

    // Subtle radial parchment vignette
    const g = cCtx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.6);
    g.addColorStop(0, 'rgba(212, 166, 86, 0.07)');
    g.addColorStop(1, 'rgba(9, 7, 8, 0)');
    cCtx.fillStyle = g;
    cCtx.fillRect(0, 0, w, h);

    // Draw relationship edges
    edges.forEach(edge => {
      const na = NOBLES[edge.a];
      const nb = NOBLES[edge.b];
      const ax = na.rx * w, ay = na.ry * h;
      const bx = nb.rx * w, by = nb.ry * h;

      cCtx.save();
      if (edge.state === 'feud') {
        cCtx.strokeStyle = '#e63950';
        cCtx.lineWidth = 2.6;
        cCtx.setLineDash([7, 5]);
        cCtx.lineDashOffset = -(now * 0.03);
      } else if (edge.state === 'alliance') {
        cCtx.strokeStyle = 'rgba(212, 166, 86, 0.65)';
        cCtx.lineWidth = 2;
      } else {
        cCtx.strokeStyle = 'rgba(160, 150, 140, 0.35)';
        cCtx.lineWidth = 1.5;
      }
      cCtx.beginPath();
      cCtx.moveTo(ax, ay);
      cCtx.lineTo(bx, by);
      cCtx.stroke();
      cCtx.restore();

      const mx = (ax + bx) / 2;
      const my = (ay + by) / 2;
      cCtx.fillStyle = '#0d090b';
      cCtx.fillRect(mx - 36, my - 8, 72, 16);
      cCtx.fillStyle = edge.state === 'feud' ? '#ff7588' : '#cbbba4';
      cCtx.font = '600 9px "JetBrains Mono", monospace';
      cCtx.textAlign = 'center';
      cCtx.fillText(edge.label, mx, my + 3);
    });

    // Draw Noble Nodes
    NOBLES.forEach((n, idx) => {
      const nx = n.rx * w;
      const ny = n.ry * h;

      if (idx === selectedNode) {
        cCtx.strokeStyle = 'rgba(245, 214, 142, 0.5)';
        cCtx.lineWidth = 2;
        cCtx.beginPath();
        cCtx.arc(nx, ny, 28 + Math.sin(now * 0.005) * 3, 0, Math.PI * 2);
        cCtx.stroke();
      }

      cCtx.fillStyle = '#171113';
      cCtx.beginPath();
      cCtx.arc(nx, ny, 21, 0, Math.PI * 2);
      cCtx.fill();
      cCtx.strokeStyle = n.color;
      cCtx.lineWidth = 2.5;
      cCtx.stroke();

      cCtx.fillStyle = n.color;
      cCtx.font = '700 10px "Cinzel", serif';
      cCtx.textAlign = 'center';
      cCtx.fillText(n.name, nx, ny - 28);
    });
  }
  resetPoliticalWeb();

  // ---------------- 3. BESIEGED DISTRICTS ARCHITECTURAL SCHEMATIC ----------------
  const dCanvas = document.getElementById('districtMapCanvas');
  const dCtx = dCanvas.getContext('2d');

  function selectDistrict(idx) {
    selectedDistrict = idx;
    const d = DISTRICTS[idx];
    document.querySelectorAll('.district-tab').forEach((t, i) => {
      const active = i === idx;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    document.getElementById('districtTitle').textContent = d.title;
    document.getElementById('districtLore').textContent = d.lore;
    document.getElementById('districtTarget').textContent = d.target;
    document.getElementById('districtBounty').textContent = d.bounty;
    document.getElementById('districtFactions').textContent = d.factions;
    document.getElementById('districtScars').textContent = d.scars;

    const btn = document.getElementById('deployDistrictBtn');
    if (btn) btn.textContent = `Infiltrate ${d.shortName} →`;
  }

  document.querySelectorAll('.district-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const idx = Number(tab.getAttribute('data-district'));
      if (window.regicideAudio) window.regicideAudio.playGoldCoins();
      selectDistrict(idx);
    });
  });

  document.getElementById('deployDistrictBtn').addEventListener('click', () => launchGame(selectedDistrict));

  function renderDistrictSchematic(now) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = dCanvas.clientWidth || 640;
    const h = dCanvas.clientHeight || 285;
    if (dCanvas.width !== w * dpr || dCanvas.height !== h * dpr) {
      dCanvas.width = w * dpr;
      dCanvas.height = h * dpr;
    }
    dCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const dist = DISTRICTS[selectedDistrict];
    dCtx.fillStyle = '#0c090a';
    dCtx.fillRect(0, 0, w, h);

    // Canal waterway running along bottom
    dCtx.fillStyle = 'rgba(26, 48, 66, 0.42)';
    dCtx.fillRect(0, h - 54, w, 54);
    dCtx.strokeStyle = 'rgba(212, 166, 86, 0.25)';
    dCtx.beginPath();
    dCtx.moveTo(0, h - 54);
    dCtx.lineTo(w, h - 54);
    dCtx.stroke();

    // Architectural grid
    dCtx.strokeStyle = 'rgba(212, 166, 86, 0.06)';
    for (let x = 0; x < w; x += 36) {
      dCtx.beginPath(); dCtx.moveTo(x, 0); dCtx.lineTo(x, h); dCtx.stroke();
    }

    const cx = w * 0.5;
    const cy = h * 0.44;

    const wings = [
      { x: cx - 220, y: cy - 55, w: 96, h: 105, title: 'WEST CLOISTER', sub: 'FACTION A PATROL' },
      { x: cx - 88, y: cy - 72, w: 165, h: 138, title: 'CENTRAL PIAZZA', sub: 'SEAL DESK [FORGE WAR]' },
      { x: cx + 108, y: cy - 62, w: 118, h: 118, title: 'INNER SANCTUM', sub: dist.target }
    ];

    wings.forEach((wg, i) => {
      dCtx.fillStyle = 'rgba(23, 16, 19, 0.92)';
      dCtx.fillRect(wg.x, wg.y, wg.w, wg.h);
      dCtx.strokeStyle = i === 2 ? '#e63950' : dist.accent;
      dCtx.lineWidth = 2;
      dCtx.strokeRect(wg.x, wg.y, wg.w, wg.h);

      dCtx.fillStyle = '#f3e9d8';
      dCtx.font = '700 10px "Cinzel", serif';
      dCtx.textAlign = 'center';
      dCtx.fillText(wg.title, wg.x + wg.w / 2, wg.y + wg.h / 2 - 4);
      dCtx.fillStyle = i === 1 ? '#f5d68e' : '#a99c8e';
      dCtx.font = '600 8.5px "JetBrains Mono", monospace';
      dCtx.fillText(wg.sub, wg.x + wg.w / 2, wg.y + wg.h / 2 + 12);
    });

    // Pulsing wax-seal target reticle on High Target Sanctum
    const pulse = 8 + Math.sin(now * 0.006) * 4;
    dCtx.strokeStyle = '#f03e57';
    dCtx.lineWidth = 2;
    dCtx.beginPath();
    dCtx.arc(cx + 167, cy - 3, pulse, 0, Math.PI * 2);
    dCtx.stroke();

    dCtx.fillStyle = '#38c28d';
    dCtx.font = '600 10px "JetBrains Mono", monospace';
    dCtx.textAlign = 'left';
    dCtx.fillText('⚓ ESCAPE GONDOLA // CANAL DOCK', 18, h - 22);
  }

  // ---------------- 4. CHIAROSCURO DIORAMAS + LIGHTBOX ----------------
  const DIORAMA_META = [
    {
      title: 'SCENE I // DUEL ON THE RAIN-SLICKED BRIDGE',
      desc: 'An exiled Inquisitor deflects a Crownsguard halberd in a shower of Toledo sparks while firing an off-hand wheellock pistol.'
    },
    {
      title: 'SCENE II // THE FORGED BLOOD-WAX DECREE',
      desc: 'By candlelight, a counterfeit Valerius signet seals a fabricated execution order—turning allies into mortal enemies before dawn.'
    },
    {
      title: 'SCENE III // SIEGE OF ST. SOLOMON',
      desc: 'Mercenary bombards and pike squares clash beneath shattered cathedral stained glass while the Inquisitor slips into the undefended crypt.'
    }
  ];

  function drawDiorama(ctx, w, h, idx, now) {
    ctx.fillStyle = '#080506';
    ctx.fillRect(0, 0, w, h);

    if (idx === 0) {
      // Scene 0: Bridge Rapier & Flintlock Flash in Rain
      const flash = Math.max(0, Math.sin(now * 0.004));
      const g = ctx.createRadialGradient(w * 0.48, h * 0.48, 8, w * 0.48, h * 0.48, w * 0.55);
      g.addColorStop(0, `rgba(255, 188, 92, ${0.35 + flash * 0.4})`);
      g.addColorStop(0.5, 'rgba(130, 32, 38, 0.22)');
      g.addColorStop(1, '#070506');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // Stone bridge arch
      ctx.fillStyle = '#120d0f';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, h * 0.72);
      ctx.quadraticCurveTo(w * 0.5, h * 0.58, w, h * 0.74);
      ctx.lineTo(w, h);
      ctx.fill();

      // Duelists silhouettes + crossed steel blades
      const ix = w * 0.38, iy = h * 0.56;
      const gx = w * 0.63, gy = h * 0.55;

      // Swirling gunsmoke cloud
      ctx.fillStyle = `rgba(210, 205, 198, ${0.14 + flash * 0.16})`;
      ctx.beginPath();
      ctx.arc(w * 0.49, h * 0.49, 34 + flash * 14, 0, Math.PI * 2);
      ctx.fill();

      // Rapier & Halberd clash
      ctx.strokeStyle = '#eef4ff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(ix + 10, iy - 6);
      ctx.lineTo(w * 0.53, h * 0.46);
      ctx.stroke();

      ctx.strokeStyle = '#d4a656';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(gx - 8, gy + 12);
      ctx.lineTo(w * 0.49, h * 0.41);
      ctx.stroke();

      // Clash sparks
      for (let s = 0; s < 7; s++) {
        const ang = now * 0.01 + s;
        ctx.fillStyle = '#ffe08c';
        ctx.fillRect(w * 0.51 + Math.cos(ang) * 14, h * 0.45 + Math.sin(ang) * 14, 3, 3);
      }

      // Cloaked Inquisitor & Guard heads/cloaks
      ctx.fillStyle = '#181114';
      ctx.beginPath(); ctx.arc(ix, iy, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c42038';
      ctx.beginPath(); ctx.arc(gx, gy, 16, 0, Math.PI * 2); ctx.fill();
    } else if (idx === 1) {
      // Scene 1: Candlelit Study & Blood-Wax Forged Decree
      const candleFlicker = 0.85 + Math.sin(now * 0.014) * 0.12;
      const cg = ctx.createRadialGradient(w * 0.28, h * 0.36, 5, w * 0.28, h * 0.36, w * 0.65);
      cg.addColorStop(0, `rgba(255, 200, 108, ${0.52 * candleFlicker})`);
      cg.addColorStop(0.55, 'rgba(95, 38, 22, 0.25)');
      cg.addColorStop(1, '#070506');
      ctx.fillStyle = cg;
      ctx.fillRect(0, 0, w, h);

      // Parchment scroll on oak table
      ctx.save();
      ctx.translate(w * 0.52, h * 0.62);
      ctx.rotate(-0.12);
      ctx.fillStyle = '#d9c49e';
      ctx.fillRect(-95, -46, 190, 92);

      // Faux ink script lines
      ctx.strokeStyle = 'rgba(45, 28, 18, 0.55)';
      ctx.lineWidth = 2;
      for (let l = -26; l <= 14; l += 13) {
        ctx.beginPath(); ctx.moveTo(-72, l); ctx.lineTo(55, l); ctx.stroke();
      }

      // Glowing Crimson Wax Seal
      ctx.fillStyle = '#b8172e';
      ctx.beginPath();
      ctx.arc(52, 22, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f5d68e';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Planted Stiletto Dagger pinned into table
      ctx.strokeStyle = '#e5ebf5';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-65, -62);
      ctx.lineTo(-42, 8);
      ctx.stroke();
      ctx.restore();
    } else {
      // Scene 2: Burning Cathedral Rose Window & Pike Siege
      const fire = ctx.createLinearGradient(0, h, 0, 0);
      fire.addColorStop(0, '#d94b1e');
      fire.addColorStop(0.48, '#4a121b');
      fire.addColorStop(1, '#080507');
      ctx.fillStyle = fire;
      ctx.fillRect(0, 0, w, h);

      // Cathedral twin towers silhouette
      ctx.fillStyle = '#0c080a';
      ctx.fillRect(w * 0.28, h * 0.22, w * 0.12, h * 0.78);
      ctx.fillRect(w * 0.60, h * 0.22, w * 0.12, h * 0.78);
      ctx.fillRect(w * 0.38, h * 0.38, w * 0.24, h * 0.62);

      // Glowing stained-glass rose window
      ctx.fillStyle = '#ff9d3b';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.52, 22, 0, Math.PI * 2);
      ctx.fill();

      // Bristling pike shafts along foreground
      ctx.strokeStyle = '#e2c383';
      ctx.lineWidth = 2;
      for (let i = 0; i < 18; i++) {
        const px = w * 0.1 + i * (w * 0.046);
        const tilt = Math.sin(now * 0.003 + i) * 8;
        ctx.beginPath();
        ctx.moveTo(px, h);
        ctx.lineTo(px + tilt, h * 0.64 - (i % 3) * 12);
        ctx.stroke();
      }
    }
  }

  const dioramaCanvases = [0, 1, 2].map(i => document.getElementById(`diorama${i}`));
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxCanvas = document.getElementById('lightboxCanvas');
  let activeDiorama = null;

  document.querySelectorAll('.diorama-card').forEach(card => {
    const open = () => {
      activeDiorama = Number(card.getAttribute('data-diorama'));
      const m = DIORAMA_META[activeDiorama];
      document.getElementById('lightboxTitle').textContent = m.title;
      document.getElementById('lightboxDesc').textContent = m.desc;
      lightboxModal.hidden = false;
      document.body.classList.add('modal-lock');
    };
    card.addEventListener('click', open);
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
    });
  });

  document.getElementById('closeLightboxBtn').addEventListener('click', () => {
    lightboxModal.hidden = true;
    activeDiorama = null;
    document.body.classList.remove('modal-lock');
  });

  // ---------------- 5. CRIMSON VESPERS CHRONICLE PLAYER ----------------
  const briefingModal = document.getElementById('briefingModal');
  const briefingCanvas = document.getElementById('briefingCanvas');
  const briefingSubtitle = document.getElementById('briefingSubtitle');
  const briefingTimecode = document.getElementById('briefingTimecode');
  let briefingOpen = false;
  let briefingStart = 0;

  const CHRONICLE_BEATS = [
    { t: 0, scene: 2, text: '“On the Night of Crimson Vespers, the Immortal Emperor fell beneath the altar of St. Solomon—leaving no heir.”' },
    { t: 6, scene: 1, text: '“Before his blood cooled, seven noble houses and the Iron Synod mobilized pikes, muskets, and gold to seize Valengrad.”' },
    { t: 12, scene: 0, text: '“They stripped you of your Inquisitor’s seal and cast you into the canals. That was their fatal miscalculation.”' },
    { t: 18, scene: 1, text: '“Cross steel in the dark, forge their war decrees, and decide whose head wears the crown—or loses it.”' }
  ];

  function openBriefing() {
    briefingModal.hidden = false;
    briefingOpen = true;
    briefingStart = performance.now();
    document.body.classList.add('modal-lock');
    if (window.regicideAudio) window.regicideAudio.playCathedralBell();
  }

  function closeBriefing() {
    briefingModal.hidden = true;
    briefingOpen = false;
    document.body.classList.remove('modal-lock');
  }

  document.getElementById('heroBriefingBtn').addEventListener('click', openBriefing);
  document.getElementById('closeBriefingBtn').addEventListener('click', closeBriefing);
  document.getElementById('replayBriefingBtn').addEventListener('click', () => {
    briefingStart = performance.now();
  });
  document.getElementById('briefingLaunchBtn').addEventListener('click', () => {
    closeBriefing();
    launchGame(selectedDistrict);
  });

  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (!briefingModal.hidden) closeBriefing();
      if (!lightboxModal.hidden) {
        lightboxModal.hidden = true;
        activeDiorama = null;
        document.body.classList.remove('modal-lock');
      }
    }
  });

  // ---------------- MASTER WEBSITE ANIMATION LOOP ----------------
  function animateSite(now) {
    if (!gameActive) {
      renderHero(now);
      renderConspiracyGraph(now);
      renderDistrictSchematic(now);

      dioramaCanvases.forEach((c, idx) => {
        if (!c) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = c.clientWidth || 360;
        const h = c.clientHeight || 202;
        if (c.width !== w * dpr || c.height !== h * dpr) {
          c.width = w * dpr;
          c.height = h * dpr;
        }
        const ctx = c.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawDiorama(ctx, w, h, idx, now);
      });

      if (activeDiorama !== null && lightboxCanvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = lightboxCanvas.clientWidth || 900;
        const h = lightboxCanvas.clientHeight || 506;
        if (lightboxCanvas.width !== w * dpr || lightboxCanvas.height !== h * dpr) {
          lightboxCanvas.width = w * dpr;
          lightboxCanvas.height = h * dpr;
        }
        const lctx = lightboxCanvas.getContext('2d');
        lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawDiorama(lctx, w, h, activeDiorama, now);
      }

      if (briefingOpen && briefingCanvas) {
        const elapsed = Math.min(24, (now - briefingStart) / 1000);
        briefingTimecode.textContent = `00:${String(Math.floor(elapsed)).padStart(2, '0')} / 00:24`;
        let beat = CHRONICLE_BEATS[0];
        for (const b of CHRONICLE_BEATS) {
          if (elapsed >= b.t) beat = b;
        }
        briefingSubtitle.textContent = beat.text;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = briefingCanvas.clientWidth || 900;
        const h = briefingCanvas.clientHeight || 506;
        if (briefingCanvas.width !== w * dpr || briefingCanvas.height !== h * dpr) {
          briefingCanvas.width = w * dpr;
          briefingCanvas.height = h * dpr;
        }
        const bctx = briefingCanvas.getContext('2d');
        bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawDiorama(bctx, w, h, beat.scene, now * 1.2);
        bctx.fillStyle = '#d4a656';
        bctx.fillRect(0, h - 4, w * (elapsed / 24), 4);
      }
    }
    requestAnimationFrame(animateSite);
  }
  requestAnimationFrame(animateSite);
})();
