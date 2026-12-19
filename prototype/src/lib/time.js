// Clock helpers. The whole prototype runs on a simulated clock so the demo is
// reproducible: `simNow` is minutes-since-midnight on the demo day.

export const MIN = 60; // seconds in a simulated minute

export function fmtClock(minsSinceMidnight) {
  const m = ((Math.floor(minsSinceMidnight) % 1440) + 1440) % 1440;
  let h = Math.floor(m / 60);
  const mm = String(m % 60).padStart(2, '0');
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${mm} ${ampm}`;
}

export function fmtClockShort(minsSinceMidnight) {
  const m = ((Math.floor(minsSinceMidnight) % 1440) + 1440) % 1440;
  let h = Math.floor(m / 60);
  const mm = String(m % 60).padStart(2, '0');
  h = h % 12 || 12;
  return `${h}:${mm}`;
}

/** seconds -> "4:07" */
export function fmtCountdown(seconds) {
  const s = Math.max(0, Math.round(seconds));
  const m = Math.floor(s / 60);
  const ss = String(s % 60).padStart(2, '0');
  if (m >= 60) {
    const h = Math.floor(m / 60);
    return `${h}h ${String(m % 60).padStart(2, '0')}m`;
  }
  return `${m}:${ss}`;
}

/** seconds -> "4 min 7 sec" / "1 hr 12 min" */
export function fmtDuration(seconds) {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s} sec`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const rm = m % 60;
  return rm ? `${h} hr ${rm} min` : `${h} hr`;
}

export const WAIT_OPTIONS_FOOD = [
  { id: 'now', label: 'Now', mins: 0, sub: 'Match me instantly' },
  { id: '15', label: '15 min', mins: 15, sub: 'Food stays hot' },
  { id: '30', label: '30 min', mins: 30, sub: 'Best savings' },
  { id: '45', label: '45 min', mins: 45, sub: 'Max for food' },
];

export const WAIT_OPTIONS_IM = [
  { id: 'now', label: 'Now', mins: 0, sub: 'Match me instantly' },
  { id: '30', label: '30 min', mins: 30, sub: '' },
  { id: '60', label: '1 hr', mins: 60, sub: '' },
  { id: '120', label: '2 hr', mins: 120, sub: 'Bigger savings' },
  { id: '240', label: '4 hr', mins: 240, sub: 'Max savings' },
];

export const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
