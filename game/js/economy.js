// The purse and the two inventories: seeds to plant, harvested crops to
// sell, and coins earned toward the year's goal. Buying and selling happen
// at the shed; a crop sells for half again as much in its favourite season.

import { CROPS, CROP_KEYS, START_COINS, START_SEEDS, GOAL_COINS } from './config.js';

export function makeEconomy() {
  return {
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: { moonberry: 0, sunmelon: 0, frostleaf: 0, emberpepper: 0 },
    selectedSeed: 'moonberry',
    totalHarvested: 0,
    totalEarned: 0,
    soldBySeason: [0, 0, 0, 0],
  };
}

export function cycleSeed(econ, dir) {
  const i = CROP_KEYS.indexOf(econ.selectedSeed);
  econ.selectedSeed = CROP_KEYS[(i + dir + CROP_KEYS.length) % CROP_KEYS.length];
  return econ.selectedSeed;
}

export function takeSeed(econ) {
  if (econ.seeds[econ.selectedSeed] <= 0) return null;
  econ.seeds[econ.selectedSeed]--;
  return econ.selectedSeed;
}

export function buySeed(econ, cropKey) {
  const cost = CROPS[cropKey].seedCost;
  if (econ.coins < cost) return false;
  econ.coins -= cost;
  econ.seeds[cropKey]++;
  return true;
}

export function addHarvest(econ, cropKey) {
  econ.harvest[cropKey]++;
  econ.totalHarvested++;
}

export function sellPrice(cropKey, season) {
  const base = CROPS[cropKey].sellPrice;
  return season === CROPS[cropKey].favourite ? Math.round(base * 1.5) : base;
}

export function harvestValue(econ, season) {
  let total = 0;
  for (const key of CROP_KEYS) total += econ.harvest[key] * sellPrice(key, season);
  return total;
}

export function sellAll(econ, season) {
  const value = harvestValue(econ, season);
  if (value <= 0) return 0;
  for (const key of CROP_KEYS) econ.harvest[key] = 0;
  econ.coins += value;
  econ.totalEarned += value;
  econ.soldBySeason[season] += value;
  return value;
}

export function goalMet(econ) {
  return econ.coins >= GOAL_COINS;
}

export function bestSeason(econ) {
  let best = 0;
  for (let i = 1; i < 4; i++) if (econ.soldBySeason[i] > econ.soldBySeason[best]) best = i;
  return best;
}
