// LAST LOCOMOTIVE v2 — Sculpted WPA / Banner Saga Lithograph Character & Boss Illustrations.
// Features dynamic 3/4 combat stances, layered coat drapery, 2-tone cel shading, and upper-right #FFF3D1 sun rim-lights.

import { drawCrosshatch } from './textures.js';

function drawContactShadow(ctx, x, footY, rx = 42) {
  ctx.save();
  const g = ctx.createRadialGradient(x, footY, 4, x, footY, rx);
  g.addColorStop(0, 'rgba(22,12,7,0.62)');
  g.addColorStop(0.65, 'rgba(22,12,7,0.34)');
  g.addColorStop(1, 'rgba(22,12,7,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x + 2, footY, rx, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawHeroCharacter(ctx, x, footY, t, state = {}) {
  const bob = Math.sin(t * 2.5) * 1.8;
  const wind = Math.sin(t * 4.2) * 6;
  const lungeX = (state.lunge ?? 0) * 26;
  const bx = x + lungeX;

  drawContactShadow(ctx, bx, footY, 44);

  ctx.save();
  ctx.translate(bx, footY + bob);
  if (state.hurt > 0) ctx.filter = 'brightness(1.32)';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // 1. Billowing Split Crimson Duster Coat & Trailing Scarf (dynamic leftward wind sweep)
  ctx.fillStyle = '#5E1D16';
  ctx.strokeStyle = '#1E140F';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(-10, -84);
  ctx.bezierCurveTo(-36, -70, -52 - wind, -36, -62 - wind * 1.2, -10);
  ctx.lineTo(-30 - wind * 0.5, -14);
  ctx.quadraticCurveTo(-22, -38, -8, -54);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Flowing golden-ochre neck scarf whipping back
  ctx.fillStyle = '#D99B38';
  ctx.beginPath();
  ctx.moveTo(-6, -92);
  ctx.bezierCurveTo(-28, -96, -46 - wind, -82, -56 - wind * 1.1, -68);
  ctx.lineTo(-46 - wind * 0.9, -62);
  ctx.bezierCurveTo(-34, -74, -18, -82, -4, -84);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 2. Dynamic Bent-Knee Riding Stance (planted heeled leather boots)
  ctx.fillStyle = '#2A201B';
  // Back leg bent forward
  ctx.beginPath();
  ctx.moveTo(-14, -48); ctx.lineTo(-24, -24); ctx.lineTo(-22, -3); ctx.lineTo(-8, -2);
  ctx.lineTo(-9, -22); ctx.lineTo(-1, -42); ctx.closePath();
  ctx.fill(); ctx.stroke();
  // Front leg braced wide
  ctx.beginPath();
  ctx.moveTo(4, -46); ctx.lineTo(18, -24); ctx.lineTo(20, -2); ctx.lineTo(35, -3);
  ctx.lineTo(28, -26); ctx.lineTo(14, -46); ctx.closePath();
  ctx.fill(); ctx.stroke();

  // 3. Sculpted Conductor Longcoat Torso (tapered waist, forward lean)
  ctx.fillStyle = '#A83223';
  ctx.beginPath();
  ctx.moveTo(-16, -90);
  ctx.lineTo(18, -88);
  ctx.lineTo(14, -48);
  ctx.lineTo(24, -18);
  ctx.lineTo(8, -20);
  ctx.lineTo(2, -46);
  ctx.lineTo(-16, -46);
  ctx.lineTo(-22, -20);
  ctx.lineTo(-34, -22);
  ctx.lineTo(-20, -52);
  ctx.closePath();
  ctx.fill();
  // Left-side cel shadow plane
  ctx.fillStyle = 'rgba(34,16,12,0.34)';
  ctx.beginPath();
  ctx.moveTo(-16, -90); ctx.lineTo(-4, -89); ctx.lineTo(-8, -46); ctx.lineTo(-22, -20); ctx.lineTo(-34, -22); ctx.lineTo(-20, -52);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cream waistcoat, crossed leather bandolier & riveted brass buckle
  ctx.fillStyle = '#EFE1C0';
  ctx.beginPath();
  ctx.moveTo(-4, -86); ctx.lineTo(13, -86); ctx.lineTo(11, -50); ctx.lineTo(-5, -50);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  ctx.strokeStyle = '#2B1B12';
  ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.moveTo(-14, -88); ctx.lineTo(14, -52); ctx.stroke();
  ctx.lineWidth = 1.9; ctx.strokeStyle = '#1E140F';
  ctx.fillStyle = '#2B1B12';
  ctx.fillRect(-16, -54, 30, 7); ctx.strokeRect(-16, -54, 30, 7);
  ctx.fillStyle = '#E8C574';
  ctx.fillRect(0, -55, 9, 9); ctx.strokeRect(0, -55, 9, 9);

  // Brass shoulder pauldron
  ctx.fillStyle = '#D4A24C';
  ctx.beginPath(); ctx.ellipse(-14, -86, 11, 7, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // 4. Sculpted Head Profile, Jawline & Glowing Brass-Cyan Goggles
  ctx.fillStyle = '#E8C19B';
  ctx.beginPath();
  ctx.moveTo(-6, -94); ctx.lineTo(12, -94); ctx.lineTo(15, -104); ctx.lineTo(12, -114); ctx.lineTo(-7, -114);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  // Cheek shadow
  ctx.fillStyle = 'rgba(90,46,30,0.28)';
  ctx.fillRect(-7, -112, 9, 18);

  // Sweeping curved wide-brim Marshal Hat
  ctx.fillStyle = '#291E18';
  ctx.beginPath();
  ctx.moveTo(-26, -112);
  ctx.quadraticCurveTo(4, -120, 32, -114);
  ctx.quadraticCurveTo(4, -107, -26, -112);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-12, -114); ctx.lineTo(-8, -133); ctx.lineTo(15, -131); ctx.lineTo(16, -114);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#E8C574';
  ctx.fillRect(-11, -119, 27, 4);

  // Glowing Brass-Cyan Monocle/Goggle Lens
  ctx.fillStyle = '#5CE0D2';
  ctx.beginPath(); ctx.arc(9, -105, 4.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#E8C574'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.arc(10.5, -106.5, 1.4, 0, Math.PI * 2); ctx.fill();

  // 5. Extended Arm & Beveled Brass Steam Wrench
  ctx.strokeStyle = '#1E140F'; ctx.lineWidth = 1.9;
  ctx.fillStyle = '#8F291D';
  ctx.beginPath();
  ctx.moveTo(12, -82); ctx.lineTo(34, -72); ctx.lineTo(44, -64); ctx.lineTo(38, -56); ctx.lineTo(28, -62); ctx.lineTo(10, -70);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  ctx.save();
  ctx.translate(40, -61);
  ctx.rotate(-0.52 + Math.sin(t * 2.5) * 0.04);
  ctx.fillStyle = '#4A3F39';
  ctx.fillRect(-8, -4, 48, 8); ctx.strokeRect(-8, -4, 48, 8);
  ctx.fillStyle = '#E8C574';
  ctx.beginPath();
  ctx.arc(41, 0, 12.5, 0.55, Math.PI * 2 - 0.55);
  ctx.lineTo(34, 0); ctx.closePath();
  ctx.fill(); ctx.stroke();
  // Specular bevel highlight on wrench
  ctx.strokeStyle = '#FFF3D1'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(-4, -2); ctx.lineTo(34, -2); ctx.stroke();
  ctx.restore();

  // 6. Upper-Right Sunlit Rim-Light (#FFF3D1)
  ctx.strokeStyle = '#FFF3D1';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(15, -131); ctx.lineTo(16, -114);
  ctx.moveTo(18, -88); ctx.lineTo(14, -50);
  ctx.moveTo(14, -46); ctx.lineTo(28, -26);
  ctx.stroke();

  ctx.restore();
}

export function drawEnemyCharacter(ctx, enemy, x, footY, t) {
  const bob = Math.sin(t * 2.3 + enemy.uid) * 1.8;
  const lungeX = -(enemy.lunge ?? 0) * 24;
  const ex = x + lungeX;

  drawContactShadow(ctx, ex, footY, enemy.isBoss ? 78 : 40);

  ctx.save();
  ctx.translate(ex, footY + bob);
  if (enemy.hurtFlash > 0) ctx.filter = 'brightness(1.42)';
  ctx.strokeStyle = '#1E140F';
  ctx.lineWidth = 1.9;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (enemy.sprite === 'sapper') {
    // CANYON SAPPER — Crouched bomber stance, curved slouch hat, crimson bandana, sparking dynamite bundle
    ctx.fillStyle = '#2B221D';
    ctx.beginPath();
    ctx.moveTo(-14, -42); ctx.lineTo(-26, -20); ctx.lineTo(-20, -2); ctx.lineTo(-7, -2); ctx.lineTo(-12, -20); ctx.lineTo(-2, -36);
    ctx.moveTo(6, -42); ctx.lineTo(20, -20); ctx.lineTo(28, -3); ctx.lineTo(14, -2); ctx.lineTo(8, -20); ctx.lineTo(0, -36);
    ctx.fill(); ctx.stroke();

    // Hunched ochre leather coat with drapery folds
    ctx.fillStyle = '#9C5B32';
    ctx.beginPath();
    ctx.moveTo(-22, -82); ctx.lineTo(18, -80); ctx.lineTo(28, -32); ctx.lineTo(-20, -36);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(34,18,12,0.32)';
    ctx.beginPath(); ctx.moveTo(-22, -82); ctx.lineTo(-4, -81); ctx.lineTo(-6, -35); ctx.lineTo(-20, -36); ctx.closePath(); ctx.fill();
    ctx.stroke();
    drawCrosshatch(ctx, -18, -78, 16, 40, -0.7, 5, 'rgba(30,20,14,0.22)');

    // Bandolier & pouches
    ctx.strokeStyle = '#2A1910'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-18, -78); ctx.lineTo(20, -38); ctx.stroke();
    ctx.lineWidth = 1.9; ctx.strokeStyle = '#1E140F';

    // Head + Crimson Bandana + Slouch Hat
    ctx.fillStyle = '#DEB48D';
    ctx.beginPath(); ctx.arc(-4, -95, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#B82E20';
    ctx.beginPath(); ctx.moveTo(-14, -94); ctx.lineTo(8, -94); ctx.lineTo(2, -79); ctx.lineTo(-10, -83); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#36271F';
    ctx.beginPath(); ctx.moveTo(-28, -103); ctx.quadraticCurveTo(-4, -110, 22, -101); ctx.quadraticCurveTo(-4, -97, -28, -103); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-14, -104); ctx.lineTo(-10, -120); ctx.lineTo(10, -118); ctx.lineTo(12, -103); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Extended bomber arm holding 3-stick crimson Dynamite Bundle + live starburst fuse!
    ctx.fillStyle = '#854B28';
    ctx.beginPath(); ctx.moveTo(-18, -76); ctx.lineTo(-38, -72); ctx.lineTo(-36, -62); ctx.lineTo(-16, -66); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = '#C43222';
      ctx.fillRect(-48 + i * 6, -88, 6, 28); ctx.strokeRect(-48 + i * 6, -88, 6, 28);
    }
    ctx.fillStyle = '#1E140F';
    ctx.fillRect(-49, -76, 20, 5);
    ctx.beginPath(); ctx.moveTo(-39, -88); ctx.quadraticCurveTo(-42, -102, -28, -104); ctx.stroke();
    // Multi-point starburst spark
    ctx.fillStyle = '#FFD166';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + t * 4;
      const rad = i % 2 === 0 ? 10 : 4;
      const px = -28 + Math.cos(a) * rad;
      const py = -104 + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FFF9DC'; ctx.beginPath(); ctx.arc(-28, -104, 3.5, 0, Math.PI * 2); ctx.fill();

    // Sunlit right rim
    ctx.strokeStyle = '#FFF3D1'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(18, -80); ctx.lineTo(28, -32); ctx.moveTo(10, -118); ctx.lineTo(12, -103); ctx.stroke();
  } else if (enemy.sprite === 'bandit') {
    // RAIL BANDIT GUNSLINGER — High-collar slate trenchcoat, crimson neckerchief, tapered revolver with steel glint
    ctx.fillStyle = '#231D1A';
    ctx.beginPath();
    ctx.moveTo(-12, -46); ctx.lineTo(-22, -2); ctx.lineTo(-8, -2); ctx.lineTo(-2, -36);
    ctx.moveTo(4, -46); ctx.lineTo(16, -2); ctx.lineTo(28, -2); ctx.lineTo(14, -42);
    ctx.fill(); ctx.stroke();

    // Swept high-collar trenchcoat with angular drapery folds
    ctx.fillStyle = '#3C4654';
    ctx.beginPath();
    ctx.moveTo(-16, -90); ctx.lineTo(16, -90); ctx.lineTo(32, -16); ctx.lineTo(8, -22); ctx.lineTo(-4, -36); ctx.lineTo(-24, -22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(20,24,32,0.38)';
    ctx.beginPath(); ctx.moveTo(-16, -90); ctx.lineTo(-2, -90); ctx.lineTo(-4, -36); ctx.lineTo(-24, -22); ctx.closePath(); ctx.fill();
    ctx.stroke();
    // Drapery fold ink lines
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(6, -80); ctx.lineTo(16, -22); ctx.moveTo(-8, -76); ctx.lineTo(-14, -28); ctx.stroke();
    ctx.lineWidth = 1.9;

    // Crimson outlaw neckerchief
    ctx.fillStyle = '#C43222';
    ctx.beginPath(); ctx.moveTo(-15, -90); ctx.lineTo(14, -90); ctx.lineTo(-2, -70); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Sculpted Head + Curved Stetson
    ctx.fillStyle = '#DFB690';
    ctx.beginPath(); ctx.ellipse(-1, -103, 10, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#241B17';
    ctx.beginPath(); ctx.moveTo(-30, -110); ctx.quadraticCurveTo(0, -117, 28, -108); ctx.quadraticCurveTo(0, -104, -30, -110); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-12, -111); ctx.lineTo(-9, -130); ctx.lineTo(10, -128); ctx.lineTo(13, -110); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Aimed Arm + Steel Revolver with Brass Cylinder & Specular Glint
    ctx.fillStyle = '#3C4654';
    ctx.beginPath(); ctx.moveTo(-14, -84); ctx.lineTo(-40, -82); ctx.lineTo(-39, -73); ctx.lineTo(-14, -74); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#525A62';
    ctx.fillRect(-60, -85, 22, 5.5); ctx.strokeRect(-60, -85, 22, 5.5);
    ctx.fillStyle = '#D4A24C';
    ctx.fillRect(-46, -83, 9, 8); ctx.strokeRect(-46, -83, 9, 8);
    ctx.strokeStyle = '#FFF3D1'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-58, -84); ctx.lineTo(-42, -84); ctx.moveTo(16, -90); ctx.lineTo(32, -16); ctx.stroke();
  } else if (enemy.sprite === 'brakeman' || enemy.sprite === 'warden') {
    // ARMORED BRAKEMAN / SEMAPHORE WARDEN — Riveted boiler-plate cuirass, amber visor, scratched tower shield
    const isWarden = enemy.sprite === 'warden';
    ctx.fillStyle = '#2B282A';
    ctx.beginPath();
    ctx.moveTo(-18, -44); ctx.lineTo(-22, -2); ctx.lineTo(-6, -2); ctx.lineTo(-4, -40);
    ctx.moveTo(6, -44); ctx.lineTo(10, -2); ctx.lineTo(24, -2); ctx.lineTo(20, -44);
    ctx.fill(); ctx.stroke();

    // Heavy boiler-plate cuirass
    ctx.fillStyle = isWarden ? '#285C57' : '#4E5862';
    ctx.beginPath();
    ctx.moveTo(-26, -98); ctx.lineTo(26, -98); ctx.lineTo(22, -40); ctx.lineTo(-22, -40);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(20,24,28,0.34)';
    ctx.fillRect(-26, -98, 22, 58);
    ctx.stroke();

    // Riveted brass pauldrons
    ctx.fillStyle = '#D4A24C';
    ctx.beginPath(); ctx.arc(-26, -90, 12.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(26, -90, 12.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Domed Boiler Helmet + Narrow Glowing Amber Visor Slit
    ctx.fillStyle = '#384048';
    ctx.beginPath(); ctx.arc(0, -110, 15.5, Math.PI, 0); ctx.lineTo(15.5, -96); ctx.lineTo(-15.5, -96); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFB838';
    ctx.fillRect(-11, -108, 22, 4.5);

    // Beveled Riveted Iron Tower Shield with Diagonal Scratch Marks
    ctx.fillStyle = '#332C28';
    ctx.beginPath(); ctx.roundRect(-50, -96, 24, 68, 4); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#D4A24C'; ctx.lineWidth = 2;
    ctx.strokeRect(-46, -92, 16, 60);
    // Metallic scratch marks
    ctx.strokeStyle = '#C9D2D9'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-44, -78); ctx.lineTo(-32, -68); ctx.moveTo(-42, -56); ctx.lineTo(-30, -48); ctx.stroke();

    if (isWarden) {
      ctx.strokeStyle = '#1E140F'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(28, -4); ctx.lineTo(32, -144); ctx.stroke();
      ctx.fillStyle = '#C43A2B';
      ctx.beginPath(); ctx.moveTo(32, -140); ctx.lineTo(-6, -124); ctx.lineTo(32, -114); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.strokeStyle = '#FFF3D1'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(26, -98); ctx.lineTo(22, -40); ctx.stroke();
  } else if (enemy.sprite === 'hound') {
    // Articulated Riveted Brass Boiler-Hound
    ctx.fillStyle = '#4A3E36';
    ctx.fillRect(-32, -34, 8, 32); ctx.strokeRect(-32, -34, 8, 32);
    ctx.fillRect(-18, -32, 8, 30); ctx.strokeRect(-18, -32, 8, 30);
    ctx.fillRect(14, -34, 8, 32); ctx.strokeRect(14, -34, 8, 32);
    ctx.fillRect(26, -32, 8, 30); ctx.strokeRect(26, -32, 8, 30);
    ctx.fillStyle = '#6B4830';
    ctx.beginPath(); ctx.roundRect(-34, -68, 68, 36, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#F2AE57';
    for (let rx = -14; rx <= 14; rx += 10) { ctx.fillRect(rx, -60, 6, 20); ctx.strokeRect(rx, -60, 6, 20); }
    ctx.fillStyle = '#2E2623';
    ctx.fillRect(-6, -86, 8, 18); ctx.strokeRect(-6, -86, 8, 18);
    ctx.fillRect(10, -82, 8, 14); ctx.strokeRect(10, -82, 8, 14);
    ctx.fillStyle = '#D4A24C';
    ctx.beginPath(); ctx.moveTo(-34, -68); ctx.lineTo(-56, -62); ctx.lineTo(-54, -46); ctx.lineTo(-30, -44); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FF592E'; ctx.beginPath(); ctx.arc(-42, -60, 3.6, 0, Math.PI * 2); ctx.fill();
  } else {
    // ACT BOSS: THE IRONCLAD DREADNOUGHT — monumental towering armored rail-juggernaut
    ctx.fillStyle = '#2B282A';
    ctx.fillRect(-46, -56, 24, 54); ctx.strokeRect(-46, -56, 24, 54);
    ctx.fillRect(22, -56, 24, 54); ctx.strokeRect(22, -56, 24, 54);

    // Massive riveted hull with left shadow & brass rivets
    ctx.fillStyle = '#3C3638';
    ctx.beginPath();
    ctx.moveTo(-62, -146); ctx.lineTo(62, -146); ctx.lineTo(56, -52); ctx.lineTo(-56, -52);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(18,14,12,0.38)';
    ctx.fillRect(-62, -146, 36, 94);
    ctx.stroke();
    drawCrosshatch(ctx, -56, -140, 28, 84, -0.7, 6, 'rgba(18,14,12,0.28)');

    // Twin belching smokestacks
    ctx.fillStyle = '#221C1A';
    ctx.fillRect(-46, -188, 18, 44); ctx.strokeRect(-46, -188, 18, 44);
    ctx.fillRect(28, -188, 18, 44); ctx.strokeRect(28, -188, 18, 44);
    ctx.fillStyle = '#D4A24C';
    ctx.fillRect(-50, -192, 26, 8); ctx.strokeRect(-50, -192, 26, 8);
    ctx.fillRect(24, -192, 26, 8); ctx.strokeRect(24, -192, 26, 8);

    // Glowing furnace belly grate
    const fGrad = ctx.createRadialGradient(0, -96, 6, 0, -96, 38);
    fGrad.addColorStop(0, '#FFF5BF');
    fGrad.addColorStop(0.5, '#F27D38');
    fGrad.addColorStop(1, '#7D1910');
    ctx.fillStyle = fGrad;
    ctx.beginPath(); ctx.roundRect(-32, -122, 64, 50, 8); ctx.fill(); ctx.stroke();
    for (let gx = -18; gx <= 18; gx += 12) {
      ctx.beginPath(); ctx.moveTo(gx, -122); ctx.lineTo(gx, -72); ctx.stroke();
    }

    // Armored cupola turret head with glowing visor
    ctx.fillStyle = '#8F2622';
    ctx.beginPath(); ctx.arc(0, -148, 28, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFE484';
    ctx.fillRect(-18, -160, 36, 7);

    // Twin Broadside Brass Cannons pointing left
    ctx.fillStyle = '#D4A24C';
    ctx.fillRect(-96, -124, 40, 14); ctx.strokeRect(-96, -124, 40, 14);
    ctx.fillRect(-90, -104, 34, 12); ctx.strokeRect(-90, -104, 34, 12);
    ctx.fillStyle = '#1E140F';
    ctx.fillRect(-100, -126, 6, 18);
    ctx.fillRect(-94, -106, 6, 16);

    // Sunlit right rim
    ctx.strokeStyle = '#FFF3D1'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(62, -146); ctx.lineTo(56, -52); ctx.stroke();
  }

  ctx.restore();
}
