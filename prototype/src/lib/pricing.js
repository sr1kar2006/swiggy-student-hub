// ============================================================
// Fee-tier + bill engine
// Numbers from Swiggy_Final_Master_Document.pdf §1 and §5.
// ============================================================

/** Checkout fee by ORDER COUNT in the batch (not cart value). */
export const FEE_TIERS = [
  { min: 1, max: 1, fee: 55, label: 'Solo' },
  { min: 2, max: 3, fee: 25, label: '2 to 3 orders' },
  { min: 4, max: 6, fee: 19, label: '4 to 6 orders' },
  { min: 7, max: 11, fee: 12, label: '7 to 11 orders' },
  { min: 12, max: Infinity, fee: 9, label: '12+ orders' },
];

/** Illustrative rider economics (master doc §5). */
export const RIDER = {
  soloTrip: 45, // ₹ cost of one solo rider trip
  extraPickup: 10, // ₹ for a 2nd pickup cluster
  extraDropBonus: 8, // ₹ rider bonus per extra order
  commissionRate: 0.2, // ~20% take rate on cart value
};

export function feeForCount(n) {
  const t = FEE_TIERS.find((x) => n >= x.min && n <= x.max) || FEE_TIERS[0];
  return t.fee;
}

export function tierForCount(n) {
  return FEE_TIERS.find((x) => n >= x.min && n <= x.max) || FEE_TIERS[0];
}

/** Orders needed to reach the next cheaper tier. 0 when already at the floor. */
export function ordersToNextTier(n) {
  const i = FEE_TIERS.findIndex((x) => n >= x.min && n <= x.max);
  if (i < 0 || i >= FEE_TIERS.length - 1) return 0;
  return FEE_TIERS[i + 1].min - n;
}

export function nextTierFee(n) {
  const i = FEE_TIERS.findIndex((x) => n >= x.min && n <= x.max);
  if (i < 0 || i >= FEE_TIERS.length - 1) return null;
  return FEE_TIERS[i + 1].fee;
}

/**
 * Total rider cost for one batch run.
 * ₹45 base + ₹10 if a second pickup cluster + ₹8 per extra drop.
 */
export function riderCostForRun(orderCount, pickupClusters = 1) {
  const n = Math.max(1, orderCount);
  return (
    RIDER.soloTrip +
    (pickupClusters > 1 ? RIDER.extraPickup * (pickupClusters - 1) : 0) +
    RIDER.extraDropBonus * (n - 1)
  );
}

/**
 * HARD GUARDRAIL from the master doc: the fee a student pays can never fall
 * below Swiggy's own per-order rider cost. Returns the guarded fee.
 */
export function guardedFee(orderCount, pickupClusters = 1) {
  const raw = feeForCount(orderCount);
  const perOrderRiderCost = riderCostForRun(orderCount, pickupClusters) / Math.max(1, orderCount);
  return Math.max(raw, Math.ceil(perOrderRiderCost));
}

/** Does this batch size still clear the guardrail (fee >= rider cost per order)? */
export function guardrailOk(orderCount, pickupClusters = 1) {
  const fee = feeForCount(orderCount);
  const perOrder = riderCostForRun(orderCount, pickupClusters) / Math.max(1, orderCount);
  return fee >= perOrder - 0.001;
}

export const GST_RATE = 0.05;
export const PLATFORM_FEE = 7;

/**
 * Build a full bill.
 * mode: 'solo' | 'batch'
 */
export function buildBill({
  itemTotal,
  mode = 'solo',
  orderCount = 1,
  pickupClusters = 1,
  swiggyMoneyApplied = 0,
  tip = 0,
  donation = 0,
  surplusSaving = 0,
}) {
  const soloFee = feeForCount(1);
  const fee = mode === 'batch' ? feeForCount(orderCount) : soloFee;
  const gst = Math.round(itemTotal * GST_RATE);
  const subtotal = itemTotal + gst + fee + PLATFORM_FEE;
  const payable = Math.max(0, subtotal - swiggyMoneyApplied) + tip + donation;

  return {
    itemTotal,
    gst,
    fee,
    soloFee,
    platformFee: PLATFORM_FEE,
    feeSaving: Math.max(0, soloFee - fee),
    surplusSaving,
    swiggyMoneyApplied,
    tip,
    donation,
    subtotal,
    payable: Math.round(payable),
    totalSaving: Math.max(0, soloFee - fee) + surplusSaving,
    mode,
    orderCount,
    pickupClusters,
    guardrailOk: guardrailOk(orderCount, pickupClusters),
    riderCost: riderCostForRun(orderCount, pickupClusters),
  };
}

/**
 * When a batch keeps filling after you have already paid, the difference comes
 * back as Swiggy Money. Returns ₹ owed back.
 */
export function creditBack(feePaid, currentCount) {
  return Math.max(0, feePaid - feeForCount(currentCount));
}

export const inr = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;
export const inr2 = (n) => `₹${(Math.round(n * 100) / 100).toLocaleString('en-IN')}`;

/** Illustrative economics comparison used by the "How this pays for itself" sheet. */
export function economicsCompare(orderCount = 5, avgCart = 160, pickupClusters = 2) {
  const soloRider = RIDER.soloTrip * orderCount;
  const batchRider = riderCostForRun(orderCount, pickupClusters);
  const soloFee = feeForCount(1);
  const batchFee = feeForCount(orderCount);
  const commission = Math.round(avgCart * RIDER.commissionRate);
  return {
    orderCount,
    avgCart,
    soloRider,
    soloRiderPer: soloRider / orderCount,
    batchRider,
    batchRiderPer: batchRider / orderCount,
    soloFee,
    batchFee,
    studentSaving: soloFee - batchFee,
    studentSavingPct: Math.round(((soloFee - batchFee) / soloFee) * 100),
    soloMargin: soloFee - RIDER.soloTrip,
    batchMarginPerOrder: batchFee - batchRider / orderCount,
    incrementalValue: commission + batchFee - batchRider / orderCount,
    commission,
    breakEvenIncremental: 0.25,
  };
}
