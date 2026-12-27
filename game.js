/**
 * REGICIDE — Playable Dark-Renaissance Vertical Slice (game.js)
 * Features:
 *  - High-lethality Rapier fencing, Timed Parry -> 3x Riposte Executions, and Sidestep Dodge
 *  - Off-hand Black-Powder Flintlock Pistol + Gunsmoke stealth clouds + Explosive Powder Kegs
 *  - Systemic False-Flag Conspiracy: Forge decrees at Seal Desks (or plant evidence) to ignite
 *    open Faction Civil War between Gold House Valerius & Crimson Synod garrisons mid-mission!
 *  - 3 Besieged Valengrad Districts + Persistent Inquisitor Ducat Treasury
 */

(() => {
  const TILE = 64;
  const COLS = 28;
  const ROWS = 18;

  // Map legend:
  // '~' = 0 (Venetian canal water - impassable, reflects torchlight)
  // '_' = 1 (Cobblestone courtyard / marble palace floor)
  // '#' = 2 (Carved Renaissance stone wall / pillar)
  // 'S' = Player canal dock infiltration point
  // 'G' = Escape Canal Gondola
  // 'L' = Diplomatic Seal Desk (Forge False-Flag War Decree!)
  // 'C' = Imperial Ducat Coffer
  // 'K' = Volatile Black-Powder Keg
  // 'A' = Faction A Guard (Gold House Valerius Halberdier)
  // 'B' = Faction B Guard (Crimson Iron Synod Arquebusier / Zealot)
  // 'X' = High Target Noble Boss

  const CONTRACTS = [
    {
      name: 'PALAZZO MOROSINI',
      targetName: 'TREASURER BELLINI',
      bounty: 2200,
      cofferValue: 650,
      factionAName: 'VALERIUS GUARD',
      factionBName: 'MOROSINI SENTINEL',
      grid: [
        '~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
        '~~########################~~',
        '~~#______#________#______#~~',
        '~~#__C___#___L____#__C___#~~',
        '~~#__A_______K_______B___#~~',
        '~~###__#####____#####__###~~',
        '~~#______________________#~~',
        '~~#___A______K_______B___#~~',
        '~~#______#________#______#~~',
        '~~####_###___A____###_####~~',
        '~~#______#___B____#______#~~',
        '~~#__S_______K_______X___#~~',
        '~~#______#________#__A___#~~',
        '~~###_################_###~~',
        '~~#_______B______A_______#~~',
        '~~#__________G___________#~~',
        '~~########################~~',
        '~~~~~~~~~~~~~~~~~~~~~~~~~~~~'
      ]
    },
    {
      name: 'CATHEDRAL OF ST. SOLOMON',
      targetName: 'GRAND CENSOR MALAKOR',
      bounty: 4600,
      cofferValue: 1100,
      factionAName: 'HIRED ARQUEBUSIER',
      factionBName: 'SYNOD ZEALOT',
      grid: [
        '~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
        '~~########################~~',
        '~~#__S___#___A____#__C___#~~',
        '~~#______#___K____#__B___#~~',
        '~~####_#####____#####_####~~',
        '~~#__________L___________#~~',
        '~~#___A______________B___#~~',
        '~~#_______###__###_______#~~',
        '~~#___K___#______#___K___#~~',
        '~~#___B___#__X___#___A___#~~',
        '~~#_______#__B___#_______#~~',
        '~~####_#####____#####_####~~',
        '~~#__C_______K________C__#~~',
        '~~#______A________B______#~~',
        '~~#########______#########~~',
        '~~~~~~~~~~#__G___#~~~~~~~~~~',
        '~~~~~~~~~~########~~~~~~~~~~',
        '~~~~~~~~~~~~~~~~~~~~~~~~~~~~'
      ]
    },
    {
      name: 'THE IMPERIAL ARSENAL',
      targetName: 'REGENT-MARSHAL VARGA',
      bounty: 8200,
      cofferValue: 1800,
      factionAName: 'VALERIUS PIKE',
      factionBName: 'CROWNSGUARD ELITE',
      grid: [
        '~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
        '~~########################~~',
        '~~#__S_______K_______L___#~~',
        '~~#_____#_________#______#~~',
        '~~###_###__A___B__###_####~~',
        '~~#___C______K_______C___#~~',
        '~~#___A______________B___#~~',
        '~~######___#####____######~~',
        '~~#________#___#_________#~~',
        '~~#___K____A___B_____K___#~~',
        '~~#______________________#~~',
        '~~####_#####___######_####~~',
        '~~#____#___B___A____#____#~~',
        '~~#__C_____K___K______X__#~~',
        '~~#____#____________#_B__#~~',
        '~~#########__G__##########~~',
        '~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
        '~~~~~~~~~~~~~~~~~~~~~~~~~~~~'
      ]
    }
  ];

  const overlay = document.getElementById('gameOverlay');
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  // HUD DOM refs
  const hudDistrictName = document.getElementById('hudDistrictName');
  const hudHpText = document.getElementById('hudHpText');
  const hudHpBar = document.getElementById('hudHpBar');
  const hudPostureStatus = document.getElementById('hudPostureStatus');
  const hudFlintlockStatus = document.getElementById('hudFlintlockStatus');
  const hudWarState = document.getElementById('hudWarState');
  const hudTargetState = document.getElementById('hudTargetState');
  const hudDucatsVal = document.getElementById('hudDucatsVal');
  const hudChestsVal = document.getElementById('hudChestsVal');
  const hudObjective = document.getElementById('hudObjective');
  const hudToast = document.getElementById('hudToast');
  const hudPrompt = document.getElementById('hudPrompt');

  const debriefModal = document.getElementById('gameDebrief');
  const debriefBadge = document.getElementById('debriefBadge');
  const debriefTitle = document.getElementById('debriefTitle');
  const debriefSummary = document.getElementById('debriefSummary');
  const debriefDucats = document.getElementById('debriefDucats');
  const debriefParries = document.getElementById('debriefParries');
  const debriefFactionKills = document.getElementById('debriefFactionKills');
  const debriefCoffers = document.getElementById('debriefCoffers');
  const debriefNextBtn = document.getElementById('debriefNextBtn');

  let running = false;
  let ended = false;
  let contractIdx = 0;
  let lastTime = 0;
  let viewW = window.innerWidth;
  let viewH = window.innerHeight;

  const keys = {};
  const mouse = { x: 0, y: 0, worldX: 0, worldY: 0 };
  const touchInput = { moveX: 0, moveY: 0 };

  // World entities
  let tiles = [];
  let torches = [];
  let desks = [];       // { x, y, used, progress }
  let coffers = [];     // { x, y, value, looted }
  let kegs = [];        // { x, y, r }
  let gondola = { x: 0, y: 0 };
  let guards = [];
  let bullets = [];
  let smokeClouds = []; // { x, y, r, life, maxLife }
  let slashArcs = [];   // { x, y, angle, color, life }
  let particles = [];
  let floatTexts = [];

  let factionWarActive = false;
  let targetEliminated = false;
  let parriesLanded = 0;
  let factionWarKills = 0;
  let coffersLooted = 0;
  let toastTimer = null;

  const player = {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    r: 15,
    angle: 0,
    hp: 100,
    attackCd: 0,
    parryWindow: 0,
    parryCd: 0,
    riposteTimer: 0,
    pistolCd: 0,
    dodgeTimer: 0,
    dodgeCd: 0,
    ducats: 0
  };

  const rainOverlay = Array.from({ length: 90 }, () => ({
    x: Math.random() * 1600,
    y: Math.random() * 1000,
    len: 14 + Math.random() * 14,
    spd: 520 + Math.random() * 220
  }));

  function resizeGameCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    canvas.width = viewW * dpr;
    canvas.height = viewH * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', () => {
    if (running) resizeGameCanvas();
  });

  function showBanner(msg) {
    hudToast.textContent = msg;
    hudToast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { hudToast.hidden = true; }, 3000);
  }

  function addPopup(x, y, text, color = '#f5d68e') {
    floatTexts.push({ x, y, text, color, life: 1.3 });
  }

  function spawnSparks(x, y, count, color, speed = 170) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = (0.3 + Math.random() * 0.7) * speed;
      particles.push({
        x, y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: 0.3 + Math.random() * 0.4,
        maxLife: 0.7,
        color,
        size: 2 + Math.random() * 3
      });
    }
  }

  function spawnGunsmoke(x, y, radius = 92) {
    smokeClouds.push({ x, y, r: radius, life: 5.5, maxLife: 5.5 });
  }

  // ---------------- Load Contract ----------------
  function loadContract(idx) {
    contractIdx = idx % CONTRACTS.length;
    const spec = CONTRACTS[contractIdx];

    tiles = [];
    torches = [];
    desks = [];
    coffers = [];
    kegs = [];
    guards = [];
    bullets = [];
    smokeClouds = [];
    slashArcs = [];
    particles = [];
    floatTexts = [];

    factionWarActive = Boolean(window.regicidePreStagedWar);
    targetEliminated = false;
    parriesLanded = 0;
    factionWarKills = 0;
    coffersLooted = 0;
    ended = false;
    debriefModal.hidden = true;

    player.vx = 0;
    player.vy = 0;
    player.hp = 100;
    player.attackCd = 0;
    player.parryWindow = 0;
    player.parryCd = 0;
    player.riposteTimer = 0;
    player.pistolCd = 0;
    player.dodgeTimer = 0;
    player.dodgeCd = 0;
    player.ducats = 0;

    for (let r = 0; r < ROWS; r++) {
      const row = [];
      const line = spec.grid[r] || '~'.repeat(COLS);
      for (let c = 0; c < COLS; c++) {
        const ch = line[c] || '~';
        const wx = c * TILE + TILE / 2;
        const wy = r * TILE + TILE / 2;

        if (ch === '~') {
          row.push(0);
        } else if (ch === '#') {
          row.push(2);
          if ((r + c) % 7 === 0 && r > 1 && r < ROWS - 2) {
            torches.push({ x: wx, y: wy });
          }
        } else {
          row.push(1);
          if (ch === 'S') {
            player.x = wx;
            player.y = wy;
          } else if (ch === 'G') {
            gondola = { x: wx, y: wy };
          } else if (ch === 'L') {
            desks.push({ x: wx, y: wy, used: factionWarActive, progress: factionWarActive ? 1 : 0 });
          } else if (ch === 'C') {
            coffers.push({ x: wx, y: wy, value: spec.cofferValue, looted: false });
          } else if (ch === 'K') {
            kegs.push({ x: wx, y: wy, r: 16 });
          } else if (ch === 'A') {
            guards.push(makeGuard(wx, wy, 'A', false, spec));
          } else if (ch === 'B') {
            guards.push(makeGuard(wx, wy, 'B', false, spec));
          } else if (ch === 'X') {
            guards.push(makeGuard(wx, wy, 'TARGET', true, spec));
          }
        }
      }
      tiles.push(row);
    }

    hudDistrictName.textContent = spec.name;
    if (factionWarActive) {
      showBanner('⚔ PRE-STAGED CONSPIRACY ACTIVE — RIVAL HOUSES AT WAR!');
      if (window.regicideAudio) window.regicideAudio.playCathedralBell();
    } else {
      showBanner(`WRIT ACTIVE // ELIMINATE ${spec.targetName}`);
    }
    updateHud();
  }

  function makeGuard(x, y, faction, isBoss, spec) {
    const baseHp = isBoss ? (160 + contractIdx * 35) : (55 + contractIdx * 10);
    return {
      x, y,
      vx: 0, vy: 0,
      r: isBoss ? 19 : 15,
      faction, // 'A' (Gold), 'B' (Crimson), or 'TARGET'
      isBoss,
      name: isBoss ? spec.targetName : (faction === 'A' ? spec.factionAName : spec.factionBName),
      hp: baseHp,
      maxHp: baseHp,
      ranged: faction === 'B' && !isBoss,
      windup: 0,
      attackCd: 0.7 + Math.random() * 0.9,
      staggerTimer: 0,
      angle: Math.random() * Math.PI * 2
    };
  }

  function getTile(tx, ty) {
    if (ty < 0 || ty >= ROWS || tx < 0 || tx >= COLS) return 0;
    return tiles[ty][tx];
  }

  function isBlocked(t) {
    return t === 0 || t === 2;
  }

  function resolveCollisions(ent) {
    const minTx = Math.floor((ent.x - ent.r - 4) / TILE);
    const maxTx = Math.floor((ent.x + ent.r + 4) / TILE);
    const minTy = Math.floor((ent.y - ent.r - 4) / TILE);
    const maxTy = Math.floor((ent.y + ent.r + 4) / TILE);

    for (let ty = minTy; ty <= maxTy; ty++) {
      for (let tx = minTx; tx <= maxTx; tx++) {
        if (!isBlocked(getTile(tx, ty))) continue;
        const rx = tx * TILE;
        const ry = ty * TILE;
        const nx = Math.max(rx, Math.min(ent.x, rx + TILE));
        const ny = Math.max(ry, Math.min(ent.y, ry + TILE));
        const dx = ent.x - nx;
        const dy = ent.y - ny;
        const dSq = dx * dx + dy * dy;
        if (dSq < ent.r * ent.r) {
          const d = Math.sqrt(dSq) || 0.001;
          const overlap = ent.r - d;
          ent.x += (dx / d) * overlap;
          ent.y += (dy / d) * overlap;
        }
      }
    }
  }

  function hasLineOfSight(x1, y1, x2, y2) {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.ceil(dist / 16);
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const px = x1 + (x2 - x1) * t;
      const py = y1 + (y2 - y1) * t;
      if (getTile(Math.floor(px / TILE), Math.floor(py / TILE)) === 2) {
        return false;
      }
    }
    return true;
  }

  function isConcealedInSmoke(x, y) {
    for (const s of smokeClouds) {
      if (Math.hypot(x - s.x, y - s.y) < s.r * 0.9) return true;
    }
    return false;
  }

  function detonateKeg(kegIdx) {
    const k = kegs[kegIdx];
    if (!k) return;
    kegs.splice(kegIdx, 1);

    spawnSparks(k.x, k.y, 40, '#ff8f29', 300);
    spawnGunsmoke(k.x, k.y, 120);
    addPopup(k.x, k.y - 18, 'POWDER DETONATION!', '#ff7733');
    if (window.regicideAudio) window.regicideAudio.playExplosion();

    // Blast damage to guards & chain-detonate adjacent kegs
    for (let i = guards.length - 1; i >= 0; i--) {
      const g = guards[i];
      const d = Math.hypot(g.x - k.x, g.y - k.y);
      if (d < 155) {
        damageGuard(i, 115 * (1 - d / 190), 'POWDER BLAST');
      }
    }

    const dp = Math.hypot(player.x - k.x, player.y - k.y);
    if (dp < 115 && player.dodgeTimer <= 0) {
      player.hp = Math.max(0, player.hp - 24);
    }
  }

  function damageGuard(idx, dmg, reasonTag = '') {
    const g = guards[idx];
    if (!g) return;
    g.hp -= dmg;
    g.staggerTimer = 0.25;
    spawnSparks(g.x, g.y, 10, '#f03e57', 150);

    if (g.hp <= 0) {
      const spec = CONTRACTS[contractIdx];
      if (g.isBoss) {
        targetEliminated = true;
        player.ducats += spec.bounty;
        spawnSparks(g.x, g.y, 35, '#f5d68e', 240);
        addPopup(g.x, g.y - 22, `TARGET SLAIN +⚜${spec.bounty}!`, '#f5d68e');
        showBanner(`${g.name} ELIMINATED — ESCAPE BY CANAL GONDOLA!`);
        if (window.regicideAudio) window.regicideAudio.playCathedralBell();
      } else {
        const reward = reasonTag === 'FACTION_WAR' ? 250 : 140;
        player.ducats += reward;
        if (reasonTag === 'FACTION_WAR') {
          factionWarKills++;
          addPopup(g.x, g.y - 16, `INTRIGUE KILL +⚜${reward}`, '#ff8093');
        } else {
          addPopup(g.x, g.y - 14, `+⚜${reward}`, '#f5d68e');
        }
        if (window.regicideAudio) window.regicideAudio.playSteelHit();
      }
      guards.splice(idx, 1);
    }
  }

  // ---------------- Combat Actions ----------------
  function performRapierStrike() {
    if (player.attackCd > 0 || ended) return;
    player.attackCd = 0.26;

    const isRiposte = player.riposteTimer > 0;
    const dmg = isRiposte ? 90 : 30;
    if (isRiposte) player.riposteTimer = 0;

    // Subtle forward duelist lunge
    const dx = Math.cos(player.angle);
    const dy = Math.sin(player.angle);
    player.vx += dx * 190;
    player.vy += dy * 190;

    slashArcs.push({
      x: player.x + dx * 22,
      y: player.y + dy * 22,
      angle: player.angle,
      color: isRiposte ? '#f5d68e' : '#e6eef8',
      life: 0.16
    });

    if (window.regicideAudio) window.regicideAudio.playRapierSlash();

    // Hit detection against guards
    for (let i = guards.length - 1; i >= 0; i--) {
      const g = guards[i];
      const gx = g.x - player.x;
      const gy = g.y - player.y;
      const dist = Math.hypot(gx, gy);
      if (dist < 78) {
        const dot = (gx / dist) * dx + (gy / dist) * dy;
        if (dot > 0.42) {
          g.vx += dx * 180;
          g.vy += dy * 180;
          if (isRiposte) {
            player.hp = Math.min(100, player.hp + 15);
            addPopup(g.x, g.y - 24, 'RIPOSTE EXECUTION (3×)!', '#f5d68e');
            if (window.regicideAudio) window.regicideAudio.playParryClang();
          } else {
            if (window.regicideAudio) window.regicideAudio.playSteelHit();
          }
          damageGuard(i, dmg);
        }
      }
    }

    // Strike powder kegs
    for (let k = kegs.length - 1; k >= 0; k--) {
      if (Math.hypot(kegs[k].x - (player.x + dx * 34), kegs[k].y - (player.y + dy * 34)) < 38) {
        detonateKeg(k);
      }
    }
  }

  function performParry() {
    if (player.parryCd > 0 || ended) return;
    player.parryWindow = 0.44;
    player.parryCd = 0.72;
    if (window.regicideAudio) window.regicideAudio.playRapierSlash();
  }

  function triggerSuccessfulParry(attacker) {
    parriesLanded++;
    player.parryWindow = 0;
    player.riposteTimer = 2.8;
    spawnSparks(player.x + Math.cos(player.angle) * 18, player.y + Math.sin(player.angle) * 18, 22, '#ffe18c', 230);
    addPopup(player.x, player.y - 24, '⚡ PARRIED! 3× RIPOSTE READY', '#f5d68e');
    if (attacker) {
      attacker.staggerTimer = 1.25;
      attacker.windup = 0;
    }
    if (window.regicideAudio) window.regicideAudio.playParryClang();
  }

  function fireFlintlock() {
    if (player.pistolCd > 0 || ended) return;
    player.pistolCd = 3.0;

    const dx = Math.cos(player.angle);
    const dy = Math.sin(player.angle);

    bullets.push({
      x: player.x + dx * 20,
      y: player.y + dy * 20,
      vx: dx * 760,
      vy: dy * 760,
      faction: 'PLAYER',
      dmg: 85,
      life: 1.0
    });

    // Authentic black-powder smoke cloud around shooter
    spawnGunsmoke(player.x + dx * 26, player.y + dy * 26, 92);
    spawnSparks(player.x + dx * 22, player.y + dy * 22, 14, '#ffbb55', 200);
    if (window.regicideAudio) window.regicideAudio.playFlintlock(false);
  }

  function performDodge() {
    if (player.dodgeCd > 0 || ended) return;
    player.dodgeTimer = 0.2;
    player.dodgeCd = 0.65;
    const dx = Math.cos(player.angle);
    const dy = Math.sin(player.angle);
    player.vx = dx * 490;
    player.vy = dy * 490;
    if (window.regicideAudio) window.regicideAudio.playRapierSlash();
  }

  function igniteFactionWar() {
    if (factionWarActive) return;
    factionWarActive = true;
    showBanner('⚔ FALSE-FLAG DECREE SEALED — RIVAL HOUSES AT WAR!');
    if (window.regicideAudio) window.regicideAudio.playCathedralBell();
  }

  // ---------------- Simulation Update ----------------
  function updateGame(dt) {
    if (ended) return;

    player.attackCd = Math.max(0, player.attackCd - dt);
    player.parryWindow = Math.max(0, player.parryWindow - dt);
    player.parryCd = Math.max(0, player.parryCd - dt);
    player.riposteTimer = Math.max(0, player.riposteTimer - dt);
    player.pistolCd = Math.max(0, player.pistolCd - dt);
    player.dodgeTimer = Math.max(0, player.dodgeTimer - dt);
    player.dodgeCd = Math.max(0, player.dodgeCd - dt);

    // Player movement & aiming
    let mx = touchInput.moveX;
    let my = touchInput.moveY;
    if (keys['KeyW'] || keys['ArrowUp']) my -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) my += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) mx -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) mx += 1;

    if (touchInput.moveX !== 0 || touchInput.moveY !== 0) {
      player.angle = Math.atan2(touchInput.moveY, touchInput.moveX);
    } else {
      player.angle = Math.atan2(mouse.worldY - player.y, mouse.worldX - player.x);
    }

    if (player.dodgeTimer <= 0) {
      const len = Math.hypot(mx, my);
      if (len > 0.05) {
        const speed = 250;
        player.vx += ((mx / len) * speed - player.vx) * Math.min(1, dt * 14);
        player.vy += ((my / len) * speed - player.vy) * Math.min(1, dt * 14);
      } else {
        player.vx *= Math.pow(0.001, dt);
        player.vy *= Math.pow(0.001, dt);
      }
    }

    player.x += player.vx * dt;
    player.y += player.vy * dt;
    resolveCollisions(player);

    // Seal Desks (False-Flag Conspiracy), Coffers & Escape Gondola
    let promptText = '';
    const holdingUse = Boolean(keys['KeyF'] || touchInput.using);

    for (const d of desks) {
      if (d.used) continue;
      if (Math.hypot(player.x - d.x, player.y - d.y) < 56) {
        const rate = holdingUse ? 1.1 : 0.45;
        d.progress = Math.min(1, d.progress + rate * dt);
        promptText = `FORGING BLOOD-WAX WAR DECREE (${Math.round(d.progress * 100)}%) — HOLD [F]`;
        if (d.progress >= 1) {
          d.used = true;
          igniteFactionWar();
          spawnSparks(d.x, d.y, 24, '#f5d68e', 180);
        }
      }
    }

    for (const c of coffers) {
      if (c.looted) continue;
      if (Math.hypot(player.x - c.x, player.y - c.y) < 42) {
        c.looted = true;
        coffersLooted++;
        player.ducats += c.value;
        addPopup(c.x, c.y - 16, `+⚜${c.value} COFFER`, '#f5d68e');
        spawnSparks(c.x, c.y, 16, '#f5d68e', 150);
        if (window.regicideAudio) window.regicideAudio.playGoldCoins();
      }
    }

    if (Math.hypot(player.x - gondola.x, player.y - gondola.y) < 56) {
      if (targetEliminated) {
        promptText = 'PRESS [F] OR TAP [USE] TO ESCAPE BY CANAL GONDOLA!';
        if (holdingUse) {
          finishMission(true, `Slipped into Valengrad’s canals after eliminating ${CONTRACTS[contractIdx].targetName}.`);
          return;
        }
      } else {
        promptText = `GONDOLA LOCKED — ELIMINATE ${CONTRACTS[contractIdx].targetName} FIRST`;
      }
    }

    if (promptText) {
      hudPrompt.textContent = promptText;
      hudPrompt.hidden = false;
    } else {
      hudPrompt.hidden = true;
    }

    // Update Guards & Systemic Faction Civil War AI!
    const playerHidden = isConcealedInSmoke(player.x, player.y);

    for (let i = guards.length - 1; i >= 0; i--) {
      const g = guards[i];
      if (g.staggerTimer > 0) {
        g.staggerTimer -= dt;
        g.x += g.vx * dt;
        g.y += g.vy * dt;
        g.vx *= 0.85;
        g.vy *= 0.85;
        resolveCollisions(g);
        continue;
      }

      // Pick highest-priority target:
      // When Faction Civil War is active, 'A' and 'B' hunt each other relentlessly!
      let targetEnt = null;
      let targetIsPlayer = false;
      let bestScore = Infinity;

      if (factionWarActive && (g.faction === 'A' || g.faction === 'B')) {
        const rivalCode = g.faction === 'A' ? 'B' : 'A';
        for (const other of guards) {
          if (other.faction === rivalCode) {
            const dist = Math.hypot(other.x - g.x, other.y - g.y);
            if (dist < 460 && dist < bestScore) {
              bestScore = dist;
              targetEnt = other;
            }
          }
        }
      }

      const distToPlayer = Math.hypot(player.x - g.x, player.y - g.y);
      const detectRange = playerHidden ? 70 : (factionWarActive && !g.isBoss ? 150 : 285);
      if (!targetEnt && distToPlayer < detectRange && hasLineOfSight(g.x, g.y, player.x, player.y)) {
        targetEnt = player;
        targetIsPlayer = true;
      }

      if (targetEnt) {
        const dx = targetEnt.x - g.x;
        const dy = targetEnt.y - g.y;
        const dist = Math.hypot(dx, dy) || 1;
        g.angle = Math.atan2(dy, dx);

        if (g.ranged) {
          // Arquebusier keeps mid-range and fires black-powder musket
          const moveSign = dist > 195 ? 1 : (dist < 115 ? -0.7 : 0);
          g.x += (dx / dist) * 120 * moveSign * dt;
          g.y += (dy / dist) * 120 * moveSign * dt;
          resolveCollisions(g);

          g.attackCd -= dt;
          if (g.attackCd <= 0 && hasLineOfSight(g.x, g.y, targetEnt.x, targetEnt.y)) {
            g.attackCd = 2.1;
            bullets.push({
              x: g.x + (dx / dist) * 18,
              y: g.y + (dy / dist) * 18,
              vx: (dx / dist) * 440,
              vy: (dy / dist) * 440,
              faction: g.faction,
              dmg: 18,
              life: 1.25
            });
            spawnGunsmoke(g.x + (dx / dist) * 20, g.y + (dy / dist) * 20, 44);
            if (window.regicideAudio) window.regicideAudio.playFlintlock(true);
          }
        } else {
          // Melee Halberdier / Noble Boss fencing AI with telegraph windup for Parry!
          if (g.windup > 0) {
            g.windup -= dt;
            if (g.windup <= 0) {
              // Execute melee strike!
              slashArcs.push({
                x: g.x + (dx / dist) * 20,
                y: g.y + (dy / dist) * 20,
                angle: g.angle,
                color: '#ff4760',
                life: 0.16
              });

              if (dist < 64) {
                if (targetIsPlayer) {
                  if (player.parryWindow > 0) {
                    triggerSuccessfulParry(g);
                  } else if (player.dodgeTimer <= 0) {
                    player.hp -= g.isBoss ? 24 : 16;
                    spawnSparks(player.x, player.y, 12, '#ff3352', 150);
                    if (window.regicideAudio) window.regicideAudio.playSteelHit();
                    if (player.hp <= 0) {
                      player.hp = 0;
                      finishMission(false, 'Felled in steel combat beneath the spires of Valengrad.');
                      return;
                    }
                  }
                } else {
                  const rivalIdx = guards.indexOf(targetEnt);
                  if (rivalIdx !== -1) damageGuard(rivalIdx, 26, 'FACTION_WAR');
                }
              }
              g.attackCd = g.isBoss ? 0.95 : 1.25;
            }
          } else {
            if (dist > 46) {
              const spd = g.isBoss ? 158 : 142;
              g.x += (dx / dist) * spd * dt;
              g.y += (dy / dist) * spd * dt;
              resolveCollisions(g);
            } else {
              g.attackCd -= dt;
              if (g.attackCd <= 0) {
                g.windup = 0.36; // Clear golden-crimson telegraph window to press Parry!
              }
            }
          }
        }
      }
    }

    // Update Musket & Flintlock Projectiles
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      if (b.life <= 0) {
        bullets.splice(i, 1);
        continue;
      }

      if (getTile(Math.floor(b.x / TILE), Math.floor(b.y / TILE)) === 2) {
        spawnSparks(b.x, b.y, 6, '#f5d68e', 110);
        bullets.splice(i, 1);
        continue;
      }

      // Check powder keg hits
      let hitKeg = false;
      for (let k = kegs.length - 1; k >= 0; k--) {
        if (Math.hypot(b.x - kegs[k].x, b.y - kegs[k].y) < kegs[k].r + 6) {
          detonateKeg(k);
          hitKeg = true;
          break;
        }
      }
      if (hitKeg) {
        bullets.splice(i, 1);
        continue;
      }

      // Check guard hits
      let consumed = false;
      for (let j = guards.length - 1; j >= 0; j--) {
        const g = guards[j];
        if (b.faction === g.faction) continue;
        if (Math.hypot(b.x - g.x, b.y - g.y) < g.r + 5) {
          damageGuard(j, b.dmg, b.faction === 'PLAYER' ? 'FLINTLOCK' : 'FACTION_WAR');
          consumed = true;
          break;
        }
      }
      if (consumed) {
        bullets.splice(i, 1);
        continue;
      }

      // Check player hit
      if (b.faction !== 'PLAYER' && Math.hypot(b.x - player.x, b.y - player.y) < player.r + 5) {
        if (player.parryWindow > 0) {
          triggerSuccessfulParry(null);
        } else if (player.dodgeTimer <= 0) {
          player.hp -= b.dmg;
          spawnSparks(player.x, player.y, 10, '#ff3352', 140);
          if (window.regicideAudio) window.regicideAudio.playSteelHit();
          if (player.hp <= 0) {
            player.hp = 0;
            finishMission(false, 'Cut down by arquebus volley in the palace courtyard.');
            return;
          }
        }
        bullets.splice(i, 1);
      }
    }

    // Decay transient effects
    for (let i = smokeClouds.length - 1; i >= 0; i--) {
      smokeClouds[i].life -= dt;
      if (smokeClouds[i].life <= 0) smokeClouds.splice(i, 1);
    }
    for (let i = slashArcs.length - 1; i >= 0; i--) {
      slashArcs[i].life -= dt;
      if (slashArcs[i].life <= 0) slashArcs.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      floatTexts[i].y -= 26 * dt;
      floatTexts[i].life -= dt;
      if (floatTexts[i].life <= 0) floatTexts.splice(i, 1);
    }

    updateHud();
  }

  function updateHud() {
    const hpPct = Math.max(0, Math.round(player.hp));
    hudHpText.textContent = `${hpPct}%`;
    hudHpBar.style.width = `${hpPct}%`;

    hudPostureStatus.classList.remove('ready', 'riposte');
    if (player.riposteTimer > 0) {
      hudPostureStatus.textContent = '⚡ RIPOSTE (3×)!';
      hudPostureStatus.classList.add('riposte');
    } else if (player.parryCd <= 0) {
      hudPostureStatus.textContent = 'PARRY: READY';
      hudPostureStatus.classList.add('ready');
    } else {
      hudPostureStatus.textContent = 'PARRY: RECOVER';
    }

    if (player.pistolCd <= 0) {
      hudFlintlockStatus.textContent = 'FLINTLOCK: LOADED';
      hudFlintlockStatus.classList.add('ready');
    } else {
      hudFlintlockStatus.textContent = `POWDER: ${player.pistolCd.toFixed(1)}S`;
      hudFlintlockStatus.classList.remove('ready');
    }

    if (factionWarActive) {
      hudWarState.textContent = '⚔ FACTION CIVIL WAR IGNITED!';
      hudWarState.classList.add('ignited');
      hudTargetState.textContent = `RIVAL CASUALTIES: ${factionWarKills} // SANCTUM DIVIDED`;
    } else {
      hudWarState.textContent = 'GARRISON: UNEASY TRUCE';
      hudWarState.classList.remove('ignited');
      hudTargetState.textContent = 'FIND SEAL DESK [L] TO FORGE WAR DECREE';
    }

    hudDucatsVal.textContent = '⚜ ' + Math.round(player.ducats).toLocaleString('en-US');
    hudChestsVal.textContent = `COFFERS: ${coffersLooted} / ${coffers.length}`;

    if (targetEliminated) {
      hudObjective.textContent = 'OBJ: ESCAPE AT CANAL GONDOLA!';
      hudObjective.style.color = '#38c28d';
    } else {
      hudObjective.textContent = `OBJ: ELIMINATE ${CONTRACTS[contractIdx].targetName}`;
      hudObjective.style.color = '#f5d68e';
    }
  }

  // ---------------- Render Chiaroscuro Game World ----------------
  function renderGame(now) {
    ctx.fillStyle = '#06090d';
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.save();
    ctx.translate(viewW / 2 - player.x, viewH / 2 - player.y);

    mouse.worldX = player.x + (mouse.x - viewW / 2);
    mouse.worldY = player.y + (mouse.y - viewH / 2);

    // 1. Tiles (Venetian Canals, Cobblestone Courtyards, Carved Stone Pillars)
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const t = tiles[r][c];
        const x = c * TILE;
        const y = r * TILE;

        if (t === 0) {
          // Canal water with subtle shimmer
          ctx.fillStyle = '#071119';
          ctx.fillRect(x, y, TILE, TILE);
          if ((r + c) % 3 === 0) {
            ctx.strokeStyle = 'rgba(212, 166, 86, 0.08)';
            ctx.lineWidth = 1;
            const wave = Math.sin(now * 0.003 + c) * 4;
            ctx.beginPath();
            ctx.moveTo(x + 12, y + 32 + wave);
            ctx.lineTo(x + 48, y + 32 + wave);
            ctx.stroke();
          }
        } else if (t === 1) {
          // Rain-slicked Renaissance palazzo paving
          ctx.fillStyle = (r + c) % 2 === 0 ? '#151113' : '#181316';
          ctx.fillRect(x, y, TILE, TILE);
          ctx.strokeStyle = 'rgba(212, 166, 86, 0.05)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y, TILE, TILE);
        } else if (t === 2) {
          // Carved stone wall with gilded cornice bevel
          ctx.fillStyle = '#251c1f';
          ctx.fillRect(x, y, TILE, TILE);
          ctx.fillStyle = '#34282b';
          ctx.fillRect(x + 5, y + 5, TILE - 10, TILE - 14);
          ctx.strokeStyle = '#100b0d';
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, TILE, TILE);
        }
      }
    }

    // Warm torchlight pools
    for (const tr of torches) {
      const flick = 54 + Math.sin(now * 0.012 + tr.x) * 5;
      const g = ctx.createRadialGradient(tr.x, tr.y, 4, tr.x, tr.y, flick);
      g.addColorStop(0, 'rgba(255, 186, 82, 0.28)');
      g.addColorStop(1, 'rgba(255, 140, 40, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(tr.x, tr.y, flick, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Escape Canal Gondola
    ctx.save();
    ctx.translate(gondola.x, gondola.y);
    ctx.strokeStyle = targetEliminated ? '#38c28d' : 'rgba(212, 166, 86, 0.4)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Venetian Gondola Hull
    ctx.fillStyle = targetEliminated ? '#38c28d' : '#8e7444';
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#090607';
    ctx.font = '700 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GONDOLA', 0, 3);
    ctx.restore();

    // 3. Diplomatic Seal Desks (False-Flag Conspiracy Stations)
    for (const d of desks) {
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.strokeStyle = d.used ? '#554940' : '#f03e57';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 36, 0, Math.PI * 2);
      ctx.stroke();

      if (!d.used && d.progress > 0) {
        ctx.strokeStyle = '#f5d68e';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, 41, -Math.PI / 2, -Math.PI / 2 + d.progress * Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = d.used ? '#292123' : '#5e3724';
      ctx.fillRect(-18, -12, 36, 24);
      // Parchment & Wax Seal on desk
      ctx.fillStyle = d.used ? '#7d7063' : '#efe1c4';
      ctx.fillRect(-10, -7, 20, 14);
      ctx.fillStyle = '#c42038';
      ctx.beginPath();
      ctx.arc(4, 2, 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f5d68e';
      ctx.font = '700 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(d.used ? 'FORGED' : 'SEAL DESK', 0, -20);
      ctx.restore();
    }

    // 4. Imperial Treasury Coffers & Black-Powder Kegs
    for (const c of coffers) {
      ctx.fillStyle = c.looted ? '#241d1e' : '#d4a656';
      ctx.fillRect(c.x - 13, c.y - 10, 26, 20);
      ctx.strokeStyle = '#090607';
      ctx.strokeRect(c.x - 13, c.y - 10, 26, 20);
    }

    for (const k of kegs) {
      ctx.fillStyle = '#6e2c1b';
      ctx.beginPath();
      ctx.arc(k.x, k.y, k.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ff9233';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#ffd39b';
      ctx.font = '700 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('KEG', k.x, k.y + 3);
    }

    // 5. Rival Faction Guards & High Target Noble Boss
    for (const g of guards) {
      ctx.save();
      ctx.translate(g.x, g.y);

      if (g.windup > 0) {
        // Golden-crimson parry warning flash!
        ctx.strokeStyle = '#ffe17d';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, g.r + 9, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.rotate(g.angle);
      // Weapon shaft (Halberd / Arquebus / Royal Rapier)
      ctx.strokeStyle = g.isBoss ? '#f5d68e' : '#cfd6e0';
      ctx.lineWidth = g.ranged ? 4 : 2.5;
      ctx.beginPath();
      ctx.moveTo(4, 5);
      ctx.lineTo(g.r + 16, 5);
      ctx.stroke();

      // Faction Cloak & Morion Helmet
      ctx.fillStyle = g.isBoss ? '#9c1428' : (g.faction === 'A' ? '#cfa048' : '#b82239');
      ctx.beginPath();
      ctx.arc(0, 0, g.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = g.isBoss ? '#ffe299' : '#120c0e';
      ctx.lineWidth = g.isBoss ? 3 : 2;
      ctx.stroke();
      ctx.restore();

      // Nameplate / Health bar
      if (g.isBoss || g.hp < g.maxHp) {
        const bw = g.isBoss ? 52 : 30;
        ctx.fillStyle = 'rgba(0,0,0,0.75)';
        ctx.fillRect(g.x - bw / 2, g.y - g.r - 12, bw, 4);
        ctx.fillStyle = g.isBoss ? '#f5d68e' : '#f03e57';
        ctx.fillRect(g.x - bw / 2, g.y - g.r - 12, bw * (g.hp / g.maxHp), 4);
      }
      if (g.isBoss) {
        ctx.fillStyle = '#f5d68e';
        ctx.font = '700 10px "Cinzel", serif';
        ctx.textAlign = 'center';
        ctx.fillText(`👑 ${g.name}`, g.x, g.y - g.r - 17);
      }
    }

    // 6. Player Exiled Inquisitor
    ctx.save();
    ctx.translate(player.x, player.y);

    // Objective Compass Chevron
    let navTarget = gondola;
    if (!targetEliminated) {
      const boss = guards.find(g => g.isBoss);
      if (boss) navTarget = boss;
    }
    const navAng = Math.atan2(navTarget.y - player.y, navTarget.x - player.x);
    ctx.save();
    ctx.rotate(navAng);
    ctx.fillStyle = targetEliminated ? '#38c28d' : '#f5d68e';
    ctx.beginPath();
    ctx.moveTo(32, 0);
    ctx.lineTo(24, -5);
    ctx.lineTo(24, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Active Parry Guard Arc
    if (player.parryWindow > 0) {
      ctx.strokeStyle = '#ffe596';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, player.r + 10, player.angle - 1.1, player.angle + 1.1);
      ctx.stroke();
    }

    ctx.rotate(player.angle);
    // Toledo Rapier Blade
    ctx.strokeStyle = player.riposteTimer > 0 ? '#ffe17d' : '#eef4fc';
    ctx.lineWidth = player.riposteTimer > 0 ? 3.5 : 2.2;
    ctx.beginPath();
    ctx.moveTo(8, 5);
    ctx.lineTo(32, 5);
    ctx.stroke();

    // Dark Inquisitor Cloak & Wide-Brimmed Hat
    ctx.fillStyle = '#1b1417';
    ctx.beginPath();
    ctx.arc(0, 0, player.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = player.riposteTimer > 0 ? '#ffe17d' : '#d4a656';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();

    // 7. Sword Slash Arcs, Lead Balls & Billowing Black-Powder Gunsmoke
    for (const s of slashArcs) {
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 34, s.angle - 0.85, s.angle + 0.85);
      ctx.stroke();
    }

    for (const b of bullets) {
      ctx.fillStyle = b.faction === 'PLAYER' ? '#ffe08a' : '#ff6b7f';
      ctx.beginPath();
      ctx.arc(b.x, b.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const sm of smokeClouds) {
      const alpha = Math.min(0.56, (sm.life / sm.maxLife) * 0.65);
      const sg = ctx.createRadialGradient(sm.x, sm.y, 10, sm.x, sm.y, sm.r);
      sg.addColorStop(0, `rgba(218, 214, 208, ${alpha})`);
      sg.addColorStop(1, 'rgba(180, 175, 170, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    for (const f of floatTexts) {
      ctx.globalAlpha = Math.min(1, f.life);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;

    ctx.restore();

    // Screen-space Renaissance Night Rain & Chiaroscuro Vignette
    ctx.strokeStyle = 'rgba(220, 226, 240, 0.11)';
    ctx.lineWidth = 1;
    for (const rn of rainOverlay) {
      rn.y += 9;
      rn.x -= 2;
      if (rn.y > viewH) { rn.y = -20; rn.x = Math.random() * viewW; }
      if (rn.x < 0) rn.x = viewW;
      ctx.beginPath();
      ctx.moveTo(rn.x, rn.y);
      ctx.lineTo(rn.x - 3, rn.y + rn.len);
      ctx.stroke();
    }
  }

  // ---------------- Mission Finish & Debrief ----------------
  function finishMission(success, summary) {
    ended = true;
    if (success) {
      const prev = Number(localStorage.getItem('regicide_career_ducats') || 0);
      localStorage.setItem('regicide_career_ducats', String(prev + Math.round(player.ducats)));
      if (typeof window.refreshCareerDucatsUI === 'function') window.refreshCareerDucatsUI();
      if (window.regicideAudio) window.regicideAudio.playGoldCoins();
    }

    debriefBadge.textContent = success ? 'WRIT FULFILLED' : 'INQUISITOR FALLEN';
    debriefTitle.textContent = success ? 'SUCCESSION SHIFTED' : 'SLAIN IN VALENGRAD';
    debriefSummary.textContent = summary;
    debriefDucats.textContent = success ? ('⚜ ' + Math.round(player.ducats).toLocaleString('en-US')) : '⚜ 0';
    debriefParries.textContent = String(parriesLanded);
    debriefFactionKills.textContent = String(factionWarKills);
    debriefCoffers.textContent = `${coffersLooted} / ${coffers.length}`;

    const nextIdx = (contractIdx + 1) % CONTRACTS.length;
    debriefNextBtn.textContent = `Next Writ: ${CONTRACTS[nextIdx].name} →`;
    debriefModal.hidden = false;
  }

  function gameLoop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    updateGame(dt);
    renderGame(now);
    requestAnimationFrame(gameLoop);
  }

  window.launchRegicideGame = (districtIdx = 0) => {
    overlay.hidden = false;
    document.body.classList.add('modal-lock');
    if (typeof window.setRegicideSitePaused === 'function') window.setRegicideSitePaused(true);

    resizeGameCanvas();
    loadContract(districtIdx);

    if (window.regicideAudio) {
      window.regicideAudio.init();
      window.regicideAudio.startRainAmbience();
    }

    if (!running) {
      running = true;
      lastTime = performance.now();
      requestAnimationFrame(gameLoop);
    }
  };

  function closeGame() {
    running = false;
    overlay.hidden = true;
    document.body.classList.remove('modal-lock');
    if (typeof window.setRegicideSitePaused === 'function') window.setRegicideSitePaused(false);
    if (window.regicideAudio) window.regicideAudio.stopRainAmbience();
  }

  // ---------------- Input Bindings ----------------
  window.addEventListener('keydown', e => {
    if (!running) return;
    keys[e.code] = true;

    if (e.code === 'KeyQ') {
      e.preventDefault();
      performParry();
    } else if (e.code === 'KeyE') {
      e.preventDefault();
      fireFlintlock();
    } else if (e.code === 'Space') {
      e.preventDefault();
      performDodge();
    } else if (e.code === 'Escape') {
      closeGame();
    }
  });

  window.addEventListener('keyup', e => {
    keys[e.code] = false;
  });

  canvas.addEventListener('mousemove', e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  canvas.addEventListener('mousedown', e => {
    if (ended) return;
    if (e.button === 0) performRapierStrike();
    else if (e.button === 2) performParry();
  });

  canvas.addEventListener('contextmenu', e => e.preventDefault());

  document.getElementById('gameExitBtn').addEventListener('click', closeGame);
  document.getElementById('gameRestartBtn').addEventListener('click', () => loadContract(contractIdx));
  document.getElementById('gameMuteBtn').addEventListener('click', () => {
    if (window.regicideAudio) {
      const m = window.regicideAudio.toggleMute();
      const txt = m ? 'SFX: OFF' : 'SFX: ON';
      document.getElementById('gameMuteBtn').textContent = txt;
      const gBtn = document.getElementById('globalMuteBtn');
      if (gBtn) gBtn.textContent = txt;
    }
  });

  debriefNextBtn.addEventListener('click', () => loadContract((contractIdx + 1) % CONTRACTS.length));
  document.getElementById('debriefRetryBtn').addEventListener('click', () => loadContract(contractIdx));
  document.getElementById('debriefExitBtn').addEventListener('click', closeGame);

  // Mobile Touch Controls
  const moveZone = document.getElementById('touchMoveZone');
  const moveKnob = document.getElementById('touchMoveKnob');
  if (moveZone && moveKnob) {
    const updateStick = (touch) => {
      const rect = moveZone.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const maxR = rect.width * 0.38;
      let dx = touch.clientX - cx;
      let dy = touch.clientY - cy;
      const d = Math.hypot(dx, dy);
      if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
      moveKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      touchInput.moveX = dx / maxR;
      touchInput.moveY = dy / maxR;
    };
    const resetStick = () => {
      moveKnob.style.transform = 'translate(-50%, -50%)';
      touchInput.moveX = 0;
      touchInput.moveY = 0;
    };
    moveZone.addEventListener('touchstart', e => { e.preventDefault(); updateStick(e.touches[0]); }, { passive: false });
    moveZone.addEventListener('touchmove', e => { e.preventDefault(); updateStick(e.touches[0]); }, { passive: false });
    moveZone.addEventListener('touchend', resetStick);
    moveZone.addEventListener('touchcancel', resetStick);
  }

  document.getElementById('touchStrikeBtn').addEventListener('click', performRapierStrike);
  document.getElementById('touchParryBtn').addEventListener('click', performParry);
  document.getElementById('touchPistolBtn').addEventListener('click', fireFlintlock);

  const conspireBtn = document.getElementById('touchConspireBtn');
  conspireBtn.addEventListener('touchstart', e => { e.preventDefault(); touchInput.using = true; }, { passive: false });
  conspireBtn.addEventListener('touchend', () => { touchInput.using = false; });
  conspireBtn.addEventListener('mousedown', () => { touchInput.using = true; });
  conspireBtn.addEventListener('mouseup', () => { touchInput.using = false; });
})();
