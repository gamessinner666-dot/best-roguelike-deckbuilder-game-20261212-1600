// LAST LOCOMOTIVE — Deckle-edged vintage railway lithograph card renderer & bespoke procedural art vignettes.

import { computeCardDamage, isBoilerRedline } from './boiler.js';
import { drawCrosshatch, getPaperPattern, makeBrassGradient, traceDeckleRect } from './textures.js';

export const TYPE_STYLE = {
  attack: { accent: '#B83223', tint: '#FBE6DE', skyTop: '#E59D6C', skyBot: '#F7DCAA', tag: 'ATTACK' },
  skill: { accent: '#256B66', tint: '#DFEFEA', skyTop: '#7EAFA9', skyBot: '#E8E3C8', tag: 'SKILL' },
  maneuver: { accent: '#2B4F7D', tint: '#DFE8F4', skyTop: '#7C9EC2', skyBot: '#EBDEC2', tag: 'MANEUVER' },
  power: { accent: '#B07A1C', tint: '#FBF0D2', skyTop: '#D9A74B', skyBot: '#F8E7BC', tag: 'POWER' },
};

function drawCardVignette(ctx, art, x, y, w, h, style) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  // Duotone railway-poster sunlit backdrop
  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, style.skyTop);
  sky.addColorStop(1, style.skyBot);
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);

  // Subtle lithograph sunburst & horizon canyon band
  ctx.fillStyle = 'rgba(255,244,214,0.34)';
  ctx.beginPath();
  ctx.arc(x + w * 0.5, y + h * 0.62, w * 0.34, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(138,67,45,0.28)';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + h * 0.72);
  ctx.lineTo(x + w * 0.25, y + h * 0.62);
  ctx.lineTo(x + w * 0.48, y + h * 0.74);
  ctx.lineTo(x + w * 0.78, y + h * 0.58);
  ctx.lineTo(x + w, y + h * 0.7);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();

  // Engraved hatch shadow in corners
  drawCrosshatch(ctx, x, y + h * 0.65, w, h * 0.35, -0.5, 5.5, 'rgba(31,23,18,0.14)');

  const cx = x + w * 0.5;
  const cy = y + h * 0.52;
  ctx.strokeStyle = '#1F1712';
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Bespoke railway lithograph illustrations per art key
  if (art === 'cowcatcher' || art === 'locomotive_ram') {
    // Angled iron cowcatcher + steam blast
    ctx.fillStyle = '#382B24';
    ctx.beginPath();
    ctx.moveTo(cx - 46, cy + 24);
    ctx.lineTo(cx - 10, cy - 22);
    ctx.lineTo(cx + 46, cy + 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#E3BA66';
    ctx.lineWidth = 2.2;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(cx - 10 + i * 3, cy - 16);
      ctx.lineTo(cx + i * 11, cy + 23);
      ctx.stroke();
    }
    // Speed lines + crimson spark
    ctx.strokeStyle = '#B83223';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx - 50, cy - 12); ctx.lineTo(cx - 24, cy - 12);
    ctx.moveTo(cx - 44, cy + 2); ctx.lineTo(cx - 20, cy + 2);
    ctx.stroke();
  } else if (art === 'wrench_strike' || art === 'rail_spike') {
    // Heavy brass-and-iron wrench / rail spike with kinetic slash arc
    ctx.strokeStyle = '#B83223';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy + 6, 32, -2.5, -0.4);
    ctx.stroke();
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.65);
    ctx.fillStyle = '#4A3A30';
    ctx.fillRect(-34, -6, 56, 12);
    ctx.strokeRect(-34, -6, 56, 12);
    ctx.fillStyle = '#D4A24C';
    ctx.beginPath();
    ctx.arc(24, 0, 14, 0.55, Math.PI * 2 - 0.55);
    ctx.lineTo(18, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (art === 'revolver') {
    // Frontier brass-framed revolver + muzzle flash
    ctx.fillStyle = '#FFE299';
    ctx.beginPath();
    ctx.moveTo(cx + 22, cy - 8);
    ctx.lineTo(cx + 50, cy - 22);
    ctx.lineTo(cx + 38, cy - 4);
    ctx.lineTo(cx + 54, cy + 4);
    ctx.lineTo(cx + 32, cy + 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#332A26';
    ctx.fillRect(cx - 12, cy - 14, 42, 9);
    ctx.strokeRect(cx - 12, cy - 14, 42, 9);
    ctx.fillStyle = '#C89B4B';
    ctx.fillRect(cx - 16, cy - 12, 16, 14);
    ctx.strokeRect(cx - 16, cy - 12, 16, 14);
    ctx.fillStyle = '#6B3622';
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy + 2);
    ctx.lineTo(cx - 32, cy + 24);
    ctx.lineTo(cx - 18, cy + 26);
    ctx.lineTo(cx - 4, cy + 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (art === 'firebox' || art === 'coal_shovel') {
    // Glowing arched firebox furnace grate with amber coals
    ctx.fillStyle = '#2B211C';
    ctx.beginPath();
    ctx.arc(cx, cy + 16, 36, Math.PI, 0);
    ctx.lineTo(cx + 36, cy + 26);
    ctx.lineTo(cx - 36, cy + 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    const glow = ctx.createRadialGradient(cx, cy + 12, 4, cx, cy + 10, 28);
    glow.addColorStop(0, '#FFF2B2');
    glow.addColorStop(0.5, '#E8733A');
    glow.addColorStop(1, '#8C1D13');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy + 16, 25, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1F1712';
    ctx.lineWidth = 2.4;
    for (let gx = -16; gx <= 16; gx += 8) {
      ctx.beginPath();
      ctx.moveTo(cx + gx, cy - 8);
      ctx.lineTo(cx + gx, cy + 20);
      ctx.stroke();
    }
  } else if (art === 'pressure_valve' || art === 'redline_gauge') {
    // Brass pressure dial with crimson needle & steam plumes
    ctx.fillStyle = '#C89B4B';
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F7EED8';
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#B83223';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 17, -0.8, 0.5);
    ctx.stroke();
    ctx.strokeStyle = '#1F1712';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 15, cy - 11);
    ctx.stroke();
    ctx.fillStyle = '#B83223';
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (art === 'iron_shield' || art === 'armored_door') {
    // Riveted Verdigris & Iron bulkhead shield
    ctx.fillStyle = '#2A6A64';
    ctx.beginPath();
    ctx.moveTo(cx - 26, cy - 26);
    ctx.lineTo(cx + 26, cy - 26);
    ctx.lineTo(cx + 24, cy + 4);
    ctx.lineTo(cx, cy + 28);
    ctx.lineTo(cx - 24, cy + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#E3BA66';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 20); ctx.lineTo(cx, cy + 20);
    ctx.moveTo(cx - 18, cy - 4); ctx.lineTo(cx + 18, cy - 4);
    ctx.stroke();
  } else if (art === 'roof_dash' || art === 'grapple_hook') {
    // Sweeping wind-streaked roof silhouette + brass grappling hook
    ctx.fillStyle = '#382B24';
    ctx.fillRect(cx - 52, cy + 16, 44, 14);
    ctx.fillRect(cx + 8, cy + 16, 44, 14);
    ctx.strokeRect(cx - 52, cy + 16, 44, 14);
    ctx.strokeRect(cx + 8, cy + 16, 44, 14);
    ctx.strokeStyle = '#2B4F7D';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(cx - 32, cy + 14);
    ctx.quadraticCurveTo(cx, cy - 32, cx + 32, cy + 10);
    ctx.stroke();
    // Arrowhead / hook tip
    ctx.fillStyle = '#E3BA66';
    ctx.beginPath();
    ctx.moveTo(cx + 36, cy + 14);
    ctx.lineTo(cx + 20, cy + 6);
    ctx.lineTo(cx + 30, cy - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (art === 'dynamite' || art === 'steam_burst') {
    // Bundled crimson dynamite sticks with lit sparking fuse
    for (let i = -1; i <= 1; i++) {
      ctx.fillStyle = '#B83223';
      ctx.fillRect(cx + i * 11 - 5, cy - 12, 10, 36);
      ctx.strokeRect(cx + i * 11 - 5, cy - 12, 10, 36);
    }
    ctx.fillStyle = '#261D19';
    ctx.fillRect(cx - 18, cy - 2, 36, 7);
    ctx.strokeStyle = '#261D19';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 12);
    ctx.quadraticCurveTo(cx + 6, cy - 28, cx + 22, cy - 24);
    ctx.stroke();
    ctx.fillStyle = '#FFE07A';
    ctx.beginPath();
    ctx.arc(cx + 24, cy - 24, 7, 0, Math.PI * 2);
    ctx.fill();
  } else if (art === 'coupling_chain' || art === 'handbrake') {
    // Heavy forged iron coupling links & brake wheel
    ctx.strokeStyle = '#332924';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(cx - 16, cy, 18, 10, -0.3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#C89B4B';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(cx + 14, cy, 18, 10, 0.3, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Smokestack / Piston / Whistle / Semaphore / Telegraph — bold brass industrial emblem
    ctx.fillStyle = '#2E2521';
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy + 26);
    ctx.lineTo(cx - 10, cy - 18);
    ctx.lineTo(cx + 10, cy - 18);
    ctx.lineTo(cx + 14, cy + 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#D4A24C';
    ctx.fillRect(cx - 16, cy - 24, 32, 8);
    ctx.strokeRect(cx - 16, cy - 24, 32, 8);
    // Billowing cream steam puffs
    ctx.fillStyle = '#F7EED8';
    ctx.beginPath();
    ctx.arc(cx + 14, cy - 28, 10, 0, Math.PI * 2);
    ctx.arc(cx + 28, cy - 24, 13, 0, Math.PI * 2);
    ctx.arc(cx + 42, cy - 28, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Inner ink frame border
  ctx.strokeStyle = '#261A13';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.restore();
}

export function wrapCardLines(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

export function drawLithographCard(ctx, card, cx, cy, w, h, opts = {}) {
  const {
    angle = 0,
    hovered = false,
    playable = true,
    combat = null,
    targetEnemy = null,
    scale = 1,
  } = opts;

  const style = TYPE_STYLE[card.type] ?? TYPE_STYLE.attack;
  const redline = combat ? isBoilerRedline(combat.psi, combat.relics) : false;
  const computedDmg = combat && card.damage ? computeCardDamage(card, combat, targetEnemy) : card.damage;
  const dmgBoosted = combat && card.damage && computedDmg > card.damage;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  const x = -w * 0.5;
  const y = -h * 0.5;

  // 1. Cast Shadow
  ctx.save();
  traceDeckleRect(ctx, x, y, w, h, card.uid * 13 + 7, 7);
  ctx.shadowColor = hovered ? 'rgba(22,12,6,0.68)' : 'rgba(16,9,5,0.52)';
  ctx.shadowBlur = hovered ? 24 : 10;
  ctx.shadowOffsetX = hovered ? 0 : 3;
  ctx.shadowOffsetY = hovered ? 16 : 6;
  ctx.fillStyle = '#B8A27C';
  ctx.fill();
  ctx.restore();

  // 2. Paper Edge Thickness
  ctx.save();
  traceDeckleRect(ctx, x, y + 2.5, w, h, card.uid * 13 + 7, 7);
  ctx.fillStyle = '#B8A27C';
  ctx.fill();
  ctx.restore();

  // 3. Cotton-Rag Card Face
  ctx.save();
  traceDeckleRect(ctx, x, y, w, h, card.uid * 13 + 7, 7);
  ctx.fillStyle = getPaperPattern(ctx);
  ctx.fill();

  // Subtle top-left sunlit sheen + edge aging
  const edgeGrad = ctx.createLinearGradient(x, y, x + w, y + h);
  edgeGrad.addColorStop(0, 'rgba(255,252,240,0.32)');
  edgeGrad.addColorStop(0.65, 'rgba(244,233,210,0)');
  edgeGrad.addColorStop(1, 'rgba(182,150,104,0.22)');
  ctx.fillStyle = edgeGrad;
  ctx.fill();

  // Outer Iron-Gall Ink Border or Hovered Burnished Gold Rim
  ctx.lineWidth = hovered ? 2.8 : 2;
  ctx.strokeStyle = hovered ? '#E8B34A' : card.rarity === 'rare' ? '#B07A1C' : '#261A13';
  ctx.stroke();

  // Inset double hairline
  ctx.strokeStyle = 'rgba(90,66,46,0.45)';
  ctx.lineWidth = 0.9;
  ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);

  if (!playable) {
    ctx.fillStyle = 'rgba(42,30,22,0.28)';
    ctx.fill();
  }

  // 4. Card Title Banner
  const titleX = x + (w > 180 ? 48 : 37);
  const titleW = w - (w > 180 ? 58 : 45);
  ctx.fillStyle = card.upgraded ? '#1C6B4E' : '#1F1712';
  const titleSize = w > 180 ? 14.5 : 11.4;
  ctx.font = `700 ${titleSize}px "Georgia", serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(card.displayName.toUpperCase(), titleX, y + (w > 180 ? 24 : 18.5), titleW);

  // 5. PSI Delta Chip (Top-Right)
  if (card.psi && card.psi !== 0) {
    const psiText = card.psi > 0 ? `+${card.psi} PSI` : `${card.psi} PSI`;
    const chipW = w > 180 ? 58 : 44;
    const chipH = w > 180 ? 20 : 15;
    const chipX = x + w - chipW - 8;
    const chipY = y + (w > 180 ? 37 : 29);
    ctx.fillStyle = card.psi > 0 ? '#B83223' : '#256B66';
    ctx.beginPath();
    ctx.roundRect(chipX, chipY, chipW, chipH, 3);
    ctx.fill();
    ctx.fillStyle = '#FAF2DE';
    ctx.font = `800 ${w > 180 ? 10.5 : 8.8}px "Trebuchet MS", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(psiText, chipX + chipW * 0.5, chipY + chipH * 0.54);
  }

  // 6. Procedural Lithograph Art Vignette
  const artPad = w > 180 ? 16 : 11;
  const artY = y + (w > 180 ? 60 : 46);
  const artH = Math.round(h * 0.37);
  drawCardVignette(ctx, card.art, x + artPad, artY, w - artPad * 2, artH, style);

  // 7. Type Ribbon
  const ribY = artY + artH + 4;
  const ribH = w > 180 ? 22 : 16;
  ctx.fillStyle = style.accent;
  ctx.fillRect(x + artPad, ribY, w - artPad * 2, ribH);
  ctx.fillStyle = '#FAF3E1';
  ctx.font = `800 ${w > 180 ? 10.5 : 8.8}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const rarLabel = card.rarity === 'rare' ? ' · RARE' : card.rarity === 'uncommon' ? ' · UNCOMMON' : '';
  ctx.fillText(`${style.tag}${rarLabel}`, 0, ribY + ribH * 0.54);

  // 8. Rules Text (clean 2–3 lines, Redline-boosted numbers pop in vermilion!)
  const desc = card.desc.replace('{D}', String(computedDmg ?? card.damage ?? ''));
  const fontSize = w > 180 ? 14 : 11.2;
  ctx.font = `600 ${fontSize}px "Segoe UI", "Trebuchet MS", sans-serif`;
  const lines = wrapCardLines(ctx, desc, w - artPad * 2 - 4);
  const lineH = fontSize * 1.32;
  const textStartY = ribY + ribH + (w > 180 ? 20 : 14);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  lines.slice(0, 3).forEach((ln, idx) => {
    ctx.fillStyle = dmgBoosted && idx === 0 ? '#B83223' : '#1F1712';
    ctx.fillText(ln, 0, textStartY + idx * lineH);
  });

  // Redline active micro-tag on bottom edge if boosted
  if (dmgBoosted && redline) {
    ctx.fillStyle = '#B83223';
    ctx.font = `800 ${w > 180 ? 10 : 8.5}px "Trebuchet MS", sans-serif`;
    ctx.fillText('▲ REDLINE +50%', 0, y + h - 11);
  }

  // 9. Embossed Brass Cost Medallion (Top-Left)
  const sealR = w > 180 ? 19 : 14.5;
  const sealX = x + sealR + 4;
  const sealY = y + sealR + 4;
  ctx.beginPath();
  ctx.arc(sealX, sealY, sealR, 0, Math.PI * 2);
  ctx.fillStyle = makeBrassGradient(ctx, sealX - sealR, sealY - sealR, sealR * 2, sealR * 2);
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = '#261A13';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(sealX, sealY, sealR - 3.5, 0, Math.PI * 2);
  ctx.fillStyle = style.accent;
  ctx.fill();

  ctx.fillStyle = '#FFF7E2';
  ctx.font = `800 ${w > 180 ? 18 : 14.5}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(card.cost), sealX, sealY + 1);

  ctx.restore();
  ctx.restore();
}
