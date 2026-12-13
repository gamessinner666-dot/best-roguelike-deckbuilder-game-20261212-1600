// LAST LOCOMOTIVE — Card catalog, upgrades, and 3 playable Crew Archetypes.
// Card types: 'attack' (Vermilion), 'skill' (Verdigris), 'maneuver' (Cobalt), 'power' (Gold).

export const CREWS = [
  {
    id: 'stoker',
    name: 'Clara Vance · Iron-Stoker',
    role: 'Redline & Boiler Fury',
    maxHp: 74,
    startPsi: 30,
    relicId: 'brass_firebox',
    tagline: 'Stoke past 60 PSI for +50% Attack damage and fiery eruptions.',
    deck: ['coal_strike', 'coal_strike', 'coal_strike', 'iron_brace', 'iron_brace', 'iron_brace', 'steam_dash', 'coal_shove', 'stoke_grate', 'pressure_vent'],
  },
  {
    id: 'brakeman',
    name: 'Hector Pike · Iron Brakeman',
    role: 'Shove Collisions & Plating',
    maxHp: 80,
    startPsi: 20,
    relicId: 'coupling_pin',
    tagline: 'Ram raiders across coupled cars for +6 Rail-Collision damage.',
    deck: ['coal_strike', 'coal_strike', 'coal_strike', 'iron_brace', 'iron_brace', 'iron_brace', 'steam_dash', 'coupling_ram', 'handbrake_slam', 'iron_shutter'],
  },
  {
    id: 'sharpshooter',
    name: 'Maeve Holt · Roof Marshal',
    role: 'Car-Hopping & Scald Volley',
    maxHp: 68,
    startPsi: 25,
    relicId: 'brass_sight',
    tagline: 'Dash across roofs to dodge Car Blasts and pick off raiders.',
    deck: ['coal_strike', 'coal_strike', 'coal_strike', 'iron_brace', 'iron_brace', 'steam_dash', 'steam_dash', 'cinder_shot', 'grapple_vault', 'signal_flare'],
  },
];

// Each card defines base values and upgrade deltas (`up`).
export const CARD_DEFS = [
  // --- STARTER & CORE ATTACKS ---
  {
    id: 'coal_strike', name: 'Coal Strike', type: 'attack', rarity: 'starter', cost: 1, psi: 8, target: 'enemy',
    art: 'wrench_strike', damage: 7,
    desc: 'Deal {D} damage. Stoke +8 PSI.',
    up: { damage: 10, psi: 12, desc: 'Deal {D} damage. Stoke +12 PSI.' },
  },
  {
    id: 'coal_shove', name: 'Coal Shove', type: 'attack', rarity: 'common', cost: 1, psi: 15, target: 'enemy',
    art: 'cowcatcher', damage: 10, shove: 1,
    desc: 'Deal {D} dmg. Shove foe right (+6 collision).',
    up: { damage: 14, psi: 18, desc: 'Deal {D} dmg. Shove foe right (+6 collision).' },
  },
  {
    id: 'cinder_shot', name: 'Cinder Shot', type: 'attack', rarity: 'common', cost: 1, psi: 10, target: 'enemy',
    art: 'revolver', damage: 7, scald: 3,
    desc: 'Deal {D} dmg. Apply 3 Scald. +10 PSI.',
    up: { damage: 10, scald: 5, desc: 'Deal {D} dmg. Apply 5 Scald. +10 PSI.' },
  },
  {
    id: 'coupling_ram', name: 'Coupling Ram', type: 'attack', rarity: 'common', cost: 1, psi: 5, target: 'enemy',
    art: 'coupling_chain', damage: 8, shove: -1, block: 4,
    desc: 'Deal {D} dmg. Shove foe left. Gain 4 Block.',
    up: { damage: 11, block: 6, desc: 'Deal {D} dmg. Shove foe left. Gain 6 Block.' },
  },
  {
    id: 'piston_jab', name: 'Piston Jab', type: 'attack', rarity: 'common', cost: 0, psi: 10, target: 'enemy',
    art: 'piston', damage: 5, draw: 1,
    desc: 'Deal {D} dmg. Draw 1 card. +10 PSI.',
    up: { damage: 8, draw: 1, psi: 14, desc: 'Deal {D} dmg. Draw 1 card. +14 PSI.' },
  },
  {
    id: 'firebox_sweep', name: 'Firebox Sweep', type: 'attack', rarity: 'common', cost: 2, psi: 18, target: 'all',
    art: 'firebox', damage: 11, scald: 2,
    desc: 'Deal {D} dmg & 2 Scald to ALL foes.',
    up: { damage: 15, scald: 3, desc: 'Deal {D} dmg & 3 Scald to ALL foes.' },
  },
  {
    id: 'rail_spike', name: 'Rail Spike', type: 'attack', rarity: 'common', cost: 1, psi: 0, target: 'enemy',
    art: 'rail_spike', damage: 9, rattled: 2,
    desc: 'Deal {D} dmg. Apply 2 Rattled (+50% dmg).',
    up: { damage: 12, rattled: 3, desc: 'Deal {D} dmg. Apply 3 Rattled (+50% dmg).' },
  },
  {
    id: 'boiler_barrage', name: 'Boiler Barrage', type: 'attack', rarity: 'uncommon', cost: 2, psi: 16, target: 'enemy',
    art: 'smokestack', damage: 7, hits: 2,
    desc: 'Deal {D} dmg twice. +16 PSI.',
    up: { damage: 10, hits: 2, psi: 20, desc: 'Deal {D} dmg twice. +20 PSI.' },
  },
  {
    id: 'redline_cleave', name: 'Redline Cleave', type: 'attack', rarity: 'uncommon', cost: 1, psi: 12, target: 'enemy',
    art: 'redline_gauge', damage: 9, redlineBonus: 8,
    desc: 'Deal {D} dmg. If REDLINE, +8 bonus dmg.',
    up: { damage: 12, redlineBonus: 12, desc: 'Deal {D} dmg. If REDLINE, +12 bonus dmg.' },
  },
  {
    id: 'dynamite_toss', name: 'Dynamite Toss', type: 'attack', rarity: 'uncommon', cost: 2, psi: 10, target: 'car',
    art: 'dynamite', damage: 16, scald: 4, exhaust: true,
    desc: 'Blast target car for {D} dmg & 4 Scald. Exhaust.',
    up: { damage: 22, scald: 6, desc: 'Blast target car for {D} dmg & 6 Scald. Exhaust.' },
  },
  {
    id: 'full_steam_ram', name: 'Full Steam Ram', type: 'attack', rarity: 'rare', cost: 2, psi: -30, target: 'enemy',
    art: 'locomotive_ram', damage: 22, shove: 1,
    desc: 'Vent 30 PSI. Deal {D} dmg & Shove right.',
    up: { damage: 30, desc: 'Vent 30 PSI. Deal {D} dmg & Shove right.' },
  },
  {
    id: 'caboose_drop', name: 'Caboose Drop', type: 'attack', rarity: 'uncommon', cost: 1, psi: 5, target: 'enemy',
    art: 'caboose', damage: 8, cabooseBonus: 10,
    desc: 'Deal {D} dmg. +10 dmg if foe is on Car 3.',
    up: { damage: 11, cabooseBonus: 14, desc: 'Deal {D} dmg. +14 dmg if foe is on Car 3.' },
  },
  {
    id: 'scald_detonation', name: 'Scald Detonation', type: 'attack', rarity: 'rare', cost: 1, psi: 10, target: 'enemy',
    art: 'steam_burst', damage: 6, consumeScaldMult: 3,
    desc: 'Deal {D} dmg + 3x foe Scald (consumes Scald).',
    up: { damage: 9, consumeScaldMult: 4, desc: 'Deal {D} dmg + 4x foe Scald (consumes Scald).' },
  },
  {
    id: 'iron_volley', name: 'Iron Volley', type: 'attack', rarity: 'uncommon', cost: 1, psi: 0, target: 'all',
    art: 'revolver', damage: 6, hits: 2,
    desc: 'Deal {D} dmg twice to ALL foes.',
    up: { damage: 8, hits: 2, desc: 'Deal {D} dmg twice to ALL foes.' },
  },
  {
    id: 'viaduct_breaker', name: 'Viaduct Breaker', type: 'attack', rarity: 'rare', cost: 3, psi: 25, target: 'all',
    art: 'viaduct', damage: 24, rattled: 2,
    desc: 'Deal {D} dmg & 2 Rattled to ALL. +25 PSI.',
    up: { damage: 32, rattled: 3, desc: 'Deal {D} dmg & 3 Rattled to ALL. +25 PSI.' },
  },

  // --- SKILLS & STEAM VENT ---
  {
    id: 'iron_brace', name: 'Iron Brace', type: 'skill', rarity: 'starter', cost: 1, psi: 0, target: 'self',
    art: 'iron_shield', block: 6,
    desc: 'Gain 6 Block.',
    up: { block: 9, desc: 'Gain 9 Block.' },
  },
  {
    id: 'stoke_grate', name: 'Stoke Grate', type: 'skill', rarity: 'starter', cost: 0, psi: 25, target: 'self',
    art: 'coal_shovel', draw: 1,
    desc: 'Stoke +25 PSI. Draw 1 card.',
    up: { psi: 32, draw: 2, desc: 'Stoke +32 PSI. Draw 2 cards.' },
  },
  {
    id: 'pressure_vent', name: 'Pressure Vent', type: 'skill', rarity: 'common', cost: 1, psi: -25, target: 'self',
    art: 'pressure_valve', block: 12,
    desc: 'Vent 25 PSI. Gain 12 Block.',
    up: { block: 17, desc: 'Vent 25 PSI. Gain 17 Block.' },
  },
  {
    id: 'iron_shutter', name: 'Iron Shutter', type: 'skill', rarity: 'common', cost: 1, psi: 0, target: 'self',
    art: 'armored_door', block: 8, plating: 3,
    desc: 'Gain 8 Block & 3 Plating (kept next turn).',
    up: { block: 11, plating: 5, desc: 'Gain 11 Block & 5 Plating (kept next turn).' },
  },
  {
    id: 'handbrake_slam', name: 'Handbrake Slam', type: 'skill', rarity: 'common', cost: 1, psi: -15, target: 'all',
    art: 'handbrake', block: 7, soot: 2,
    desc: 'Gain 7 Block. Apply 2 Soot (-25% atk) to ALL.',
    up: { block: 10, soot: 3, desc: 'Gain 10 Block. Apply 3 Soot (-25% atk) to ALL.' },
  },
  {
    id: 'signal_flare', name: 'Signal Flare', type: 'skill', rarity: 'common', cost: 1, psi: 12, target: 'all',
    art: 'semaphore', scald: 4, draw: 1,
    desc: 'Apply 4 Scald to ALL foes. Draw 1. +12 PSI.',
    up: { scald: 6, draw: 2, desc: 'Apply 6 Scald to ALL foes. Draw 2. +12 PSI.' },
  },
  {
    id: 'conductors_whistle', name: "Conductor's Whistle", type: 'skill', rarity: 'uncommon', cost: 0, psi: -20, target: 'self',
    art: 'brass_whistle', energy: 2, draw: 1, exhaust: true,
    desc: 'Vent 20 PSI. Gain +2 Steam & draw 1. Exhaust.',
    up: { energy: 2, draw: 2, exhaust: false, desc: 'Vent 20 PSI. Gain +2 Steam & draw 2.' },
  },
  {
    id: 'boiler_bulkhead', name: 'Boiler Bulkhead', type: 'skill', rarity: 'uncommon', cost: 2, psi: 15, target: 'self',
    art: 'iron_shield', block: 16, draw: 1,
    desc: 'Gain 16 Block. Draw 1 card. +15 PSI.',
    up: { block: 22, draw: 1, desc: 'Gain 22 Block. Draw 1 card. +15 PSI.' },
  },
  {
    id: 'steam_curtain', name: 'Steam Curtain', type: 'skill', rarity: 'uncommon', cost: 1, psi: -20, target: 'self',
    art: 'steam_burst', block: 10, scaldAll: 3,
    desc: 'Vent 20 PSI. Gain 10 Block & 3 Scald to ALL.',
    up: { block: 14, scaldAll: 5, desc: 'Vent 20 PSI. Gain 14 Block & 5 Scald to ALL.' },
  },
  {
    id: 'coal_reserve', name: 'Coal Reserve', type: 'skill', rarity: 'common', cost: 1, psi: 30, target: 'self',
    art: 'coal_shovel', block: 5, energy: 1,
    desc: 'Stoke +30 PSI. Gain 5 Block & +1 Steam.',
    up: { psi: 40, block: 8, energy: 1, desc: 'Stoke +40 PSI. Gain 8 Block & +1 Steam.' },
  },
  {
    id: 'emergency_release', name: 'Emergency Release', type: 'skill', rarity: 'rare', cost: 0, psi: -40, target: 'all',
    art: 'pressure_valve', block: 14, damage: 10,
    desc: 'Vent 40 PSI. Gain 14 Block & deal 10 to ALL.',
    up: { block: 20, damage: 15, desc: 'Vent 40 PSI. Gain 20 Block & deal 15 to ALL.' },
  },
  {
    id: 'telegraph_orders', name: 'Telegraph Orders', type: 'skill', rarity: 'uncommon', cost: 1, psi: 0, target: 'self',
    art: 'telegraph', draw: 3,
    desc: 'Draw 3 cards.',
    up: { cost: 0, draw: 3, desc: 'Draw 3 cards.' },
  },

  // --- MANEUVERS (CAR SHIFT / DASH / SHOVE) ---
  {
    id: 'steam_dash', name: 'Steam Dash', type: 'maneuver', rarity: 'starter', cost: 0, psi: 10, target: 'self',
    art: 'roof_dash', shiftCar: 'cycle', block: 4,
    desc: 'Dash to next safe Car. Gain 4 Block. +10 PSI.',
    up: { block: 7, draw: 1, desc: 'Dash to next safe Car. Gain 7 Block & draw 1.' },
  },
  {
    id: 'grapple_vault', name: 'Grapple Vault', type: 'maneuver', rarity: 'common', cost: 1, psi: 8, target: 'enemy',
    art: 'grapple_hook', shiftCar: 'safe', damage: 8, draw: 1,
    desc: 'Dash to safe Car. Deal {D} dmg & draw 1.',
    up: { damage: 12, draw: 1, desc: 'Dash to safe Car. Deal {D} dmg & draw 1.' },
  },
  {
    id: 'brake_jolt', name: 'Brake Jolt', type: 'maneuver', rarity: 'uncommon', cost: 1, psi: -10, target: 'all',
    art: 'handbrake', damage: 6, shoveAll: -1,
    desc: 'Deal {D} to ALL & Shove ALL foes left!',
    up: { damage: 10, shoveAll: -1, desc: 'Deal {D} to ALL & Shove ALL foes left!' },
  },
  {
    id: 'throttle_surge', name: 'Throttle Surge', type: 'maneuver', rarity: 'uncommon', cost: 1, psi: 20, target: 'all',
    art: 'locomotive_ram', damage: 6, shoveAll: 1,
    desc: 'Stoke +20 PSI. Deal {D} & Shove ALL right!',
    up: { damage: 10, psi: 25, shoveAll: 1, desc: 'Stoke +25 PSI. Deal {D} & Shove ALL right!' },
  },
  {
    id: 'catwalk_flank', name: 'Catwalk Flank', type: 'maneuver', rarity: 'uncommon', cost: 1, psi: 10, target: 'enemy',
    art: 'roof_dash', shiftCar: 'safe', damage: 11, block: 6,
    desc: 'Dash to safe Car. Deal {D} dmg & gain 6 Block.',
    up: { damage: 15, block: 9, desc: 'Dash to safe Car. Deal {D} dmg & gain 9 Block.' },
  },
  {
    id: 'decouple_kick', name: 'Decouple Kick', type: 'maneuver', rarity: 'rare', cost: 1, psi: 10, target: 'enemy',
    art: 'coupling_chain', damage: 12, shove: 2, rattled: 2,
    desc: 'Deal {D} dmg, Shove 2 cars & 2 Rattled.',
    up: { damage: 17, shove: 2, rattled: 3, desc: 'Deal {D} dmg, Shove 2 cars & 3 Rattled.' },
  },

  // --- POWERS (PERMANENT COMBAT UPGRADES) ---
  {
    id: 'overclocked_pistons', name: 'Overclocked Pistons', type: 'power', rarity: 'rare', cost: 2, psi: 15, target: 'self',
    art: 'piston', powerKey: 'redlineBonusDmg', powerVal: 5,
    desc: 'Power: While REDLINE, all Attacks deal +5 dmg.',
    up: { cost: 1, powerVal: 7, desc: 'Power: While REDLINE, all Attacks deal +7 dmg.' },
  },
  {
    id: 'riveted_armor', name: 'Riveted Armor', type: 'power', rarity: 'uncommon', cost: 1, psi: 0, target: 'self',
    art: 'armored_door', powerKey: 'turnBlock', powerVal: 5,
    desc: 'Power: Gain 5 Block at the start of each turn.',
    up: { powerVal: 8, desc: 'Power: Gain 8 Block at the start of each turn.' },
  },
  {
    id: 'auto_stoker', name: 'Auto-Stoker', type: 'power', rarity: 'uncommon', cost: 1, psi: 10, target: 'self',
    art: 'firebox', powerKey: 'turnPsi', powerVal: 18,
    desc: 'Power: Stoke +18 PSI at the start of each turn.',
    up: { powerVal: 26, desc: 'Power: Stoke +26 PSI at the start of each turn.' },
  },
  {
    id: 'iron_cowcatcher', name: 'Iron Cowcatcher', type: 'power', rarity: 'uncommon', cost: 1, psi: 0, target: 'self',
    art: 'cowcatcher', powerKey: 'shoveBonus', powerVal: 6,
    desc: 'Power: Rail-Collision & Shove deals +6 dmg.',
    up: { powerVal: 10, desc: 'Power: Rail-Collision & Shove deals +10 dmg.' },
  },
  {
    id: 'soot_chimney', name: 'Soot Chimney', type: 'power', rarity: 'rare', cost: 2, psi: 15, target: 'self',
    art: 'smokestack', powerKey: 'blowoutBonus', powerVal: 10,
    desc: 'Power: Boiler Blowout deals +10 dmg & +8 Block.',
    up: { cost: 1, powerVal: 14, desc: 'Power: Boiler Blowout deals +14 dmg & +8 Block.' },
  },
  {
    id: 'brass_governor', name: 'Brass Governor', type: 'power', rarity: 'rare', cost: 2, psi: 0, target: 'self',
    art: 'redline_gauge', powerKey: 'extraDraw', powerVal: 1,
    desc: 'Power: Draw +1 extra card every turn.',
    up: { cost: 1, powerVal: 1, desc: 'Power: Draw +1 extra card every turn.' },
  },
];

const CARD_MAP = new Map(CARD_DEFS.map((c) => [c.id, c]));

let nextUid = 1;

export function makeCardInstance(id, upgraded = false) {
  const base = CARD_MAP.get(id);
  if (!base) throw new Error(`Unknown card id: ${id}`);
  const merged = upgraded && base.up ? { ...base, ...base.up, upgraded: true } : { ...base, upgraded: false };
  return {
    ...merged,
    uid: nextUid++,
    displayName: merged.upgraded ? `${merged.name}+` : merged.name,
  };
}

export function upgradeCardInstance(card) {
  if (card.upgraded) return card;
  const base = CARD_MAP.get(card.id);
  if (!base || !base.up) return card;
  Object.assign(card, base.up, { upgraded: true, displayName: `${base.name}+` });
  return card;
}

export function getRewardPool(rarityFilter = null) {
  return CARD_DEFS.filter((c) => c.rarity !== 'starter' && (!rarityFilter || c.rarity === rarityFilter));
}
