import React, { useState } from 'react';
import { useStore } from '../store/store.jsx';
import { economicsCompare, FEE_TIERS, riderCostForRun, feeForCount, inr, RIDER } from '../lib/pricing.js';
import { AppBar, SecTitle, Callout, CheckItem, Bar, FeeLadder } from '../components/UI.jsx';
import { IcRider, IcShield, IcSpark, IcUsers, BatchMark, IcFlame, IcCoffee, IcClock } from '../components/Icons.jsx';

export default function Economics() {
  const [n, setN] = useState(5);
  const e = economicsCompare(n, 160, n >= 4 ? 2 : 1);

  return (
    <div style={{ position: 'absolute', inset: 0, background: 'var(--surface-2)' }}>
      <div className="body pad-status has-nav">
        <AppBar title="How this pays for itself" sub="Illustrative unit economics" />

        <div className="sec">
          <SecTitle sub="Drag the Batch size and watch both sides move">Orders sharing one run</SecTitle>
          <div className="row gap2">
            {[1, 2, 5, 8, 12].map((v) => (
              <button key={v} className={`chip${n === v ? ' on' : ''}`} style={{ flex: 1, justifyContent: 'center', height: 40 }} onClick={() => setN(v)}>
                {v}
              </button>
            ))}
          </div>
          <div className="sp4" />
          <FeeLadder count={n} />
        </div>

        {/* side by side */}
        <div className="sec">
          <SecTitle>{n} solo orders vs one Batch run</SecTitle>
          <div className="row gap3" style={{ alignItems: 'stretch' }}>
            <Col
              title={`${n} solo orders`}
              tone="plain"
              rows={[
                ['Rider cost', inr(e.soloRider), `${inr(RIDER.soloTrip)} × ${n} trips`],
                ['Per order', inr(e.soloRiderPer), ''],
                ['Student fee', inr(e.soloFee), 'each'],
                ['Swiggy fee margin', inr(e.soloMargin), 'per order'],
              ]}
            />
            <Col
              title="1 Batch run"
              tone="campus"
              rows={[
                ['Rider cost', inr(e.batchRider), `${inr(RIDER.soloTrip)} + pickup + ${inr(RIDER.extraDropBonus)}/drop`],
                ['Per order', inr(e.batchRiderPer), ''],
                ['Student fee', inr(e.batchFee), `saves ${inr(e.studentSaving)} (${e.studentSavingPct}%)`],
                ['Swiggy fee margin', inr(e.batchMarginPerOrder), 'per order'],
              ]}
            />
          </div>
        </div>

        {/* guardrail */}
        <div className="sec">
          <SecTitle>The hard guardrail</SecTitle>
          <Callout tone={e.batchFee >= e.batchRiderPer ? 'green' : 'red'} icon={<IcShield size={17} stroke={e.batchFee >= e.batchRiderPer ? 'var(--green)' : 'var(--red)'} />}>
            Fee paid ({inr(e.batchFee)}) must stay at or above Swiggy's own rider
            cost per order ({inr(e.batchRiderPer)}).
            {e.batchFee >= e.batchRiderPer ? ' ✓ clears at this size.' : ' This size would breach it, so the tier is capped.'}
          </Callout>
          <div className="sp3" />
          <div className="t-caps c5">
            Total benefit given to a Batch must stay under: (trips saved × cost per
            trip) + partner funding − Swiggy margin. That is a rule in the pricing
            engine, not a slogan.
          </div>
        </div>

        {/* where margin comes from */}
        <div className="sec">
          <SecTitle sub="Fee margin alone is thin. The run pays for itself on volume.">
            Where the money actually is
          </SecTitle>
          <div className="col gap2">
            <MoneyRow
              icon={<IcUsers size={16} stroke="var(--campus)" />}
              label="Incremental orders"
              value={`+ ${inr(e.commission)} each`}
              note={`~20% commission on a ${inr(e.avgCart)} cart. Break-even needs ≥25% of Batch orders to be genuinely new.`}
            />
            <MoneyRow
              icon={<IcClock size={16} stroke="var(--green)" />}
              label="Ahead weekly lock-in"
              value="GMV certainty"
              note="A week of meals prepaid in one checkout, and kitchens that can plan prep against it."
            />
            <MoneyRow
              icon={<IcFlame size={16} stroke="var(--brand)" />}
              label="Below-retail supply"
              value="0 subsidy"
              note="Brands fund bulk unlocks, dark stores recover 50–70% on write-off stock, merchants turn bin loss into margin."
            />
            <MoneyRow
              icon={<IcCoffee size={16} stroke="var(--blue)" />}
              label="Spaces booking fee"
              value="Idle 3–7 PM seats"
              note="A second revenue stream from café partners Swiggy already has on Dineout."
            />
            <MoneyRow
              icon={<IcRider size={16} stroke="var(--ink-3)" />}
              label="Rider economics"
              value={`${inr(e.soloRiderPer)} → ${inr(e.batchRiderPer)}`}
              note={`Delivery cost per order falls ${Math.round((1 - e.batchRiderPer / e.soloRiderPer) * 100)}%, and riders earn ${inr(RIDER.extraDropBonus)} per extra drop.`}
            />
          </div>
        </div>

        {/* pilot gates */}
        <div className="sec">
          <SecTitle sub="6-week controlled pilot · 2–3 hostel zones vs 1 control zone">Go / No-Go gates</SecTitle>
          <div className="col gap1">
            <CheckItem>≥25% incremental orders</CheckItem>
            <CheckItem>≥4 orders per Live Batch, ≥10 per Scheduled Drop</CheckItem>
            <CheckItem>≤5 min median rider wait at the gate</CheckItem>
            <CheckItem>≤3% unclaimed rate</CheckItem>
            <CheckItem>≥30% afternoon café table utilisation</CheckItem>
            <CheckItem>&lt;2% surplus quality complaints</CheckItem>
          </div>
        </div>

        <div className="sec">
          <div className="t-caps c5">
            Illustrative figures from the case document: solo rider trip {inr(RIDER.soloTrip)},
            second pickup cluster +{inr(RIDER.extraPickup)}, extra drop bonus {inr(RIDER.extraDropBonus)},
            average cart {inr(e.avgCart)} at ~20% commission. Real numbers come from the pilot.
          </div>
        </div>
        <div className="sp8" />
      </div>
    </div>
  );
}

function Col({ title, rows, tone }) {
  return (
    <div
      className="card-flat"
      style={{
        flex: 1, padding: 12,
        borderColor: tone === 'campus' ? 'var(--campus)' : undefined,
        background: tone === 'campus' ? 'var(--campus-tint)' : '#fff',
      }}
    >
      <div className="t-h3" style={{ marginBottom: 9 }}>{title}</div>
      {rows.map(([k, v, note]) => (
        <div key={k} style={{ marginBottom: 9 }}>
          <div className="t-caps c5">{k}</div>
          <div className="t-h2 tnum" style={{ marginTop: 1 }}>{v}</div>
          {note && <div className="t-caps c5" style={{ marginTop: 1, lineHeight: 1.35 }}>{note}</div>}
        </div>
      ))}
    </div>
  );
}

function MoneyRow({ icon, label, value, note }) {
  return (
    <div className="card-flat" style={{ padding: 12 }}>
      <div className="row-b">
        <div className="row gap2">
          {icon}
          <span className="t-h3">{label}</span>
        </div>
        <span className="t-h3 c-green">{value}</span>
      </div>
      <div className="t-caps c5" style={{ marginTop: 5 }}>{note}</div>
    </div>
  );
}
