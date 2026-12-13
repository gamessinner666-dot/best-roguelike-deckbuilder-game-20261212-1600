// LAST LOCOMOTIVE — Deterministic ?shot= scenes for 4-screenshot dossier contact sheet.
// Uses real game entities, real card/combat math, and exact non-overlapping framing.

import { makeCardInstance } from './cards.js';
import { ENEMY_DEFS } from './enemies.js';
import { advanceMapNode, generateRailwayMap } from './railway-map.js';
import { RELIC_MAP } from './relics.js';
import { createRng } from './rng.js';
import { spawnParticles, spawnPopup, startCombatState } from './train-combat.js';

export function applyDeterministicShot(run, shotName, seed = 7) {
  const rng = createRng(seed);
  run.hp = 58;
  run.maxHp = 74;
  run.gold = 148;
  run.act = 1;
  run.relics = ['brass_firebox', 'coupling_pin', 'cast_iron_bell', 'safety_valve', 'canyon_compass'];
  run.deck = [
    ...run.deck,
    makeCardInstance('coal_shove', true),
    makeCardInstance('redline_cleave', false),
    makeCardInstance('boiler_bulkhead', false),
    makeCardInstance('grapple_vault', false),
    makeCardInstance('overclocked_pistons', false),
    makeCardInstance('conductors_whistle', false),
  ];
  run.map = generateRailwayMap(1, rng);

  // Advance 2 cleared stations so the map shows real progress
  const col0 = run.map.nodes.find((n) => n.col === 0);
  if (col0) advanceMapNode(run.map, col0.id);
  const col1 = run.map.nodes.find((n) => n.id === run.map.availableIds[0]);
  if (col1) advanceMapNode(run.map, col1.id);

  if (shotName === 'map') {
    run.mode = 'map';
    run.hoveredMapNodeId = run.map.availableIds[0] ?? null;
    return;
  }

  if (shotName === 'cover') {
    run.mode = 'combat';
    const combat = startCombatState(run, 'normal', rng);
    combat.turn = 3;
    combat.heroCar = 0;
    combat.heroBlock = 12;
    combat.energy = 3;
    combat.psi = 72; // REDLINE (+50% DMG!)
    combat.enemies = [
      {
        uid: 101, id: 'canyon_sapper', name: 'Canyon Sapper', sprite: 'sapper', isBoss: false,
        car: 1, hp: 20, maxHp: 36, block: 0, scald: 3, rattled: 0, soot: 0,
        intent: { kind: 'car_blast', val: 14, targetCar: 0, label: 'Blast Car 1' },
        nextIntent: { kind: 'attack', val: 8, scald: 2, label: 'Fuse Toss' },
        hurtFlash: 0, lunge: 0, alive: true,
      },
      {
        uid: 102, id: 'rail_bandit', name: 'Rail Bandit', sprite: 'bandit', isBoss: false,
        car: 2, hp: 28, maxHp: 28, block: 0, scald: 0, rattled: 0, soot: 0,
        intent: { kind: 'attack', val: 9, label: 'Revolver Shot' },
        nextIntent: { kind: 'attack', val: 6, hits: 2, label: 'Fan Hammer' },
        hurtFlash: 0, lunge: 0, alive: true,
      },
      {
        uid: 103, id: 'armored_brakeman', name: 'Armored Brakeman', sprite: 'brakeman', isBoss: false,
        car: 2, hp: 34, maxHp: 38, block: 6, scald: 0, rattled: 0, soot: 0,
        intent: { kind: 'block', val: 10, label: 'Iron Shutter' },
        nextIntent: { kind: 'attack', val: 12, label: 'Coupling Slam' },
        hurtFlash: 0, lunge: 0, alive: true,
      },
    ];
    const shoveCard = makeCardInstance('coal_shove', true);
    shoveCard.tempered = true;
    combat.hand = [
      makeCardInstance('steam_dash', false),
      shoveCard,
      makeCardInstance('pressure_vent', false),
      makeCardInstance('cinder_shot', false),
      makeCardInstance('overclocked_pistons', false),
    ];
    combat.hoveredCardIdx = 1; // Coal Shove+ hovered -> 21 DMG LETHAL on Sapper!
    combat.selectedEnemyUid = 101;
    // Live mid-action floating damage & ember burst (offset cleanly right of Sapper & LETHAL badge)
    spawnPopup(combat, 742, 288, '-18!', '#FFE08A', 1.25);
    spawnParticles(combat, 646, 342, '#E8733A', 16, 80);
    run.combat = combat;
    return;
  }

  if (shotName === 'boss') {
    run.mode = 'combat';
    run.hp = 49;
    const combat = startCombatState(run, 'boss', rng);
    combat.turn = 4;
    combat.heroCar = 0;
    combat.heroBlock = 20;
    combat.energy = 3;
    combat.psi = 88; // High Redline near Blowout!
    const bossDef = ENEMY_DEFS.ironclad_dreadnought;
    combat.enemies = [
      {
        uid: 201, id: bossDef.id, name: bossDef.name, sprite: 'dreadnought', isBoss: true,
        car: 2, hp: 112, maxHp: 145, block: 14, scald: 5, rattled: 2, soot: 0,
        intent: { kind: 'boss_barrage', val: 8, hits: 2, blastVal: 14, targetCar: 1, label: 'Broadside + Car 2' },
        nextIntent: { kind: 'car_blast', val: 22, label: 'Mortar Salvo' },
        hurtFlash: 0, lunge: 0, alive: true,
      },
    ];
    combat.hand = [
      makeCardInstance('full_steam_ram', true),
      makeCardInstance('redline_cleave', true),
      makeCardInstance('boiler_bulkhead', false),
      makeCardInstance('grapple_vault', false),
      makeCardInstance('overclocked_pistons', false),
    ];
    combat.hoveredCardIdx = 0; // Full Steam Ram+ targeting Boss!
    combat.selectedEnemyUid = 201;
    spawnParticles(combat, 1010, 320, '#F2AE57', 18, 90);
    run.combat = combat;
    return;
  }

  if (shotName === 'reward') {
    applyDeterministicShot(run, 'cover', seed);
    run.mode = 'reward';
    run.hoveredRewardIdx = 1;
    run.reward = {
      gold: 42,
      relic: RELIC_MAP.get('safety_valve'),
      cards: [
        makeCardInstance('redline_cleave', false),
        makeCardInstance('full_steam_ram', false),
        makeCardInstance('conductors_whistle', false),
      ],
    };
  }
}
