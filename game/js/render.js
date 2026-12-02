// Drawing the garden world on the canvas: sky and weather, fence and path,
// the beds with crops at every growth stage, the well and shed, and the
// gardener with the held tool in hand (the watering can most of all).

import {
  VIEW_W, VIEW_H, BED_COLS, BED_ROWS, CROPS, SEASON_SKY, WELL, SHED, stageOf,
} from './config.js';
import { bedRect } from './garden.js';
import { toolId } from './gardener.js';

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h);
  ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr);
  ctx.arcTo(x, y, x + rr, y, rr);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.32, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.32, 0, 0);
  ctx.fill();
  ctx.restore();
}

// --- Sky, weather and scenery ------------------------------------------------

export function drawSky(ctx, season, time, raining) {
  const pal = SEASON_SKY[season];
  const grad = ctx.createLinearGradient(0, 0, 0, 150);
  grad.addColorStop(0, pal.top);
  grad.addColorStop(1, pal.low);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, 150);
  // Sun (pale in winter), drifting clouds.
  const sunX = 1090;
  const sunY = 44;
  ellipse(ctx, sunX, sunY, 30, 30, season === 3 ? '#e8e4d2' : '#ffd94d');
  ellipse(ctx, sunX, sunY, 38, 38, season === 3 ? 'rgba(232,228,210,0.25)' : 'rgba(255,217,77,0.25)');
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 340 + time * 9) % (VIEW_W + 240)) - 120;
    const cy = 26 + (i % 2) * 22;
    ellipse(ctx, cx, cy, 42, 13, 'rgba(255,255,255,0.85)');
    ellipse(ctx, cx + 26, cy + 3, 30, 10, 'rgba(255,255,255,0.8)');
    ellipse(ctx, cx - 28, cy + 4, 26, 9, 'rgba(255,255,255,0.8)');
  }
  if (raining) {
    ctx.strokeStyle = 'rgba(120,170,230,0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < 70; i++) {
      const rx = (i * 137 + (time * 420) % 97) % VIEW_W;
      const ry = (i * 89 + time * 520) % VIEW_H;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 3, ry + 12);
    }
    ctx.stroke();
  }
  if (season === 3) {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 46; i++) {
      const sx = (i * 173 + Math.sin(time + i) * 14 + VIEW_W) % VIEW_W;
      const sy = (i * 61 + time * 38) % VIEW_H;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (season === 2) {
    for (let i = 0; i < 16; i++) {
      const lx = (i * 211 + time * 26 + Math.sin(time * 1.4 + i * 2) * 18) % VIEW_W;
      const ly = (i * 97 + time * 44) % VIEW_H;
      leaf(ctx, lx, ly, 11, time * 2 + i, i % 2 ? '#d98a3d' : '#c25e2e');
    }
  }
}

export function drawGround(ctx, season) {
  const pal = SEASON_SKY[season];
  ctx.fillStyle = pal.grass;
  ctx.fillRect(0, 120, VIEW_W, VIEW_H - 120);
  // Mowing stripes.
  ctx.fillStyle = pal.grassDark;
  for (let i = 0; i < 8; i++) {
    if (i % 2 === 0) ctx.fillRect(i * 160, 120, 160, VIEW_H - 120);
  }
  // Stone path down the middle of the garden.
  ctx.fillStyle = '#b9b3a4';
  for (let y = 132; y < VIEW_H - 40; y += 34) {
    ellipse(ctx, 512, y, 26, 13, '#b9b3a4');
    ellipse(ctx, 512, y, 20, 9, '#c9c3b2');
  }
  // Fence along the top of the garden.
  ctx.fillStyle = '#8a6a45';
  for (let x = 8; x < 1000; x += 46) ctx.fillRect(x, 118, 10, 30);
  ctx.fillRect(4, 126, 996, 6);
  ctx.fillRect(4, 140, 996, 6);
  // Flower borders at the edges.
  const flowerColors = season === 3 ? ['#dfe9f2', '#c9d8e8'] : ['#ef7aa5', '#f6c453', '#ffffff', '#e4572e'];
  for (let i = 0; i < 26; i++) {
    const fx = 14 + i * 38;
    const fy = 700 + (i % 3) * 5;
    ctx.fillStyle = '#4d7c3a';
    ctx.fillRect(fx, fy - 8, 3, 9);
    ellipse(ctx, fx + 1, fy - 10, 5, 5, flowerColors[i % flowerColors.length]);
  }
}

export function drawWell(ctx) {
  const { x, y, r } = WELL;
  ellipse(ctx, x, y + 8, r + 6, 12, 'rgba(0,0,0,0.18)');
  ctx.fillStyle = '#9a958c';
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6f6a61';
  ctx.beginPath();
  ctx.ellipse(x, y - 3, r - 7, (r - 7) * 0.68, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4d7fa8';
  ctx.beginPath();
  ctx.ellipse(x, y - 3, r - 12, (r - 12) * 0.6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Posts, crossbar and bucket.
  ctx.fillStyle = '#7a5a38';
  ctx.fillRect(x - r - 4, y - 46, 6, 44);
  ctx.fillRect(x + r - 2, y - 46, 6, 44);
  ctx.fillRect(x - r - 6, y - 50, r * 2 + 12, 6);
  ctx.strokeStyle = '#5d4a2e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y - 44);
  ctx.lineTo(x, y - 26);
  ctx.stroke();
  ctx.fillStyle = '#8a6a45';
  ctx.fillRect(x - 8, y - 26, 16, 12);
  ctx.fillStyle = '#6d5433';
  ctx.fillRect(x - 8, y - 26, 16, 3);
}

export function drawShed(ctx) {
  const { x, y, w, h } = SHED;
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  roundRect(ctx, x + 3, y + h - 4, w, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#a87c4f';
  ctx.fillRect(x, y + 12, w, h - 12);
  ctx.fillStyle = '#8a6238';
  for (let i = 1; i < 5; i++) ctx.fillRect(x, y + 12 + i * 9, w, 2);
  // Roof.
  ctx.fillStyle = '#b23a1c';
  ctx.beginPath();
  ctx.moveTo(x - 8, y + 14);
  ctx.lineTo(x + w / 2, y - 10);
  ctx.lineTo(x + w + 8, y + 14);
  ctx.closePath();
  ctx.fill();
  // Sign and crates of produce.
  ctx.fillStyle = '#f3e5c3';
  roundRect(ctx, x + 34, y + 16, 82, 18, 4);
  ctx.fill();
  ctx.fillStyle = '#6d4c24';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SEED SHED', x + w / 2, y + 29);
  ctx.fillStyle = '#8a6a45';
  ctx.fillRect(x + 8, y + h - 16, 26, 14);
  ctx.fillRect(x + w - 34, y + h - 16, 26, 14);
  ellipse(ctx, x + 15, y + h - 16, 6, 5, '#e4572e');
  ellipse(ctx, x + 24, y + h - 17, 6, 5, '#f2b63c');
  ellipse(ctx, x + w - 26, y + h - 16, 6, 5, '#7a5fd0');
  ellipse(ctx, x + w - 17, y + h - 17, 6, 5, '#7fc7b8');
}

// --- Beds and crops ------------------------------------------------------------

function soilColor(moisture) {
  // Dry pale cracked soil through to dark wet loam.
  const dry = [196, 160, 110];
  const wet = [96, 64, 38];
  const t = Math.max(0, Math.min(1, moisture));
  const mix = dry.map((d, i) => Math.round(d + (wet[i] - d) * t));
  return `rgb(${mix[0]},${mix[1]},${mix[2]})`;
}

function drawCropPlant(ctx, cx, cy, cropKey, stage, time) {
  const crop = CROPS[cropKey];
  const sway = Math.sin(time * 1.6 + cx * 0.05) * 2;
  if (stage === 0) {
    // Seed mound with three seeds showing.
    ellipse(ctx, cx, cy, 16, 7, 'rgba(0,0,0,0.22)');
    ctx.fillStyle = '#5d4326';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 2, 13, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8d9a8';
    ellipse(ctx, cx - 5, cy - 3, 2.4, 1.8, '#e8d9a8');
    ellipse(ctx, cx + 1, cy - 4, 2.4, 1.8, '#e8d9a8');
    ellipse(ctx, cx + 6, cy - 3, 2.4, 1.8, '#e8d9a8');
    return;
  }
  // Stem.
  const heights = [0, 14, 26, 38, 42];
  const hgt = heights[stage];
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = stage >= 3 ? 4 : 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.quadraticCurveTo(cx + sway * 0.4, cy - hgt * 0.6, cx + sway, cy - hgt);
  ctx.stroke();
  // Leaves, more and bigger as the plant grows.
  const leafCount = [0, 2, 4, 6, 6][stage];
  const leafLen = [0, 11, 15, 18, 18][stage];
  for (let i = 0; i < leafCount; i++) {
    const ly = cy - 4 - (hgt - 6) * (i / Math.max(1, leafCount - 1 || 1)) * 0.8;
    const dir = i % 2 === 0 ? -1 : 1;
    leaf(ctx, cx + sway * 0.5, ly, leafLen * dir, dir * -0.5, crop.leaf);
  }
  if (stage >= 3) {
    // Buds at mature, full fruit when ready.
    const fruitR = stage === 4 ? 7 : 3.5;
    const spots = [[-9, -hgt + 4], [8, -hgt + 10], [0, -hgt - 2], [-4, -hgt + 16]];
    for (const [ox, oy] of spots) {
      ellipse(ctx, cx + sway + ox, cy + oy, fruitR, fruitR * 0.9, crop.fruit);
      ellipse(ctx, cx + sway + ox - fruitR * 0.3, cy + oy - fruitR * 0.3, fruitR * 0.35, fruitR * 0.3, 'rgba(255,255,255,0.55)');
    }
    if (cropKey === 'sunmelon' && stage === 4) {
      // A big melon resting on the soil.
      ellipse(ctx, cx + 10, cy - 4, 15, 11, crop.fruit);
      ctx.strokeStyle = crop.fruitDark;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx + 10, cy - 4, 9, 11, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

function drawWeeds(ctx, rect) {
  ctx.strokeStyle = '#5d7a2e';
  ctx.lineWidth = 2.4;
  const tufts = [[0.2, 0.3], [0.5, 0.6], [0.8, 0.35], [0.35, 0.8], [0.7, 0.75]];
  for (const [fx, fy] of tufts) {
    const x = rect.x + rect.w * fx;
    const y = rect.y + rect.h * fy;
    for (let b = -1; b <= 1; b++) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + b * 5, y - 9, x + b * 8, y - 15);
      ctx.stroke();
    }
  }
}

export function drawBeds(ctx, beds, time, targetBed) {
  for (let i = 0; i < beds.length; i++) {
    const col = i % BED_COLS;
    const row = Math.floor(i / BED_COLS);
    const r = bedRect(col, row);
    const bed = beds[i];
    // Wooden frame.
    ctx.fillStyle = '#7a5a38';
    roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 8);
    ctx.fill();
    ctx.fillStyle = soilColor(bed.moisture);
    roundRect(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    // Tilled furrows.
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 3;
    for (let f = 1; f <= 3; f++) {
      ctx.beginPath();
      ctx.moveTo(r.x + 8, r.y + (r.h / 4) * f);
      ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 4) * f);
      ctx.stroke();
    }
    // Dry cracks.
    if (bed.moisture < 0.18) {
      ctx.strokeStyle = 'rgba(70,45,20,0.55)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(r.x + 20, r.y + 18);
      ctx.lineTo(r.x + 44, r.y + 30);
      ctx.lineTo(r.x + 38, r.y + 48);
      ctx.moveTo(r.x + r.w - 24, r.y + r.h - 20);
      ctx.lineTo(r.x + r.w - 48, r.y + r.h - 34);
      ctx.stroke();
    }
    // Three plant spots per bed.
    if (bed.crop) {
      const stage = stageOf(bed.growth);
      const spots = [[0.26, 0.62], [0.5, 0.5], [0.74, 0.62]];
      for (const [fx, fy] of spots) {
        drawCropPlant(ctx, r.x + r.w * fx, r.y + r.h * fy, bed.crop, stage, time);
      }
      if (stage === 4) {
        // Harvest-ready glow and sparkles.
        ctx.strokeStyle = `rgba(255,220,90,${0.55 + Math.sin(time * 3 + i) * 0.25})`;
        ctx.lineWidth = 3;
        roundRect(ctx, r.x - 1, r.y - 1, r.w + 2, r.h + 2, 7);
        ctx.stroke();
        ctx.fillStyle = '#ffe98a';
        for (let s = 0; s < 3; s++) {
          const sx = r.x + 20 + ((i * 37 + s * 41 + time * 12) % (r.w - 40));
          const sy = r.y + 14 + ((s * 29 + time * 9) % 26);
          ctx.beginPath();
          ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (bed.moisture < 0.18 && stage >= 1 && stage < 4) {
        // Thirsty droop marker.
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.font = 'bold 15px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('💧', r.x + r.w - 14, r.y + 20);
      }
    }
    if (bed.weeds) drawWeeds(ctx, r);
    if (i === targetBed) {
      ctx.strokeStyle = 'rgba(255,255,255,0.95)';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x - 5, r.y - 5, r.w + 10, r.h + 10, 9);
      ctx.stroke();
    }
  }
}

// --- The gardener and tools ------------------------------------------------------

function drawToolInHand(ctx, gardener, hx, hy, time) {
  const id = toolId(gardener);
  const swing = gardener.toolSwing > 0 ? Math.sin(gardener.toolSwing * 18) * 0.5 : 0;
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(swing * gardener.facing);
  if (id === 'can') {
    const tilt = gardener.watering > 0 ? -0.55 * gardener.facing : 0;
    ctx.rotate(tilt);
    // Body of the can.
    ctx.fillStyle = '#4d7fa8';
    roundRect(ctx, -9, -6, 18, 14, 3);
    ctx.fill();
    ctx.fillStyle = '#6fa3cc';
    ctx.fillRect(-9, -6, 18, 4);
    // Spout pointing the way the gardener faces.
    ctx.strokeStyle = '#4d7fa8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(gardener.facing * 8, 2);
    ctx.lineTo(gardener.facing * 19, -3);
    ctx.stroke();
    ellipse(ctx, gardener.facing * 20, -3, 3.4, 2.6, '#6fa3cc');
    // Handle.
    ctx.strokeStyle = '#3c6486';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, -6, 7, Math.PI, 0);
    ctx.stroke();
  } else if (id === 'pouch') {
    ctx.fillStyle = '#a87c4f';
    ctx.beginPath();
    ctx.ellipse(0, 2, 9, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6238';
    ctx.fillRect(-6, -8, 12, 5);
    ctx.fillStyle = '#e8d9a8';
    ellipse(ctx, -3, 1, 2.2, 1.7, '#e8d9a8');
    ellipse(ctx, 3, 3, 2.2, 1.7, '#e8d9a8');
  } else if (id === 'basket') {
    ctx.fillStyle = '#c9a15e';
    ctx.beginPath();
    ctx.moveTo(-11, -4);
    ctx.lineTo(11, -4);
    ctx.lineTo(8, 9);
    ctx.lineTo(-8, 9);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#a87c4f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -4, 10, Math.PI, 0);
    ctx.stroke();
    ellipse(ctx, -4, -6, 4, 3.4, '#e4572e');
    ellipse(ctx, 4, -6, 4, 3.4, '#7a5fd0');
  } else if (id === 'hoe') {
    ctx.strokeStyle = '#8a6a45';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(-4 * gardener.facing, 10);
    ctx.lineTo(8 * gardener.facing, -14);
    ctx.stroke();
    ctx.fillStyle = '#9a958c';
    ctx.save();
    ctx.translate(8 * gardener.facing, -14);
    ctx.rotate(0.5 * gardener.facing);
    ctx.fillRect(-2, -3, 12 * gardener.facing, 6);
    ctx.restore();
  }
  ctx.restore();
}

export function drawGardener(ctx, gardener, time) {
  const bob = gardener.moving ? Math.abs(Math.sin(gardener.walkPhase)) * 3 : Math.sin(time * 2) * 0.8;
  const x = gardener.x;
  const y = gardener.y - bob;
  // Shadow.
  ellipse(ctx, gardener.x, gardener.y + 16, 16, 5, 'rgba(0,0,0,0.22)');
  // Boots.
  ctx.fillStyle = '#5d4326';
  const step = gardener.moving ? Math.sin(gardener.walkPhase) * 4 : 0;
  ctx.fillRect(x - 8 + step, y + 10, 6, 7);
  ctx.fillRect(x + 2 - step, y + 10, 6, 7);
  // Apron body.
  ctx.fillStyle = '#7a9e43';
  roundRect(ctx, x - 10, y - 8, 20, 20, 5);
  ctx.fill();
  ctx.fillStyle = '#f3e5c3';
  roundRect(ctx, x - 6, y - 2, 12, 12, 3);
  ctx.fill();
  // Arms: one down, one holding the tool out front.
  ctx.strokeStyle = '#e8b98a';
  ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.moveTo(x - 9, y - 4);
  ctx.lineTo(x - 13, y + 6);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 9, y - 4);
  ctx.lineTo(x + gardener.facing * 16, y + 2);
  ctx.stroke();
  // Head and straw hat.
  ellipse(ctx, x, y - 15, 8.5, 8, '#f2c79b');
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.ellipse(x, y - 20, 13, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x, y - 22, 7.5, 5, 0, Math.PI, 0);
  ctx.fill();
  // Eyes.
  ctx.fillStyle = '#33302a';
  ellipse(ctx, x + gardener.facing * 3 - 2.4, y - 15, 1.1, 1.4, '#33302a');
  ellipse(ctx, x + gardener.facing * 3 + 2.6, y - 15, 1.1, 1.4, '#33302a');
  // The held tool, in front of the body.
  drawToolInHand(ctx, gardener, x + gardener.facing * 17, y + 3, time);
  // Watering arc while the can is pouring.
  if (gardener.watering > 0 && toolId(gardener) === 'can') {
    const sx = x + gardener.facing * 36;
    const sy = y - 2;
    ctx.fillStyle = 'rgba(110,180,240,0.85)';
    for (let d = 0; d < 12; d++) {
      const t = ((time * 2.2 + d / 12) % 1);
      const dx = sx + gardener.facing * t * 46;
      const dy = sy + t * t * 34 - t * 10;
      ctx.beginPath();
      ctx.arc(dx, dy, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// A floating "+9" style label that rises and fades.
export function drawFloaters(ctx, floaters) {
  ctx.textAlign = 'center';
  for (const f of floaters) {
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
    ctx.font = 'bold 17px sans-serif';
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y - (1 - f.life) * 26);
  }
  ctx.globalAlpha = 1;
}
