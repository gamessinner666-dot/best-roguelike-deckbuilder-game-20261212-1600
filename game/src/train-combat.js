// LAST LOCOMOTIVE — 3-Car Spatial Combat Engine (Dash, Shove Collisions, Boiler Redline, Juice).

import { applyBoilerDelta, BOILER_BLOWOUT_DAMAGE, computeCardDamage } from './boiler.js';
import { rollEnemyIntent, spawnEncounter } from './enemies.js';
import { getRewardPool, makeCardInstance } from './cards.js';
import { RELIC_DEFS } from './relics.js';

export const CAR_NAMES = ['CAR 1 · ENGINE', 'CAR 2 · BAGGAGE', 'CAR 3 · CABOOSE'];
export const CAR_BOUNDS = [
  { index: 0, left: 140, right: 436, center: 288, name: 'CAR 1 · ENGINE' },
  { index: 1, left: 464, right: 816, center: 640, name: 'CAR 2 · BAGGAGE' },
  { index: 2, left: 844, right: 1208, center: 1026, name: 'CAR 3 · CABOOSE' },
];

export function computeActorPositions(heroCar, enemies) {
  const pos = new Map();
  const living = enemies.filter((e) => e.alive);
  const byCar = [[], [], []];
  for (const e of living) byCar[e.car].push(e);

  // Hero X
  const heroCarBounds = CAR_BOUNDS[heroCar];
  if (byCar[heroCar].length === 0) {
    pos.set('hero', heroCarBounds.center);
  } else {
    pos.set('hero', heroCarBounds.left + 76);
  }

  // Enemies X — strictly >= 156px apart so intent badges never collide
  for (let c = 0; c < 3; c++) {
    const list = byCar[c];
    const bounds = CAR_BOUNDS[c];
    const hasHero = heroCar === c;
    if (list.length === 1) {
      if (hasHero) {
        pos.set(list[0].uid, bounds.right - 82);
      } else if (list[0].isBoss) {
        pos.set(list[0].uid, 1020);
      } else {
        pos.set(list[0].uid, bounds.center);
      }
    } else if (list.length === 2) {
      if (c === 2 && !hasHero) {
        pos.set(list[0].uid, 934);
        pos.set(list[1].uid, 1094);
      } else {
        const start = hasHero ? bounds.left + 178 : bounds.left + 88;
        pos.set(list[0].uid, start);
        pos.set(list[1].uid, Math.min(bounds.right - 66, start + 158));
      }
    } else if (list.length >= 3) {
      const step = (bounds.right - bounds.left - 120) / Math.max(1, list.length - 1);
      list.forEach((e, idx) => pos.set(e.uid, Math.round(bounds.left + 60 + idx * step)));
    }
  }
  return pos;
}

export function startCombatState(run, encounterKind, rng) {
  const enemies = spawnEncounter(run.act, encounterKind, rng);
  const startPsi = Math.min(95, (run.crew.startPsi ?? 25) + (run.relics.includes('brass_firebox') ? 20 : 0));
  const combat = {
    encounterKind,
    turn: 1,
    heroCar: 0,
    heroBlock: run.relics.includes('cast_iron_bell') ? 5 : 0,
    heroPlating: 0,
    heroLunge: 0,
    heroHurt: 0,
    energy: 3 + (run.relics.includes('conductor_watch') ? 1 : 0),
    maxEnergy: 3,
    psi: startPsi,
    relics: run.relics,
    powers: {},
    cardsPlayedThisTurn: 0,
    dashedThisTurn: false,
    sightUsedThisTurn: false,
    drawPile: rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    enemies,
    selectedCardIdx: -1,
    hoveredCardIdx: -1,
    selectedEnemyUid: enemies[0]?.uid ?? null,
    popups: [],
    particles: [],
    shake: 0,
    hitStop: 0,
    log: [],
    outcome: null, // 'victory' | 'defeat'
  };

  if (run.relics.includes('cinder_lamp')) {
    for (const e of combat.enemies) e.scald += 2;
  }

  for (const e of combat.enemies) {
    rollEnemyIntent(e, combat.heroCar);
  }

  const startDraw = 5 + (run.relics.includes('telegraph_key') ? 1 : 0);
  drawCards(combat, startDraw, rng);
  return combat;
}

export function drawCards(combat, count, rng) {
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= 8) break;
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) break;
      combat.drawPile = rng.shuffle(combat.discardPile);
      combat.discardPile = [];
    }
    const next = combat.drawPile.pop();
    if (next) combat.hand.push(next);
  }
}

export function spawnPopup(combat, x, y, text, color = '#FFF5DC', scale = 1) {
  combat.popups.push({ x, y, vy: -52, text, color, scale, life: 1.1, maxLife: 1.1 });
}

export function spawnParticles(combat, x, y, color, count = 12, speed = 120) {
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
    const sp = speed * (0.45 + Math.random() * 0.8);
    combat.particles.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 35,
      r: 2.5 + Math.random() * 4.5,
      color,
      life: 0.45 + Math.random() * 0.35,
      maxLife: 0.8,
    });
  }
}

export function getHazardousCars(combat) {
  const haz = new Set();
  for (const e of combat.enemies) {
    if (!e.alive || !e.intent) continue;
    if (e.intent.kind === 'car_blast' || e.intent.kind === 'boss_barrage') {
      if (typeof e.intent.targetCar === 'number') haz.add(e.intent.targetCar);
    }
  }
  return haz;
}

export function getIncomingHeroDamage(combat) {
  let total = 0;
  for (const e of combat.enemies) {
    if (!e.alive || !e.intent) continue;
    const mult = e.soot > 0 ? 0.75 : 1;
    const it = e.intent;
    if (it.kind === 'attack' || it.kind === 'block_attack' || it.kind === 'stoke_attack') {
      total += Math.round(it.val * mult) * (it.hits ?? 1);
    } else if (it.kind === 'car_blast') {
      if (it.targetCar === combat.heroCar) total += Math.round(it.val * mult);
    } else if (it.kind === 'boss_barrage') {
      total += Math.round(it.val * mult) * (it.hits ?? 1);
      if (it.targetCar === combat.heroCar) total += Math.round((it.blastVal ?? 14) * mult);
    }
  }
  return total;
}

function chooseSafeCar(combat, mode) {
  const haz = getHazardousCars(combat);
  const cyclic = [(combat.heroCar + 1) % 3, (combat.heroCar + 2) % 3];
  const safe = cyclic.filter((c) => !haz.has(c));
  if (safe.length > 0) return safe[0];
  return cyclic[0];
}

function dealDamageToEnemy(combat, enemy, amount, positions, audio) {
  if (!enemy.alive || amount <= 0) return;
  let dmg = amount;
  if (enemy.block > 0) {
    const absorbed = Math.min(enemy.block, dmg);
    enemy.block -= absorbed;
    dmg -= absorbed;
  }
  enemy.hp = Math.max(0, enemy.hp - dmg);
  enemy.hurtFlash = 0.25;
  const ex = positions.get(enemy.uid) ?? CAR_BOUNDS[enemy.car].center;
  spawnPopup(combat, ex, 285, `-${amount}!`, '#FFE08A', amount >= 16 ? 1.3 : 1.05);
  spawnParticles(combat, ex, 330, '#E8733A', amount >= 16 ? 18 : 10, 145);
  if (audio) audio.playHit(amount >= 15);
  if (enemy.hp <= 0) {
    enemy.alive = false;
    spawnParticles(combat, ex, 340, '#F5E6C8', 22, 175);
  }
}

function shoveEnemy(combat, enemy, dir, positions, audio) {
  if (!enemy.alive || !dir) return;
  const step = dir > 0 ? 1 : -1;
  const steps = Math.abs(dir);
  const bonus = (combat.relics.includes('coupling_pin') ? 4 : 0) + (combat.powers.shoveBonus ?? 0);
  const collisionDmg = 6 + bonus;
  for (let s = 0; s < steps; s++) {
    if (!enemy.alive) break;
    const nextCar = enemy.car + step;
    if (nextCar < 0 || nextCar > 2) {
      // Slammed into locomotive bulkhead or caboose rail!
      dealDamageToEnemy(combat, enemy, collisionDmg, positions, audio);
      const ex = positions.get(enemy.uid) ?? CAR_BOUNDS[enemy.car].center;
      spawnPopup(combat, ex, 250, 'RAIL SLAM!', '#F2AE57', 1.1);
      combat.shake = Math.max(combat.shake, 9);
      break;
    }
    const occupant = combat.enemies.find((other) => other.alive && other.uid !== enemy.uid && other.car === nextCar);
    enemy.car = nextCar;
    if (occupant) {
      // Collision into another raider!
      dealDamageToEnemy(combat, enemy, collisionDmg, positions, audio);
      dealDamageToEnemy(combat, occupant, collisionDmg, positions, audio);
      const ox = CAR_BOUNDS[nextCar].center;
      spawnPopup(combat, ox, 246, 'COLLISION!', '#F2AE57', 1.15);
      combat.shake = Math.max(combat.shake, 10);
    }
  }
}

export function canPlayCard(combat, card) {
  if (!card || combat.outcome) return false;
  if (card.cost > combat.energy) return false;
  if (card.psi < 0 && combat.psi < Math.abs(card.psi)) return false;
  return true;
}

export function playCardFromHand(run, combat, handIdx, targetUid, rng, audio) {
  const card = combat.hand[handIdx];
  if (!canPlayCard(combat, card)) return false;

  const positions = computeActorPositions(combat.heroCar, combat.enemies);
  const living = combat.enemies.filter((e) => e.alive);
  let target = living.find((e) => e.uid === targetUid) ?? living[0] ?? null;

  combat.energy -= card.cost;
  combat.hand.splice(handIdx, 1);
  combat.selectedCardIdx = -1;
  combat.cardsPlayedThisTurn += 1;
  combat.heroLunge = 0.22;

  // Card Mastery ("Tempered"): playing a card 3 times permanently tempers it (+2 dmg or +2 block)!
  card.playCount = (card.playCount ?? 0) + 1;
  if (!card.tempered && card.playCount >= 3) {
    card.tempered = true;
    if (card.damage) card.damage += 2;
    if (card.block) card.block += 2;
    const masterRef = run.deck.find((c) => c.uid === card.uid);
    if (masterRef && !masterRef.tempered) {
      masterRef.tempered = true;
      if (masterRef.damage) masterRef.damage += 2;
      if (masterRef.block) masterRef.block += 2;
    }
    spawnPopup(combat, positions.get('hero') ?? CAR_BOUNDS[combat.heroCar].center, 224, '★ TEMPERED!', '#FFE08A', 1.15);
  }

  const heroX = positions.get('hero') ?? CAR_BOUNDS[combat.heroCar].center;

  // Car shift / Dash
  if (card.shiftCar) {
    combat.heroCar = chooseSafeCar(combat, card.shiftCar);
    combat.dashedThisTurn = true;
    combat.sightUsedThisTurn = false;
    const nx = CAR_BOUNDS[combat.heroCar].center;
    spawnPopup(combat, nx, 270, 'DASH!', '#7CC4D4', 1.1);
    spawnParticles(combat, nx, 370, '#F4EBD6', 14, 120);
    if (audio) audio.playSteam();
  }

  // Block & Plating
  if (card.block) {
    combat.heroBlock += card.block;
    spawnPopup(combat, heroX, 275, `+${card.block} BLOCK`, '#6CD1C4', 1.0);
    if (audio) audio.playBlock();
  }
  if (card.plating) {
    combat.heroPlating += card.plating;
  }

  // Energy
  if (card.energy) {
    combat.energy += card.energy;
    spawnPopup(combat, heroX, 248, `+${card.energy} STEAM`, '#F5C45E', 1.05);
  }

  // Power
  if (card.powerKey) {
    combat.powers[card.powerKey] = (combat.powers[card.powerKey] ?? 0) + (card.powerVal ?? 1);
    spawnPopup(combat, heroX, 245, card.displayName.toUpperCase(), '#F5C45E', 1.1);
    if (audio) audio.playBell();
  }

  // Attacks & Debuffs
  const hits = card.hits ?? 1;
  if (card.damage || card.scald || card.rattled || card.soot || card.shove || card.shoveAll) {
    let targets = [];
    if (card.target === 'all') {
      targets = living.slice();
    } else if (card.target === 'car' && target) {
      targets = living.filter((e) => e.car === target.car);
    } else if (target) {
      targets = [target];
    }

    for (const foe of targets) {
      if (card.damage) {
        const dmg = computeCardDamage(card, combat, foe);
        for (let h = 0; h < hits; h++) {
          dealDamageToEnemy(combat, foe, dmg, positions, audio);
        }
        if (card.consumeScaldMult) foe.scald = 0;
        combat.shake = Math.max(combat.shake, dmg >= 14 ? 8 : 4);
        combat.hitStop = dmg >= 14 ? 0.05 : 0.025;
      }
      if (card.scald && foe.alive) foe.scald += card.scald;
      if (card.rattled && foe.alive) foe.rattled += card.rattled;
      if (card.soot && foe.alive) foe.soot += card.soot;
      if (card.shove && foe.alive) shoveEnemy(combat, foe, card.shove, positions, audio);
      if (card.shoveAll && foe.alive) shoveEnemy(combat, foe, card.shoveAll, positions, audio);
    }
    if (card.damage && combat.dashedThisTurn && combat.relics.includes('brass_sight')) {
      combat.sightUsedThisTurn = true;
    }
  }

  if (card.scaldAll) {
    for (const foe of combat.enemies) {
      if (foe.alive) foe.scald += card.scaldAll;
    }
  }

  // Boiler PSI delta + Blowout check
  const psiGain = (card.psi ?? 0) + (combat.relics.includes('oiled_piston') && combat.cardsPlayedThisTurn % 3 === 0 ? 12 : 0);
  if (psiGain !== 0) {
    applyBoilerDelta(combat, psiGain, () => {
      // BOILER BLOWOUT!
      const blowDmg = BOILER_BLOWOUT_DAMAGE + (combat.powers.blowoutBonus ?? 0) + (combat.relics.includes('pressure_drum') ? 8 : 0);
      const allCars = combat.relics.includes('pressure_drum');
      spawnPopup(combat, 260, 220, 'BOILER BLOWOUT!', '#FF6A3D', 1.45);
      spawnParticles(combat, 140, 320, '#F5E6C8', 32, 220);
      combat.shake = 12;
      if (combat.powers.blowoutBonus) combat.heroBlock += 8;
      if (audio) audio.playWhistle();
      for (const foe of combat.enemies) {
        if (foe.alive && (allCars || foe.car <= 1)) {
          dealDamageToEnemy(combat, foe, blowDmg, positions, audio);
        }
      }
    });
  }

  // Draw
  if (card.draw) drawCards(combat, card.draw, rng);

  // Move card to exhaust or discard
  if (card.exhaust || card.type === 'power') {
    combat.exhaustPile.push(card);
  } else {
    combat.discardPile.push(card);
  }

  // Check victory
  if (combat.enemies.every((e) => !e.alive)) {
    combat.outcome = 'victory';
    if (combat.relics.includes('canyon_compass')) {
      run.hp = Math.min(run.maxHp, run.hp + 6);
    }
    if (audio) audio.playVictory();
  } else {
    const aliveFirst = combat.enemies.find((e) => e.alive);
    if (!combat.enemies.some((e) => e.alive && e.uid === combat.selectedEnemyUid)) {
      combat.selectedEnemyUid = aliveFirst?.uid ?? null;
    }
  }
  return true;
}

export function endPlayerTurn(run, combat, rng, audio) {
  if (combat.outcome) return;
  if (audio) audio.playWhistle();

  // Discard remaining hand
  while (combat.hand.length > 0) combat.discardPile.push(combat.hand.pop());

  const positions = computeActorPositions(combat.heroCar, combat.enemies);
  const heroX = positions.get('hero') ?? CAR_BOUNDS[combat.heroCar].center;

  // Enemies act
  for (const foe of combat.enemies) {
    if (!foe.alive) continue;
    foe.block = 0;

    // Scald tick
    if (foe.scald > 0) {
      dealDamageToEnemy(combat, foe, foe.scald, positions, audio);
      foe.scald = Math.max(0, foe.scald - 1);
      if (!foe.alive) continue;
    }

    const it = foe.intent;
    const mult = foe.soot > 0 ? 0.75 : 1;
    foe.lunge = 0.25;

    const strikeHero = (rawDmg) => {
      let dmg = Math.round(rawDmg * mult);
      if (combat.heroBlock > 0) {
        const blk = Math.min(combat.heroBlock, dmg);
        combat.heroBlock -= blk;
        dmg -= blk;
      }
      if (dmg > 0) {
        run.hp = Math.max(0, run.hp - dmg);
        combat.heroHurt = 0.3;
        combat.shake = Math.max(combat.shake, 9);
        spawnPopup(combat, heroX, 275, `-${dmg}`, '#FF5940', 1.25);
        spawnParticles(combat, heroX, 340, '#C43A2B', 14, 140);
        if (audio) audio.playHit(true);
      } else {
        spawnPopup(combat, heroX, 275, 'BLOCKED!', '#6CD1C4', 1.0);
        if (audio) audio.playBlock();
      }
    };

    if (it.kind === 'attack') {
      for (let h = 0; h < (it.hits ?? 1); h++) strikeHero(it.val);
      if (it.scald) combat.psi = Math.min(95, combat.psi + 8);
    } else if (it.kind === 'block') {
      foe.block += it.val;
    } else if (it.kind === 'block_attack') {
      foe.block += it.block ?? 8;
      strikeHero(it.val);
    } else if (it.kind === 'stoke_attack') {
      strikeHero(it.val);
      combat.psi = Math.min(95, combat.psi + (it.psiDelta ?? 12));
    } else if (it.kind === 'car_blast') {
      const blastX = CAR_BOUNDS[it.targetCar].center;
      spawnParticles(combat, blastX, 360, '#E8733A', 24, 190);
      if (it.targetCar === combat.heroCar) {
        strikeHero(it.val);
      } else {
        spawnPopup(combat, blastX, 285, 'DODGED!', '#F5E6C8', 1.15);
      }
    } else if (it.kind === 'boss_barrage') {
      for (let h = 0; h < (it.hits ?? 1); h++) strikeHero(it.val);
      const blastX = CAR_BOUNDS[it.targetCar].center;
      spawnParticles(combat, blastX, 360, '#E8733A', 22, 180);
      if (it.targetCar === combat.heroCar) strikeHero(it.blastVal ?? 14);
      else spawnPopup(combat, blastX, 285, 'CAR DODGED!', '#F5E6C8', 1.1);
    }

    if (foe.rattled > 0) foe.rattled--;
    if (foe.soot > 0) foe.soot--;
  }

  if (run.hp <= 0) {
    combat.outcome = 'defeat';
    return;
  }
  if (combat.enemies.every((e) => !e.alive)) {
    combat.outcome = 'victory';
    if (combat.relics.includes('canyon_compass')) {
      run.hp = Math.min(run.maxHp, run.hp + 6);
    }
    if (audio) audio.playVictory();
    return;
  }

  // Next Player Turn
  combat.turn += 1;
  combat.energy = combat.maxEnergy;
  combat.heroBlock = Math.min(combat.heroBlock, combat.heroPlating) + (combat.powers.turnBlock ?? 0);
  combat.cardsPlayedThisTurn = 0;
  combat.dashedThisTurn = false;
  combat.sightUsedThisTurn = false;
  if (combat.powers.turnPsi) {
    combat.psi = Math.min(95, combat.psi + combat.powers.turnPsi);
  }
  for (const foe of combat.enemies) {
    if (foe.alive) rollEnemyIntent(foe, combat.heroCar);
  }
  drawCards(combat, 5 + (combat.powers.extraDraw ?? 0), rng);
}

export function rollCombatRewards(run, encounterKind, rng) {
  const baseGold = encounterKind === 'boss' ? 85 : encounterKind === 'elite' ? 52 : 34;
  const gold = baseGold + rng.int(0, 14) + (run.relics.includes('gold_spike') ? 15 : 0);

  const pool = getRewardPool();
  const rarePool = getRewardPool('rare');
  const picks = [];
  const used = new Set();
  for (let i = 0; i < 3; i++) {
    const src = (i === 1 && (encounterKind === 'elite' || encounterKind === 'boss')) ? rarePool : pool;
    let cardDef = rng.pick(src);
    let guard = 0;
    while (used.has(cardDef.id) && guard++ < 25) cardDef = rng.pick(pool);
    used.add(cardDef.id);
    picks.push(makeCardInstance(cardDef.id, false));
  }

  let relic = null;
  if (encounterKind === 'elite' || encounterKind === 'boss') {
    const unowned = RELIC_DEFS.filter((r) => !run.relics.includes(r.id));
    if (unowned.length > 0) relic = rng.pick(unowned);
  }

  return { gold, cards: picks, relic, claimedRelic: false, claimedGold: false };
}
