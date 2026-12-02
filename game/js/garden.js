// The beds and everything that grows in them: planting, watering, growth
// through the stages, weeds, and what a new day does to the soil.

import {
  BED_COLS, BED_ROWS, BED_W, BED_H, BED_GAP, BED_X0, BED_Y0,
  CROPS, DRY_AT, DAY_DRYING, WEED_CHANCE, WEED_SPREAD_CHANCE, stageOf,
} from './config.js';

export function bedRect(col, row) {
  return {
    x: BED_X0 + col * (BED_W + BED_GAP),
    y: BED_Y0 + row * (BED_H + BED_GAP),
    w: BED_W,
    h: BED_H,
  };
}

export function bedAt(px, py) {
  for (let row = 0; row < BED_ROWS; row++) {
    for (let col = 0; col < BED_COLS; col++) {
      const r = bedRect(col, row);
      if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return row * BED_COLS + col;
    }
  }
  return -1;
}

export function makeBeds() {
  const beds = [];
  for (let i = 0; i < BED_COLS * BED_ROWS; i++) {
    beds.push({ crop: null, growth: 0, moisture: 0.45, weeds: false, sparkle: 0 });
  }
  return beds;
}

// Growth speed multiplier for a crop in a season: favourites race ahead,
// winter slows everything except Frostleaf, which loves the cold.
export function seasonGrowthFactor(cropKey, season) {
  const crop = CROPS[cropKey];
  if (season === crop.favourite) return 1.7;
  if (season === 3) return cropKey === 'frostleaf' ? 1.3 : 0.45;
  return 1;
}

// Advance every planted bed by dt seconds of game time. A bed only grows
// while its soil is damp and no weeds are choking it.
export function growBeds(beds, dt, season, daySeconds) {
  for (const bed of beds) {
    if (!bed.crop || bed.growth >= 1) continue;
    if (bed.weeds) continue;
    if (bed.moisture < DRY_AT) continue;
    const perDay = 1 / CROPS[bed.crop].growDays;
    const dampBoost = 0.55 + bed.moisture * 0.7;
    bed.growth = Math.min(1, bed.growth + perDay * (dt / daySeconds) * seasonGrowthFactor(bed.crop, season) * dampBoost);
  }
}

// What a new day does: soil dries, weeds may sprout on empty beds, and a
// weedy bed can spread its weeds into a planted neighbour.
export function newDayForBeds(beds, rng, rained) {
  for (const bed of beds) {
    bed.moisture = rained ? 1 : Math.max(0, bed.moisture - DAY_DRYING);
  }
  for (let i = 0; i < beds.length; i++) {
    const bed = beds[i];
    if (!bed.crop && !bed.weeds && rng.chance(WEED_CHANCE)) bed.weeds = true;
  }
  const spreadFrom = [];
  for (let i = 0; i < beds.length; i++) if (beds[i].weeds) spreadFrom.push(i);
  for (const i of spreadFrom) {
    const col = i % BED_COLS;
    const row = Math.floor(i / BED_COLS);
    const neighbours = [];
    if (col > 0) neighbours.push(i - 1);
    if (col < BED_COLS - 1) neighbours.push(i + 1);
    if (row > 0) neighbours.push(i - BED_COLS);
    if (row < BED_ROWS - 1) neighbours.push(i + BED_COLS);
    for (const n of neighbours) {
      if (beds[n].crop && !beds[n].weeds && rng.chance(WEED_SPREAD_CHANCE)) beds[n].weeds = true;
    }
  }
}

export function plantBed(bed, cropKey) {
  bed.crop = cropKey;
  bed.growth = 0.02;
}

export function waterBed(bed) {
  bed.moisture = 1;
}

export function clearBed(bed) {
  bed.crop = null;
  bed.growth = 0;
  bed.weeds = false;
}

export function bedStage(bed) {
  return bed.crop ? stageOf(bed.growth) : -1;
}

export function countReady(beds) {
  let n = 0;
  for (const bed of beds) if (bed.crop && bed.growth >= 1) n++;
  return n;
}
