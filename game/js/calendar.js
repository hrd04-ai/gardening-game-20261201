// The year wheel: days tick by, seasons turn every 28 days, and each new
// day may bring rain. The calendar is what the HUD draws top-centre.

import { DAY_SECONDS, DAYS_PER_SEASON, SEASON_NAMES, RAIN_CHANCE } from './config.js';

export function makeCalendar() {
  return {
    season: 0, // 0 Spring, 1 Summer, 2 Autumn, 3 Winter
    day: 1, // 1..28 within the season
    year: 1,
    dayClock: 0, // seconds into the current day
    raining: false,
    banner: 0, // seconds left on the season-change banner
    bannerText: '',
  };
}

export function seasonName(cal) {
  return SEASON_NAMES[cal.season];
}

export function dayOfYear(cal) {
  return cal.season * DAYS_PER_SEASON + cal.day;
}

export function yearLength() {
  return DAYS_PER_SEASON * 4;
}

// Advance the clock by dt. Returns 'day', 'season', 'yearend' or null so the
// caller can run day-end soil changes, banners and the year-end screen.
export function tickCalendar(cal, dt, rng) {
  if (cal.banner > 0) cal.banner = Math.max(0, cal.banner - dt);
  cal.dayClock += dt;
  if (cal.dayClock < DAY_SECONDS) return null;
  cal.dayClock -= DAY_SECONDS;
  cal.day++;
  cal.raining = rng.chance(RAIN_CHANCE);
  if (cal.day > DAYS_PER_SEASON) {
    cal.day = 1;
    cal.season++;
    if (cal.season > 3) {
      cal.season = 3;
      cal.day = DAYS_PER_SEASON;
      return 'yearend';
    }
    cal.banner = 2.6;
    cal.bannerText = SEASON_NAMES[cal.season].toUpperCase() + ' — Day 1';
    return 'season';
  }
  return 'day';
}

export function isWinter(cal) {
  return cal.season === 3;
}
