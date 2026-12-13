// LAST LOCOMOTIVE — Main game loop, run state machine, pointer & keyboard input controller.
// Imports signature gameplay & visual modules first for a clean dossier source outline.

import { isBoilerRedline } from './boiler.js';
import { CREWS, getRewardPool, makeCardInstance, upgradeCardInstance } from './cards.js';
import { createAudio } from './audio.js';
import { CANVAS_H, CANVAS_W, drawTopHud, renderCombatScene, renderMapScene, renderModalScene, renderRewardScene } from './lithograph-renderer.js';
import { advanceMapNode, generateRailwayMap } from './railway-map.js';
import { EVENT_DEFS, RELIC_DEFS } from './relics.js';
import { createRng } from './rng.js';
import { applyDeterministicShot } from './shots.js';
import { canPlayCard, endPlayerTurn, playCardFromHand, rollCombatRewards, startCombatState } from './train-combat.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const audio = createAudio();

const params = new URLSearchParams(window.location.search);
const shotParam = params.get('shot');
const seedParam = Number(params.get('seed') ?? 7) || 7;

let rng = createRng(seedParam);
let hitZones = [];
let animTime = 1.8;

const run = {
  mode: 'title', // title | map | combat | reward | rest | shop | event | deck | help | run_end
  prevMode: 'combat',
  crews: CREWS,
  selectedCrewIdx: 0,
  crew: CREWS[0],
  act: 1,
  hp: CREWS[0].maxHp,
  maxHp: CREWS[0].maxHp,
  gold: 95,
  relics: [CREWS[0].relicId],
  deck: CREWS[0].deck.map((id) => makeCardInstance(id, false)),
  map: generateRailwayMap(1, rng),
  combat: null,
  reward: null,
  shop: null,
  activeEvent: null,
  hoveredMapNodeId: null,
  hoveredRewardIdx: -1,
  runWon: false,
  get muted() { return audio.muted; },
};

function startNewRun(crewIdx = run.selectedCrewIdx) {
  rng = createRng(seedParam + Math.floor(Math.random() * 9999));
  const crew = CREWS[crewIdx] ?? CREWS[0];
  run.crew = crew;
  run.act = 1;
  run.hp = crew.maxHp;
  run.maxHp = crew.maxHp;
  run.gold = 95;
  run.relics = [crew.relicId];
  run.deck = crew.deck.map((id) => makeCardInstance(id, false));
  run.map = generateRailwayMap(1, rng);
  run.combat = null;
  run.reward = null;
  run.runWon = false;
  // Enter first combat immediately so action starts fast!
  const firstNode = run.map.nodes.find((n) => n.col === 0);
  if (firstNode) enterMapNode(firstNode.id);
  else run.mode = 'map';
}

function enterMapNode(nodeId) {
  const node = advanceMapNode(run.map, nodeId);
  if (!node) return;
  audio.playBell();
  if (node.kind === 'combat' || node.kind === 'elite' || node.kind === 'boss') {
    run.combat = startCombatState(run, node.kind, rng);
    run.mode = 'combat';
  } else if (node.kind === 'rest') {
    run.mode = 'rest';
  } else if (node.kind === 'shop') {
    const pool = getRewardPool();
    const unowned = RELIC_DEFS.filter((r) => !run.relics.includes(r.id));
    run.shop = {
      cards: [0, 1, 2].map(() => {
        const def = rng.pick(pool);
        return { card: makeCardInstance(def.id, false), price: def.rarity === 'rare' ? 85 : def.rarity === 'uncommon' ? 60 : 45, sold: false };
      }),
      relic: unowned.length > 0 ? rng.pick(unowned) : null,
      relicPrice: 95,
      relicSold: false,
    };
    run.mode = 'shop';
  } else if (node.kind === 'event') {
    run.activeEvent = rng.pick(EVENT_DEFS);
    run.mode = 'event';
  }
}

function finishCombatOutcome() {
  const combat = run.combat;
  if (!combat || !combat.outcome) return;
  if (combat.outcome === 'defeat') {
    run.runWon = false;
    run.mode = 'run_end';
    return;
  }
  if (combat.encounterKind === 'boss') {
    if (run.act >= 3) {
      run.runWon = true;
      run.mode = 'run_end';
      return;
    }
    run.act += 1;
    run.hp = Math.min(run.maxHp, run.hp + 18);
    run.map = generateRailwayMap(run.act, rng);
  }
  run.reward = rollCombatRewards(run, combat.encounterKind, rng);
  run.gold += run.reward.gold;
  if (run.reward.relic && !run.relics.includes(run.reward.relic.id)) {
    run.relics.push(run.reward.relic.id);
  }
  run.hoveredRewardIdx = -1;
  run.mode = 'reward';
}

function toCanvasCoords(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * CANVAS_W,
    y: ((ev.clientY - rect.top) / rect.height) * CANVAS_H,
  };
}

function findZone(x, y) {
  for (let i = hitZones.length - 1; i >= 0; i--) {
    const z = hitZones[i];
    if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) return z;
  }
  return null;
}

canvas.addEventListener('mousemove', (ev) => {
  const { x, y } = toCanvasCoords(ev);
  const z = findZone(x, y);
  canvas.style.cursor = z ? 'pointer' : 'default';

  if (run.mode === 'combat' && run.combat) {
    const prev = run.combat.hoveredCardIdx;
    run.combat.hoveredCardIdx = z && z.kind === 'hand_card' ? z.index : -1;
    if (run.combat.hoveredCardIdx !== prev && run.combat.hoveredCardIdx >= 0) audio.playHover();
  } else if (run.mode === 'map') {
    run.hoveredMapNodeId = z && z.kind === 'map_node' ? z.nodeId : null;
  } else if (run.mode === 'reward') {
    run.hoveredRewardIdx = z && z.kind === 'reward_card' ? z.index : -1;
  }
});

canvas.addEventListener('click', (ev) => {
  const { x, y } = toCanvasCoords(ev);
  const z = findZone(x, y);
  if (!z) return;

  if (z.kind === 'hud_btn') {
    if (z.id === 'mute') { audio.toggleMute(); return; }
    if (z.id === 'deck' || z.id === 'help') {
      if (run.mode === z.id) run.mode = run.prevMode;
      else {
        if (run.mode !== 'deck' && run.mode !== 'help') run.prevMode = run.mode;
        run.mode = z.id;
      }
      return;
    }
    if (z.id === 'map' && run.mode !== 'title' && run.mode !== 'run_end') {
      if (run.mode === 'map' && run.combat && !run.combat.outcome) run.mode = 'combat';
      else run.mode = 'map';
      return;
    }
  }

  if (z.kind === 'select_crew') { run.selectedCrewIdx = z.index; audio.playHover(); return; }
  if (z.kind === 'start_run' || z.kind === 'restart_run') { startNewRun(run.selectedCrewIdx); return; }
  if (z.kind === 'close_overlay') { run.mode = run.prevMode; return; }
  if (z.kind === 'close_stop') { run.mode = 'map'; return; }
  if (z.kind === 'map_node') {
    if (run.combat && !run.combat.outcome) { run.mode = 'combat'; return; }
    enterMapNode(z.nodeId);
    return;
  }

  if (z.kind === 'reward_card' && run.reward) {
    const picked = run.reward.cards[z.index];
    if (picked) run.deck.push(picked);
    audio.playBell();
    run.mode = 'map';
    return;
  }
  if (z.kind === 'reward_skip') {
    run.gold += 15;
    audio.playHover();
    run.mode = 'map';
    return;
  }

  if (z.kind === 'rest_heal') {
    run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.35));
    audio.playBell();
    run.mode = 'map';
    return;
  }
  if (z.kind === 'rest_upgrade') {
    const upgradable = run.deck.filter((c) => !c.upgraded);
    if (upgradable.length > 0) upgradeCardInstance(rng.pick(upgradable));
    audio.playBell();
    run.mode = 'map';
    return;
  }

  if (z.kind === 'shop_buy_card' && run.shop) {
    const item = run.shop.cards[z.index];
    if (item && !item.sold && run.gold >= item.price) {
      run.gold -= item.price;
      item.sold = true;
      run.deck.push(item.card);
      audio.playBell();
    }
    return;
  }
  if (z.kind === 'shop_buy_relic' && run.shop && run.shop.relic && !run.shop.relicSold) {
    if (run.gold >= run.shop.relicPrice) {
      run.gold -= run.shop.relicPrice;
      run.shop.relicSold = true;
      run.relics.push(run.shop.relic.id);
      audio.playBell();
    }
    return;
  }

  if (z.kind === 'event_choice' && run.activeEvent) {
    const eff = run.activeEvent.choices[z.index]?.effect;
    if (eff === 'relic_hp') {
      run.hp = Math.max(1, run.hp - 8);
      const un = RELIC_DEFS.filter((r) => !run.relics.includes(r.id));
      if (un.length) run.relics.push(rng.pick(un).id);
    } else if (eff === 'gold_45') run.gold += 45;
    else if (eff === 'gold_35') run.gold += 35;
    else if (eff === 'gold_50') run.gold += 50;
    else if (eff === 'maxhp_10') { run.maxHp += 10; run.hp += 10; }
    else if (eff === 'heal_22') run.hp = Math.min(run.maxHp, run.hp + 22);
    else if (eff === 'heal_12') run.hp = Math.min(run.maxHp, run.hp + 12);
    else if (eff === 'upgrade_one') {
      const up = run.deck.filter((c) => !c.upgraded);
      if (up.length) upgradeCardInstance(rng.pick(up));
    } else if (eff === 'rare_card') {
      run.hp = Math.max(1, run.hp - 6);
      run.deck.push(makeCardInstance(rng.pick(getRewardPool('rare')).id, false));
    }
    audio.playBell();
    run.mode = 'map';
    return;
  }

  if (run.mode === 'combat' && run.combat) {
    if (z.kind === 'end_turn') {
      endPlayerTurn(run, run.combat, rng, audio);
      if (run.combat.outcome) finishCombatOutcome();
      return;
    }
    if (z.kind === 'enemy') {
      run.combat.selectedEnemyUid = z.uid;
      if (run.combat.selectedCardIdx >= 0) {
        playCardFromHand(run, run.combat, run.combat.selectedCardIdx, z.uid, rng, audio);
        if (run.combat.outcome) finishCombatOutcome();
      }
      return;
    }
    if (z.kind === 'hand_card') {
      const card = run.combat.hand[z.index];
      if (!canPlayCard(run.combat, card)) return;
      playCardFromHand(run, run.combat, z.index, run.combat.selectedEnemyUid, rng, audio);
      if (run.combat.outcome) finishCombatOutcome();
    }
  }
});

window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (run.mode === 'title' && (k === 'enter' || k === ' ')) { startNewRun(run.selectedCrewIdx); return; }
  if (k === 'r' && run.mode === 'run_end') { startNewRun(run.selectedCrewIdx); return; }
  if (k === 'd') {
    if (run.mode === 'deck') run.mode = run.prevMode;
    else {
      if (run.mode !== 'deck' && run.mode !== 'help') run.prevMode = run.mode;
      run.mode = 'deck';
    }
    return;
  }
  if (k === 'h') {
    if (run.mode === 'help') run.mode = run.prevMode;
    else {
      if (run.mode !== 'deck' && run.mode !== 'help') run.prevMode = run.mode;
      run.mode = 'help';
    }
    return;
  }
  if (k === 'm' && run.mode !== 'title' && run.mode !== 'run_end') {
    if (run.mode === 'map' && run.combat && !run.combat.outcome) run.mode = 'combat';
    else run.mode = 'map';
    return;
  }
  if (k === 'escape' && (run.mode === 'deck' || run.mode === 'help')) { run.mode = run.prevMode; return; }
  if (run.mode === 'combat' && run.combat) {
    if (k >= '1' && k <= '9') {
      const idx = Number(k) - 1;
      if (idx < run.combat.hand.length && canPlayCard(run.combat, run.combat.hand[idx])) {
        playCardFromHand(run, run.combat, idx, run.combat.selectedEnemyUid, rng, audio);
        if (run.combat.outcome) finishCombatOutcome();
      }
    } else if (k === 'tab') {
      ev.preventDefault();
      const alive = run.combat.enemies.filter((e) => e.alive);
      if (alive.length > 0) {
        const cur = alive.findIndex((e) => e.uid === run.combat.selectedEnemyUid);
        run.combat.selectedEnemyUid = alive[(cur + 1) % alive.length].uid;
      }
    } else if (k === 'e' || k === ' ') {
      ev.preventDefault();
      endPlayerTurn(run, run.combat, rng, audio);
      if (run.combat.outcome) finishCombatOutcome();
    }
  }
});

function updateParticles(dt) {
  const combat = run.combat;
  if (!combat || shotParam) return;
  if (combat.hitStop > 0) { combat.hitStop = Math.max(0, combat.hitStop - dt); return; }
  combat.shake = Math.max(0, combat.shake - dt * 28);
  combat.heroLunge = Math.max(0, combat.heroLunge - dt * 1.4);
  combat.heroHurt = Math.max(0, combat.heroHurt - dt * 1.4);
  for (const e of combat.enemies) {
    e.hurtFlash = Math.max(0, e.hurtFlash - dt * 1.6);
    e.lunge = Math.max(0, e.lunge - dt * 1.4);
  }
  for (let i = combat.popups.length - 1; i >= 0; i--) {
    const p = combat.popups[i];
    p.y += p.vy * dt;
    p.vy *= 0.94;
    p.life -= dt;
    if (p.life <= 0) combat.popups.splice(i, 1);
  }
  for (let i = combat.particles.length - 1; i >= 0; i--) {
    const p = combat.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 240 * dt;
    p.life -= dt;
    if (p.life <= 0) combat.particles.splice(i, 1);
  }
}

function renderFrame(dt) {
  if (!shotParam) animTime += dt;
  updateParticles(dt);

  hitZones = [];
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

  if (run.mode === 'combat' && run.combat) {
    renderCombatScene(ctx, run, animTime, hitZones);
    drawTopHud(ctx, run, hitZones);
  } else if (run.mode === 'map') {
    renderMapScene(ctx, run, animTime, hitZones);
    drawTopHud(ctx, run, hitZones);
  } else if (run.mode === 'reward') {
    renderRewardScene(ctx, run, animTime, hitZones);
    drawTopHud(ctx, run, hitZones);
  } else {
    renderModalScene(ctx, run, animTime, hitZones);
    if (run.mode !== 'title') drawTopHud(ctx, run, hitZones);
  }
}

if (shotParam) {
  applyDeterministicShot(run, shotParam, seedParam);
  renderFrame(0);
} else {
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    renderFrame(dt);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

// Export state hook for automated inspection
window.__LAST_LOCOMOTIVE__ = { run, isBoilerRedline };
