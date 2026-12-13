// LAST LOCOMOTIVE — Enemy roster, Act Bosses, and telegraphed car-zone intent AI.
// Cars: 0 = CAR 1 ENGINE, 1 = CAR 2 BAGGAGE, 2 = CAR 3 CABOOSE.

export const ENEMY_DEFS = {
  rail_bandit: {
    id: 'rail_bandit', name: 'Rail Bandit', role: 'outlaw', hp: 28, sprite: 'bandit',
    intents: [
      { kind: 'attack', val: 9, label: 'Revolver Shot' },
      { kind: 'attack', val: 6, hits: 2, label: 'Fan Hammer' },
      { kind: 'block', val: 8, label: 'Take Cover' },
    ],
  },
  canyon_sapper: {
    id: 'canyon_sapper', name: 'Canyon Sapper', role: 'demolition', hp: 36, sprite: 'sapper',
    intents: [
      { kind: 'car_blast', val: 14, targetHeroCar: true, label: 'Blast Car' },
      { kind: 'attack', val: 8, scald: 2, label: 'Fuse Toss' },
      { kind: 'car_blast', val: 16, targetHeroCar: true, label: 'Keg Charge' },
    ],
  },
  armored_brakeman: {
    id: 'armored_brakeman', name: 'Armored Brakeman', role: 'bruiser', hp: 38, sprite: 'brakeman',
    intents: [
      { kind: 'block', val: 10, label: 'Iron Shutter' },
      { kind: 'attack', val: 12, label: 'Coupling Slam' },
      { kind: 'block_attack', val: 8, block: 8, label: 'Shield Ram' },
    ],
  },
  boiler_hound: {
    id: 'boiler_hound', name: 'Boiler Hound', role: 'automaton', hp: 32, sprite: 'hound',
    intents: [
      { kind: 'attack', val: 6, hits: 2, label: 'Steam Snap' },
      { kind: 'stoke_attack', val: 9, psiDelta: 15, label: 'Furnace Jaw' },
      { kind: 'attack', val: 11, label: 'Iron Lunge' },
    ],
  },
  semaphore_warden: {
    id: 'semaphore_warden', name: 'Semaphore Warden', role: 'elite', hp: 62, sprite: 'warden',
    intents: [
      { kind: 'car_blast', val: 16, targetHeroCar: true, label: 'Signal Cleave' },
      { kind: 'attack', val: 8, hits: 2, label: 'Twin Halberd' },
      { kind: 'block_attack', val: 11, block: 12, label: 'Rail Guard' },
    ],
  },
  dynamo_raider: {
    id: 'dynamo_raider', name: 'Dynamo Raider', role: 'outlaw', hp: 44, sprite: 'bandit',
    intents: [
      { kind: 'attack', val: 13, label: 'Arc Carbine' },
      { kind: 'car_blast', val: 15, targetHeroCar: true, label: 'Rail Bomb' },
      { kind: 'attack', val: 7, hits: 2, label: 'Quickdraw' },
    ],
  },
  coal_goliath: {
    id: 'coal_goliath', name: 'Coal Goliath', role: 'elite', hp: 76, sprite: 'brakeman',
    intents: [
      { kind: 'car_blast', val: 20, targetHeroCar: true, label: 'Tender Crush' },
      { kind: 'block_attack', val: 12, block: 14, label: 'Plated Wall' },
      { kind: 'attack', val: 16, label: 'Piston Hammer' },
    ],
  },
  // --- ACT BOSSES ---
  ironclad_dreadnought: {
    id: 'ironclad_dreadnought', name: 'Ironclad Dreadnought', role: 'boss', hp: 145, sprite: 'dreadnought', isBoss: true,
    intents: [
      { kind: 'boss_barrage', val: 8, hits: 2, blastVal: 14, targetCar: 1, label: 'Broadside + Car 2 Blast' },
      { kind: 'block_attack', val: 14, block: 16, label: 'Armored Ram' },
      { kind: 'car_blast', val: 22, targetHeroCar: true, label: 'Mortar Salvo' },
      { kind: 'attack', val: 10, hits: 2, label: 'Twin Smokestack' },
    ],
  },
  avalanche_plow: {
    id: 'avalanche_plow', name: 'The Avalanche Plow', role: 'boss', hp: 168, sprite: 'dreadnought', isBoss: true,
    intents: [
      { kind: 'car_blast', val: 20, targetHeroCar: true, label: 'Frost Wedge' },
      { kind: 'boss_barrage', val: 9, hits: 2, blastVal: 15, targetCar: 0, label: 'Snowshed Ram' },
      { kind: 'block_attack', val: 16, block: 18, label: 'Glacier Plate' },
    ],
  },
  baron_war_engine: {
    id: 'baron_war_engine', name: "Baron's War-Engine", role: 'boss', hp: 195, sprite: 'dreadnought', isBoss: true,
    intents: [
      { kind: 'boss_barrage', val: 10, hits: 2, blastVal: 18, targetCar: 1, label: 'Terminus Cannon' },
      { kind: 'car_blast', val: 24, targetHeroCar: true, label: 'Imperial Mortar' },
      { kind: 'block_attack', val: 18, block: 20, label: 'Iron Sovereign' },
    ],
  },
};

export const ENCOUNTER_TABLES = {
  1: {
    normal: [
      [
        { id: 'canyon_sapper', car: 1 },
        { id: 'rail_bandit', car: 2 },
      ],
      [
        { id: 'boiler_hound', car: 1 },
        { id: 'armored_brakeman', car: 2 },
      ],
      [
        { id: 'canyon_sapper', car: 1 },
        { id: 'rail_bandit', car: 2 },
        { id: 'armored_brakeman', car: 2 },
      ],
    ],
    elite: [
      [
        { id: 'semaphore_warden', car: 1 },
        { id: 'rail_bandit', car: 2 },
      ],
      [
        { id: 'canyon_sapper', car: 1 },
        { id: 'coal_goliath', car: 2 },
      ],
    ],
    boss: [{ id: 'ironclad_dreadnought', car: 2 }],
  },
  2: {
    normal: [
      [
        { id: 'dynamo_raider', car: 1 },
        { id: 'boiler_hound', car: 2 },
      ],
      [
        { id: 'canyon_sapper', car: 1 },
        { id: 'armored_brakeman', car: 2 },
        { id: 'rail_bandit', car: 2 },
      ],
    ],
    elite: [
      [
        { id: 'coal_goliath', car: 1 },
        { id: 'dynamo_raider', car: 2 },
      ],
    ],
    boss: [{ id: 'avalanche_plow', car: 2 }],
  },
  3: {
    normal: [
      [
        { id: 'dynamo_raider', car: 1 },
        { id: 'armored_brakeman', car: 2 },
        { id: 'boiler_hound', car: 2 },
      ],
    ],
    elite: [
      [
        { id: 'semaphore_warden', car: 1 },
        { id: 'coal_goliath', car: 2 },
      ],
    ],
    boss: [{ id: 'baron_war_engine', car: 2 }],
  },
};

let enemyUid = 1;

export function spawnEncounter(act, kind, rng) {
  const actTable = ENCOUNTER_TABLES[act] ?? ENCOUNTER_TABLES[1];
  const group = kind === 'boss' ? actTable.boss : rng.pick(actTable[kind] ?? actTable.normal);
  const scale = act === 1 ? 1 : act === 2 ? 1.18 : 1.35;
  return group.map((spec, idx) => {
    const def = ENEMY_DEFS[spec.id];
    const maxHp = Math.round(def.hp * scale);
    return {
      uid: enemyUid++,
      id: def.id,
      name: def.name,
      sprite: def.sprite,
      isBoss: Boolean(def.isBoss),
      car: spec.car,
      hp: maxHp,
      maxHp,
      block: 0,
      scald: 0,
      rattled: 0,
      soot: 0,
      intentIndex: idx % def.intents.length,
      intent: null,
      hurtFlash: 0,
      lunge: 0,
      alive: true,
    };
  });
}

export function rollEnemyIntent(enemy, heroCar) {
  const def = ENEMY_DEFS[enemy.id];
  const raw = def.intents[enemy.intentIndex % def.intents.length];
  const nextRaw = def.intents[(enemy.intentIndex + 1) % def.intents.length];
  enemy.intentIndex = (enemy.intentIndex + 1) % def.intents.length;
  const intent = { ...raw };
  if (intent.targetHeroCar) {
    intent.targetCar = heroCar;
  }
  enemy.intent = intent;
  enemy.nextIntent = { ...nextRaw };
  return intent;
}
