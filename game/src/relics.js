// LAST LOCOMOTIVE — Brass Fitting Relics & Signal Box Telegraph Events.

export const RELIC_DEFS = [
  { id: 'brass_firebox', name: 'Brass Firebox', icon: 'fire', desc: 'Start every combat with +20 Boiler PSI.' },
  { id: 'coupling_pin', name: 'Forged Coupling Pin', icon: 'chain', desc: 'Rail-Collision & Shove deals +4 extra damage.' },
  { id: 'brass_sight', name: 'Brass Roof Sight', icon: 'sight', desc: 'First Attack after Dashing cars deals +5 damage.' },
  { id: 'safety_valve', name: 'Copper Safety Valve', icon: 'valve', desc: 'REDLINE threshold drops from 60 to 50 PSI.' },
  { id: 'cast_iron_bell', name: 'Cast-Iron Bell', icon: 'bell', desc: 'Gain 5 Block at the start of every combat.' },
  { id: 'oiled_piston', name: 'Oiled Piston', icon: 'piston', desc: 'Every 3rd card played each turn stokes +12 PSI.' },
  { id: 'canyon_compass', name: 'Canyon Compass', icon: 'compass', desc: 'Heal 6 HP after every combat victory.' },
  { id: 'telegraph_key', name: 'Brass Telegraph Key', icon: 'key', desc: 'Draw +1 extra card on Turn 1 of combat.' },
  { id: 'cinder_lamp', name: 'Cinder Tail-Lamp', icon: 'lamp', desc: 'Start combat applying 2 Scald to all enemies.' },
  { id: 'gold_spike', name: 'Golden Rail Spike', icon: 'spike', desc: 'Earn +15 extra Gold from every combat.' },
  { id: 'pressure_drum', name: 'Pressure Drum', icon: 'drum', desc: 'Boiler Blowout deals +8 damage to ALL cars.' },
  { id: 'conductor_watch', name: 'Pocket Chronometer', icon: 'watch', desc: 'Gain +1 Steam Energy on Turn 1 of every combat.' },
];

export const RELIC_MAP = new Map(RELIC_DEFS.map((r) => [r.id, r]));

export const EVENT_DEFS = [
  {
    id: 'abandoned_signal',
    title: 'Abandoned Signal Box',
    body: 'A weathered telegraph shack overhangs Redstone Gorge. Its brass key still ticks with an unclaimed dispatch.',
    choices: [
      { label: 'Salvage Brass Fitting (Gain 1 Relic, lose 8 HP)', effect: 'relic_hp' },
      { label: 'Raid the Petty Cash Box (+45 Gold)', effect: 'gold_45' },
      { label: 'Tune the Boiler (+10 Max HP, Heal 10)', effect: 'maxhp_10' },
    ],
  },
  {
    id: 'canyon_tinker',
    title: 'Canyon Tinker Cart',
    body: 'A lone machinist waves a red lantern beside a siding, offering to temper your brass fittings or lighten your manifest.',
    choices: [
      { label: 'Temper a Random Card (Upgrade 1 Card)', effect: 'upgrade_one' },
      { label: 'Patch the Hull (Heal 22 HP)', effect: 'heal_22' },
      { label: 'Trade Scrap for Gold (+35 Gold)', effect: 'gold_35' },
    ],
  },
  {
    id: 'runaway_coalcar',
    title: 'Runaway Coal Tender',
    body: 'A derailed coal tender smolders along the siding. High-grade anthracite spills across the gravel ballast.',
    choices: [
      { label: 'Shovel Anthracite (Gain 1 Rare Card, lose 6 HP)', effect: 'rare_card' },
      { label: 'Strip Copper Pipes (+50 Gold)', effect: 'gold_50' },
      { label: 'Roll Past Safely (Heal 12 HP)', effect: 'heal_12' },
    ],
  },
];
