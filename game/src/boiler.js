// LAST LOCOMOTIVE — Brass Boiler Pressure Gauge (0–100 PSI), Redline & Blowout engine.

export const BOILER_MAX_PSI = 100;
export const BOILER_REDLINE_DEFAULT = 60;
export const BOILER_BLOWOUT_RESET = 20;
export const BOILER_BLOWOUT_DAMAGE = 14;

export function getRedlineThreshold(relics) {
  return relics && relics.includes('safety_valve') ? 50 : BOILER_REDLINE_DEFAULT;
}

export function isBoilerRedline(psi, relics) {
  return psi >= getRedlineThreshold(relics);
}

export function computeCardDamage(card, state, targetEnemy = null) {
  if (!card.damage) return 0;
  let dmg = card.damage;
  const redline = isBoilerRedline(state.psi, state.relics);
  if (redline) {
    if (card.redlineBonus) dmg += card.redlineBonus;
    if (state.powers.redlineBonusDmg) dmg += state.powers.redlineBonusDmg;
    dmg = Math.round(dmg * 1.5);
  }
  if (card.cabooseBonus && targetEnemy && targetEnemy.car === 2) {
    dmg += card.cabooseBonus;
  }
  if (card.consumeScaldMult && targetEnemy) {
    dmg += targetEnemy.scald * card.consumeScaldMult;
  }
  if (state.dashedThisTurn && state.relics.includes('brass_sight') && !state.sightUsedThisTurn) {
    dmg += 5;
  }
  if (targetEnemy && targetEnemy.rattled > 0) {
    dmg = Math.round(dmg * 1.5);
  }
  return Math.max(0, dmg);
}

export function applyBoilerDelta(state, delta, onBlowout) {
  if (!delta) return false;
  const next = Math.max(0, state.psi + delta);
  if (next >= BOILER_MAX_PSI) {
    state.psi = BOILER_BLOWOUT_RESET;
    if (onBlowout) onBlowout();
    return true;
  }
  state.psi = next;
  return false;
}
