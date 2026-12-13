// LAST LOCOMOTIVE — 6-Pass Anatomical Lithograph Character & Enemy Illustrations (zero cone dolls).

import { drawCrosshatch } from './textures.js';

function drawContactShadow(ctx, x, footY, rx = 38) {
  ctx.save();
  ctx.fillStyle = 'rgba(26,15,9,0.46)';
  ctx.beginPath();
  ctx.ellipse(x + 4, footY, rx, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawHeroCharacter(ctx, x, footY, t, state = {}) {
  const bob = Math.sin(t * 2.6) * 2.2;
  const coatSway = Math.sin(t * 3.8) * 5;
  const lungeX = (state.lunge ?? 0) * 26;
  const bx = x + lungeX;

  drawContactShadow(ctx, bx, footY, 40);

  ctx.save();
  ctx.translate(bx, footY + bob);
  if (state.hurt > 0) ctx.filter = 'brightness(1.35)';

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Rear windswept duster tail (silhouette-breaking drapery)
  ctx.fillStyle = '#6D241C';
  ctx.strokeStyle = '#1F1712';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-14, -76);
  ctx.quadraticCurveTo(-42 - coatSway, -48, -48 - coatSway * 1.4, -12);
  ctx.lineTo(-18, -14);
  ctx.lineTo(-8, -56);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Planted leather riding boots & trousers
  ctx.fillStyle = '#2B221E';
  ctx.beginPath();
  ctx.moveTo(-14, -46); ctx.lineTo(-22, -4); ctx.lineTo(-7, -2); ctx.lineTo(-2, -38);
  ctx.moveTo(4, -44); ctx.lineTo(14, -2); ctx.lineTo(28, -4); ctx.lineTo(14, -42);
  ctx.fill();
  ctx.stroke();

  // Tailored crimson-ochre conductor longcoat torso
  ctx.fillStyle = '#A63324';
  ctx.beginPath();
  ctx.moveTo(-18, -86);
  ctx.lineTo(18, -84);
  ctx.lineTo(22, -40);
  ctx.lineTo(-24, -36);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  drawCrosshatch(ctx, -20, -82, 22, 46, -0.7, 5, 'rgba(31,23,18,0.22)');

  // Cream waistcoat & brass belt buckle
  ctx.fillStyle = '#E8D7B4';
  ctx.beginPath();
  ctx.moveTo(-6, -82); ctx.lineTo(11, -82); ctx.lineTo(12, -44); ctx.lineTo(-6, -44);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#2A1D15';
  ctx.fillRect(-18, -52, 36, 8);
  ctx.strokeRect(-18, -52, 36, 8);
  ctx.fillStyle = '#E3BA66';
  ctx.fillRect(-2, -53, 10, 10);
  ctx.strokeRect(-2, -53, 10, 10);

  // Brass shoulder pauldron & scarf
  ctx.fillStyle = '#C89B4B';
  ctx.beginPath();
  ctx.ellipse(-14, -84, 11, 7, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head & sculpted profile with brass rail-goggles
  ctx.fillStyle = '#E8C29B';
  ctx.beginPath();
  ctx.ellipse(2, -102, 11, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Wide-brimmed railway marshal hat
  ctx.fillStyle = '#2E231D';
  ctx.beginPath();
  ctx.ellipse(2, -112, 26, 6, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-13, -113); ctx.lineTo(-10, -130); ctx.lineTo(14, -129); ctx.lineTo(16, -113);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Brass hatband & goggle lenses
  ctx.fillStyle = '#E3BA66';
  ctx.fillRect(-11, -118, 26, 4);
  ctx.fillStyle = '#7ED0C4';
  ctx.beginPath();
  ctx.arc(6, -104, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Forward arm wielding heavy brass-headed Steam Wrench (silhouette-breaking prop!)
  ctx.fillStyle = '#8F291D';
  ctx.beginPath();
  ctx.moveTo(12, -80); ctx.lineTo(36, -66); ctx.lineTo(32, -56); ctx.lineTo(10, -68);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Heavy Iron & Brass Pipe Wrench
  ctx.save();
  ctx.translate(34, -62);
  ctx.rotate(-0.45 + Math.sin(t * 2.6) * 0.05);
  ctx.fillStyle = '#4B403A';
  ctx.fillRect(-10, -4, 46, 8);
  ctx.strokeRect(-10, -4, 46, 8);
  ctx.fillStyle = '#D9A742';
  ctx.beginPath();
  ctx.arc(38, 0, 12, 0.6, Math.PI * 2 - 0.6);
  ctx.lineTo(32, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Warm sunlit rim highlight along top-left
  ctx.strokeStyle = 'rgba(255,232,175,0.65)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-22, -112); ctx.lineTo(14, -129);
  ctx.moveTo(-18, -86); ctx.lineTo(-22, -46);
  ctx.stroke();

  ctx.restore();
}

export function drawEnemyCharacter(ctx, enemy, x, footY, t) {
  const bob = Math.sin(t * 2.4 + enemy.uid) * 2.2;
  const lungeX = -(enemy.lunge ?? 0) * 24;
  const ex = x + lungeX;

  drawContactShadow(ctx, ex, footY, enemy.isBoss ? 72 : 36);

  ctx.save();
  ctx.translate(ex, footY + bob);
  if (enemy.hurtFlash > 0) ctx.filter = 'brightness(1.45)';
  ctx.strokeStyle = '#1F1712';
  ctx.lineWidth = 2.2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (enemy.sprite === 'sapper') {
    // Canyon Demolition Sapper — crouched bomber with dynamite crate & lit fuse bundle
    ctx.fillStyle = '#332924';
    ctx.beginPath();
    ctx.moveTo(-14, -40); ctx.lineTo(-20, -2); ctx.lineTo(-8, -2); ctx.lineTo(-2, -32);
    ctx.moveTo(4, -40); ctx.lineTo(16, -2); ctx.lineTo(26, -4); ctx.lineTo(14, -36);
    ctx.fill(); ctx.stroke();

    // Ochre demolition coat + leather bandolier
    ctx.fillStyle = '#8C5230';
    ctx.beginPath();
    ctx.moveTo(-20, -82); ctx.lineTo(18, -80); ctx.lineTo(24, -36); ctx.lineTo(-22, -36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawCrosshatch(ctx, -2, -80, 22, 42, 0.7, 5, 'rgba(31,23,18,0.22)');

    // Bandolier strap
    ctx.strokeStyle = '#2B1B12';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-16, -78); ctx.lineTo(18, -40); ctx.stroke();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = '#1F1712';

    // Head with bandana & miner slouch hat
    ctx.fillStyle = '#D9B18A';
    ctx.beginPath(); ctx.arc(-2, -96, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#B83223';
    ctx.beginPath(); ctx.moveTo(-12, -94); ctx.lineTo(8, -94); ctx.lineTo(2, -82); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3A2B22';
    ctx.beginPath(); ctx.ellipse(-2, -104, 22, 5, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillRect(-11, -118, 18, 14); ctx.strokeRect(-11, -118, 18, 14);

    // Silhouette-breaking arm holding lit crimson Dynamite Bundle!
    ctx.fillStyle = '#B83223';
    ctx.fillRect(-44, -84, 16, 26);
    ctx.strokeRect(-44, -84, 16, 26);
    ctx.fillStyle = '#1F1712';
    ctx.fillRect(-45, -74, 18, 5);
    ctx.beginPath(); ctx.moveTo(-36, -84); ctx.quadraticCurveTo(-40, -98, -28, -100); ctx.stroke();
    // Glowing spark
    ctx.fillStyle = '#FFE484';
    ctx.beginPath(); ctx.arc(-27, -100, 6 + Math.sin(t * 16) * 2, 0, Math.PI * 2); ctx.fill();
  } else if (enemy.sprite === 'bandit') {
    // Frontier Rail Bandit — tall Stetson, windblown duster, twin brass revolvers
    ctx.fillStyle = '#26211F';
    ctx.beginPath();
    ctx.moveTo(-12, -46); ctx.lineTo(-18, -2); ctx.lineTo(-6, -2); ctx.lineTo(0, -38);
    ctx.moveTo(4, -46); ctx.lineTo(14, -2); ctx.lineTo(24, -2); ctx.lineTo(12, -42);
    ctx.fill(); ctx.stroke();

    // Long slate-charcoal outlaw duster
    ctx.fillStyle = '#3B424D';
    ctx.beginPath();
    ctx.moveTo(-16, -88); ctx.lineTo(16, -88); ctx.lineTo(28, -20); ctx.lineTo(-22, -26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawCrosshatch(ctx, 0, -84, 24, 58, 0.65, 5, 'rgba(20,16,14,0.24)');

    // Crimson outlaw neckerchief
    ctx.fillStyle = '#B83223';
    ctx.beginPath(); ctx.moveTo(-14, -88); ctx.lineTo(12, -88); ctx.lineTo(-2, -72); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Head + Stetson
    ctx.fillStyle = '#DFB690';
    ctx.beginPath(); ctx.arc(0, -102, 10.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#241B17';
    ctx.beginPath(); ctx.ellipse(0, -110, 26, 5.5, 0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-12, -110); ctx.lineTo(-8, -128); ctx.lineTo(10, -126); ctx.lineTo(13, -110); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Extended left arm + Revolver aimed at Hero
    ctx.fillStyle = '#3B424D';
    ctx.fillRect(-38, -82, 24, 9); ctx.strokeRect(-38, -82, 24, 9);
    ctx.fillStyle = '#C89B4B';
    ctx.fillRect(-52, -85, 16, 6); ctx.strokeRect(-52, -85, 16, 6);
  } else if (enemy.sprite === 'brakeman' || enemy.sprite === 'warden') {
    // Armored Brakeman / Semaphore Warden — heavy ironclad bruiser with tower shield & halberd
    const isWarden = enemy.sprite === 'warden';
    ctx.fillStyle = '#2D2B2C';
    ctx.fillRect(-18, -42, 14, 40); ctx.strokeRect(-18, -42, 14, 40);
    ctx.fillRect(6, -42, 14, 40); ctx.strokeRect(6, -42, 14, 40);

    // Broad riveted boiler-plate cuirass
    ctx.fillStyle = isWarden ? '#285C57' : '#4C545C';
    ctx.beginPath();
    ctx.moveTo(-26, -96); ctx.lineTo(26, -96); ctx.lineTo(22, -40); ctx.lineTo(-22, -40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawCrosshatch(ctx, 2, -94, 22, 52, 0.7, 5, 'rgba(20,16,14,0.26)');

    // Brass shoulder pauldrons
    ctx.fillStyle = '#C89B4B';
    ctx.beginPath(); ctx.arc(-26, -90, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(26, -90, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Visored iron boiler helmet
    ctx.fillStyle = '#3A4046';
    ctx.beginPath(); ctx.arc(0, -110, 15, Math.PI, 0); ctx.lineTo(15, -96); ctx.lineTo(-15, -96); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#E89B2D';
    ctx.fillRect(-10, -108, 20, 4);

    // Heavy Riveted Iron Rail-Shield (left side) or Semaphore Halberd
    ctx.fillStyle = '#332A26';
    ctx.beginPath();
    ctx.roundRect(-48, -94, 22, 62, 4);
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#D4A24C';
    ctx.lineWidth = 2;
    ctx.strokeRect(-44, -90, 14, 54);
    if (isWarden) {
      // Semaphore Signal Halberd rising tall
      ctx.strokeStyle = '#1F1712';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(28, -4); ctx.lineTo(32, -142); ctx.stroke();
      ctx.fillStyle = '#C43A2B';
      ctx.beginPath(); ctx.moveTo(32, -138); ctx.lineTo(-6, -124); ctx.lineTo(32, -114); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  } else if (enemy.sprite === 'hound') {
    // Articulated Brass Boiler-Hound (quadrupedal steam automaton with glowing furnace chest)
    ctx.fillStyle = '#4A3E36';
    // 4 articulated mechanical legs
    ctx.fillRect(-32, -34, 8, 32); ctx.strokeRect(-32, -34, 8, 32);
    ctx.fillRect(-18, -32, 8, 30); ctx.strokeRect(-18, -32, 8, 30);
    ctx.fillRect(14, -34, 8, 32); ctx.strokeRect(14, -34, 8, 32);
    ctx.fillRect(26, -32, 8, 30); ctx.strokeRect(26, -32, 8, 30);

    // Riveted cylindrical boiler torso
    ctx.fillStyle = '#6B4830';
    ctx.beginPath(); ctx.roundRect(-34, -68, 68, 36, 12); ctx.fill(); ctx.stroke();
    // Glowing furnace grate ribs
    ctx.fillStyle = '#F2AE57';
    for (let rx = -14; rx <= 14; rx += 10) {
      ctx.fillRect(rx, -60, 6, 20);
      ctx.strokeRect(rx, -60, 6, 20);
    }
    // Exhaust stacks on back
    ctx.fillStyle = '#2E2623';
    ctx.fillRect(-6, -86, 8, 18); ctx.strokeRect(-6, -86, 8, 18);
    ctx.fillRect(10, -82, 8, 14); ctx.strokeRect(10, -82, 8, 14);

    // Snapping iron hound head (facing left)
    ctx.fillStyle = '#C89B4B';
    ctx.beginPath();
    ctx.moveTo(-34, -68); ctx.lineTo(-56, -62); ctx.lineTo(-54, -46); ctx.lineTo(-30, -44);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#E84A26';
    ctx.beginPath(); ctx.arc(-42, -60, 3.5, 0, Math.PI * 2); ctx.fill();
  } else {
    // ACT BOSS: THE IRONCLAD DREADNOUGHT — monumental towering armored rail-juggernaut (y: 218..408)
    // Heavy piston legs
    ctx.fillStyle = '#2B282A';
    ctx.fillRect(-44, -56, 24, 54); ctx.strokeRect(-44, -56, 24, 54);
    ctx.fillRect(20, -56, 24, 54); ctx.strokeRect(20, -56, 24, 54);

    // Massive riveted boiler hull
    ctx.fillStyle = '#3C3638';
    ctx.beginPath();
    ctx.moveTo(-60, -144); ctx.lineTo(60, -144); ctx.lineTo(54, -52); ctx.lineTo(-54, -52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawCrosshatch(ctx, 8, -140, 46, 86, 0.7, 6, 'rgba(18,14,12,0.32)');

    // Twin belching smokestacks
    ctx.fillStyle = '#221C1A';
    ctx.fillRect(-46, -186, 18, 44); ctx.strokeRect(-46, -186, 18, 44);
    ctx.fillRect(28, -186, 18, 44); ctx.strokeRect(28, -186, 18, 44);
    ctx.fillStyle = '#D4A24C';
    ctx.fillRect(-50, -190, 26, 8); ctx.strokeRect(-50, -190, 26, 8);
    ctx.fillRect(24, -190, 26, 8); ctx.strokeRect(24, -190, 26, 8);

    // Glowing furnace belly grate
    const fGrad = ctx.createRadialGradient(0, -96, 6, 0, -96, 36);
    fGrad.addColorStop(0, '#FFF2B2');
    fGrad.addColorStop(0.55, '#E8733A');
    fGrad.addColorStop(1, '#7D1910');
    ctx.fillStyle = fGrad;
    ctx.beginPath(); ctx.roundRect(-30, -120, 60, 48, 8); ctx.fill(); ctx.stroke();
    for (let gx = -18; gx <= 18; gx += 12) {
      ctx.beginPath(); ctx.moveTo(gx, -120); ctx.lineTo(gx, -72); ctx.stroke();
    }

    // Armored cupola turret head with glowing visor
    ctx.fillStyle = '#8F2622';
    ctx.beginPath(); ctx.arc(0, -146, 26, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFE07A';
    ctx.fillRect(-16, -158, 32, 7);

    // Broadside brass cannon arm pointing left
    ctx.fillStyle = '#C89B4B';
    ctx.fillRect(-92, -118, 38, 18); ctx.strokeRect(-92, -118, 38, 18);
    ctx.fillStyle = '#1F1712';
    ctx.fillRect(-98, -120, 8, 22);
  }

  ctx.restore();
}
