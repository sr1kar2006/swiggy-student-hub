// Swiggy Ahead weekly timetable and meal slot model.

export const AHEAD_WINDOWS = [
  {
    id: 'w-lunch',
    label: 'Lunch break',
    defaultTime: '1:15 PM',
    slots: ['12:45 PM', '1:15 PM', '1:45 PM'],
    dropId: 'dp-main-gate',
    vertical: 'food',
  },
  {
    id: 'w-snacks',
    label: 'Evening snacks',
    defaultTime: '5:30 PM',
    slots: ['5:15 PM', '5:30 PM', '6:00 PM'],
    dropId: 'dp-main-gate',
    vertical: 'food',
  },
  {
    id: 'w-dinner',
    label: 'Dinner',
    defaultTime: '8:30 PM',
    slots: ['7:45 PM', '8:30 PM', '9:30 PM', '10:00 PM'],
    dropId: 'dp-main-gate',
    vertical: 'food',
  },
  {
    id: 'w-night',
    label: 'Midnight cravings',
    defaultTime: '11:30 PM',
    slots: ['11:00 PM', '11:30 PM', '12:00 AM', '12:30 AM'],
    dropId: 'dp-main-gate',
    vertical: 'food',
  },
];

export const EMPTY_TIMETABLE = {
  Sun: [],
  Mon: [],
  Tue: [],
  Wed: [],
  Thu: [],
  Fri: [],
  Sat: [],
};

export const TIMETABLE = {
  Sun: [],
  Mon: [{ label: 'CS F211 Lecture', from: 10 * 60, to: 12 * 60 }],
  Tue: [{ label: 'CS F211 Lecture', from: 10 * 60, to: 12 * 60 }],
  Wed: [{ label: 'CS F211 Lecture', from: 10 * 60, to: 12 * 60 }],
  Thu: [{ label: 'CS F211 Lecture', from: 10 * 60, to: 12 * 60 }],
  Fri: [{ label: 'CS F211 Lecture', from: 10 * 60, to: 12 * 60 }],
  Sat: [],
};

export function fmtMins(mins) {
  const h24 = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  const ampm = h24 >= 12 ? 'PM' : 'AM';
  const h = h24 % 12 || 12;
  return `${h}:${String(m).padStart(2, '0')} ${ampm}`;
}

/**
 * Reads a day's classes and calculates open meal window ranges.
 */
export function getWindowHint(windowId, classes = []) {
  if (!classes.length) {
    if (windowId === 'w-lunch') return 'Free all afternoon (12:00 PM to 2:30 PM)';
    if (windowId === 'w-snacks') return 'Open afternoon break (4:30 PM to 6:30 PM)';
    if (windowId === 'w-dinner') return 'Flexible evening window (7:00 PM to 10:30 PM)';
    return 'Late night delivery open (10:45 PM to 1:00 AM)';
  }
  const sorted = [...classes].sort((a, b) => a.from - b.from);
  const morningEnd = sorted.find((c) => c.from < 13 * 60)?.to || 12 * 60;
  const afternoonStart = sorted.find((c) => c.from >= 13 * 60)?.from || 14 * 60;
  const lastEnd = sorted[sorted.length - 1].to;

  if (windowId === 'w-lunch') {
    if (afternoonStart > morningEnd) {
      return `Break ${fmtMins(morningEnd)} to ${fmtMins(afternoonStart)}`;
    }
    return `After class at ${fmtMins(morningEnd)}`;
  }
  if (windowId === 'w-snacks') {
    return `Classes end at ${fmtMins(lastEnd)}`;
  }
  if (windowId === 'w-dinner') {
    return `Open from ${fmtMins(Math.max(lastEnd + 90, 19 * 60))} to 10:30 PM`;
  }
  return 'Open from 10:45 PM to 1:00 AM';
}

export function getEffectiveClasses(day, semesterTimetable = {}, dayOverrides = {}) {
  const isOverridden = Object.prototype.hasOwnProperty.call(dayOverrides || {}, day);
  return {
    classes: isOverridden ? dayOverrides[day] || [] : semesterTimetable[day] || [],
    isOverridden,
  };
}

export const SUGGESTED_PLAN = [];

export const AHEAD_BENEFIT = {
  discountPct: 12,
  swapCutoffHrs: 12,
  cancelCutoffHrs: 24,
};
