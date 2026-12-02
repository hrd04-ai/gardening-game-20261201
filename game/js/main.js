// Petal & Loam — Four Seasons Garden: the game itself. This module boots the
// canvas, owns the game state, runs the frame loop, and turns keys and
// clicks into gardening: plant, water, harvest, hoe, refill, buy and sell.

import { VIEW_W, VIEW_H, CROPS, TOOLS, CAN_MAX, DAY_SECONDS } from './config.js';
import { makeRng, liveRng } from './rng.js';
import { attachInput, endFrameInput, wasPressed, mouse } from './input.js';
import { makeBeds, bedAt, growBeds, newDayForBeds, plantBed, waterBed, countReady } from './garden.js';
import { makeGardener, moveGardener, toolId, nearWell, nearShed, facingPoint } from './gardener.js';
import { makeEconomy, cycleSeed, takeSeed, buySeed, addHarvest, sellAll, bestSeason } from './economy.js';
import { makeCalendar, tickCalendar } from './calendar.js';
import { drawSky, drawGround, drawWell, drawShed, drawBeds, drawGardener, drawFloaters } from './render.js';
import { drawCoins, drawCalendar, drawSidePanel, drawHintBar, drawTitle, drawPause, drawSeasonBanner, drawYearEnd, seedRowAt, pointIn } from './hud.js';
import { applyShotStaging } from './shots.js';
import * as sfx from './audio.js';

const canvas = document.getElementById('garden-canvas');
const ctx = canvas.getContext('2d');
attachInput(canvas);

function freshState(rng) {
  return {
    beds: makeBeds(),
    gardener: makeGardener(),
    econ: makeEconomy(),
    cal: makeCalendar(),
    rng,
    screen: 'title',
    floaters: [],
    hint: '',
    frozen: false,
    bestSeasonIdx: 0,
    buttons: {},
    time: 0,
  };
}

// Screenshot staging: ?shot=title|spring|summer|yearend&seed=1
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const shotSeed = Number(params.get('seed') || '1');
let state = freshState(shotName ? makeRng(shotSeed) : liveRng());
const stagedScreen = applyShotStaging(state, shotName);
if (stagedScreen) state.screen = stagedScreen;

function addFloater(x, y, text, color) {
  state.floaters.push({ x, y, text, color, life: 1 });
}

function bedCenter(index) {
  const col = index % 6;
  const row = Math.floor(index / 6);
  return { x: 30 + col * 160 + 74, y: 152 + row * 128 + 40 };
}

function useToolOnBed(index) {
  if (index < 0) return;
  const bed = state.beds[index];
  const g = state.gardener;
  const econ = state.econ;
  const c = bedCenter(index);
  const id = toolId(g);
  g.toolSwing = 0.35;

  if (id === 'pouch') {
    if (bed.crop) {
      sfx.sndDeny();
      state.hint = 'That bed is already planted.';
      return;
    }
    if (bed.weeds) {
      sfx.sndDeny();
      state.hint = 'Weeds first — clear them with the hoe [4].';
      return;
    }
    const seed = takeSeed(econ);
    if (!seed) {
      sfx.sndDeny();
      state.hint = `No ${CROPS[econ.selectedSeed].name} seeds left — buy more at the shed.`;
      return;
    }
    plantBed(bed, seed);
    sfx.sndPlant();
    addFloater(c.x, c.y, `${CROPS[seed].name} planted`, '#4a7c2e');
  } else if (id === 'can') {
    if (g.canWater <= 0) {
      sfx.sndDeny();
      state.hint = 'The can is empty — refill it at the well (E).';
      return;
    }
    waterBed(bed);
    g.canWater--;
    g.watering = 0.75;
    sfx.sndWater();
    addFloater(c.x, c.y, 'watered', '#2e6da8');
  } else if (id === 'basket') {
    if (bed.crop && bed.growth >= 1) {
      addHarvest(econ, bed.crop);
      addFloater(c.x, c.y, `+1 ${CROPS[bed.crop].name}`, '#b8860b');
      bed.crop = null;
      bed.growth = 0;
      sfx.sndHarvest();
    } else if (bed.crop) {
      sfx.sndDeny();
      state.hint = 'Not ripe yet — keep it watered.';
    } else {
      sfx.sndDeny();
      state.hint = 'Nothing to harvest in that bed.';
    }
  } else if (id === 'hoe') {
    if (bed.weeds) {
      bed.weeds = false;
      sfx.sndWeed();
      addFloater(c.x, c.y, 'weeds cleared', '#5d7a2e');
    } else {
      state.hint = 'No weeds there. The hoe clears weedy beds.';
    }
  }
}

function refillCan() {
  const g = state.gardener;
  if (g.canWater >= CAN_MAX) {
    state.hint = 'The can is already full.';
    return;
  }
  g.canWater = CAN_MAX;
  sfx.sndFill();
  addFloater(g.x, g.y - 30, 'can filled', '#2e6da8');
}

function sellAtShed() {
  const value = sellAll(state.econ, state.cal.season);
  if (value > 0) {
    sfx.sndCoin();
    addFloater(state.gardener.x, state.gardener.y - 34, `+${value} coins`, '#b8860b');
    state.hint = `Sold the harvest for ${value} coins.`;
  } else {
    sfx.sndDeny();
    state.hint = 'The basket is empty — harvest ripe crops first.';
  }
}

function restartYear() {
  const rng = shotName ? makeRng(shotSeed) : liveRng();
  state = freshState(rng);
  state.screen = 'play';
}

function updatePlay(dt) {
  const g = state.gardener;
  const econ = state.econ;
  const cal = state.cal;

  moveGardener(g, dt);

  // Tool selection.
  for (let i = 0; i < TOOLS.length; i++) {
    if (wasPressed(TOOLS[i].key)) g.tool = i;
  }
  if (toolId(g) === 'pouch') {
    if (wasPressed('q')) cycleSeed(econ, -1);
    if (mouse.wheel !== 0) cycleSeed(econ, mouse.wheel > 0 ? 1 : -1);
  }

  // Well and shed interactions.
  if (wasPressed('e')) {
    if (nearWell(g)) refillCan();
    else if (toolId(g) === 'pouch') cycleSeed(econ, 1);
  }
  if (wasPressed('s') && nearShed(g)) sellAtShed();
  if (wasPressed('b') && nearShed(g)) {
    if (buySeed(econ, econ.selectedSeed)) {
      sfx.sndCoin();
      addFloater(g.x, g.y - 30, `+1 ${CROPS[econ.selectedSeed].name} seed`, '#4a7c2e');
    } else {
      sfx.sndDeny();
      state.hint = 'Not enough coins for that seed.';
    }
  }

  // Mouse: click the well to fill, the shed to sell, a seed row to buy,
  // otherwise the bed under the cursor gets the tool.
  if (mouse.clicked) {
    const seedRow = seedRowAt(mouse.x, mouse.y);
    if (seedRow && nearShed(g)) {
      if (buySeed(econ, seedRow)) {
        sfx.sndCoin();
        addFloater(g.x, g.y - 30, `+1 ${CROPS[seedRow].name} seed`, '#4a7c2e');
      } else {
        sfx.sndDeny();
        state.hint = 'Not enough coins for that seed.';
      }
    } else if (Math.hypot(mouse.x - 936, mouse.y - 112) < 44 && nearWell(g)) {
      refillCan();
    } else {
      useToolOnBed(bedAt(mouse.x, mouse.y));
    }
  }
  if (wasPressed(' ')) {
    const p = facingPoint(g);
    useToolOnBed(bedAt(p.x, p.y));
  }

  // Growth and the turning year.
  growBeds(state.beds, dt, cal.season, DAY_SECONDS);
  const event = tickCalendar(cal, dt, state.rng);
  if (event === 'day' || event === 'season') {
    newDayForBeds(state.beds, state.rng, cal.raining);
    if (cal.raining) state.hint = 'Rain today — every bed is watered.';
    if (event === 'season') sfx.sndSeason();
  } else if (event === 'yearend') {
    state.bestSeasonIdx = bestSeason(econ);
    state.screen = 'yearend';
    sfx.sndYearEnd();
  }

  // Contextual hints.
  if (nearWell(g)) state.hint = 'At the well — press E to fill the watering can.';
  else if (nearShed(g)) state.hint = 'At the shed — S sells the harvest, click a seed row to buy seeds.';
  else if (countReady(state.beds) > 0) state.hint = `${countReady(state.beds)} crop(s) ripe and glowing — harvest with the basket [3].`;

  if (wasPressed('p')) state.screen = 'pause';
  if (wasPressed('m')) sfx.toggleMute();
}

function update(dt) {
  state.time += dt;
  for (const f of state.floaters) f.life -= dt * 0.85;
  state.floaters = state.floaters.filter((f) => f.life > 0);

  if (state.screen === 'title') {
    if (wasPressed('enter') || (mouse.clicked && state.buttons.start && pointIn(mouse.x, mouse.y, state.buttons.start))) {
      state.screen = 'play';
    }
  } else if (state.screen === 'play') {
    if (!state.frozen) updatePlay(dt);
    else if (wasPressed('m')) sfx.toggleMute();
  } else if (state.screen === 'pause') {
    if (wasPressed('p') || (mouse.clicked && state.buttons.resume && pointIn(mouse.x, mouse.y, state.buttons.resume))) {
      state.screen = 'play';
    } else if (mouse.clicked && state.buttons.restart && pointIn(mouse.x, mouse.y, state.buttons.restart)) {
      restartYear();
    }
  } else if (state.screen === 'yearend') {
    if (wasPressed('r') || (mouse.clicked && state.buttons.again && pointIn(mouse.x, mouse.y, state.buttons.again))) {
      restartYear();
    }
  }
}

function render() {
  const { cal, gardener } = state;
  drawSky(ctx, cal.season, state.time, cal.raining);
  drawGround(ctx, cal.season);
  drawWell(ctx);
  drawShed(ctx);
  const target = state.screen === 'play' ? bedAt(mouse.x, mouse.y) : -1;
  drawBeds(ctx, state.beds, state.time, target);
  drawGardener(ctx, gardener, state.time);
  drawFloaters(ctx, state.floaters);
  drawCoins(ctx, state.econ);
  drawCalendar(ctx, cal);
  drawSidePanel(ctx, state);
  drawHintBar(ctx, state);
  drawSeasonBanner(ctx, cal);
  if (state.screen === 'title') state.buttons.start = drawTitle(ctx, mouse);
  if (state.screen === 'pause') state.buttons = { ...state.buttons, ...drawPause(ctx, mouse) };
  if (state.screen === 'yearend') state.buttons.again = drawYearEnd(ctx, state, mouse);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  render();
  endFrameInput();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
