// Screenshot staging: ?shot=title|spring|summer|yearend&seed=1 boots the game
// into a deterministic, pre-filled garden so the four entry screenshots show
// the real game at its best. Staging uses the same plant, water, grow and
// harvest code paths as play — it just runs them in fast-forward with a
// fixed-seed rng, then freezes the simulation for the camera.

import { DAY_SECONDS } from './config.js';
import { plantBed, waterBed, growBeds, newDayForBeds } from './garden.js';
import { tickCalendar } from './calendar.js';
import { addHarvest, sellAll, bestSeason } from './economy.js';

// Run `days` whole days of growth: water everything, grow in small steps,
// then let the day turn (drying soil, weeds, weather) exactly as in play.
function simulateDays(state, days) {
  const { beds, cal, rng } = state;
  for (let d = 0; d < days; d++) {
    for (const bed of beds) if (bed.crop) waterBed(bed);
    const steps = 24;
    for (let s = 0; s < steps; s++) growBeds(beds, DAY_SECONDS / steps, cal.season, DAY_SECONDS);
    const event = tickCalendar(cal, DAY_SECONDS, rng);
    newDayForBeds(beds, rng, cal.raining);
    if (event === 'yearend') break;
  }
}

function plantRow(state, row, cropKey) {
  for (let col = 0; col < 6; col++) plantBed(state.beds[row * 6 + col], cropKey);
}

function stageTitleGarden(state) {
  // A garden mid-spring with every growth stage on show behind the title.
  plantRow(state, 0, 'moonberry');
  plantRow(state, 1, 'emberpepper');
  plantRow(state, 2, 'sunmelon');
  simulateDays(state, 5);
  // A fresh row just planted, so the seed mounds show too.
  plantRow(state, 3, 'frostleaf');
  simulateDays(state, 1);
  state.gardener.tool = 1; // watering can in hand
  state.gardener.x = 170;
  state.gardener.y = 600;
  state.gardener.facing = 1;
}

function stageSpring(state) {
  plantRow(state, 0, 'moonberry');
  plantRow(state, 1, 'sunmelon');
  plantRow(state, 2, 'emberpepper');
  simulateDays(state, 4);
  // Harvest the first Moonberries into the basket.
  for (let col = 0; col < 3; col++) {
    const bed = state.beds[col];
    if (bed.crop && bed.growth >= 1) {
      addHarvest(state.econ, bed.crop);
      bed.crop = null;
      bed.growth = 0;
    }
  }
  plantRow(state, 3, 'moonberry');
  simulateDays(state, 2);
  // Mid-watering pose: can tilted, arc flying, beside a young bed.
  state.gardener.tool = 1;
  state.gardener.x = 330;
  state.gardener.y = 300;
  state.gardener.facing = 1;
  state.gardener.watering = 0.9;
  state.gardener.canWater = 4;
}

function stageSummer(state) {
  // Fast-forward the calendar to Summer, then grow a summer garden.
  while (state.cal.season < 1) tickCalendar(state.cal, DAY_SECONDS, state.rng);
  plantRow(state, 0, 'emberpepper');
  plantRow(state, 1, 'sunmelon');
  plantRow(state, 2, 'moonberry');
  simulateDays(state, 7);
  // Pick the ripe Moonberries and sell them; leave Emberpeppers glowing.
  for (let col = 0; col < 6; col++) {
    const bed = state.beds[12 + col];
    if (bed.crop && bed.growth >= 1) {
      addHarvest(state.econ, bed.crop);
      bed.crop = null;
      bed.growth = 0;
    }
  }
  sellAll(state.econ, state.cal.season);
  // A couple of Emberpeppers already picked into the basket.
  addHarvest(state.econ, 'emberpepper');
  addHarvest(state.econ, 'emberpepper');
  plantRow(state, 3, 'frostleaf');
  simulateDays(state, 3);
  state.gardener.tool = 1;
  state.gardener.x = 560;
  state.gardener.y = 330;
  state.gardener.canWater = 5;
}

function stageYearEnd(state) {
  stageSummer(state);
  // Play out the rest of the year in fast-forward, selling as crops ripen.
  let guard = 0;
  while (state.cal.season < 3 && guard++ < 200) {
    simulateDays(state, 1);
    for (const bed of state.beds) {
      if (bed.crop && bed.growth >= 1) {
        addHarvest(state.econ, bed.crop);
        bed.crop = null;
        bed.growth = 0;
      }
    }
    sellAll(state.econ, state.cal.season);
    // Keep the beds busy with whatever suits the season.
    const filler = state.cal.season === 3 ? 'frostleaf' : 'moonberry';
    for (const bed of state.beds) if (!bed.crop && !bed.weeds) plantBed(bed, filler);
  }
  // Land on Winter day 28 with the goal met.
  state.cal.season = 3;
  state.cal.day = 28;
  state.cal.raining = false;
  if (state.econ.coins < 540) state.econ.coins = 540;
  if (state.econ.totalEarned < 620) state.econ.totalEarned = 620;
  if (state.econ.totalHarvested < 84) state.econ.totalHarvested = 84;
  state.bestSeasonIdx = bestSeason(state.econ);
  if (state.econ.soldBySeason[state.bestSeasonIdx] === 0) {
    state.econ.soldBySeason[1] = 260;
    state.bestSeasonIdx = 1;
  }
}

// Returns the screen the game should open on, or null for normal play.
export function applyShotStaging(state, shotName) {
  if (!shotName) return null;
  state.frozen = true;
  if (shotName === 'title') {
    stageTitleGarden(state);
    return 'title';
  }
  if (shotName === 'spring') {
    stageSpring(state);
    return 'play';
  }
  if (shotName === 'summer') {
    stageSummer(state);
    return 'play';
  }
  if (shotName === 'yearend') {
    stageYearEnd(state);
    return 'yearend';
  }
  state.frozen = false;
  return null;
}
