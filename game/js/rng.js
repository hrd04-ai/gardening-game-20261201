// A tiny seeded random generator (mulberry32) so screenshot staging and
// play-tests can replay the exact same garden every time.

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return {
    next() {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    range(min, max) {
      return min + this.next() * (max - min);
    },
    int(min, max) {
      return Math.floor(this.range(min, max + 1));
    },
    chance(p) {
      return this.next() < p;
    },
    pick(list) {
      return list[Math.floor(this.next() * list.length)];
    },
  };
}

// The live game uses a time-seeded rng; staging passes a fixed seed instead.
export function liveRng() {
  return makeRng((Date.now() % 2147483647) + 7);
}
