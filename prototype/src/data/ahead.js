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

export const TIMETABLE = {
  Sun: [],
  Mon: [
    { label: 'CS F211 Lab', from: 10 * 60, to: 12 * 60 + 30 },
    { label: 'MATH F211', from: 14 * 60, to: 17 * 60 },
  ],
  Tue: [
    { label: 'ECON F211', from: 9 * 60, to: 12 * 60 },
    { label: 'DSA Lecture', from: 14 * 60, to: 16 * 60 + 30 },
  ],
  Wed: [
    { label: 'Systems Lab', from: 11 * 60, to: 13 * 60 },
    { label: 'Physics Tut', from: 15 * 60, to: 17 * 60 },
  ],
  Thu: [
    { label: 'DBMS Class', from: 9 * 60 + 30, to: 12 * 60 },
    { label: 'Networks Lab', from: 14 * 60, to: 17 * 60 },
  ],
  Fri: [
    { label: 'AI Lecture', from: 10 * 60, to: 12 * 60 + 30 },
    { label: 'Seminar', from: 14 * 60, to: 16 * 60 },
  ],
  Sat: [],
};

export const TIMETABLE_PRESETS = {
  engineering: {
    name: 'Engineering week',
    data: TIMETABLE,
  },
  morning: {
    name: 'Morning classes',
    data: {
      Sun: [],
      Mon: [{ label: 'Core Lecture', from: 8 * 60, to: 12 * 60 }],
      Tue: [{ label: 'Accounting', from: 8 * 60 + 30, to: 12 * 60 + 30 }],
      Wed: [{ label: 'Economics', from: 9 * 60, to: 13 * 60 }],
      Thu: [{ label: 'Finance Lab', from: 8 * 60, to: 12 * 60 }],
      Fri: [{ label: 'Case Study', from: 9 * 60, to: 11 * 60 + 30 }],
      Sat: [],
    },
  },
  light: {
    name: 'Light week',
    data: {
      Sun: [],
      Mon: [{ label: 'Morning Class', from: 10 * 60, to: 12 * 60 }],
      Tue: [],
      Wed: [{ label: 'Lab Session', from: 14 * 60, to: 16 * 60 }],
      Thu: [{ label: 'Elective', from: 11 * 60, to: 13 * 60 }],
      Fri: [],
      Sat: [],
    },
  },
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
    if (windowId === 'w-lunch') return 'Free all afternoon';
    if (windowId === 'w-snacks') return 'Open break window';
    if (windowId === 'w-dinner') return 'Flexible evening window';
    return 'Late night delivery open';
  }
  const sorted = [...classes].sort((a, b) => a.from - b.from);
  const morningEnd = sorted.find((c) => c.from < 13 * 60)?.to || 12 * 60 + 30;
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

export const SUGGESTED_PLAN = [
  { day: 'Mon', windowId: 'w-lunch', timeSlot: '1:15 PM', restaurantId: 'r-thalighar', itemId: 'd-th1' },
  { day: 'Wed', windowId: 'w-snacks', timeSlot: '5:30 PM', restaurantId: 'r-chaipoint', itemId: 'd-c1' },
  { day: 'Thu', windowId: 'w-dinner', timeSlot: '8:30 PM', restaurantId: 'r-tandoor', itemId: 'd-t1' },
  { day: 'Fri', windowId: 'w-night', timeSlot: '11:30 PM', restaurantId: 'r-chaipoint', itemId: 'd-c2' },
];

export const AHEAD_BENEFIT = {
  discountPct: 12,
  swapCutoffHrs: 12,
  cancelCutoffHrs: 24,
};
