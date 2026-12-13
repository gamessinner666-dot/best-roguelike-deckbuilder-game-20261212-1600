// LAST LOCOMOTIVE — Full 1280x800 1920s Sunlit Railway-Lithograph & Brass Drafting Table Renderer.

import { computeCardDamage, getRedlineThreshold, isBoilerRedline } from './boiler.js';
import { drawLithographCard } from './card-art.js';
import { drawEnemyCharacter, drawHeroCharacter } from './characters.js';
import { NODE_META } from './railway-map.js';
import { RELIC_MAP } from './relics.js';
import { drawCrosshatch, drawRivetedPlate, drawWaxSeal, getPaperPattern, getWalnutCanvas, makeBrassGradient } from './textures.js';
import { canPlayCard, CAR_BOUNDS, computeActorPositions, getHazardousCars, getIncomingHeroDamage } from './train-combat.js';

export const CANVAS_W = 1280;
export const CANVAS_H = 800;

export function getHandCardRects(handCount) {
  const w = 154;
  const h = 218;
  const count = Math.max(1, handCount);
  const gap = count <= 5 ? 19 : Math.max(4, Math.floor((848 - count * w) / Math.max(1, count - 1)));
  const totalW = count * w + (count - 1) * gap;
  const startX = Math.round(640 - totalW * 0.5);
  const rects = [];
  const mid = (count - 1) * 0.5;
  for (let i = 0; i < count; i++) {
    const offset = i - mid;
    const x = startX + i * (w + gap);
    const y = 562 + Math.abs(offset) * 5;
    const angle = offset * 0.017;
    rects.push({ x, y, w, h, cx: x + w * 0.5, cy: y + h * 0.5, angle });
  }
  return rects;
}

export function drawTopHud(ctx, run, hitZones) {
  // Walnut strip + lower brass molding
  ctx.fillStyle = '#2B1B12';
  ctx.fillRect(0, 0, CANVAS_W, 44);
  ctx.fillStyle = makeBrassGradient(ctx, 0, 41, CANVAS_W, 3);
  ctx.fillRect(0, 41, CANVAS_W, 3);

  // Title & Milepost Crest
  drawRivetedPlate(ctx, 14, 6, 320, 32, '#21140D', '#C89B4B', 4);
  ctx.fillStyle = '#F5DC9B';
  ctx.font = '800 14px "Georgia", serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('LAST LOCOMOTIVE', 26, 22);
  ctx.fillStyle = '#C9A878';
  ctx.font = '700 10.5px "Trebuchet MS", sans-serif';
  ctx.fillText(`ACT ${run.act} · ${run.map.theme.name}`, 184, 22);

  // Hero Vitals Pill
  drawRivetedPlate(ctx, 348, 6, 286, 32, '#F4E9D2', '#C89B4B', 4);
  ctx.font = '800 13.5px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#B83223';
  ctx.fillText(`♥ ${run.hp}/${run.maxHp}`, 364, 22);
  ctx.fillStyle = '#256B66';
  const blk = run.combat ? run.combat.heroBlock : 0;
  ctx.fillText(`🛡 ${blk}`, 464, 22);
  ctx.fillStyle = '#9B6B18';
  ctx.fillText(`● ${run.gold}G`, 536, 22);

  // Brass Relic Medallions (up to 6 sockets with distinct 2-tone vector icons)
  const relStart = 648;
  for (let i = 0; i < Math.min(6, Math.max(5, run.relics.length)); i++) {
    const cx = relStart + i * 38;
    const cy = 22;
    const relId = run.relics[i];
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.fillStyle = relId ? makeBrassGradient(ctx, cx - 14, cy - 14, 28, 28) : '#21140D';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = relId ? '#F5DC9B' : '#6B4D20';
    ctx.stroke();
    if (relId) {
      const def = RELIC_MAP.get(relId);
      ctx.save();
      ctx.strokeStyle = '#261A13';
      ctx.lineWidth = 1.6;
      if (relId === 'brass_firebox' || relId === 'cinder_lamp') {
        ctx.fillStyle = '#B83223';
        ctx.beginPath(); ctx.moveTo(cx, cy - 8); ctx.quadraticCurveTo(cx + 7, cy - 1, cx + 4, cy + 7); ctx.lineTo(cx - 4, cy + 7); ctx.quadraticCurveTo(cx - 7, cy - 1, cx, cy - 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFE484'; ctx.beginPath(); ctx.arc(cx, cy + 2, 3, 0, Math.PI * 2); ctx.fill();
      } else if (relId === 'coupling_pin' || relId === 'oiled_piston') {
        ctx.lineWidth = 2.3;
        ctx.beginPath(); ctx.ellipse(cx - 3.5, cy, 4.5, 3, -0.4, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(cx + 3.5, cy, 4.5, 3, 0.4, 0, Math.PI * 2); ctx.stroke();
      } else if (relId === 'cast_iron_bell') {
        ctx.fillStyle = '#256B66';
        ctx.beginPath(); ctx.arc(cx, cy - 1, 6.5, Math.PI, 0); ctx.lineTo(cx + 8, cy + 6); ctx.lineTo(cx - 8, cy + 6); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFE484'; ctx.beginPath(); ctx.arc(cx, cy + 7, 2.2, 0, Math.PI * 2); ctx.fill();
      } else if (relId === 'safety_valve' || relId === 'pressure_drum') {
        ctx.fillStyle = '#FAF2DE'; ctx.beginPath(); ctx.arc(cx, cy, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#B83223'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 5, cy - 4); ctx.stroke();
      } else if (relId === 'canyon_compass' || relId === 'brass_sight') {
        ctx.fillStyle = '#2B4F7D'; ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFE484';
        ctx.beginPath(); ctx.moveTo(cx, cy - 6); ctx.lineTo(cx + 3, cy); ctx.lineTo(cx, cy + 6); ctx.lineTo(cx - 3, cy); ctx.closePath(); ctx.fill();
      } else {
        ctx.fillStyle = '#B83223';
        ctx.beginPath(); ctx.moveTo(cx - 5, cy - 6); ctx.lineTo(cx + 5, cy - 6); ctx.lineTo(cx + 2, cy + 7); ctx.lineTo(cx - 2, cy + 7); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
      hitZones.push({ kind: 'relic', relic: def, x: cx - 14, y: cy - 14, w: 28, h: 28 });
    }
  }

  // Right Utility Buttons
  const btns = [
    { id: 'map', label: 'MAP', x: 988 },
    { id: 'deck', label: `DECK ${run.deck.length}`, x: 1056 },
    { id: 'mute', label: run.muted ? 'MUTE' : 'SFX', x: 1134 },
    { id: 'help', label: 'RULES', x: 1200 },
  ];
  for (const b of btns) {
    const bw = b.id === 'deck' ? 72 : 62;
    drawRivetedPlate(ctx, b.x, 8, bw, 28, '#3B271B', '#C89B4B', 4);
    ctx.fillStyle = '#F7EBD2';
    ctx.font = '800 11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.label, b.x + bw * 0.5, 22.5);
    hitZones.push({ kind: 'hud_btn', id: b.id, x: b.x, y: 8, w: bw, h: 28 });
  }
}

function drawCanyonBackdrop(ctx, t, isSunset) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(16, 44, 1248, 500);
  ctx.clip();

  // Sky Gradient (High-key Daylight or Dramatic Sunset Boss)
  const sky = ctx.createLinearGradient(0, 44, 0, 460);
  if (isSunset) {
    sky.addColorStop(0, '#4C4A6E');
    sky.addColorStop(0.48, '#C86446');
    sky.addColorStop(1, '#F2AE57');
  } else {
    sky.addColorStop(0, '#6EA6B8');
    sky.addColorStop(0.5, '#D9C59B');
    sky.addColorStop(1, '#F3D399');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(16, 44, 1248, 500);

  // Sun disk glow
  const sunX = isSunset ? 880 : 940;
  const sunY = isSunset ? 182 : 140;
  const sunGrad = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 180);
  sunGrad.addColorStop(0, isSunset ? 'rgba(255,232,162,0.85)' : 'rgba(255,248,224,0.75)');
  sunGrad.addColorStop(0.4, isSunset ? 'rgba(242,168,87,0.28)' : 'rgba(247,220,160,0.22)');
  sunGrad.addColorStop(1, 'rgba(247,220,160,0)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(16, 44, 1248, 420);

  // Far Canyon Mesas (Parallax Layer 1) with sedimentary rock strata & cast shadows
  const scrollFar = (t * 14) % 1280;
  ctx.fillStyle = isSunset ? '#8B4A4A' : '#C88563';
  for (let rep = -1; rep <= 1; rep++) {
    const ox = rep * 1280 + scrollFar;
    ctx.beginPath();
    ctx.moveTo(ox, 440);
    ctx.lineTo(ox + 90, 268); ctx.lineTo(ox + 260, 268); ctx.lineTo(ox + 330, 340);
    ctx.lineTo(ox + 510, 340); ctx.lineTo(ox + 570, 245); ctx.lineTo(ox + 780, 245);
    ctx.lineTo(ox + 860, 330); ctx.lineTo(ox + 1040, 282); ctx.lineTo(ox + 1190, 282);
    ctx.lineTo(ox + 1280, 440);
    ctx.closePath();
    ctx.fill();
    // Horizontal sedimentary strata lines
    ctx.fillStyle = isSunset ? 'rgba(64,28,36,0.22)' : 'rgba(148,78,52,0.20)';
    ctx.fillRect(ox + 94, 288, 178, 7);
    ctx.fillRect(ox + 574, 272, 214, 9);
    ctx.fillRect(ox + 1038, 304, 158, 7);
    ctx.fillStyle = isSunset ? '#8B4A4A' : '#C88563';
  }

  // Subtle Diagonal Sun-Shaft Wash from upper-right sun
  ctx.save();
  const shaft = ctx.createLinearGradient(960, 60, 460, 480);
  shaft.addColorStop(0, isSunset ? 'rgba(255,214,132,0.16)' : 'rgba(255,246,214,0.18)');
  shaft.addColorStop(1, 'rgba(255,246,214,0)');
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.moveTo(840, 44); ctx.lineTo(1060, 44); ctx.lineTo(660, 510); ctx.lineTo(360, 510);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Mid Terracotta Bluffs (Parallax Layer 2) + Angled Cast Cliff Shadows
  const scrollMid = (t * 36) % 1280;
  for (let rep = -1; rep <= 1; rep++) {
    const ox = rep * 1280 + scrollMid;
    ctx.fillStyle = isSunset ? '#6E352E' : '#A85B40';
    ctx.beginPath();
    ctx.moveTo(ox, 500);
    ctx.lineTo(ox + 140, 335); ctx.lineTo(ox + 360, 335); ctx.lineTo(ox + 440, 405);
    ctx.lineTo(ox + 680, 405); ctx.lineTo(ox + 750, 318); ctx.lineTo(ox + 980, 318);
    ctx.lineTo(ox + 1080, 392); ctx.lineTo(ox + 1280, 392); ctx.lineTo(ox + 1280, 500);
    ctx.closePath();
    ctx.fill();
    // Left-facing shaded cliff planes
    ctx.fillStyle = isSunset ? 'rgba(38,16,22,0.34)' : 'rgba(92,42,26,0.28)';
    ctx.beginPath();
    ctx.moveTo(ox + 140, 335); ctx.lineTo(ox + 210, 335); ctx.lineTo(ox + 170, 440); ctx.lineTo(ox + 85, 440);
    ctx.moveTo(ox + 750, 318); ctx.lineTo(ox + 820, 318); ctx.lineTo(ox + 785, 440); ctx.lineTo(ox + 700, 440);
    ctx.fill();
  }

  // Receding Wooden Telegraph Poles & Sagging Wires whipping past in parallax
  const poleScroll = (t * 140) % 280;
  ctx.strokeStyle = isSunset ? 'rgba(52,26,22,0.52)' : 'rgba(72,42,28,0.44)';
  ctx.lineWidth = 2.6;
  for (let px = -280 + poleScroll; px < 1420; px += 280) {
    ctx.beginPath();
    ctx.moveTo(px, 342); ctx.lineTo(px, 518);
    ctx.moveTo(px - 12, 354); ctx.lineTo(px + 12, 354);
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px - 10, 354);
    ctx.quadraticCurveTo(px + 140, 374, px + 270, 354);
    ctx.stroke();
    ctx.lineWidth = 2.6;
  }

  // Volumetric Seamless Billowing Bezier Steam Plume + Drifting Embers
  ctx.save();
  ctx.fillStyle = isSunset ? 'rgba(156, 102, 92, 0.44)' : 'rgba(156, 170, 166, 0.44)';
  ctx.beginPath();
  ctx.moveTo(78, 304);
  ctx.bezierCurveTo(150, 256, 320, 198, 520, 158);
  ctx.bezierCurveTo(680, 128, 810, 118, 910, 114);
  ctx.bezierCurveTo(860, 156, 680, 186, 500, 208);
  ctx.bezierCurveTo(320, 232, 160, 278, 78, 304);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = isSunset ? 'rgba(252, 224, 178, 0.72)' : 'rgba(250, 242, 223, 0.86)';
  ctx.beginPath();
  for (let i = 0; i <= 26; i++) {
    const p = i / 26;
    const wx = 82 + p * 810;
    const wy = 294 - Math.pow(p, 0.62) * 194 + Math.sin(p * 15) * 6;
    const wr = 15 + p * 28 + Math.sin(p * 23) * 5;
    ctx.moveTo(wx + wr, wy);
    ctx.arc(wx, wy, wr, 0, Math.PI * 2);
  }
  ctx.fill();

  for (let i = 0; i < 14; i++) {
    const prog = ((i * 0.13) + t * 0.25) % 1;
    const ex = 86 + prog * 620;
    const ey = 292 - Math.pow(prog, 0.65) * 185 + Math.sin(i * 4.1 + t * 5) * 14;
    ctx.fillStyle = i % 2 === 0 ? '#FF7A2F' : '#FFD166';
    ctx.globalAlpha = (1 - prog) * 0.85;
    ctx.beginPath(); ctx.arc(ex, ey, 2.2 + (1 - prog) * 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // Monumental Sunlit Sandstone Viaduct Parapet & Arches (y: 516..544)
  ctx.fillStyle = '#5C3B28';
  ctx.fillRect(16, 518, 1248, 26);
  const archScroll = (t * 175) % 160;
  ctx.fillStyle = '#D4A574';
  ctx.fillRect(16, 518, 1248, 9);
  ctx.strokeStyle = '#3A2316';
  ctx.lineWidth = 1.5;
  for (let ax = -160 + archScroll; ax < 1320; ax += 160) {
    ctx.fillStyle = '#B88456';
    ctx.fillRect(ax, 526, 36, 18);
    ctx.strokeRect(ax, 526, 36, 18);
    ctx.fillStyle = '#D4A574';
    ctx.beginPath();
    ctx.moveTo(ax + 36, 526);
    ctx.quadraticCurveTo(ax + 98, 522, ax + 160, 526);
    ctx.lineTo(ax + 160, 534);
    ctx.quadraticCurveTo(ax + 98, 528, ax + 36, 534);
    ctx.closePath();
    ctx.fill();
  }

  // Burnished Steel Rail (y: 516..521)
  ctx.fillStyle = '#4E545A';
  ctx.fillRect(16, 516, 1248, 5);
  ctx.fillStyle = '#C7CFD6';
  ctx.fillRect(16, 516, 1248, 1.5);

  ctx.restore();
}

function drawSpokedWheel(ctx, cx, cy, r, angle) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = '#25201E';
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#C89B4B';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  ctx.rotate(angle);
  ctx.strokeStyle = '#8F7A68';
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * (r - 2), Math.sin(a) * (r - 2));
    ctx.stroke();
  }
  ctx.fillStyle = '#E3BA66';
  ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawThreeCarTrain(ctx, combat, t) {
  const wheelAngle = -t * 7.5;
  const redline = isBoilerRedline(combat.psi, combat.relics);
  const hazardous = getHazardousCars(combat);

  // Locomotive Nose, Smokestack & Cowcatcher (x: 32..142)
  ctx.save();
  ctx.strokeStyle = '#1F1712';
  ctx.lineWidth = 2.2;

  // Smokestack
  ctx.fillStyle = '#2A221F';
  ctx.beginPath();
  ctx.moveTo(64, 378); ctx.lineTo(68, 316); ctx.lineTo(88, 316); ctx.lineTo(92, 378);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#D4A24C';
  ctx.fillRect(62, 310, 32, 9); ctx.strokeRect(62, 310, 32, 9);

  // Cylindrical iron boiler barrel + Brass Steam Dome & Headlamp Glow Cone
  ctx.fillStyle = '#2E2623';
  ctx.beginPath(); ctx.roundRect(56, 374, 88, 108, 10); ctx.fill(); ctx.stroke();
  // Brass steam dome atop boiler
  ctx.fillStyle = '#D4A24C';
  ctx.beginPath(); ctx.arc(114, 374, 15, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  // Brass boiler bands
  ctx.fillStyle = '#C89B4B';
  ctx.fillRect(72, 374, 6, 108);
  ctx.fillRect(108, 374, 6, 108);
  // Headlamp glow cone
  const beam = ctx.createRadialGradient(54, 404, 4, 30, 404, 44);
  beam.addColorStop(0, 'rgba(255,238,168,0.68)');
  beam.addColorStop(1, 'rgba(255,238,168,0)');
  ctx.fillStyle = beam;
  ctx.beginPath(); ctx.arc(46, 404, 38, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FFE799';
  ctx.beginPath(); ctx.arc(54, 404, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Iron Cowcatcher
  ctx.fillStyle = '#3C322D';
  ctx.beginPath();
  ctx.moveTo(56, 444); ctx.lineTo(28, 512); ctx.lineTo(64, 512); ctx.lineTo(64, 444);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Couplers (1-2 and 2-3)
  for (const cx of [436, 816]) {
    ctx.fillStyle = '#241C18';
    ctx.fillRect(cx, 446, 28, 22);
    ctx.strokeRect(cx, 446, 28, 22);
    ctx.fillStyle = '#C89B4B';
    ctx.fillRect(cx + 8, 452, 12, 10);
  }

  // 3 Coupled Train Cars
  const carColors = [
    { body: '#8F2920', trim: '#591A14', plate: 'CAR 1 · ENGINE' },
    { body: '#A84E2C', trim: '#6B321C', plate: 'CAR 2 · BAGGAGE' },
    { body: '#7D2322', trim: '#4F1515', plate: 'CAR 3 · CABOOSE' },
  ];

  CAR_BOUNDS.forEach((b, idx) => {
    const col = carColors[idx];
    const w = b.right - b.left;

    // 3D-Lit Painterly Car Body (sunlit top lacquer -> deep shadow underbelly)
    const carGrad = ctx.createLinearGradient(0, 408, 0, 486);
    carGrad.addColorStop(0, col.body);
    carGrad.addColorStop(0.65, col.body);
    carGrad.addColorStop(1, col.trim);
    ctx.fillStyle = carGrad;
    ctx.beginPath();
    ctx.roundRect(b.left, 408, w, 78, 5);
    ctx.fill();
    ctx.strokeStyle = '#1F1712';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    drawCrosshatch(ctx, b.left + 4, 452, w - 8, 30, -0.5, 6, 'rgba(24,14,10,0.16)');

    // Sunlit timber/steel roof deck lip (y: 404..414)
    ctx.fillStyle = '#3B2B22';
    ctx.fillRect(b.left - 3, 404, w + 6, 9);
    ctx.strokeRect(b.left - 3, 404, w + 6, 9);

    // Vertical wood-plank seams & warm glowing arched carriage windows on flanks
    ctx.strokeStyle = 'rgba(28,16,10,0.28)';
    ctx.lineWidth = 1;
    for (let sx = b.left + 20; sx < b.right - 12; sx += 24) {
      ctx.beginPath(); ctx.moveTo(sx, 416); ctx.lineTo(sx, 480); ctx.stroke();
    }
    // Glowing arched windows positioned cleanly on car outer flanks (away from center HP/Nameplate)
    const winXs = [b.left + 26, b.right - 46];
    for (const wx of winXs) {
      ctx.fillStyle = '#F5B952';
      ctx.beginPath(); ctx.roundRect(wx, 424, 20, 24, [10, 10, 2, 2]); ctx.fill();
      ctx.strokeStyle = '#261A13'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(wx + 10, 424); ctx.lineTo(wx + 10, 448); ctx.moveTo(wx, 436); ctx.lineTo(wx + 20, 436); ctx.stroke();
    }

    // Cream & brass horizontal pinstripes
    ctx.fillStyle = '#E8C574';
    ctx.fillRect(b.left + 2, 413, w - 4, 3);
    ctx.fillRect(b.left + 2, 480, w - 4, 3);

    // Caboose tail lantern accent on far right (x: 1208)
    if (idx === 2) {
      ctx.fillStyle = '#C43A2B';
      ctx.beginPath(); ctx.arc(1216, 434, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFE499';
      ctx.beginPath(); ctx.arc(1216, 434, 3.5, 0, Math.PI * 2); ctx.fill();
    }

    // Riveted Brass Car Nameplate centered at y: 456..476 (strictly below HP bars!)
    const pw = 148;
    const px = b.center - pw * 0.5;
    drawRivetedPlate(ctx, px, 456, pw, 20, '#23160F', '#D4A24C', 3);
    ctx.fillStyle = '#F5DC9B';
    ctx.font = '800 10.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(col.plate, b.center, 466.5);

    // Car-Blast Telegraph Hazard Stripes on deck lip!
    if (hazardous.has(idx)) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(b.left, 398, w, 14);
      ctx.clip();
      ctx.fillStyle = '#B83223';
      ctx.fillRect(b.left, 398, w, 14);
      ctx.fillStyle = '#F2C14E';
      for (let sx = b.left - 20; sx < b.right + 20; sx += 22) {
        ctx.beginPath();
        ctx.moveTo(sx, 412); ctx.lineTo(sx + 10, 398); ctx.lineTo(sx + 20, 398); ctx.lineTo(sx + 10, 412);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Compact hazard warning tag placed cleanly at top of Car (above hero head if occupied, or deck lip if empty)
      const tagW = 136;
      const tagY = combat.heroCar === idx ? 236 : 374;
      drawRivetedPlate(ctx, b.center - tagW * 0.5, tagY, tagW, 22, '#8F1E16', '#F2C14E', 4);
      ctx.fillStyle = '#FFF3D4';
      ctx.font = '800 10.5px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('▲ BLAST ZONE', b.center, tagY + 11.5);
    }

    // Bogies, Rotating Spoked Wheels & Steel Connecting Rods (y = 500, r = 16)
    ctx.fillStyle = '#221C1A';
    ctx.fillRect(b.left + 28, 486, 84, 12);
    ctx.fillRect(b.right - 112, 486, 84, 12);
    drawSpokedWheel(ctx, b.left + 48, 500, 16, wheelAngle);
    drawSpokedWheel(ctx, b.left + 92, 500, 16, wheelAngle);
    drawSpokedWheel(ctx, b.right - 92, 500, 16, wheelAngle);
    drawSpokedWheel(ctx, b.right - 48, 500, 16, wheelAngle);
    // Animated brass/steel coupling connecting rods + rail-friction speed sparks
    const rodDx = Math.cos(wheelAngle) * 7;
    const rodDy = Math.sin(wheelAngle) * 7;
    ctx.strokeStyle = '#C9CFD4'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(b.left + 48 + rodDx, 500 + rodDy); ctx.lineTo(b.left + 92 + rodDx, 500 + rodDy);
    ctx.moveTo(b.right - 92 + rodDx, 500 + rodDy); ctx.lineTo(b.right - 48 + rodDx, 500 + rodDy);
    ctx.stroke();
    // Fiery rail-friction sparks trailing right off the speeding wheels
    ctx.strokeStyle = '#FFD166'; ctx.lineWidth = 1.6;
    for (const wx of [b.left + 92, b.right - 48]) {
      ctx.beginPath();
      ctx.moveTo(wx + 8, 515); ctx.lineTo(wx + 24, 511);
      ctx.moveTo(wx + 12, 516); ctx.lineTo(wx + 32, 514);
      ctx.stroke();
    }
  });

  // Locomotive front drive wheels + heavy piston rod + glowing Redline firebox sparks
  drawSpokedWheel(ctx, 84, 500, 16, wheelAngle);
  drawSpokedWheel(ctx, 122, 500, 16, wheelAngle);
  ctx.strokeStyle = '#E8C574'; ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(84 + Math.cos(wheelAngle) * 7, 500 + Math.sin(wheelAngle) * 7);
  ctx.lineTo(122 + Math.cos(wheelAngle) * 7, 500 + Math.sin(wheelAngle) * 7);
  ctx.stroke();
  if (redline) {
    ctx.fillStyle = 'rgba(255, 168, 52, 0.35)';
    ctx.beginPath(); ctx.arc(138, 466, 26 + Math.sin(t * 10) * 4, 0, Math.PI * 2); ctx.fill();
  }

  ctx.restore();
}

function drawBoilerGauge(ctx, combat, t) {
  const cx = 108;
  const cy = 128;
  const r = 52;
  const redline = isBoilerRedline(combat.psi, combat.relics);
  const redStart = getRedlineThreshold(combat.relics);

  ctx.save();
  // Copper steam pipe connecting gauge to locomotive cab
  ctx.strokeStyle = '#9B6E2B';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(86, 176); ctx.lineTo(86, 314);
  ctx.stroke();
  ctx.strokeStyle = '#E8C574';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(83, 176); ctx.lineTo(83, 314);
  ctx.stroke();

  // Pulsing Redline outer halo
  if (redline) {
    const glow = ctx.createRadialGradient(cx, cy, r - 6, cx, cy, r + 24);
    glow.addColorStop(0, 'rgba(232,120,38,0.55)');
    glow.addColorStop(1, 'rgba(232,120,38,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(cx, cy, r + 24, 0, Math.PI * 2); ctx.fill();
  }

  // Outer Brass Bezel
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = makeBrassGradient(ctx, cx - r, cy - r, r * 2, r * 2);
  ctx.shadowColor = 'rgba(20,10,5,0.48)';
  ctx.shadowBlur = 10;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#261A13';
  ctx.stroke();

  // Ivory Enamel Dial Face
  ctx.beginPath();
  ctx.arc(cx, cy, r - 8, 0, Math.PI * 2);
  ctx.fillStyle = '#F6ECD6';
  ctx.fill();
  ctx.stroke();

  // Arc math: -225 deg to +45 deg (270 deg span)
  const startA = -Math.PI * 1.25;
  const span = Math.PI * 1.5;
  const redA = startA + (redStart / 100) * span;
  const blowA = startA + 0.92 * span;

  // Redline & Blowout colored arcs
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#E88C28';
  ctx.beginPath(); ctx.arc(cx, cy, r - 15, redA, blowA); ctx.stroke();
  ctx.strokeStyle = '#B8281E';
  ctx.beginPath(); ctx.arc(cx, cy, r - 15, blowA, startA + span); ctx.stroke();

  // Tick marks
  ctx.strokeStyle = '#261A13';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 10; i++) {
    const a = startA + (i / 10) * span;
    const r1 = i % 2 === 0 ? r - 21 : r - 18;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.lineTo(cx + Math.cos(a) * (r - 10), cy + Math.sin(a) * (r - 10));
    ctx.stroke();
  }

  // Dial labels
  ctx.fillStyle = redline ? '#B83223' : '#4A3828';
  ctx.font = '800 9.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(redline ? '+50% DMG' : 'BOILER', cx, cy + 20);

  // Trembling Needle
  const jitter = redline ? Math.sin(t * 28) * 0.03 : 0;
  const needleA = startA + (Math.min(100, combat.psi) / 100) * span + jitter;
  ctx.strokeStyle = '#B8281E';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - Math.cos(needleA) * 8, cy - Math.sin(needleA) * 8);
  ctx.lineTo(cx + Math.cos(needleA) * (r - 14), cy + Math.sin(needleA) * (r - 14));
  ctx.stroke();
  ctx.fillStyle = '#261A13';
  ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();

  // Odometer Readout Plate directly below bezel
  drawRivetedPlate(ctx, 44, 184, 128, 22, redline ? '#8F1E16' : '#261A13', redline ? '#F2C14E' : '#C89B4B', 4);
  ctx.fillStyle = '#FFF4DA';
  ctx.font = '800 10.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${combat.psi} PSI · ${redline ? 'REDLINE' : 'STEAM'}`, 108, 195.5);
  ctx.restore();
}

function drawIntentBadge(ctx, enemy, x, isBoss) {
  if (!enemy.intent) return;
  const it = enemy.intent;
  const mult = enemy.soot > 0 ? 0.75 : 1;
  const y = isBoss ? 156 : 190;
  const w = it.kind === 'boss_barrage' ? 148 : 126;
  const h = 38;

  let accent = '#B83223';
  let topText = '';
  let subText = it.label.toUpperCase();

  if (it.kind === 'attack' || it.kind === 'stoke_attack') {
    const v = Math.round(it.val * mult);
    topText = it.hits > 1 ? `ATK ${v}×${it.hits}` : `ATK ${v}`;
  } else if (it.kind === 'block') {
    accent = '#256B66';
    topText = `DEF +${it.val}`;
  } else if (it.kind === 'block_attack') {
    accent = '#9B5A1E';
    topText = `ATK ${Math.round(it.val * mult)} · DEF ${it.block}`;
  } else if (it.kind === 'car_blast') {
    accent = '#C43A2B';
    topText = `BLAST C${it.targetCar + 1} · ${Math.round(it.val * mult)}`;
  } else if (it.kind === 'boss_barrage') {
    accent = '#9E1B1B';
    topText = `ATK ${Math.round(it.val * mult)}×${it.hits} + C${it.targetCar + 1}`;
  }

  ctx.save();
  drawRivetedPlate(ctx, x - w * 0.5, y, w, h, '#F5EBD4', accent, 5);
  ctx.fillStyle = accent;
  ctx.fillRect(x - w * 0.5 + 2, y + 2, w - 4, 21);
  ctx.fillStyle = '#FFF7E4';
  ctx.font = '800 12.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(topText, x, y + 13);
  ctx.fillStyle = '#2B1D14';
  ctx.font = '700 8.8px "Trebuchet MS", sans-serif';
  ctx.fillText(subText, x, y + 30.5, w - 10);

  // 2-Turn Lookahead Micro-Pill (NEXT TURN intent preview for deep planning!)
  if (enemy.nextIntent) {
    const ni = enemy.nextIntent;
    const nxtLabel = ni.kind === 'car_blast' ? `NEXT: BLAST ${ni.val}`
      : ni.kind === 'block' ? `NEXT: DEF +${ni.val}`
      : ni.kind === 'block_attack' ? `NEXT: ATK ${ni.val} + DEF`
      : ni.hits > 1 ? `NEXT: ATK ${ni.val}×${ni.hits}` : `NEXT: ATK ${ni.val}`;
    ctx.fillStyle = 'rgba(38,24,16,0.82)';
    ctx.beginPath(); ctx.roundRect(x - 52, y + h + 3, 104, 15, 3); ctx.fill();
    ctx.fillStyle = '#E8D5B0';
    ctx.font = '700 8.5px "Trebuchet MS", sans-serif';
    ctx.fillText(nxtLabel, x, y + h + 11);
  }
  ctx.restore();
}

function drawActorHpBar(ctx, x, hp, maxHp, block, statuses, incomingDmg = 0, previewDmg = 0) {
  const w = 122;
  const h = 14;
  const y = 417;
  const bx = x - w * 0.5;

  ctx.save();
  ctx.fillStyle = '#221610';
  ctx.beginPath(); ctx.roundRect(bx, y, w, h, 3); ctx.fill();

  const ratio = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
  ctx.fillStyle = '#C43A2B';
  ctx.beginPath(); ctx.roundRect(bx + 1, y + 1, (w - 2) * ratio, h - 2, 2); ctx.fill();

  // Preview damage chunk (glowing gold-crimson) or incoming hero threat
  const threat = previewDmg > 0 ? Math.max(0, previewDmg - block) : Math.max(0, incomingDmg - block);
  if (threat > 0 && hp > 0) {
    const afterRatio = Math.max(0, (hp - threat) / Math.max(1, maxHp));
    const px = bx + 1 + (w - 2) * afterRatio;
    const pw = (w - 2) * (ratio - afterRatio);
    ctx.fillStyle = previewDmg > 0 ? '#F5C45E' : 'rgba(255,220,120,0.62)';
    ctx.fillRect(px, y + 1, pw, h - 2);
  }

  ctx.strokeStyle = '#E8C574';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(bx, y, w, h);

  ctx.font = '800 10.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 2.8;
  ctx.strokeStyle = '#1F1712';
  ctx.strokeText(`${hp}/${maxHp}`, x, y + h * 0.54);
  ctx.fillStyle = '#FFF8E8';
  ctx.fillText(`${hp}/${maxHp}`, x, y + h * 0.54);

  // Verdigris Block Shield cap on left
  if (block > 0) {
    ctx.fillStyle = '#256B66';
    ctx.beginPath(); ctx.arc(bx - 4, y + 7, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#E8C574'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = '#FFF8E8';
    ctx.font = '800 10px "Trebuchet MS", sans-serif';
    ctx.fillText(String(block), bx - 4, y + 7.5);
  }

  // Compact status chips directly under HP bar (y: 435..449)
  let sx = bx;
  for (const st of statuses) {
    const tw = Math.max(36, st.text.length * 6.2 + 8);
    ctx.fillStyle = st.bg;
    ctx.beginPath(); ctx.roundRect(sx, 434, tw, 15, 3); ctx.fill();
    ctx.fillStyle = '#FFF6E2';
    ctx.font = '800 9px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(st.text, sx + tw * 0.5, 442);
    sx += tw + 4;
  }
  ctx.restore();
}

function drawBottomWalnutTray(ctx, run, combat, positions, t, hitZones) {
  // Oiled Walnut Surface + Brass Sill
  ctx.drawImage(getWalnutCanvas(), 0, 544);
  ctx.fillStyle = makeBrassGradient(ctx, 0, 541, CANVAS_W, 5);
  ctx.fillRect(0, 541, CANVAS_W, 5);

  // Left: Steam Energy Pressure Valve (102, 634, r = 52)
  const vx = 102;
  const vy = 634;
  const vr = 50;
  ctx.save();
  // Spoked handwheel
  ctx.strokeStyle = '#B8893A';
  ctx.lineWidth = 6;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    ctx.beginPath(); ctx.moveTo(vx, vy); ctx.lineTo(vx + Math.cos(a) * (vr + 6), vy + Math.sin(a) * (vr + 6)); ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(vx, vy, vr, 0, Math.PI * 2);
  ctx.fillStyle = makeBrassGradient(ctx, vx - vr, vy - vr, vr * 2, vr * 2);
  ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#22140C'; ctx.stroke();

  // Pressurized teal-gold glass core
  const core = ctx.createRadialGradient(vx - 10, vy - 12, 4, vx, vy, vr - 10);
  core.addColorStop(0, '#FFE499');
  core.addColorStop(0.42, '#D98E32');
  core.addColorStop(1, '#256B66');
  ctx.beginPath(); ctx.arc(vx, vy, vr - 10, 0, Math.PI * 2);
  ctx.fillStyle = core;
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFF9E8';
  ctx.font = '800 28px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${combat.energy}/${combat.maxEnergy}`, vx, vy - 2);
  ctx.font = '800 9.5px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#F5DC9B';
  ctx.fillText('STEAM', vx, vy + 22);
  ctx.restore();

  // Draw Pile & Car Position Plaque
  drawRivetedPlate(ctx, 20, 716, 82, 66, '#3B261A', '#C89B4B', 5);
  ctx.fillStyle = '#F5EBD4';
  ctx.font = '800 20px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(combat.drawPile.length), 61, 742);
  ctx.fillStyle = '#D4B483';
  ctx.font = '800 10px "Trebuchet MS", sans-serif';
  ctx.fillText('DRAW', 61, 766);

  drawRivetedPlate(ctx, 110, 716, 94, 66, '#23160F', '#9E7839', 5);
  ctx.fillStyle = '#F5DC9B';
  ctx.font = '800 11px "Trebuchet MS", sans-serif';
  ctx.fillText(`CAR ${combat.heroCar + 1}`, 157, 738);
  ctx.fillStyle = '#C9A878';
  ctx.font = '700 9.5px "Trebuchet MS", sans-serif';
  ctx.fillText('1-5 PLAY', 157, 756);
  ctx.fillText('E END TURN', 157, 770);

  // Right: END TURN Vermilion Brass Button (1094..1254, 602..666)
  const noMoves = !combat.hand.some((c) => canPlayCard(combat, c));
  const btnFill = noMoves ? '#C93A28' : '#9E2B1E';
  drawRivetedPlate(ctx, 1094, 602, 160, 64, btnFill, noMoves ? '#FFE08A' : '#D4A24C', 7);
  ctx.fillStyle = '#FFF7E4';
  ctx.font = '800 18px "Georgia", serif';
  ctx.textAlign = 'center';
  ctx.fillText('END TURN', 1174, 628);
  ctx.fillStyle = '#F5DC9B';
  ctx.font = '800 10.5px "Trebuchet MS", sans-serif';
  ctx.fillText('[E / SPACE]', 1174, 649);
  hitZones.push({ kind: 'end_turn', x: 1094, y: 602, w: 160, h: 64 });

  // Exhaust & Discard Piles
  drawRivetedPlate(ctx, 1084, 716, 82, 66, '#23160F', '#9E7839', 5);
  ctx.fillStyle = '#D9A742';
  ctx.font = '800 18px "Trebuchet MS", sans-serif';
  ctx.fillText(String(combat.exhaustPile.length), 1125, 742);
  ctx.fillStyle = '#C9A878';
  ctx.font = '800 10px "Trebuchet MS", sans-serif';
  ctx.fillText('EXHAUST', 1125, 766);

  drawRivetedPlate(ctx, 1174, 716, 82, 66, '#3B261A', '#C89B4B', 5);
  ctx.fillStyle = '#F5EBD4';
  ctx.font = '800 20px "Trebuchet MS", sans-serif';
  ctx.fillText(String(combat.discardPile.length), 1215, 742);
  ctx.fillStyle = '#D4B483';
  ctx.font = '800 10px "Trebuchet MS", sans-serif';
  ctx.fillText('DISCARD', 1215, 766);

  // Center Hand Cards (non-hovered first, hovered on top!)
  const rects = getHandCardRects(combat.hand.length);
  const activeIdx = combat.selectedCardIdx >= 0 ? combat.selectedCardIdx : combat.hoveredCardIdx;
  const targetEnemy = combat.enemies.find((e) => e.alive && e.uid === combat.selectedEnemyUid) ?? combat.enemies.find((e) => e.alive) ?? null;

  for (let i = 0; i < combat.hand.length; i++) {
    const r = rects[i];
    hitZones.push({ kind: 'hand_card', index: i, x: r.x, y: r.y - 24, w: r.w, h: r.h + 24 });
    if (i === activeIdx) continue;
    drawLithographCard(ctx, combat.hand[i], r.cx, r.cy, r.w, r.h, {
      angle: r.angle,
      hovered: false,
      playable: canPlayCard(combat, combat.hand[i]),
      combat,
      targetEnemy,
    });
  }

  // Draw Active/Hovered Card + Glowing Targeting Arc + Lethal Preview!
  if (activeIdx >= 0 && combat.hand[activeIdx]) {
    const card = combat.hand[activeIdx];
    const r = rects[activeIdx];
    const liftCy = r.cy - 32;
    drawLithographCard(ctx, card, r.cx, liftCy, r.w, r.h, {
      angle: 0,
      hovered: true,
      playable: canPlayCard(combat, card),
      combat,
      targetEnemy,
      scale: 1.06,
    });

    if (canPlayCard(combat, card) && targetEnemy && (card.target === 'enemy' || card.target === 'car')) {
      const tx = positions.get(targetEnemy.uid) ?? CAR_BOUNDS[targetEnemy.car].center;
      const ty = 326;
      const startX = r.cx;
      const startY = liftCy - r.h * 0.52;
      const ctrlX = (startX + tx) * 0.5;
      const ctrlY = Math.min(startY, ty) - 96;

      ctx.save();
      ctx.strokeStyle = '#E8A838';
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 7]);
      ctx.lineDashOffset = -t * 48;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(ctrlX, ctrlY, tx, ty);
      ctx.stroke();
      ctx.setLineDash([]);

      // Target reticle ring + Damage/Lethal Preview Pill
      ctx.strokeStyle = '#FFE08A';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(tx, ty, 24 + Math.sin(t * 7) * 3, 0, Math.PI * 2); ctx.stroke();

      const dmg = computeCardDamage(card, combat, targetEnemy) * (card.hits ?? 1);
      if (dmg > 0) {
        const lethal = dmg >= targetEnemy.hp + targetEnemy.block;
        const badgeText = lethal ? `${dmg} DMG · LETHAL!` : `${dmg} DMG`;
        const bw = lethal ? 128 : 74;
        drawRivetedPlate(ctx, tx - bw * 0.5, 252, bw, 24, lethal ? '#9E1B1B' : '#2B1C13', '#FFE08A', 5);
        ctx.fillStyle = '#FFF8E4';
        ctx.font = '800 11.5px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(badgeText, tx, 264.5);
      }
      ctx.restore();
    }
  }
}

export function renderCombatScene(ctx, run, t, hitZones) {
  const combat = run.combat;
  const isBoss = combat.encounterKind === 'boss';

  ctx.save();
  if (combat.shake > 0.2) {
    const sx = (Math.random() - 0.5) * combat.shake;
    const sy = (Math.random() - 0.5) * combat.shake;
    ctx.translate(sx, sy);
  }

  // Side Walnut Desk Bezels
  ctx.fillStyle = '#261810';
  ctx.fillRect(0, 44, 16, 500);
  ctx.fillRect(1264, 44, 16, 500);
  ctx.fillStyle = '#C89B4B';
  ctx.fillRect(14, 44, 2, 500);
  ctx.fillRect(1264, 44, 2, 500);

  drawCanyonBackdrop(ctx, t, isBoss);
  drawThreeCarTrain(ctx, combat, t);
  drawBoilerGauge(ctx, combat, t);

  const positions = computeActorPositions(combat.heroCar, combat.enemies);
  const heroX = positions.get('hero') ?? CAR_BOUNDS[combat.heroCar].center;
  const incoming = getIncomingHeroDamage(combat);

  // Hero Actor & HP Bar + Active Synergy & Tactical Threat Badges
  drawHeroCharacter(ctx, heroX, 408, t, { lunge: combat.heroLunge, hurt: combat.heroHurt });
  const heroStatuses = [];
  if (incoming > 0) {
    const net = Math.max(0, incoming - combat.heroBlock);
    heroStatuses.push({ text: net > 0 ? `IN ${incoming} (${net} NET)` : `IN ${incoming} · SAFE`, bg: net > 0 ? '#9E1B1B' : '#256B66' });
  }
  if (combat.powers.redlineBonusDmg) heroStatuses.push({ text: `PISTONS +${combat.powers.redlineBonusDmg}`, bg: '#B07A1C' });
  if (combat.heroPlating > 0) heroStatuses.push({ text: `PLATE ${combat.heroPlating}`, bg: '#256B66' });
  drawActorHpBar(ctx, heroX, run.hp, run.maxHp, combat.heroBlock, heroStatuses, incoming, 0);

  // Subtle Top-Center Tactical Banner showing active Boiler Redline + Car-Blast Dodge Synergy!
  if (isBoilerRedline(combat.psi, combat.relics) || getHazardousCars(combat).has(combat.heroCar)) {
    const hazOnHero = getHazardousCars(combat).has(combat.heroCar);
    const msg = hazOnHero
      ? `REDLINE +50% DMG  ·  DASH OFF CAR ${combat.heroCar + 1} TO DODGE BLAST`
      : `REDLINE ACTIVE (+50% ATTACK DMG)  ·  ${100 - combat.psi} PSI TO BLOWOUT`;
    const bw = 428;
    drawRivetedPlate(ctx, 640 - bw * 0.5, 56, bw, 24, 'rgba(36,22,14,0.88)', '#E8B34A', 5);
    ctx.fillStyle = '#FFE8A3';
    ctx.font = '800 10.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(msg, 640, 68.5);
  }

  // Enemies, Intents & HP Bars
  const activeIdx = combat.selectedCardIdx >= 0 ? combat.selectedCardIdx : combat.hoveredCardIdx;
  const activeCard = activeIdx >= 0 ? combat.hand[activeIdx] : null;

  for (const foe of combat.enemies) {
    if (!foe.alive) continue;
    const ex = positions.get(foe.uid) ?? CAR_BOUNDS[foe.car].center;
    drawEnemyCharacter(ctx, foe, ex, 408, t);
    drawIntentBadge(ctx, foe, ex, foe.isBoss);

    let previewDmg = 0;
    if (activeCard && canPlayCard(combat, activeCard) && activeCard.damage) {
      if (activeCard.target === 'all' || (activeCard.target === 'enemy' && foe.uid === combat.selectedEnemyUid)) {
        previewDmg = computeCardDamage(activeCard, combat, foe) * (activeCard.hits ?? 1);
      }
    }

    const st = [];
    if (foe.scald > 0) st.push({ text: `SCALD ${foe.scald}`, bg: '#B84B1C' });
    if (foe.rattled > 0) st.push({ text: `RAT ${foe.rattled}`, bg: '#6E2B7A' });
    if (foe.soot > 0) st.push({ text: `SOOT ${foe.soot}`, bg: '#3E4852' });
    drawActorHpBar(ctx, ex, foe.hp, foe.maxHp, foe.block, st, 0, previewDmg);

    hitZones.push({ kind: 'enemy', uid: foe.uid, x: ex - 64, y: 230, w: 128, h: 196 });
  }

  // Live Particles & Floating Damage Popups
  for (const p of combat.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  for (const pop of combat.popups) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, pop.life * 2);
    ctx.font = `800 ${Math.round(24 * pop.scale)}px "Trebuchet MS", sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = '#1F1712';
    ctx.strokeText(pop.text, pop.x, pop.y);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
    ctx.restore();
  }

  drawBottomWalnutTray(ctx, run, combat, positions, t, hitZones);
  ctx.restore();
}

export function renderMapScene(ctx, run, t, hitZones) {
  // Full walnut drafting table background
  ctx.fillStyle = '#24170F';
  ctx.fillRect(0, 44, CANVAS_W, CANVAS_H - 44);
  ctx.drawImage(getWalnutCanvas(), 0, 544);

  // Unrolled Cream Drafting-Linen Railway Survey Map (104..1176, 66..752)
  const mx = 104;
  const my = 66;
  const mw = 1072;
  const mh = 686;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.62)';
  ctx.shadowBlur = 24;
  ctx.fillStyle = getPaperPattern(ctx);
  ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 6); ctx.fill();
  ctx.shadowBlur = 0;

  ctx.strokeStyle = '#261A13';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(mx + 10, my + 10, mw - 20, mh - 20);
  ctx.strokeStyle = 'rgba(90,66,46,0.45)';
  ctx.lineWidth = 1;
  ctx.strokeRect(mx + 16, my + 16, mw - 32, mh - 32);

  // 4 Brass Corner Tacks
  for (const [tx, ty] of [[mx + 22, my + 22], [mx + mw - 22, my + 22], [mx + 22, my + mh - 22], [mx + mw - 22, my + mh - 22]]) {
    ctx.beginPath(); ctx.arc(tx, ty, 7, 0, Math.PI * 2);
    ctx.fillStyle = makeBrassGradient(ctx, tx - 7, ty - 7, 14, 14);
    ctx.fill(); ctx.strokeStyle = '#261A13'; ctx.lineWidth = 1.5; ctx.stroke();
  }

  // Subtle Canyon Topographic Contour Rings
  ctx.strokeStyle = 'rgba(155,112,68,0.20)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.ellipse(380 + i * 110, 380 + (i % 2 === 0 ? -40 : 40), 140 + i * 24, 70 + i * 16, 0.2, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Survey Title Banner
  ctx.fillStyle = '#1F1712';
  ctx.font = '800 24px "Georgia", serif';
  ctx.textAlign = 'center';
  ctx.fillText(`TRANS-CANYON RAILWAY SURVEY — ACT ${run.act}: ${run.map.theme.name}`, 640, 114);
  ctx.fillStyle = '#7A4E2D';
  ctx.font = '700 12px "Trebuchet MS", sans-serif';
  ctx.fillText('CHOOSE YOUR NEXT STATION ALONG THE VIADUCT · TERMINUS BOSS AHEAD', 640, 138);

  // Brass Compass Rose (bottom-left of map)
  const crx = 186;
  const cry = 656;
  ctx.strokeStyle = '#8C622B';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(crx, cry, 38, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(crx, cry, 30, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx.beginPath();
    ctx.moveTo(crx, cry);
    ctx.lineTo(crx + Math.cos(a) * 34, cry + Math.sin(a) * 34);
    ctx.stroke();
  }
  ctx.fillStyle = '#5C3B28';
  ctx.font = '800 10px "Georgia", serif';
  ctx.fillText('N', crx, cry - 44);

  // Railway Tracks (double rails + wooden sleepers)
  const nodeMap = new Map(run.map.nodes.map((n) => [n.id, n]));
  for (const a of run.map.nodes) {
    for (const bid of a.next) {
      const b = nodeMap.get(bid);
      if (!b) continue;
      const isTravelled = a.cleared && (b.cleared || b.id === run.map.currentNodeId);
      const isNext = a.id === run.map.currentNodeId && run.map.availableIds.includes(b.id);
      ctx.strokeStyle = isTravelled ? '#9C2F24' : isNext ? '#C88928' : 'rgba(58,41,31,0.45)';
      ctx.lineWidth = isTravelled || isNext ? 4.5 : 2.5;
      ctx.setLineDash(isTravelled ? [] : [8, 5]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.bezierCurveTo((a.x + b.x) * 0.5, a.y, (a.x + b.x) * 0.5, b.y, b.x, b.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // Station Nodes
  let inspectorNode = null;
  for (const node of run.map.nodes) {
    const isAvail = run.map.availableIds.includes(node.id);
    const isCur = node.id === run.map.currentNodeId;
    const isHovered = run.hoveredMapNodeId === node.id;
    const meta = NODE_META[node.kind];
    const nr = node.kind === 'boss' ? 34 : 23;

    if (isAvail) {
      // Pulsing Burnished Gold Ring
      ctx.strokeStyle = '#E89B2D';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(node.x, node.y, nr + 7 + Math.sin(t * 5) * 2.5, 0, Math.PI * 2);
      ctx.stroke();
      hitZones.push({ kind: 'map_node', nodeId: node.id, x: node.x - nr - 8, y: node.y - nr - 8, w: (nr + 8) * 2, h: (nr + 8) * 2 });
      if (isHovered || !inspectorNode) inspectorNode = node;
    }

    if (node.cleared && !isCur) {
      drawWaxSeal(ctx, node.x, node.y, nr, '#9C2F24', '✓');
    } else {
      ctx.beginPath();
      ctx.arc(node.x, node.y, nr, 0, Math.PI * 2);
      ctx.fillStyle = isCur ? '#2B1C13' : node.kind === 'boss' ? '#8F1E16' : isAvail ? '#FFF4DA' : '#E5D4B3';
      ctx.fill();
      ctx.lineWidth = isAvail || isCur ? 2.8 : 1.8;
      ctx.strokeStyle = isCur ? '#F2C14E' : '#261A13';
      ctx.stroke();

      ctx.fillStyle = isCur || node.kind === 'boss' ? '#FFF4DA' : '#1F1712';
      ctx.font = `800 ${node.kind === 'boss' ? 20 : 16}px "Georgia", serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const glyphMap = { combat: '⚔', elite: '★', rest: '▲', shop: '⚙', event: '?', boss: '☠' };
      ctx.fillText(isCur ? '▶' : (glyphMap[node.kind] ?? meta.icon), node.x, node.y + 1);
    }

    ctx.fillStyle = '#2E1F16';
    ctx.font = '800 9.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(node.kind === 'boss' ? 'TERMINUS' : meta.label.toUpperCase(), node.x, node.y + nr + 14);
  }

  // Floating Parchment Station Ticket Inspector (bottom-right of map)
  if (inspectorNode) {
    const meta = NODE_META[inspectorNode.kind];
    const tx = 758;
    const ty = 626;
    drawRivetedPlate(ctx, tx, ty, 386, 94, '#2B1C13', '#D4A24C', 6);
    ctx.fillStyle = '#F5DC9B';
    ctx.font = '800 14px "Georgia", serif';
    ctx.textAlign = 'left';
    ctx.fillText(`NEXT STOP · MILE ${inspectorNode.mile} · ${meta.label.toUpperCase()}`, tx + 16, ty + 26);
    ctx.fillStyle = '#EFE3C8';
    ctx.font = '600 12px "Segoe UI", sans-serif';
    ctx.fillText(meta.desc, tx + 16, ty + 52, 354);
    ctx.fillStyle = '#E8A838';
    ctx.font = '800 11px "Trebuchet MS", sans-serif';
    ctx.fillText('CLICK PULSING STATION RING TO ADVANCE TRAIN →', tx + 16, ty + 76);
  }

  ctx.restore();
}

export function renderRewardScene(ctx, run, t, hitZones) {
  // Keep sunlit canyon train rolling behind a warm sepia scrim
  if (run.combat) renderCombatScene(ctx, run, t, []);
  ctx.fillStyle = 'rgba(26, 15, 9, 0.62)';
  ctx.fillRect(0, 44, CANVAS_W, CANVAS_H - 44);

  const bx = 132;
  const by = 82;
  const bw = 1016;
  const bh = 664;

  // Embossed Railway Dispatch Reward Board
  drawRivetedPlate(ctx, bx, by, bw, bh, '#2B1C13', '#D4A24C', 10);
  ctx.fillStyle = getPaperPattern(ctx);
  ctx.beginPath(); ctx.roundRect(bx + 14, by + 14, bw - 28, bh - 28, 6); ctx.fill();
  ctx.strokeStyle = '#261A13';
  ctx.lineWidth = 2;
  ctx.strokeRect(bx + 20, by + 20, bw - 40, bh - 40);

  // Header Ribbon
  ctx.fillStyle = '#8F2622';
  ctx.fillRect(bx + 20, by + 20, bw - 40, 54);
  ctx.fillStyle = '#FAF2DE';
  ctx.font = '800 22px "Georgia", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CARRIAGE CLEARED · SELECT A DISPATCH CARD', 640, by + 48);

  const rew = run.reward;
  // Loot Chips Row (Gold + Brass Fitting Relic)
  drawRivetedPlate(ctx, 210, 174, 210, 42, '#2B1C13', '#D4A24C', 6);
  ctx.fillStyle = '#F5DC9B';
  ctx.font = '800 15px "Trebuchet MS", sans-serif';
  ctx.fillText(`● +${rew.gold} GOLD CLAIMED`, 315, 195);

  if (rew.relic) {
    drawRivetedPlate(ctx, 446, 174, 624, 42, '#256B66', '#E8C574', 6);
    ctx.fillStyle = '#FFF7E4';
    ctx.font = '800 13.5px "Trebuchet MS", sans-serif';
    ctx.fillText(`★ BRASS FITTING: ${rew.relic.name.toUpperCase()} — ${rew.relic.desc}`, 758, 195);
  }

  // 3 Oversized Illustrated Lithograph Cards (224x316px, clean 72px spacing)
  const cw = 224;
  const ch = 316;
  const xs = [232, 528, 824];
  const cy = 414;
  rew.cards.forEach((card, idx) => {
    const cx = xs[idx] + cw * 0.5;
    const hovered = run.hoveredRewardIdx === idx;
    drawLithographCard(ctx, card, cx, hovered ? cy - 12 : cy, cw, ch, {
      hovered,
      playable: true,
      scale: hovered ? 1.04 : 1,
    });
    hitZones.push({ kind: 'reward_card', index: idx, x: xs[idx], y: cy - ch * 0.5 - 12, w: cw, h: ch + 12 });
  });

  // Skip & Claim +15G Button
  drawRivetedPlate(ctx, 512, 628, 256, 52, '#3B271B', '#D4A24C', 7);
  ctx.fillStyle = '#F7EBD2';
  ctx.font = '800 15px "Georgia", serif';
  ctx.textAlign = 'center';
  ctx.fillText('SKIP & CLAIM +15 GOLD', 640, 655);
  hitZones.push({ kind: 'reward_skip', x: 512, y: 628, w: 256, h: 52 });
}

export function renderModalScene(ctx, run, t, hitZones) {
  // Renders Title/Crew Select, Rest Water Tower, Shop Depot, Signal Event, Deck Viewer, Rules, or Run End
  ctx.fillStyle = '#22150D';
  ctx.fillRect(0, 44, CANVAS_W, CANVAS_H - 44);
  if (run.mode !== 'title') {
    drawCanyonBackdrop(ctx, t, false);
    ctx.fillStyle = 'rgba(26,15,9,0.58)';
    ctx.fillRect(0, 44, CANVAS_W, CANVAS_H - 44);
  } else {
    drawCanyonBackdrop(ctx, t, false);
    ctx.fillStyle = 'rgba(24,14,9,0.44)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }

  const bx = 160;
  const by = 92;
  const bw = 960;
  const bh = 636;
  drawRivetedPlate(ctx, bx, by, bw, bh, '#2B1C13', '#D4A24C', 10);
  ctx.fillStyle = getPaperPattern(ctx);
  ctx.beginPath(); ctx.roundRect(bx + 14, by + 14, bw - 28, bh - 28, 6); ctx.fill();
  ctx.strokeStyle = '#261A13'; ctx.lineWidth = 2;
  ctx.strokeRect(bx + 20, by + 20, bw - 40, bh - 40);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (run.mode === 'title') {
    ctx.fillStyle = '#8F2622';
    ctx.font = '800 44px "Georgia", serif';
    ctx.fillText('LAST LOCOMOTIVE', 640, 174);
    ctx.fillStyle = '#3B271B';
    ctx.font = '700 16px "Georgia", serif';
    ctx.fillText('Shift across three coupled train cars, stoke the Brass Boiler into Redline, and outrun the Baron.', 640, 214);

    run.crews.forEach((crew, idx) => {
      const cx = 216 + idx * 292;
      const sel = run.selectedCrewIdx === idx;
      drawRivetedPlate(ctx, cx, 268, 264, 248, sel ? '#3B2418' : '#261911', sel ? '#FFE08A' : '#9E7839', 8);
      ctx.fillStyle = '#F5DC9B';
      ctx.font = '800 15px "Georgia", serif';
      ctx.fillText(crew.name.split(' · ')[0].toUpperCase(), cx + 132, 304);
      ctx.fillStyle = '#E89B2D';
      ctx.font = '800 12px "Trebuchet MS", sans-serif';
      ctx.fillText(crew.role.toUpperCase(), cx + 132, 328);
      ctx.fillStyle = '#EFE3C8';
      ctx.font = '600 12.5px "Segoe UI", sans-serif';
      ctx.fillText(`HP ${crew.maxHp} · Start ${crew.startPsi} PSI`, cx + 132, 362);
      const words = crew.tagline.split(' ');
      let l1 = ''; let l2 = '';
      for (const w of words) { if (l1.length < 28) l1 += `${w} `; else l2 += `${w} `; }
      ctx.fillText(l1.trim(), cx + 132, 412, 234);
      ctx.fillText(l2.trim(), cx + 132, 434, 234);
      ctx.fillStyle = sel ? '#FFE08A' : '#B89B6E';
      ctx.font = '800 12px "Trebuchet MS", sans-serif';
      ctx.fillText(sel ? '★ SELECTED CREW' : 'CLICK TO SELECT', cx + 132, 486);
      hitZones.push({ kind: 'select_crew', index: idx, x: cx, y: 268, w: 264, h: 248 });
    });

    drawRivetedPlate(ctx, 470, 566, 340, 68, '#A62D20', '#FFE08A', 8);
    ctx.fillStyle = '#FFF8E4';
    ctx.font = '800 22px "Georgia", serif';
    ctx.fillText('BOARD THE TRAIN →', 640, 601);
    hitZones.push({ kind: 'start_run', x: 470, y: 566, w: 340, h: 68 });
  } else if (run.mode === 'rest') {
    ctx.fillStyle = '#8F2622';
    ctx.font = '800 28px "Georgia", serif';
    ctx.fillText('WATER TOWER · TENDER STOP', 640, 174);
    const healAmt = Math.round(run.maxHp * 0.35);
    drawRivetedPlate(ctx, 250, 260, 340, 220, '#256B66', '#E8C574', 8);
    ctx.fillStyle = '#FFF7E4';
    ctx.font = '800 20px "Georgia", serif';
    ctx.fillText('REFILL TENDER', 420, 326);
    ctx.font = '700 14px "Segoe UI", sans-serif';
    ctx.fillText(`Restore +${healAmt} HP`, 420, 368);
    hitZones.push({ kind: 'rest_heal', x: 250, y: 260, w: 340, h: 220 });

    drawRivetedPlate(ctx, 690, 260, 340, 220, '#8F3E1E', '#E8C574', 8);
    ctx.fillStyle = '#FFF7E4';
    ctx.font = '800 20px "Georgia", serif';
    ctx.fillText('TEMPER A CARD', 860, 326);
    ctx.font = '700 14px "Segoe UI", sans-serif';
    ctx.fillText('Upgrade a random card to +', 860, 368);
    hitZones.push({ kind: 'rest_upgrade', x: 690, y: 260, w: 340, h: 220 });
  } else if (run.mode === 'shop') {
    ctx.fillStyle = '#8F2622';
    ctx.font = '800 26px "Georgia", serif';
    ctx.fillText(`BRASS DEPOT · GOLD: ${run.gold}G`, 640, 152);
    const shop = run.shop;
    shop.cards.forEach((item, idx) => {
      const cx = 310 + idx * 240;
      if (!item.sold) {
        drawLithographCard(ctx, item.card, cx, 346, 174, 246, { playable: run.gold >= item.price });
        drawRivetedPlate(ctx, cx - 64, 486, 128, 34, run.gold >= item.price ? '#256B66' : '#4A3A30', '#E8C574', 5);
        ctx.fillStyle = '#FFF7E4';
        ctx.font = '800 13px "Trebuchet MS", sans-serif';
        ctx.fillText(`BUY · ${item.price}G`, cx, 504);
        hitZones.push({ kind: 'shop_buy_card', index: idx, x: cx - 87, y: 223, w: 174, h: 300 });
      }
    });
    if (shop.relic && !shop.relicSold) {
      drawRivetedPlate(ctx, 250, 548, 520, 54, '#2B1C13', '#E8C574', 6);
      ctx.fillStyle = '#F5DC9B';
      ctx.font = '800 13px "Trebuchet MS", sans-serif';
      ctx.fillText(`★ ${shop.relic.name.toUpperCase()} (${shop.relicPrice}G) — ${shop.relic.desc}`, 510, 575);
      hitZones.push({ kind: 'shop_buy_relic', x: 250, y: 548, w: 520, h: 54 });
    }
    drawRivetedPlate(ctx, 810, 548, 220, 54, '#8F2622', '#F5DC9B', 6);
    ctx.fillStyle = '#FFF7E4';
    ctx.font = '800 15px "Georgia", serif';
    ctx.fillText('DEPART STATION →', 920, 575);
    hitZones.push({ kind: 'close_stop', x: 810, y: 548, w: 220, h: 54 });
  } else if (run.mode === 'event') {
    const ev = run.activeEvent;
    ctx.fillStyle = '#8F2622';
    ctx.font = '800 28px "Georgia", serif';
    ctx.fillText(`SIGNAL BOX · ${ev.title.toUpperCase()}`, 640, 178);
    ctx.fillStyle = '#2B1C13';
    ctx.font = '600 15px "Georgia", serif';
    ctx.fillText(ev.body, 640, 238, 820);
    ev.choices.forEach((ch, idx) => {
      const cy = 320 + idx * 84;
      drawRivetedPlate(ctx, 280, cy, 720, 62, '#2B1C13', '#D4A24C', 7);
      ctx.fillStyle = '#F7EBD2';
      ctx.font = '700 15px "Trebuchet MS", sans-serif';
      ctx.fillText(ch.label, 640, cy + 32);
      hitZones.push({ kind: 'event_choice', index: idx, x: 280, y: cy, w: 720, h: 62 });
    });
  } else if (run.mode === 'deck' || run.mode === 'help') {
    ctx.fillStyle = '#8F2622';
    ctx.font = '800 24px "Georgia", serif';
    ctx.fillText(run.mode === 'deck' ? `MANIFEST DECK (${run.deck.length} CARDS)` : 'CONDUCTOR FIELD MANUAL', 640, 148);
    if (run.mode === 'deck') {
      run.deck.slice(0, 12).forEach((c, idx) => {
        const col = idx % 6;
        const row = Math.floor(idx / 6);
        drawLithographCard(ctx, c, 260 + col * 152, 286 + row * 212, 136, 192, { playable: true });
      });
      if (run.deck.length > 12) {
        ctx.fillStyle = '#5A4233';
        ctx.font = '700 12px "Trebuchet MS", sans-serif';
        ctx.fillText(`+ ${run.deck.length - 12} more cards in your manifest`, 640, 624);
      }
    } else {
      const lines = [
        '1. THREE COUPLED TRAIN CARS: Hero & raiders fight across Engine, Baggage & Caboose.',
        '2. DODGE & SHOVE: Dash cars to evade ⚠ BLAST ZONE telegraphs; Shove foes for +6 Collision dmg.',
        '3. BRASS BOILER (0–100 PSI): Stoke past 60 PSI for REDLINE (+50% Attack dmg). 100 PSI = BLOWOUT!',
        '4. CONTROLS: Click cards or press [1-5] to play, [Tab] cycle target, [E/Space] End Turn, [M] Map, [D] Deck.',
      ];
      ctx.textAlign = 'left';
      ctx.fillStyle = '#261A13';
      ctx.font = '700 15px "Segoe UI", sans-serif';
      lines.forEach((ln, i) => ctx.fillText(ln, 230, 240 + i * 68, 820));
    }
    drawRivetedPlate(ctx, 540, 648, 200, 48, '#8F2622', '#F5DC9B', 6);
    ctx.fillStyle = '#FFF7E4';
    ctx.font = '800 15px "Georgia", serif';
    ctx.textAlign = 'center';
    ctx.fillText('CLOSE', 640, 673);
    hitZones.push({ kind: 'close_overlay', x: 540, y: 648, w: 200, h: 48 });
  } else if (run.mode === 'run_end') {
    const won = run.runWon;
    drawWaxSeal(ctx, 640, 230, 52, won ? '#256B66' : '#9C2F24', won ? '★' : '☠');
    ctx.fillStyle = won ? '#256B66' : '#8F2622';
    ctx.font = '800 34px "Georgia", serif';
    ctx.fillText(won ? 'TERMINUS REACHED — VICTORY' : 'DERAILED IN THE GORGE', 640, 326);
    ctx.fillStyle = '#2B1C13';
    ctx.font = '700 16px "Trebuchet MS", sans-serif';
    ctx.fillText(`ACT ${run.act} · ${run.deck.length} CARDS · ${run.relics.length} BRASS FITTINGS · ${run.gold} GOLD`, 640, 386);
    drawRivetedPlate(ctx, 490, 486, 300, 60, '#A62D20', '#FFE08A', 8);
    ctx.fillStyle = '#FFF7E4';
    ctx.font = '800 18px "Georgia", serif';
    ctx.fillText('BOARD NEW RUN [R]', 640, 517);
    hitZones.push({ kind: 'restart_run', x: 490, y: 486, w: 300, h: 60 });
  }
}
