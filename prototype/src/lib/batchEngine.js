// ============================================================
// The Batch rule book, implemented literally.
// Three questions, stop at the first yes.  (Campus Chapter note, p.7)
//   1. Tag-Along match right now?
//   2. Open Batch that fits?       -> join the FULLEST one
//   3. Likely to fill in time?     -> start a new Batch
//   else                           -> recommend solo checkout
// Every decision carries a human-readable `reason` that the UI renders, so a
// judge can see the logic instead of being asked to trust it.
// ============================================================

import { feeForCount, ordersToNextTier, nextTierFee } from './pricing.js';

/** Instamart cap ladder (Campus Chapter note, p.8). */
export function capForCart(cartValue) {
  if (cartValue < 250) return 250;
  if (cartValue < 1000) return 1000;
  if (cartValue < 2000) return 2000;
  return 4000;
}

export const LOCK_CAP_RATIO = 0.875; // 87.5% of the cap
export const LOCK_TIMER_RATIO = 0.1; // last 10% of the timer
export const LOCK_TIMER_MAX_S = 600; // ...capped at 10 minutes
export const FILL_PROBABILITY_GATE = 0.6; // only start a batch above 60%
export const TAG_ALONG_WINDOW_S = 180; // 3-minute instant match window

/** Seconds before checkout at which a batch locks. */
export function lockLeadSeconds(timerTotalS) {
  return Math.min(LOCK_TIMER_MAX_S, timerTotalS * LOCK_TIMER_RATIO);
}

export function shouldLock(batch) {
  if (batch.state !== 'open') return false;
  const byTimer = batch.secondsLeft <= lockLeadSeconds(batch.timerTotalS);
  const byCap = batch.value >= batch.cap * LOCK_CAP_RATIO;
  return byTimer || byCap;
}

export function lockReason(batch) {
  const byCap = batch.value >= batch.cap * LOCK_CAP_RATIO;
  return byCap
    ? `Locked: passed ₹${Math.round(batch.cap * LOCK_CAP_RATIO)} of its ₹${batch.cap} cap`
    : 'Locked: less than 10 minutes to checkout';
}

/**
 * Historical fill probability for a (drop point, hour, source) triple.
 * In the real product this is a model; here it is a deterministic lookup over
 * the campus demand curve so the demo always behaves the same way.
 */
export function fillProbability({ hour, vertical, dropPointId, campusDemand }) {
  const curve = campusDemand?.[vertical] || {};
  const base = curve[hour] ?? 0.35;
  const dropWeight = campusDemand?.dropPoints?.[dropPointId] ?? 1;
  return Math.max(0, Math.min(0.98, base * dropWeight));
}

/**
 * The rule book.
 *
 * @returns {{ outcome, reason, detail, batch?, partner?, newBatchSpec? }}
 *   outcome ∈ 'tag_along' | 'join' | 'start' | 'solo'
 */
export function decide({
  cartValue,
  vertical, // 'food' | 'instamart'
  sourceId, // restaurant id or dark store id
  dropPointId,
  waitMins,
  openBatches = [],
  tagAlongCandidate = null,
  hour,
  campusDemand,
  deliveryMinimum = 199,
}) {
  // ---- Question 1: Tag-Along match right now? -------------------------
  if (
    tagAlongCandidate &&
    tagAlongCandidate.sourceId === sourceId &&
    tagAlongCandidate.dropPointId === dropPointId &&
    tagAlongCandidate.cartValue + cartValue >= deliveryMinimum
  ) {
    return {
      outcome: 'tag_along',
      question: 1,
      reason: 'Another order from the same place to the same gate is checking out right now.',
      detail: `Together your carts cross the ₹${deliveryMinimum} delivery minimum, so both can ship immediately on one rider.`,
      partner: tagAlongCandidate,
    };
  }

  // ---- Question 2: an open Batch that fits? ---------------------------
  const waitS = waitMins * 60;
  const fits = openBatches.filter(
    (b) =>
      b.state === 'open' &&
      b.vertical === vertical &&
      b.sourceId === sourceId &&
      b.dropPointId === dropPointId &&
      b.secondsLeft <= Math.max(waitS, 60) &&
      b.value + cartValue <= b.cap * 1.08, // small overflow tolerance
  );

  if (fits.length) {
    // "If several fit, Swiggy picks the fullest, because filling it fastest
    //  helps everyone already in it."
    const batch = [...fits].sort((a, b) => b.value / b.cap - a.value / a.cap)[0];
    const after = batch.orderCount + 1;
    return {
      outcome: 'join',
      question: 2,
      batch,
      reason: `An open Batch to ${batch.dropPointName} closes in time for your ${waitMins}-minute wait.`,
      detail:
        fits.length > 1
          ? `${fits.length} Batches fit. We picked the fullest (${Math.round((batch.value / batch.cap) * 100)}%) so it ships fastest.`
          : `It is ${Math.round((batch.value / batch.cap) * 100)}% full with ${batch.orderCount} orders. You would be order ${after} at ${feeForCount(after) === feeForCount(batch.orderCount) ? 'the same' : 'a lower'} fee.`,
    };
  }

  // ---- Question 3: likely to fill in time? ----------------------------
  const p = fillProbability({ hour, vertical, dropPointId, campusDemand });
  if (p > FILL_PROBABILITY_GATE) {
    const cap = vertical === 'instamart' ? capForCart(cartValue) : Math.max(1200, cartValue * 6);
    return {
      outcome: 'start',
      question: 3,
      reason: `No Batch is running, but ${Math.round(p * 100)}% of ${hourLabel(hour)} runs to this drop point fill in time.`,
      detail: `We will open a ₹${cap} Batch with your ${waitMins}-minute wait as its timer. If it does not fill, it ships anyway at the end of the timer with whatever benefit it reached.`,
      newBatchSpec: { cap, timerMins: waitMins, vertical, sourceId, dropPointId, fillProbability: p },
    };
  }

  // ---- Otherwise: do not send a student into a Batch that will not fill
  return {
    outcome: 'solo',
    question: 3,
    reason: `Only ${Math.round(p * 100)}% of ${hourLabel(hour)} runs to this drop point fill in time.`,
    detail: 'We will not make you wait for a Batch that probably will not fill. Checking out now is the better deal.',
  };
}

function hourLabel(h) {
  if (h < 11) return 'morning';
  if (h < 16) return 'lunch-time';
  if (h < 20) return 'evening';
  if (h < 23) return 'dinner-time';
  return 'late-night';
}

/** Copy for the "n more unlocks ₹x" nudge. */
export function nextTierNudge(orderCount) {
  const need = ordersToNextTier(orderCount);
  if (!need) return null;
  const fee = nextTierFee(orderCount);
  return {
    need,
    fee,
    text: `${need} more ${need === 1 ? 'order' : 'orders'} drops everyone to ₹${fee}`,
  };
}

/** The pre-join notice, straight from the concept note (p.6). */
export function joinNotice(batch, dropPointName) {
  const checkoutAt = batch.checkoutAtLabel;
  return [
    `Checks out ${checkoutAt} or ₹${batch.cap.toLocaleString('en-IN')}`,
    `Arrives ${dropPointName} ~${batch.arrivalAtLabel}`,
    `Free leave until ${batch.lockAtLabel}`,
    `Collect with your OTP within 10m`,
  ];
}
