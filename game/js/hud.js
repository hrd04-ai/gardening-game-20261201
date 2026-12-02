// The heads-up display and the menu screens: coins and goal progress, the
// season calendar with its day pips, the seed and harvest inventories, the
// watering-can gauge, the tool in hand, plus title, pause and year-end.

import {
  VIEW_W, VIEW_H, CROPS, CROP_KEYS, TOOLS, GOAL_COINS, CAN_MAX, DAYS_PER_SEASON, SEASON_NAMES,
} from './config.js';
import { roundRect } from './render.js';
import { seasonName } from './calendar.js';
import { sellPrice } from './economy.js';
import { toolId, nearShed, nearWell } from './gardener.js';
import { isMuted } from './audio.js';

export const PANEL_X = 1006;
export const PANEL_W = VIEW_W - PANEL_X - 8;

function panel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,45,20,0.5)';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 10);
  ctx.stroke();
}

function text(ctx, str, x, y, size, color, align = 'left', bold = true) {
  ctx.font = `${bold ? 'bold ' : ''}${size}px sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(str, x, y);
}

// --- Top bar: coins left, calendar centre -------------------------------------

export function drawCoins(ctx, econ) {
  panel(ctx, 12, 10, 252, 56, 'rgba(255,250,235,0.94)');
  // Coin icon.
  ctx.fillStyle = '#f2b63c';
  ctx.beginPath();
  ctx.arc(38, 38, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d18f1d';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(38, 38, 13, 0, Math.PI * 2);
  ctx.stroke();
  text(ctx, 'c', 38, 43, 15, '#8a5a00', 'center');
  text(ctx, `${econ.coins} coins`, 58, 34, 19, '#4a3416');
  // Goal progress bar.
  const frac = Math.min(1, econ.coins / GOAL_COINS);
  ctx.fillStyle = '#d8cbb0';
  roundRect(ctx, 58, 44, 180, 10, 5);
  ctx.fill();
  ctx.fillStyle = frac >= 1 ? '#57a639' : '#e8a33d';
  if (frac > 0) {
    roundRect(ctx, 58, 44, Math.max(10, 180 * frac), 10, 5);
    ctx.fill();
  }
  text(ctx, `goal ${GOAL_COINS}`, 242, 34, 12, '#7a5c2e', 'right');
}

export function drawCalendar(ctx, cal) {
  const w = 430;
  const x = (VIEW_W - w) / 2;
  panel(ctx, x, 10, w, 56, 'rgba(255,250,235,0.94)');
  text(ctx, `${seasonName(cal).toUpperCase()}`, x + 16, 36, 20, '#4a3416');
  text(ctx, `Year ${cal.year} · Day ${cal.day}`, x + w - 16, 36, 15, '#7a5c2e', 'right');
  // Day pips: one per day of the season, today highlighted.
  const pipW = (w - 32) / DAYS_PER_SEASON;
  for (let d = 1; d <= DAYS_PER_SEASON; d++) {
    const px = x + 16 + (d - 1) * pipW + pipW / 2;
    const done = d < cal.day;
    const today = d === cal.day;
    ctx.fillStyle = today ? '#e4572e' : done ? '#a8c686' : '#e2d9c4';
    ctx.beginPath();
    ctx.arc(px, 52, today ? 4.6 : 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

// --- Side panel: seeds, harvest, water, tool -----------------------------------

export const SEED_ROW_Y0 = 118;
export const SEED_ROW_H = 44;

export function seedRowAt(px, py) {
  if (px < PANEL_X || px > PANEL_X + PANEL_W) return null;
  for (let i = 0; i < CROP_KEYS.length; i++) {
    const y = SEED_ROW_Y0 + i * SEED_ROW_H;
    if (py >= y && py <= y + SEED_ROW_H - 6) return CROP_KEYS[i];
  }
  return null;
}

export function drawSidePanel(ctx, state) {
  const { econ, gardener, cal } = state;
  panel(ctx, PANEL_X, 78, PANEL_W, 574, 'rgba(255,250,235,0.94)');
  text(ctx, 'SEEDS', PANEL_X + 14, 104, 16, '#4a3416');
  const atShed = nearShed(gardener);
  for (let i = 0; i < CROP_KEYS.length; i++) {
    const key = CROP_KEYS[i];
    const crop = CROPS[key];
    const y = SEED_ROW_Y0 + i * SEED_ROW_H;
    const selected = econ.selectedSeed === key;
    ctx.fillStyle = selected ? '#ffe9b0' : '#f3ecd9';
    roundRect(ctx, PANEL_X + 8, y, PANEL_W - 16, SEED_ROW_H - 6, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#e8a33d';
      ctx.lineWidth = 2.4;
      roundRect(ctx, PANEL_X + 8, y, PANEL_W - 16, SEED_ROW_H - 6, 8);
      ctx.stroke();
    }
    // Fruit dot + name + count.
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(PANEL_X + 26, y + 19, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.leaf;
    ctx.fillRect(PANEL_X + 24, y + 5, 4, 6);
    text(ctx, crop.name, PANEL_X + 42, y + 17, 14, '#4a3416');
    text(ctx, `x${econ.seeds[key]}`, PANEL_X + 42, y + 33, 12, '#7a5c2e');
    if (atShed) {
      text(ctx, `BUY ${crop.seedCost}c`, PANEL_X + PANEL_W - 16, y + 25, 12, '#2e7d32', 'right');
    } else {
      text(ctx, `${crop.growDays}d`, PANEL_X + PANEL_W - 16, y + 25, 12, '#7a5c2e', 'right');
    }
    if (cal.season === crop.favourite) {
      text(ctx, '★ in season', PANEL_X + PANEL_W - 16, y + 11, 10, '#e4572e', 'right');
    }
  }

  const hy = SEED_ROW_Y0 + CROP_KEYS.length * SEED_ROW_H + 16;
  text(ctx, 'HARVEST BASKET', PANEL_X + 14, hy, 16, '#4a3416');
  for (let i = 0; i < CROP_KEYS.length; i++) {
    const key = CROP_KEYS[i];
    const crop = CROPS[key];
    const y = hy + 10 + i * 30;
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(PANEL_X + 26, y + 8, 8, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, PANEL_X + 42, y + 13, 13, '#4a3416');
    text(ctx, `x${econ.harvest[key]}`, PANEL_X + PANEL_W - 70, y + 13, 13, '#4a3416', 'right');
    text(ctx, `${sellPrice(key, cal.season)}c`, PANEL_X + PANEL_W - 16, y + 13, 12, '#7a5c2e', 'right');
  }
  const sellY = hy + 10 + CROP_KEYS.length * 30 + 8;
  const value = CROP_KEYS.reduce((s, k) => s + econ.harvest[k] * sellPrice(k, cal.season), 0);
  ctx.fillStyle = atShed && value > 0 ? '#57a639' : '#cbbd9d';
  roundRect(ctx, PANEL_X + 8, sellY, PANEL_W - 16, 34, 8);
  ctx.fill();
  text(ctx, value > 0 ? `SELL ALL · ${value}c  [S]` : 'SELL ALL  [S]', PANEL_X + PANEL_W / 2, sellY + 22, 14, '#ffffff', 'center');

  // Water gauge.
  const wy = sellY + 52;
  text(ctx, 'WATERING CAN', PANEL_X + 14, wy, 15, '#4a3416');
  ctx.fillStyle = '#d8cbb0';
  roundRect(ctx, PANEL_X + 8, wy + 8, PANEL_W - 16, 16, 8);
  ctx.fill();
  const wfrac = gardener.canWater / CAN_MAX;
  if (wfrac > 0) {
    ctx.fillStyle = '#4d9fd8';
    roundRect(ctx, PANEL_X + 8, wy + 8, Math.max(14, (PANEL_W - 16) * wfrac), 16, 8);
    ctx.fill();
  }
  text(ctx, nearWell(gardener) ? 'at the well — press E to fill' : `${gardener.canWater}/${CAN_MAX} — refill at the well`, PANEL_X + 14, wy + 42, 11, '#7a5c2e', 'left', false);

  // Tool in hand, big.
  const ty = wy + 62;
  text(ctx, 'IN HAND', PANEL_X + 14, ty, 15, '#4a3416');
  const tool = TOOLS[gardener.tool];
  ctx.fillStyle = '#ffe9b0';
  roundRect(ctx, PANEL_X + 8, ty + 8, PANEL_W - 16, 44, 8);
  ctx.fill();
  text(ctx, tool.name, PANEL_X + 16, ty + 30, 17, '#4a3416');
  text(ctx, `[${tool.key}]`, PANEL_X + PANEL_W - 16, ty + 30, 14, '#7a5c2e', 'right');
  text(ctx, TOOLS.map((t) => `${t.key} ${t.name.split(' ').pop()}`).join(' · '), PANEL_X + 16, ty + 46, 10.5, '#7a5c2e', 'left', false);

  text(ctx, isMuted() ? 'sound off [M]' : 'sound on [M]', PANEL_X + PANEL_W - 16, 640, 11, '#7a5c2e', 'right', false);
}

// --- Bottom hint bar --------------------------------------------------------------

export function drawHintBar(ctx, state) {
  ctx.fillStyle = 'rgba(40,34,20,0.82)';
  roundRect(ctx, 12, VIEW_H - 52, 982, 42, 10);
  ctx.fill();
  const hint = state.hint || 'WASD walk · click a bed to use the tool · Space works the bed ahead · Q/E seed · S sell · P pause';
  text(ctx, hint, 26, VIEW_H - 25, 14, '#f3e5c3', 'left', false);
}

// --- Screens ------------------------------------------------------------------------

export function drawButton(ctx, x, y, w, h, label, hover) {
  ctx.fillStyle = hover ? '#57a639' : '#4d8f33';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#356b22';
  ctx.lineWidth = 2.4;
  roundRect(ctx, x, y, w, h, 12);
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 7, 20, '#ffffff', 'center');
  return { x, y, w, h };
}

export function pointIn(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

export function drawTitle(ctx, mouse) {
  ctx.fillStyle = 'rgba(30,42,22,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const pw = 640;
  const ph = 430;
  const px = (VIEW_W - pw) / 2;
  const py = 96;
  panel(ctx, px, py, pw, ph, 'rgba(255,250,235,0.97)');
  text(ctx, 'PETAL & LOAM', VIEW_W / 2, py + 62, 44, '#4a3416', 'center');
  text(ctx, '— Four Seasons Garden —', VIEW_W / 2, py + 94, 19, '#7a5c2e', 'center');
  const lines = [
    'Tend 24 beds through Spring, Summer, Autumn and Winter.',
    'Plant seeds, keep the soil watered, clear weeds, harvest ripe crops',
    'and sell them at the seed shed. Each crop loves one season:',
    'it grows faster there and sells for half again as much.',
    '',
    `GOAL: earn ${GOAL_COINS} coins before Winter ends to become Master Gardener.`,
    '',
    'WASD / arrows — walk        1–4 — pick a tool',
    'Click a bed — use tool      Q / E or wheel — change seed',
    'Space — work the bed ahead  E at the well — refill the can',
    'S at the shed — sell all    Click a seed at the shed — buy it',
    'P — pause                   M — sound on/off',
  ];
  lines.forEach((line, i) => {
    text(ctx, line, VIEW_W / 2, py + 132 + i * 21, 14.5, '#5d4a2e', 'center', false);
  });
  const btn = { x: VIEW_W / 2 - 130, y: py + ph - 78, w: 260, h: 56 };
  drawButton(ctx, btn.x, btn.y, btn.w, btn.h, 'START GARDENING', pointIn(mouse.x, mouse.y, btn));
  text(ctx, 'or press Enter', VIEW_W / 2, btn.y + btn.h + 22, 12, '#7a5c2e', 'center', false);
  return btn;
}

export function drawPause(ctx, mouse) {
  ctx.fillStyle = 'rgba(30,42,22,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const pw = 380;
  const ph = 260;
  const px = (VIEW_W - pw) / 2;
  const py = 210;
  panel(ctx, px, py, pw, ph, 'rgba(255,250,235,0.97)');
  text(ctx, 'PAUSED', VIEW_W / 2, py + 58, 32, '#4a3416', 'center');
  text(ctx, 'The garden waits for you.', VIEW_W / 2, py + 88, 14, '#7a5c2e', 'center', false);
  const resume = { x: VIEW_W / 2 - 110, y: py + 112, w: 220, h: 48 };
  const restart = { x: VIEW_W / 2 - 110, y: py + 172, w: 220, h: 48 };
  drawButton(ctx, resume.x, resume.y, resume.w, resume.h, 'RESUME', pointIn(mouse.x, mouse.y, resume));
  drawButton(ctx, restart.x, restart.y, restart.w, restart.h, 'RESTART YEAR', pointIn(mouse.x, mouse.y, restart));
  return { resume, restart };
}

export function drawSeasonBanner(ctx, cal) {
  if (cal.banner <= 0) return;
  const alpha = Math.min(1, cal.banner / 0.6);
  ctx.globalAlpha = alpha;
  const w = 460;
  const x = (VIEW_W - w) / 2;
  panel(ctx, x, 150, w, 74, 'rgba(255,250,235,0.95)');
  text(ctx, cal.bannerText, VIEW_W / 2, 188, 30, '#4a3416', 'center');
  const notes = [
    'Moonberries love the spring soil.',
    'Sunmelons and Emberpeppers race ahead.',
    'Leaves fall — harvest before the frost.',
    'Growth slows, but Frostleaf thrives.',
  ];
  text(ctx, notes[cal.season], VIEW_W / 2, 212, 14, '#7a5c2e', 'center', false);
  ctx.globalAlpha = 1;
}

export function drawYearEnd(ctx, state, mouse) {
  const { econ, cal } = state;
  ctx.fillStyle = 'rgba(30,42,22,0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const pw = 600;
  const ph = 420;
  const px = (VIEW_W - pw) / 2;
  const py = 110;
  panel(ctx, px, py, pw, ph, 'rgba(255,250,235,0.97)');
  const won = econ.coins >= GOAL_COINS;
  text(ctx, won ? '🌻 MASTER GARDENER! 🌻' : 'THE YEAR ENDS', VIEW_W / 2, py + 64, 34, won ? '#2e7d32' : '#4a3416', 'center');
  text(ctx, won ? 'You reached the goal before the last frost.' : `Short of the ${GOAL_COINS}-coin goal — the garden will bloom again.`, VIEW_W / 2, py + 96, 15, '#7a5c2e', 'center', false);
  text(ctx, `${econ.coins}`, VIEW_W / 2, py + 168, 64, '#b8860b', 'center');
  text(ctx, 'coins in the purse', VIEW_W / 2, py + 196, 14, '#7a5c2e', 'center', false);
  const stats = [
    `Crops harvested: ${econ.totalHarvested}`,
    `Coins earned all year: ${econ.totalEarned}`,
    `Best season: ${SEASON_NAMES[state.bestSeasonIdx]} (${econ.soldBySeason[state.bestSeasonIdx]}c sold)`,
    `Goal: ${GOAL_COINS} coins — ${won ? 'reached ✓' : `${GOAL_COINS - econ.coins} short`}`,
  ];
  stats.forEach((line, i) => text(ctx, line, VIEW_W / 2, py + 238 + i * 26, 16, '#5d4a2e', 'center', false));
  const btn = { x: VIEW_W / 2 - 130, y: py + ph - 82, w: 260, h: 56 };
  drawButton(ctx, btn.x, btn.y, btn.w, btn.h, 'PLANT A NEW YEAR', pointIn(mouse.x, mouse.y, btn));
  text(ctx, 'or press R', VIEW_W / 2, btn.y + btn.h + 22, 12, '#7a5c2e', 'center', false);
  return btn;
}
