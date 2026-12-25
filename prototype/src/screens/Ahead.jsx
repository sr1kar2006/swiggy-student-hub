import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/store.jsx';
import { mcp } from '../data/mcp/client.js';
import {
  AHEAD_WINDOWS, TIMETABLE, AHEAD_BENEFIT,
  fmtMins, getWindowHint, getEffectiveClasses,
} from '../data/ahead.js';
import { RESTAURANTS, MENUS } from '../data/mcp/seed/food.js';
import { DAYS } from '../lib/time.js';
import { inr } from '../lib/pricing.js';
import FoodTile from '../components/FoodTile.jsx';
import { AppBar, SecTitle, BillRow, Sheet, Bar } from '../components/UI.jsx';
import { IcCalendar, IcCheck, IcPlus, IcClose, BatchMark, IcClock } from '../components/Icons.jsx';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const HALF_HOUR_MINS = Array.from({ length: 23 }, (_, i) => 8 * 60 + i * 30); // 8:00 AM to 7:00 PM
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const FULL_DAYS = {
  Sun: 'Sunday', Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday',
  Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday',
};
const WINDOW_ACCENTS = {
  'w-lunch': { bg: '#f4f6f8', fg: 'var(--ink-2)', label: 'Midday' },
  'w-snacks': { bg: '#f4f6f8', fg: 'var(--ink-2)', label: 'Evening' },
  'w-dinner': { bg: '#f4f6f8', fg: 'var(--ink-2)', label: 'Night' },
  'w-night': { bg: '#f4f6f8', fg: 'var(--ink-2)', label: 'Late' },
};
const CUSTOM_TIME_CHOICES = {
  'w-lunch': ['12:15 PM', '1:00 PM', '1:30 PM', '2:00 PM', '2:15 PM'],
  'w-snacks': ['4:45 PM', '5:00 PM', '5:45 PM', '6:15 PM'],
  'w-dinner': ['7:15 PM', '8:00 PM', '9:00 PM', '10:15 PM'],
  'w-night': ['10:45 PM', '11:15 PM', '12:15 AM', '12:45 AM'],
};

/** Computes the upcoming Sunday through Saturday dates relative to today. */
function buildUpcomingWeek() {
  const now = new Date();
  const todayIdx = now.getDay();
  const daysToSunday = todayIdx === 0 ? 7 : 7 - todayIdx;
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysToSunday);
  const map = {};
  DAYS.forEach((dayKey, i) => {
    const dt = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    map[dayKey] = {
      dayKey,
      fullName: FULL_DAYS[dayKey],
      dateNum: dt.getDate(),
      month: MONTHS[dt.getMonth()],
      year: dt.getFullYear(),
      shortLabel: `${dt.getDate()} ${MONTHS[dt.getMonth()]}`,
    };
  });
  return {
    byDay: map,
    rangeLabel: `${map.Sun.shortLabel} to ${map.Sat.shortLabel}, ${map.Sat.year}`,
  };
}

const allItems = () => {
  const out = [];
  Object.entries(MENUS).forEach(([rid, secs]) =>
    secs.forEach((s) => s.items.forEach((i) => out.push({ ...i, restaurantId: rid }))),
  );
  return out;
};

function cloneTimetable(tt) {
  const copy = {};
  DAYS.forEach((d) => {
    copy[d] = (tt?.[d] || []).map((c) => ({ ...c }));
  });
  return copy;
}

function resolvePlanItem(slot, catalogItems) {
  if (!slot) return null;
  if (slot.itemName != null && slot.price != null) {
    return {
      id: slot.itemId,
      name: slot.itemName,
      price: slot.price,
      sourceName: slot.sourceName || RESTAURANTS.find((r) => r.id === slot.restaurantId)?.name || 'Swiggy',
      veg: slot.veg ?? true,
    };
  }
  const it = catalogItems.find((i) => i.id === slot.itemId);
  if (!it) return null;
  const r = RESTAURANTS.find((x) => x.id === slot.restaurantId);
  return {
    id: it.id,
    name: it.name,
    price: it.price,
    sourceName: r?.name || 'Swiggy',
    veg: it.veg ?? true,
  };
}

function shortItemName(name) {
  if (!name) return 'item';
  const base = name.split('+')[0].trim();
  return base.length > 18 ? `${base.slice(0, 17).trim()}...` : base;
}

/* ===================== Weekly planner ===================== */
export function AheadPlanner({ cartQueue = [], autoOpen = null, initialDay = 'Mon' }) {
  const { state, dispatch } = useStore();
  const [selectedDay, setSelectedDay] = useState(initialDay);
  const [picker, setPicker] = useState(null); // { day, windowId, timeSlot }
  const [calculatingWindows, setCalculatingWindows] = useState(false);

  // Custom delivery time editor per window
  const [customWinId, setCustomWinId] = useState(null);
  const [customTimeVal, setCustomTimeVal] = useState('');
  const [selectedTimes, setSelectedTimes] = useState({}); // { [`${day}-${winId}`]: '1:30 PM' }

  // Semester timetable builder state
  const [semesterOpen, setSemesterOpen] = useState(false);
  const [draftTimetable, setDraftTimetable] = useState(() => cloneTimetable(state.semesterTimetable || state.timetable));
  const [builderDay, setBuilderDay] = useState('Mon');
  const [newClass, setNewClass] = useState({ label: 'CS F211 Lecture', fromH: 10, toH: 12 });
  const [scanning, setScanning] = useState(false);
  const [resetTweaksOnApply, setResetTweaksOnApply] = useState(false);

  // Upcoming single-day tweak state
  const [tweakOpen, setTweakOpen] = useState(false);
  const [draftDayClasses, setDraftDayClasses] = useState([]);
  const [extraClass, setExtraClass] = useState({ label: 'Systems Lab', fromH: 14, toH: 17 });

  // Cart-to-Ahead assignment queue (from Cart circular button)
  const queueItems = useMemo(
    () => (Array.isArray(cartQueue) ? cartQueue : []).map((it, idx) => ({ ...it, _qKey: `${it.id}-${idx}` })),
    [cartQueue],
  );
  const [assignedMap, setAssignedMap] = useState({});
  const [activeQueueKey, setActiveQueueKey] = useState(() => queueItems[0]?._qKey || null);
  const [cartCleared, setCartCleared] = useState(false);

  const upcomingWeek = useMemo(buildUpcomingWeek, []);
  const selectedDate = upcomingWeek.byDay[selectedDay];

  const items = useMemo(allItems, []);
  const plan = state.aheadPlan || [];
  const semesterTimetable = state.semesterTimetable || state.timetable || {};
  const dayOverrides = state.dayOverrides || {};
  const overrideCount = Object.keys(dayOverrides).length;

  const { classes: dayClasses, isOverridden } = getEffectiveClasses(selectedDay, semesterTimetable, dayOverrides);

  const value = plan.reduce((a, p) => {
    const resolved = resolvePlanItem(p, items);
    return a + (resolved?.price || 0);
  }, 0);
  const discounted = Math.round(value * (1 - AHEAD_BENEFIT.discountPct / 100));

  const slotOf = (day, windowId) => plan.find((p) => p.day === day && p.windowId === windowId);

  const updatePlan = (nextPlan) => {
    dispatch({ type: 'AHEAD_SET', plan: nextPlan });
  };

  const setSlot = (day, windowId, payload) => {
    const w = AHEAD_WINDOWS.find((x) => x.id === windowId);
    const chosenTime = selectedTimes[`${day}-${windowId}`] || w?.defaultTime;
    const rest = plan.filter((p) => !(p.day === day && p.windowId === windowId));
    const nextPlan = payload
      ? [...rest, { day, windowId, timeSlot: payload.timeSlot || chosenTime, ...payload }]
      : rest;
    updatePlan(nextPlan);
    setPicker(null);
  };

  const setTimeOnly = (day, windowId, timeSlot) => {
    setSelectedTimes((prev) => ({ ...prev, [`${day}-${windowId}`]: timeSlot }));
    if (slotOf(day, windowId)) {
      updatePlan(plan.map((p) => (p.day === day && p.windowId === windowId ? { ...p, timeSlot } : p)));
    }
  };

  const triggerWindowCalc = () => {
    setCalculatingWindows(true);
    setTimeout(() => setCalculatingWindows(false), 850);
  };

  // Cart item assignment
  const activeQueueItem = queueItems.find((q) => q._qKey === activeQueueKey) || null;
  const placedCount = Object.keys(assignedMap).length;
  const allPlaced = queueItems.length > 0 && placedCount >= queueItems.length;

  const placeCartItem = (windowObj, chosenTime) => {
    if (!activeQueueItem) return;
    const tSlot = chosenTime || windowObj.defaultTime;
    const dateLabel = upcomingWeek.byDay[selectedDay]?.shortLabel || selectedDay;
    setSlot(selectedDay, windowObj.id, {
      restaurantId: activeQueueItem.sourceId,
      sourceName: activeQueueItem.sourceName,
      itemId: activeQueueItem.id,
      itemName: activeQueueItem.name,
      price: activeQueueItem.price,
      veg: activeQueueItem.veg ?? true,
      timeSlot: tSlot,
    });

    const nextAssigned = {
      ...assignedMap,
      [activeQueueItem._qKey]: {
        day: selectedDay,
        dateLabel,
        windowLabel: windowObj.label,
        timeSlot: tSlot,
      },
    };
    setAssignedMap(nextAssigned);

    dispatch({
      type: 'TOAST',
      toast: {
        kind: 'campus',
        title: `Added to ${selectedDay}, ${dateLabel}`,
        body: `${shortItemName(activeQueueItem.name)} set for ${windowObj.label} at ${tSlot}.`,
      },
    });

    const nextUnplaced = queueItems.find((q) => !nextAssigned[q._qKey]);
    setActiveQueueKey(nextUnplaced ? nextUnplaced._qKey : null);
  };

  // Open Semester Builder
  const openSemesterBuilder = () => {
    setDraftTimetable(cloneTimetable(semesterTimetable));
    setBuilderDay(WEEKDAYS.includes(selectedDay) ? selectedDay : 'Mon');
    setResetTweaksOnApply(false);
    setNewClass({ label: 'CS F211 Lecture', fromH: 10, toH: 12 });
    setSemesterOpen(true);
  };

  const builderClasses = draftTimetable[builderDay] || [];

  const addDraftClass = () => {
    const label = newClass.label.trim() || 'Lecture';
    const from = Number(newClass.fromH) * 60;
    const to = Math.max(from + 60, Number(newClass.toH) * 60);
    setDraftTimetable({
      ...draftTimetable,
      [builderDay]: [...builderClasses, { label, from, to }].sort((a, b) => a.from - b.from),
    });
    setNewClass({ label: 'MATH F211', fromH: 14, toH: 16 });
  };

  const removeDraftClass = (idx) => {
    setDraftTimetable({
      ...draftTimetable,
      [builderDay]: builderClasses.filter((_, i) => i !== idx),
    });
  };

  const copyBuilderDayToWeekdays = () => {
    const src = (draftTimetable[builderDay] || []).map((c) => ({ ...c }));
    const next = { ...draftTimetable };
    WEEKDAYS.forEach((d) => {
      next[d] = src.map((c) => ({ ...c }));
    });
    setDraftTimetable(next);
    dispatch({
      type: 'TOAST',
      toast: {
        kind: 'info',
        title: 'Applied across Mon to Fri',
        body: `${builderDay} classes copied to every weekday.`,
      },
    });
  };

  const simulatePhotoScan = () => {
    setScanning(true);
    setTimeout(() => {
      setDraftTimetable(cloneTimetable(TIMETABLE));
      setScanning(false);
      dispatch({
        type: 'TOAST',
        toast: {
          kind: 'ok',
          title: 'Weekly timetable scanned',
          body: 'Review all days, then tap Apply to semester.',
        },
      });
    }, 850);
  };

  const applySemesterTimetable = () => {
    dispatch({
      type: 'APPLY_SEMESTER_TIMETABLE',
      timetable: cloneTimetable(draftTimetable),
      resetOverrides: resetTweaksOnApply,
    });
    setSemesterOpen(false);
    triggerWindowCalc();
  };

  // Open Single-Day Tweak tool
  const openDayTweak = () => {
    setDraftDayClasses(dayClasses.map((c) => ({ ...c })));
    setExtraClass({ label: 'Systems Lab', fromH: 14, toH: 17 });
    setTweakOpen(true);
  };

  const updateTweakClassTime = (idx, field, minsVal) => {
    const m = Number(minsVal);
    setDraftDayClasses((prev) =>
      prev
        .map((c, i) => {
          if (i !== idx) return c;
          const next = { ...c, [field]: m };
          if (next.to <= next.from) next.to = next.from + 30;
          return next;
        })
        .sort((a, b) => a.from - b.from),
    );
  };

  const addExtraClass = () => {
    const label = extraClass.label.trim() || 'Extra class';
    const from = Number(extraClass.fromH) * 60;
    const to = Math.max(from + 60, Number(extraClass.toH) * 60);
    setDraftDayClasses((prev) => [...prev, { label, from, to, extra: true }].sort((a, b) => a.from - b.from));
    setExtraClass({ label: 'Tutorial', fromH: 11, toH: 12 });
  };

  const saveDayTweak = () => {
    dispatch({ type: 'SET_DAY_OVERRIDE', day: selectedDay, classes: draftDayClasses });
    setTweakOpen(false);
    triggerWindowCalc();
  };

  const clearDayTweak = () => {
    dispatch({ type: 'CLEAR_DAY_OVERRIDE', day: selectedDay });
    setTweakOpen(false);
    triggerWindowCalc();
  };

  useEffect(() => {
    if (initialDay) setSelectedDay(initialDay);
  }, [initialDay]);

  useEffect(() => {
    if (autoOpen === 'semester') {
      setDraftTimetable(cloneTimetable(semesterTimetable));
      setBuilderDay(initialDay || 'Mon');
      setSemesterOpen(true);
      setTweakOpen(false);
    } else if (autoOpen === 'semesterMon') {
      const seeded = cloneTimetable(semesterTimetable);
      if (!seeded.Mon?.length) {
        seeded.Mon = [{ label: 'CS F211 Lecture', from: 600, to: 720 }];
      }
      setDraftTimetable(seeded);
      setBuilderDay(initialDay || 'Mon');
      setSemesterOpen(true);
      setTweakOpen(false);
    } else if (autoOpen === 'semesterFilled') {
      const seeded = cloneTimetable(semesterTimetable);
      WEEKDAYS.forEach((d) => {
        if (!seeded[d]?.length) {
          seeded[d] = [{ label: 'CS F211 Lecture', from: 600, to: 720 }];
        }
      });
      setDraftTimetable(seeded);
      setBuilderDay(initialDay || 'Mon');
      setSemesterOpen(true);
      setTweakOpen(false);
    } else if (autoOpen === 'tweak') {
      const eff = getEffectiveClasses(initialDay || 'Thu', semesterTimetable, dayOverrides);
      setDraftDayClasses(eff.classes.map((c) => ({ ...c })));
      setSelectedDay(initialDay || 'Thu');
      setTweakOpen(true);
      setSemesterOpen(false);
    } else if (autoOpen === 'customLunch') {
      setSelectedDay(initialDay || 'Thu');
      setSemesterOpen(false);
      setTweakOpen(false);
      setPicker(null);
      setCustomWinId('w-lunch');
      setCustomTimeVal(CUSTOM_TIME_CHOICES['w-lunch']?.[0] || '12:15 PM');
    } else if (autoOpen === 'pickerLunch') {
      setSelectedDay(initialDay || 'Thu');
      setSemesterOpen(false);
      setTweakOpen(false);
      setCustomWinId(null);
      setPicker({ day: initialDay || 'Thu', windowId: 'w-lunch', timeSlot: '1:15 PM' });
    } else {
      setSemesterOpen(false);
      setTweakOpen(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoOpen, initialDay]);

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#f4f6f8' }}>
      <div className="body pad-status" style={{ paddingBottom: 165 }}>
        <AppBar
          title="Swiggy Ahead"
          sub={overrideCount > 0 ? `${overrideCount} day tweak${overrideCount > 1 ? 's' : ''} active` : 'Plan weekly meals'}
          right={
            <button
              className="btn sm soft"
              data-wt="ahead-semester-btn"
              style={{ height: 34, padding: '0 12px', fontSize: 12, borderRadius: 10 }}
              onClick={openSemesterBuilder}
            >
              <IcCalendar size={14} /> Semester
            </button>
          }
        />

        {/* Cart-to-Ahead assignment tray when coming from Cart */}
        {queueItems.length > 0 && (
          <div style={{ padding: '12px 14px 4px' }} data-wt="ahead-queue-tray">
            <div
              className="card-flat"
              style={{
                background: '#fff',
                padding: 14,
                borderRadius: 16,
              }}
            >
              <div className="row-b" style={{ alignItems: 'flex-start', marginBottom: 10 }}>
                <div>
                  <div className="t-h3">
                    Schedule cart items for next week
                  </div>
                  <div className="t-caps c5" style={{ marginTop: 2 }}>
                    {allPlaced
                      ? 'All items scheduled below'
                      : 'Tap each item, pick a day and window'}
                  </div>
                </div>
                <span className="pill green" style={{ fontWeight: 800, flex: 'none' }}>
                  {placedCount} of {queueItems.length}
                </span>
              </div>

              <div className="hscroll" style={{ gap: 10, paddingBottom: 2 }}>
                {queueItems.map((q, qIdx) => {
                  const placed = assignedMap[q._qKey];
                  const isSelected = activeQueueKey === q._qKey;
                  return (
                    <button
                      key={q._qKey}
                      data-wt={`ahead-queue-item-${qIdx}`}
                      onClick={() => setActiveQueueKey(q._qKey)}
                      className="card-flat"
                      style={{
                        minWidth: 176,
                        maxWidth: 196,
                        padding: 10,
                        textAlign: 'left',
                        flex: 'none',
                        borderRadius: 12,
                        borderColor: isSelected ? 'var(--brand)' : placed ? 'var(--green)' : 'var(--line)',
                        background: isSelected ? 'var(--brand-tint)' : '#fff',
                      }}
                    >
                      <div className="row gap2" style={{ alignItems: 'center' }}>
                        <FoodTile seed={q.id} size={40} radius={9} />
                        <div className="grow" style={{ minWidth: 0 }}>
                          <div className="t-cap ell" style={{ fontWeight: 700, color: 'var(--ink-1)' }}>
                            {q.name}
                          </div>
                          <div className="t-caps c5" style={{ fontSize: 10, marginTop: 2 }}>
                            {q.sourceName}
                          </div>
                        </div>
                      </div>
                      <div style={{ marginTop: 8 }}>
                        {placed ? (
                          <span className="pill green" style={{ fontSize: 9.5, padding: '3px 8px' }}>
                            <IcCheck size={9} stroke="currentColor" sw={3} /> {placed.day} {placed.dateLabel}, {placed.windowLabel.split(' ')[0]}
                          </span>
                        ) : (
                          <span
                            className="pill"
                            style={{
                              fontSize: 9.5,
                              padding: '3px 8px',
                              background: isSelected ? '#0f7a4d' : 'var(--surface-2)',
                              color: isSelected ? '#fff' : 'var(--ink-3)',
                            }}
                          >
                            {isSelected ? 'Selected' : 'Tap to place'}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {allPlaced && (
                <div className="row gap2" style={{ marginTop: 12 }}>
                  <button
                    className="btn sm ghost-dark"
                    style={{ flex: 1, height: 36 }}
                    onClick={() => dispatch({ type: 'TAB', tab: 'food' })}
                  >
                    Keep browsing
                  </button>
                  {!cartCleared && state.cart && (
                    <button
                      className="btn sm green"
                      style={{ flex: 1, height: 36 }}
                      onClick={() => {
                        dispatch({ type: 'CLEAR_CART' });
                        setCartCleared(true);
                        dispatch({
                          type: 'TOAST',
                          toast: {
                            kind: 'ok',
                            title: 'Cart cleared',
                            body: 'Your items remain saved in next week.',
                          },
                        });
                      }}
                    >
                      Clear cart
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Section 1: Upcoming Week Date Strip */}
        <div style={{ padding: '14px 14px 0' }}>
          <div className="card" style={{ background: '#fff', padding: '14px 14px 16px', borderRadius: 16 }}>
            <div className="row-b" style={{ marginBottom: 12 }}>
              <div>
                <div className="t-h2">Next week</div>
                <div className="t-caps c5" style={{ marginTop: 2 }}>{upcomingWeek.rangeLabel}</div>
              </div>
              <button
                className="t-caps c-brand"
                style={{ fontWeight: 700, padding: '6px 10px', borderRadius: 8, background: 'var(--brand-tint)' }}
                onClick={openSemesterBuilder}
              >
                Edit semester schedule
              </button>
            </div>

            <div className="hscroll" style={{ gap: 8 }}>
              {DAYS.map((d) => {
                const info = upcomingWeek.byDay[d];
                const on = d === selectedDay;
                const booked = plan.filter((p) => p.day === d).length;
                const eff = getEffectiveClasses(d, semesterTimetable, dayOverrides);
                const countCls = eff.classes.length;
                return (
                  <button
                    key={d}
                    data-wt={`ahead-day-${d}`}
                    onClick={() => setSelectedDay(d)}
                    style={{
                      minWidth: 68,
                      padding: '10px 8px 9px',
                      borderRadius: 14,
                      border: on ? '2px solid var(--brand)' : eff.isOverridden ? '1.5px solid #e6a23c' : '1px solid var(--line)',
                      background: on ? '#fff5eb' : eff.isOverridden ? '#fffaf0' : '#f9fafb',
                      textAlign: 'center',
                      flex: 'none',
                      position: 'relative',
                    }}
                  >
                    {eff.isOverridden && (
                      <span
                        title="One-off change"
                        style={{
                          position: 'absolute',
                          top: 6,
                          right: 6,
                          width: 6,
                          height: 6,
                          borderRadius: '50%',
                          background: '#d97706',
                        }}
                      />
                    )}
                    <div style={{ font: '700 10.5px/1 var(--font)', color: on ? 'var(--brand-dark)' : 'var(--ink-4)', textTransform: 'uppercase', letterSpacing: '.04em' }}>
                      {d}
                    </div>
                    <div style={{ font: '800 20px/1.15 var(--font)', color: on ? 'var(--brand)' : 'var(--ink-1)', marginTop: 4 }}>
                      {info.dateNum}
                    </div>
                    <div style={{ font: '600 9.5px/1 var(--font)', color: on ? 'var(--brand-dark)' : 'var(--ink-5)' }}>
                      {info.month}
                    </div>
                    <div style={{ height: 1, background: on ? 'rgba(252,128,25,0.2)' : 'var(--line-2)', margin: '7px 0 6px' }} />
                    <div style={{ font: '600 10px/1 var(--font)', color: countCls ? 'var(--ink-2)' : 'var(--ink-5)' }}>
                      {countCls ? `${countCls} class${countCls > 1 ? 'es' : ''}` : 'Free'}
                    </div>
                    {booked > 0 && (
                      <span
                        className="pill green"
                        style={{ marginTop: 5, fontSize: 9, padding: '2px 6px' }}
                      >
                        {booked} meal{booked > 1 ? 's' : ''}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Section 2: Selected Day's Timetable Summary */}
        <div style={{ padding: '12px 14px 0' }} data-wt="ahead-timetable-card">
          <div className="card" style={{ background: '#fff', padding: 14, borderRadius: 16 }}>
            <div className="row-b" style={{ alignItems: 'center', marginBottom: dayClasses.length ? 12 : 8 }}>
              <div>
                <div className="row gap2" style={{ alignItems: 'center' }}>
                  <div className="t-h2">{selectedDate.fullName}, {selectedDate.shortLabel}</div>
                  <span
                    className={`pill ${isOverridden ? 'amber' : ''}`}
                    style={{ fontSize: 9.5, fontWeight: 700 }}
                  >
                    {isOverridden ? 'One-off change' : 'Semester'}
                  </span>
                </div>
                <div className="t-caps c5" style={{ marginTop: 3 }}>
                  {dayClasses.length
                    ? `${dayClasses.length} scheduled class${dayClasses.length > 1 ? 'es' : ''}`
                    : 'No classes set yet for this day'}
                </div>
              </div>
              <div className="row gap2" style={{ alignItems: 'center' }}>
                {isOverridden && (
                  <button
                    className="t-caps c5"
                    style={{ fontWeight: 700 }}
                    onClick={() => dispatch({ type: 'CLEAR_DAY_OVERRIDE', day: selectedDay })}
                  >
                    Reset
                  </button>
                )}
                <button
                  className="btn sm ghost-dark"
                  data-wt="ahead-tweak-btn"
                  style={{ height: 32, padding: '0 10px', fontSize: 11.5, borderRadius: 9 }}
                  onClick={openDayTweak}
                >
                  Tweak {selectedDay}
                </button>
              </div>
            </div>

            {dayClasses.length ? (
              <div className="col gap2">
                {dayClasses.map((c, idx) => (
                  <div
                    key={`${c.label}-${idx}`}
                    className="row-b"
                    style={{
                      padding: '10px 12px',
                      borderRadius: 11,
                      background: c.extra ? '#fff8eb' : '#f6f7f9',
                      border: c.extra ? '1px solid #f2d59b' : '1px solid #eceef2',
                    }}
                  >
                    <div className="row gap2" style={{ minWidth: 0 }}>
                      <span
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          background: c.extra ? '#d97706' : 'var(--ink-4)',
                          flex: 'none',
                        }}
                      />
                      <span className="t-cap ell" style={{ fontWeight: 700, color: 'var(--ink-1)' }}>
                        {c.label}
                      </span>
                      {c.extra && <span className="pill amber" style={{ fontSize: 9 }}>Extra</span>}
                    </div>
                    <span className="t-caps c4 tnum" style={{ fontWeight: 600, flex: 'none' }}>
                      {fmtMins(c.from)} to {fmtMins(c.to)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: 'var(--surface-2)',
                  color: 'var(--ink-4)',
                  font: '600 12px/1.35 var(--font)',
                }}
              >
                No classes on {selectedDay}. Tap Semester above to add classes.
              </div>
            )}
          </div>
        </div>

        {/* Section 3: 4 Detected Meal Windows */}
        <div style={{ padding: '16px 14px 0' }} data-wt="ahead-windows-section">
          <div className="row-b" style={{ padding: '0 2px', marginBottom: 10 }}>
            <div>
              <div className="t-h2">Meal windows</div>
              <div className="t-caps c5" style={{ marginTop: 2 }}>
                {activeQueueItem
                  ? `Tap Place here to assign ${shortItemName(activeQueueItem.name)}`
                  : `Detected from ${isOverridden ? `updated ${selectedDay}` : `semester ${selectedDay}`}`}
              </div>
            </div>
            {calculatingWindows && (
              <span className="pill brand" style={{ fontSize: 10, fontWeight: 700 }}>
                Calculating...
              </span>
            )}
          </div>

          {calculatingWindows ? (
            <div className="card center col gap2" style={{ background: '#fff', padding: '28px 16px', borderRadius: 16 }}>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }}
                style={{ width: 28, height: 28, borderRadius: '50%', border: '3px solid var(--surface-3)', borderTopColor: 'var(--brand)' }}
              />
              <div className="t-h3">Calculating free meal windows for {selectedDay}...</div>
              <div className="t-caps c5">Scanning lecture gaps for Main Gate deliveries</div>
            </div>
          ) : (
            <div className="col gap3">
              {AHEAD_WINDOWS.map((w) => {
                const s = slotOf(selectedDay, w.id);
                const item = resolvePlanItem(s, items);
                const extraTimes = state.customAheadTimes?.[w.id] || [];
                const allSlots = [...w.slots, ...extraTimes.filter((t) => !w.slots.includes(t))];
                const activeTime = s?.timeSlot || selectedTimes[`${selectedDay}-${w.id}`] || w.defaultTime;
                const accent = WINDOW_ACCENTS[w.id] || { bg: '#f4f6f8', fg: '#334155', label: 'Slot' };
                const isCustomOpen = customWinId === w.id;
                const availableCustomChoices = (CUSTOM_TIME_CHOICES[w.id] || []).filter((t) => !allSlots.includes(t));

                return (
                  <div
                    key={w.id}
                    data-wt={`ahead-window-${w.id}`}
                    className="card"
                    style={{
                      padding: 15,
                      borderRadius: 16,
                      background: '#fff',
                      border: activeQueueItem
                        ? '1.5px solid #72c899'
                        : s
                          ? '1.5px solid #8bd4ad'
                          : '1px solid var(--line)',
                    }}
                  >
                    {/* Window Header */}
                    <div className="row-b" style={{ alignItems: 'center' }}>
                      <div className="row gap3" style={{ alignItems: 'center', minWidth: 0 }}>
                        <div
                          className="center"
                          style={{
                            width: 38,
                            height: 38,
                            borderRadius: 11,
                            background: accent.bg,
                            color: accent.fg,
                            flex: 'none',
                          }}
                        >
                          <IcClock size={18} stroke={accent.fg} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div className="t-h3">{w.label}</div>
                          <div className="t-caps c5" style={{ marginTop: 2 }}>
                            {getWindowHint(w.id, dayClasses)}
                          </div>
                        </div>
                      </div>
                      {activeQueueItem ? (
                        <button
                          data-wt={`ahead-place-${w.id}`}
                          className="btn sm green"
                          style={{ height: 34, padding: '0 13px', fontSize: 12, borderRadius: 10, flex: 'none' }}
                          onClick={() => placeCartItem(w, activeTime)}
                        >
                          Place here
                        </button>
                      ) : (
                        <button
                          data-wt={`ahead-add-${w.id}`}
                          className={`btn sm ${s ? 'ghost-dark' : ''}`}
                          style={{ height: 34, padding: '0 13px', fontSize: 12, borderRadius: 10, flex: 'none' }}
                          onClick={() => setPicker({ day: selectedDay, windowId: w.id, timeSlot: activeTime })}
                        >
                          {s ? 'Change' : 'Add food'}
                        </button>
                      )}
                    </div>

                    {/* Time Slot Picker + Custom + Button */}
                    <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--line-2)' }}>
                      <div className="t-caps c5" style={{ marginBottom: 7, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.04em', fontSize: 10 }}>
                        Delivery time at Main Gate
                      </div>
                      <div className="row gap2 wrap" style={{ alignItems: 'center' }}>
                        {allSlots.map((t) => {
                          const on = activeTime === t;
                          return (
                            <button
                              key={t}
                              className={`chip${on ? ' on' : ''}`}
                              style={{
                                height: 31,
                                fontSize: 11.5,
                                padding: '0 12px',
                                borderRadius: 9,
                                fontWeight: on ? 800 : 600,
                              }}
                              onClick={() => {
                                if (activeQueueItem) placeCartItem(w, t);
                                else setTimeOnly(selectedDay, w.id, t);
                              }}
                            >
                              {t}
                            </button>
                          );
                        })}

                        <button
                          type="button"
                          data-wt={`ahead-custom-btn-${w.id}`}
                          aria-label={`Add custom time for ${w.label}`}
                          title="Add custom delivery time"
                          onClick={() => {
                            if (isCustomOpen) {
                              setCustomWinId(null);
                            } else {
                              setCustomWinId(w.id);
                              setCustomTimeVal(availableCustomChoices[0] || CUSTOM_TIME_CHOICES[w.id]?.[0] || '1:30 PM');
                            }
                          }}
                          style={{
                            height: 31,
                            padding: '0 10px',
                            borderRadius: 9,
                            border: '1.5px dashed var(--brand)',
                            background: isCustomOpen ? '#fff5eb' : '#fff',
                            color: 'var(--brand-dark)',
                            font: '700 11.5px/1 var(--font)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                          }}
                        >
                          <IcPlus size={12} stroke="var(--brand)" sw={2.4} />
                          <span>Custom</span>
                        </button>
                      </div>

                      {isCustomOpen && (
                        <div
                          className="row gap2"
                          style={{
                            marginTop: 10,
                            padding: '9px 10px',
                            borderRadius: 11,
                            background: '#f8fafc',
                            border: '1px solid var(--line)',
                          }}
                        >
                          <select
                            className="field"
                            value={customTimeVal}
                            onChange={(e) => setCustomTimeVal(e.target.value)}
                            style={{ height: 32, fontSize: 12, padding: '0 8px', flex: 1, background: '#fff' }}
                          >
                            {(availableCustomChoices.length ? availableCustomChoices : CUSTOM_TIME_CHOICES[w.id] || ['1:30 PM']).map((opt) => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                          <button
                            className="btn sm"
                            data-wt={`ahead-custom-save-${w.id}`}
                            style={{ height: 32, padding: '0 12px', fontSize: 11.5, borderRadius: 8 }}
                            onClick={() => {
                              const chosen = customTimeVal || availableCustomChoices[0] || '1:30 PM';
                              dispatch({ type: 'ADD_CUSTOM_AHEAD_TIME', windowId: w.id, time: chosen });
                              setTimeOnly(selectedDay, w.id, chosen);
                              setCustomWinId(null);
                              dispatch({
                                type: 'TOAST',
                                toast: { kind: 'ok', title: `Custom time ${chosen} added`, body: `Selected for ${w.label}.` },
                              });
                            }}
                          >
                            Save time
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Scheduled Item Card */}
                    {s && item && (
                      <div
                        className="row gap3"
                        style={{
                          marginTop: 12,
                          padding: 11,
                          borderRadius: 12,
                          background: 'var(--surface-2)',
                          border: '1px solid var(--line)',
                          alignItems: 'center',
                        }}
                      >
                        <FoodTile seed={item.id} size={48} radius={10} />
                        <div className="grow" style={{ minWidth: 0 }}>
                          <div className="t-h3 ell">{item.name}</div>
                          <div className="t-caps c4 ell" style={{ marginTop: 2 }}>
                            {item.sourceName}, {activeTime} at Main Gate
                          </div>
                        </div>
                        <div style={{ textAlign: 'right', flex: 'none' }}>
                          <div className="t-h3 c-green">{inr(Math.round(item.price * 0.88))}</div>
                          <button
                            className="t-caps c-red"
                            style={{ fontWeight: 700, marginTop: 3 }}
                            onClick={() => setSlot(selectedDay, w.id, null)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Section 4: Clear 3-column terms strip */}
        <div style={{ padding: '14px 14px 8px' }}>
          <div
            className="card"
            style={{
              background: '#fff',
              padding: 12,
              borderRadius: 14,
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 8,
              textAlign: 'center',
            }}
          >
            <div style={{ padding: '6px 4px', borderRadius: 10, background: '#f5fcf8' }}>
              <div style={{ font: '800 12.5px/1.2 var(--font)', color: '#145a38' }}>{AHEAD_BENEFIT.swapCutoffHrs}h free</div>
              <div className="t-caps c5" style={{ fontSize: 10, marginTop: 2 }}>swap</div>
            </div>
            <div style={{ padding: '6px 4px', borderRadius: 10, background: '#f6f7f9' }}>
              <div style={{ font: '800 12.5px/1.2 var(--font)', color: 'var(--ink-1)' }}>{AHEAD_BENEFIT.cancelCutoffHrs}h free</div>
              <div className="t-caps c5" style={{ fontSize: 10, marginTop: 2 }}>cancel</div>
            </div>
            <div style={{ padding: '6px 4px', borderRadius: 10, background: '#f6f7f9' }}>
              <div style={{ font: '800 12.5px/1.2 var(--font)', color: 'var(--ink-1)' }}>10 min</div>
              <div className="t-caps c5" style={{ fontSize: 10, marginTop: 2 }}>Main Gate</div>
            </div>
          </div>
        </div>

        <div className="sp8" />
      </div>

      {plan.length > 0 && (
        <div className="cta-bar">
          <div className="row-b" style={{ marginBottom: 10 }}>
            <div>
              <div className="row gap2">
                <span className="t-h1 tnum">{inr(discounted)}</span>
                <span className="t-h3 c5 strike">{inr(value)}</span>
              </div>
              <div className="t-caps c5">{plan.length} meal{plan.length > 1 ? 's' : ''} scheduled across week</div>
            </div>
            <span className="pill green">{AHEAD_BENEFIT.discountPct}% off</span>
          </div>
          <button
            className="btn block lg green"
            data-wt="ahead-checkout-btn"
            onClick={() => dispatch({ type: 'NAV', screen: 'aheadCheckout', params: { plan, value, discounted } })}
          >
            Review and pay for the week
          </button>
        </div>
      )}

      {/* Dish picker sheet */}
      <Sheet
        open={!!picker}
        onClose={() => setPicker(null)}
        title={picker ? `${picker.day} ${upcomingWeek.byDay[picker.day]?.shortLabel}, ${AHEAD_WINDOWS.find((w) => w.id === picker.windowId)?.label}` : ''}
        sub={picker ? `Delivery at ${picker.timeSlot} to Main Gate` : ''}
      >
        {picker &&
          RESTAURANTS.slice(0, 6).map((r, rIdx) => (
            <div key={r.id} style={{ marginBottom: 14 }}>
              <div className="row gap2" style={{ marginBottom: 7 }}>
                <FoodTile seed={r.id} size={28} radius={8} />
                <span className="t-h3">{r.name}</span>
                <span className="pill green" style={{ marginLeft: 'auto' }}>12% off</span>
              </div>
              <div className="hscroll">
                {(MENUS[r.id] || []).flatMap((s) => s.items).slice(0, 4).map((i, iIdx) => (
                  <button
                    key={i.id}
                    data-wt={rIdx === 0 && iIdx === 0 ? 'ahead-pick-first' : undefined}
                    className="card-flat"
                    style={{ width: 108, padding: 8, textAlign: 'left' }}
                    onClick={() =>
                      setSlot(picker.day, picker.windowId, {
                        restaurantId: r.id,
                        sourceName: r.name,
                        itemId: i.id,
                        itemName: i.name,
                        price: i.price,
                        veg: i.veg,
                        timeSlot: picker.timeSlot,
                      })
                    }
                  >
                    <FoodTile seed={i.id} size={92} radius={9} style={{ width: '100%', height: 58 }} />
                    <div className="t-caps c2 clamp2" style={{ marginTop: 6, fontWeight: 700, minHeight: 26 }}>{i.name}</div>
                    <div className="row gap1" style={{ marginTop: 3 }}>
                      <span className="t-cap">{inr(Math.round(i.price * 0.88))}</span>
                      <span className="t-caps c5 strike">{inr(i.price)}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
      </Sheet>

      {/* Semester Timetable Builder Sheet (Fixed per-week recurring schedule, no presets clutter) */}
      <Sheet
        open={semesterOpen}
        onClose={() => setSemesterOpen(false)}
        title="Semester Timetable"
        sub="Add your recurring weekly classes once for the entire semester"
        foot={
          <button className="btn block lg" data-wt="ahead-sem-apply" onClick={applySemesterTimetable}>
            Apply to semester
          </button>
        }
      >
        <div className="col gap3">
          <button
            className="btn block soft"
            style={{ height: 42 }}
            onClick={simulatePhotoScan}
            disabled={scanning}
          >
            {scanning ? 'Scanning weekly timetable...' : 'Upload semester timetable photo'}
          </button>

          {/* Weekly day tabs inside builder */}
          <div className="hscroll" style={{ gap: 6 }}>
            {DAYS.map((d) => {
              const on = d === builderDay;
              const cnt = (draftTimetable[d] || []).length;
              return (
                <button
                  key={d}
                  onClick={() => setBuilderDay(d)}
                  className={`chip${on ? ' on' : ''}`}
                  style={{ height: 34, padding: '0 10px', flex: 'none' }}
                >
                  {d} ({cnt})
                </button>
              );
            })}
          </div>

          <div className="row-b">
            <div className="t-h3">{builderDay} recurring classes</div>
            {WEEKDAYS.includes(builderDay) && (
              <button
                className="t-caps c-brand"
                data-wt="ahead-sem-copy-weekdays"
                style={{ fontWeight: 700, padding: '5px 8px', borderRadius: 8, background: 'var(--brand-tint)' }}
                onClick={copyBuilderDayToWeekdays}
              >
                Copy to Mon to Fri
              </button>
            )}
          </div>

          {builderClasses.length ? (
            <div className="col gap2">
              {builderClasses.map((c, idx) => (
                <div key={idx} className="card-flat row-b" style={{ padding: '10px 12px' }}>
                  <div>
                    <div className="t-h3">{c.label}</div>
                    <div className="t-caps c5">{fmtMins(c.from)} to {fmtMins(c.to)}</div>
                  </div>
                  <button className="iconbtn" onClick={() => removeDraftClass(idx)} aria-label="Remove class">
                    <IcClose size={16} stroke="var(--red)" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="t-caps c5">No recurring classes on {builderDay} yet. Add one below.</div>
          )}

          {/* Add recurring class */}
          <div className="card-flat" style={{ padding: 12 }}>
            <div className="t-cap c3" style={{ marginBottom: 8, fontWeight: 700 }}>Add class to {builderDay}</div>
            <input
              className="field"
              style={{ height: 40, marginBottom: 8 }}
              placeholder="Class name (e.g. CS F211 Lecture)"
              value={newClass.label}
              onChange={(e) => setNewClass({ ...newClass, label: e.target.value })}
            />
            <div className="row gap2" style={{ marginBottom: 10 }}>
              <select
                className="field"
                style={{ height: 40, fontSize: 13, padding: '0 10px', flex: 1, minWidth: 0 }}
                value={newClass.fromH}
                onChange={(e) => setNewClass({ ...newClass, fromH: Number(e.target.value) })}
              >
                {[8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18].map((h) => (
                  <option key={h} value={h}>From {fmtMins(h * 60)}</option>
                ))}
              </select>
              <select
                className="field"
                style={{ height: 40, fontSize: 13, padding: '0 10px', flex: 1, minWidth: 0 }}
                value={newClass.toH}
                onChange={(e) => setNewClass({ ...newClass, toH: Number(e.target.value) })}
              >
                {[9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19].map((h) => (
                  <option key={h} value={h}>To {fmtMins(h * 60)}</option>
                ))}
              </select>
            </div>
            <button className="btn block sm" data-wt="ahead-sem-add-class" onClick={addDraftClass}>
              <IcPlus size={14} /> Add to {builderDay}
            </button>
          </div>

          {overrideCount > 0 && (
            <button
              className="row-b card-flat"
              style={{ padding: '10px 12px', textAlign: 'left' }}
              onClick={() => setResetTweaksOnApply(!resetTweaksOnApply)}
            >
              <div>
                <div className="t-cap" style={{ fontWeight: 700 }}>Clear {overrideCount} upcoming tweak{overrideCount > 1 ? 's' : ''}</div>
                <div className="t-caps c5">Reset custom days to match the new semester schedule</div>
              </div>
              <span className={`toggle${resetTweaksOnApply ? ' on' : ''}`} />
            </button>
          )}
        </div>
      </Sheet>

      {/* One-off Upcoming Day Tweak Sheet */}
      <Sheet
        open={tweakOpen}
        onClose={() => setTweakOpen(false)}
        title={`Tweak upcoming ${selectedDay}, ${selectedDate.shortLabel}`}
        sub="One-off change only. Your semester schedule stays unchanged."
        foot={
          <div className="col gap2">
            <button className="btn block lg" data-wt="ahead-tweak-save" onClick={saveDayTweak}>
              Save change for {selectedDay}
            </button>
            {isOverridden && (
              <button className="btn block sm ghost-dark" onClick={clearDayTweak}>
                Reset {selectedDay} to semester default
              </button>
            )}
          </div>
        }
      >
        <div className="col gap3">
          {draftDayClasses.length ? (
            <div className="col gap2">
              {draftDayClasses.map((c, idx) => (
                <div key={`${c.label}-${idx}`} className="card-flat" style={{ padding: 11 }}>
                  <div className="row-b" style={{ marginBottom: 8 }}>
                    <div className="row gap2">
                      <span className="t-h3">{c.label}</span>
                      {c.extra && <span className="pill amber" style={{ fontSize: 9.5 }}>Extra</span>}
                    </div>
                    <button
                      className="t-caps c-red"
                      style={{ fontWeight: 700 }}
                      onClick={() => setDraftDayClasses((prev) => prev.filter((_, i) => i !== idx))}
                    >
                      Cancel
                    </button>
                  </div>
                  <div className="row gap2">
                    <select
                      className="field"
                      style={{ height: 36, fontSize: 12, padding: '0 8px', flex: 1, minWidth: 0 }}
                      value={c.from}
                      onChange={(e) => updateTweakClassTime(idx, 'from', e.target.value)}
                    >
                      {HALF_HOUR_MINS.slice(0, -1).map((m) => (
                        <option key={m} value={m}>Start {fmtMins(m)}</option>
                      ))}
                    </select>
                    <select
                      className="field"
                      style={{ height: 36, fontSize: 12, padding: '0 8px', flex: 1, minWidth: 0 }}
                      value={c.to}
                      onChange={(e) => updateTweakClassTime(idx, 'to', e.target.value)}
                    >
                      {HALF_HOUR_MINS.slice(1).map((m) => (
                        <option key={m} value={m}>End {fmtMins(m)}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="t-caps c5">No classes scheduled on upcoming {selectedDay}.</div>
          )}

          <div className="card-flat" style={{ padding: 12 }}>
            <div className="t-cap c3" style={{ marginBottom: 8, fontWeight: 700 }}>Add extra or makeup class</div>
            <input
              className="field"
              style={{ height: 38, marginBottom: 8 }}
              placeholder="e.g. Systems Lab"
              value={extraClass.label}
              onChange={(e) => setExtraClass({ ...extraClass, label: e.target.value })}
            />
            <div className="row gap2" style={{ marginBottom: 10 }}>
              <select
                className="field"
                style={{ height: 38, fontSize: 12.5, padding: '0 10px', flex: 1, minWidth: 0 }}
                value={extraClass.fromH}
                onChange={(e) => setExtraClass({ ...extraClass, fromH: Number(e.target.value) })}
              >
                {[8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18].map((h) => (
                  <option key={h} value={h}>From {fmtMins(h * 60)}</option>
                ))}
              </select>
              <select
                className="field"
                style={{ height: 38, fontSize: 12.5, padding: '0 10px', flex: 1, minWidth: 0 }}
                value={extraClass.toH}
                onChange={(e) => setExtraClass({ ...extraClass, toH: Number(e.target.value) })}
              >
                {[9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19].map((h) => (
                  <option key={h} value={h}>To {fmtMins(h * 60)}</option>
                ))}
              </select>
            </div>
            <button className="btn block sm soft" data-wt="ahead-tweak-add-extra" onClick={addExtraClass}>
              <IcPlus size={14} /> Add for {selectedDay} only
            </button>
          </div>
        </div>
      </Sheet>
    </div>
  );
}

/* ===================== Ahead checkout ===================== */
export function AheadCheckout({ plan, value, discounted }) {
  const { dispatch } = useStore();
  const [stage, setStage] = useState('review');

  const pay = async () => {
    setStage('paying');
    await mcp('food', 'ahead.plan_week', { slots: plan });
    await mcp('food', 'get_payment_options', { amount: discounted });
    await mcp('food', 'confirm_order', { orderId: 'AHEAD-WEEK' });
    setTimeout(() => {
      dispatch({ type: 'AHEAD_CONFIRM', plan });
      setStage('done');
    }, 900);
  };

  if (stage === 'paying') {
    return (
      <div className="center col dark-gradient" style={{ position: 'absolute', inset: 0, gap: 18 }}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
          style={{ width: 46, height: 46, borderRadius: '50%', border: '3px solid rgba(255,255,255,.14)', borderTopColor: 'var(--green)' }}
        />
        <div style={{ font: '700 15px/1.3 var(--font)', color: '#fff' }}>Booking {plan.length} meals...</div>
      </div>
    );
  }

  if (stage === 'done') {
    return (
      <div style={{ position: 'absolute', inset: 0, background: 'var(--green)' }}>
        <div className="body pad-status">
          <div className="center col" style={{ padding: '36px 24px 20px', textAlign: 'center' }}>
            <motion.div
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 240, damping: 14 }}
              className="center"
              style={{ width: 72, height: 72, borderRadius: '50%', background: 'rgba(255,255,255,.2)' }}
            >
              <IcCheck size={38} stroke="#fff" sw={2.6} />
            </motion.div>
            <div className="sp4" />
            <div style={{ font: '800 24px/1.2 var(--font)', color: '#fff' }}>Weekly meals booked</div>
            <div style={{ font: '600 13px/1.4 var(--font)', color: 'rgba(255,255,255,.85)', marginTop: 6 }}>
              {plan.length} meals, {inr(discounted)} paid
            </div>
          </div>

          <div style={{ background: 'var(--surface-2)', borderRadius: '22px 22px 0 0', minHeight: 420, padding: 16 }}>
            <div className="card" style={{ padding: 16, background: '#fff' }}>
              <div className="row gap2" style={{ marginBottom: 9 }}>
                <BatchMark size={17} color="var(--campus)" />
                <div className="t-h3">Main Gate Batch drops ready</div>
              </div>
              <Bar pct={52} tone="campus" lockAt={87.5} />
              <div className="row-b" style={{ marginTop: 8 }}>
                <span className="t-caps c4">52% filled early</span>
                <span className="t-caps c-green"><b>₹19 fee unlocked</b></span>
              </div>
            </div>

            <div className="sp3" />
            <div className="card" style={{ padding: 14, background: '#fff' }}>
              <div className="row gap2 wrap">
                <span className="pill">Own OTP per meal</span>
                <span className="pill">12h free swap</span>
                <span className="pill">24h free cancel</span>
              </div>
            </div>

            <div className="sp4" />
            <button className="btn block lg green" data-wt="ahead-back-hub" onClick={() => dispatch({ type: 'TAB', tab: 'hub' })}>
              Back to Student Hub
            </button>
            <div className="sp8" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ position: 'absolute', inset: 0, background: 'var(--surface-2)' }}>
      <div className="body pad-status" style={{ paddingBottom: 150 }}>
        <AppBar title="Confirm weekly plan" sub={`${plan.length} meals`} />
        <div className="sec">
          <SecTitle>Bill details</SecTitle>
          <BillRow label={`${plan.length} meals at menu price`} value={value} />
          <BillRow label={`Ahead discount (${AHEAD_BENEFIT.discountPct}%)`} value={`- ${inr(value - discounted)}`} tone="green" />
          <BillRow label="Delivery" value="Free in Batch" />
          <div className="dashed" style={{ margin: '8px 0' }} />
          <BillRow label="To pay now" value={discounted} bold />
        </div>
        <div className="sp8" />
      </div>
      <div className="cta-bar">
        <button className="btn block lg green" data-wt="ahead-pay-btn" onClick={pay}>Pay {inr(discounted)}</button>
      </div>
    </div>
  );
}
