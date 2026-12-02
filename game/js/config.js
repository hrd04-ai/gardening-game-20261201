// Petal & Loam — shared numbers: screen size, garden layout, crops, seasons, tools.
// Everything tunable lives here so the other modules stay about behaviour.

export const VIEW_W = 1280;
export const VIEW_H = 720;

// The garden beds: a 6 by 4 grid inside the walled garden.
export const BED_COLS = 6;
export const BED_ROWS = 4;
export const BED_W = 148;
export const BED_H = 116;
export const BED_GAP = 12;
export const BED_X0 = 30;
export const BED_Y0 = 152;

// Where the gardener may walk (the garden floor, left of the side panel).
export const WALK = { x: 18, y: 78, w: 972, h: 574 };

// Fixed landmarks in the garden.
export const WELL = { x: 936, y: 112, r: 30 };
export const SHED = { x: 44, y: 84, w: 150, h: 58 };

// Time: one game day lasts six real seconds; a season lasts 28 days.
export const DAY_SECONDS = 6;
export const DAYS_PER_SEASON = 28;
export const SEASON_NAMES = ['Spring', 'Summer', 'Autumn', 'Winter'];

// Economy: start purse, the year goal, and the can's water tank.
export const START_COINS = 60;
export const GOAL_COINS = 500;
export const CAN_MAX = 6;
export const START_SEEDS = { moonberry: 6, sunmelon: 2, frostleaf: 3, emberpepper: 3 };

// The four crops. growDays is days from seed to harvest-ready in good conditions.
// favourite is the season index where the crop grows faster and sells for more.
export const CROPS = {
  moonberry: {
    name: 'Moonberry',
    growDays: 2,
    seedCost: 3,
    sellPrice: 9,
    favourite: 0, // Spring
    leaf: '#3e8e4f',
    fruit: '#7a5fd0',
    fruitDark: '#5a3fa8',
  },
  sunmelon: {
    name: 'Sunmelon',
    growDays: 6,
    seedCost: 12,
    sellPrice: 36,
    favourite: 1, // Summer
    leaf: '#4d9b3a',
    fruit: '#f2b63c',
    fruitDark: '#d18f1d',
  },
  frostleaf: {
    name: 'Frostleaf',
    growDays: 4,
    seedCost: 8,
    sellPrice: 24,
    favourite: 3, // Winter
    leaf: '#7fc7b8',
    fruit: '#cfeee6',
    fruitDark: '#8fc9ba',
  },
  emberpepper: {
    name: 'Emberpepper',
    growDays: 4,
    seedCost: 7,
    sellPrice: 21,
    favourite: 1, // Summer
    leaf: '#357a3d',
    fruit: '#e4572e',
    fruitDark: '#b23a1c',
  },
};
export const CROP_KEYS = ['moonberry', 'sunmelon', 'frostleaf', 'emberpepper'];

// Growth stages, by progress 0..1.
export const STAGE_NAMES = ['Seed', 'Sprout', 'Young', 'Mature', 'Ready'];
export function stageOf(growth) {
  if (growth >= 1) return 4;
  if (growth >= 0.72) return 3;
  if (growth >= 0.42) return 2;
  if (growth >= 0.16) return 1;
  return 0;
}

// Tools, picked with keys 1-4.
export const TOOLS = [
  { id: 'pouch', name: 'Seed Pouch', key: '1' },
  { id: 'can', name: 'Watering Can', key: '2' },
  { id: 'basket', name: 'Harvest Basket', key: '3' },
  { id: 'hoe', name: 'Hoe', key: '4' },
];

// Soil and weather tuning.
export const DRY_AT = 0.18; // below this moisture a crop stalls and droops
export const DAY_DRYING = 0.34; // moisture lost each new day
export const RAIN_CHANCE = 0.2; // per day
export const WEED_CHANCE = 0.07; // per empty bed per day
export const WEED_SPREAD_CHANCE = 0.12; // from a weedy bed to a planted neighbour

// Season palettes for sky, grass and accents.
export const SEASON_SKY = [
  { top: '#8ec9e8', low: '#cfeec9', grass: '#79b657', grassDark: '#639c45' }, // Spring
  { top: '#5fb2ee', low: '#bfe8f7', grass: '#8cc63f', grassDark: '#74ab30' }, // Summer
  { top: '#e8a56b', low: '#f6d9a8', grass: '#a8a04a', grassDark: '#8c8638' }, // Autumn
  { top: '#b9c9d8', low: '#e8eef2', grass: '#c9d4c2', grassDark: '#aebba6' }, // Winter
];
