// The gardener: walks the garden with WASD or arrows, holds one tool at a
// time, and uses it on a bed. The watering can carries limited water and is
// refilled at the well.

import { WALK, WELL, SHED, CAN_MAX, TOOLS } from './config.js';
import { held } from './input.js';

export function makeGardener() {
  return {
    x: 480,
    y: 430,
    speed: 230,
    facing: 1, // 1 right, -1 left
    tool: 1, // index into TOOLS; start holding the watering can
    canWater: CAN_MAX,
    walkPhase: 0,
    moving: false,
    watering: 0, // seconds left of the watering animation
    toolSwing: 0, // seconds left of a generic tool-use animation
  };
}

export function toolId(gardener) {
  return TOOLS[gardener.tool].id;
}

export function moveGardener(gardener, dt) {
  let dx = 0;
  let dy = 0;
  if (held('a') || held('arrowleft')) dx -= 1;
  if (held('d') || held('arrowright')) dx += 1;
  if (held('w') || held('arrowup')) dy -= 1;
  if (held('s') || held('arrowdown')) dy += 1;
  gardener.moving = dx !== 0 || dy !== 0;
  if (gardener.moving) {
    const len = Math.hypot(dx, dy);
    gardener.x += (dx / len) * gardener.speed * dt;
    gardener.y += (dy / len) * gardener.speed * dt;
    if (dx !== 0) gardener.facing = dx > 0 ? 1 : -1;
    gardener.walkPhase += dt * 9;
  }
  gardener.x = Math.max(WALK.x + 16, Math.min(WALK.x + WALK.w - 16, gardener.x));
  gardener.y = Math.max(WALK.y + 30, Math.min(WALK.y + WALK.h - 6, gardener.y));
  // Keep out of the well's stone ring.
  const wx = gardener.x - WELL.x;
  const wy = gardener.y - WELL.y;
  const dist = Math.hypot(wx, wy);
  if (dist < WELL.r + 12 && dist > 0.01) {
    gardener.x = WELL.x + (wx / dist) * (WELL.r + 12);
    gardener.y = WELL.y + (wy / dist) * (WELL.r + 12);
  }
  if (gardener.watering > 0) gardener.watering = Math.max(0, gardener.watering - dt);
  if (gardener.toolSwing > 0) gardener.toolSwing = Math.max(0, gardener.toolSwing - dt);
}

export function nearWell(gardener) {
  return Math.hypot(gardener.x - WELL.x, gardener.y - WELL.y) < WELL.r + 46;
}

export function nearShed(gardener) {
  const cx = SHED.x + SHED.w / 2;
  const cy = SHED.y + SHED.h / 2;
  return Math.hypot(gardener.x - cx, gardener.y - cy) < 120;
}

// The bed the gardener would work on with Space: the one just ahead.
export function facingPoint(gardener) {
  return { x: gardener.x + gardener.facing * 34, y: gardener.y + 10 };
}
