import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IcBack, IcCheck, IcChevron } from './Icons.jsx';
import { FEE_TIERS, feeForCount, inr } from '../lib/pricing.js';
import { useStore } from '../store/store.jsx';

/* ---------------- App bar ---------------- */
export function AppBar({ title, sub, onBack, right, flat, bg }) {
  const { dispatch } = useStore();
  return (
    <div className="appbar" style={flat ? { borderBottom: 0, background: bg || '#fff' } : bg ? { background: bg } : undefined}>
      <div className="appbar-row">
        <button className="iconbtn" data-wt="appbar-back" onClick={onBack || (() => dispatch({ type: 'BACK' }))} aria-label="Back">
          <IcBack size={21} />
        </button>
        <div className="grow">
          <div className="t-h2 ell">{title}</div>
          {sub && <div className="t-caps c5 ell" style={{ marginTop: 1 }}>{sub}</div>}
        </div>
        {right}
      </div>
    </div>
  );
}

/* ---------------- Veg mark ---------------- */
export const Veg = ({ veg = true, size = 14 }) => (
  <span className={`vmark${veg ? '' : ' nonveg'}`} style={{ width: size, height: size }} />
);

/* ---------------- Rating ---------------- */
export function Rating({ value, count, size = 'm' }) {
  if (!value) return null;
  return (
    <span className="rate" style={size === 's' ? { fontSize: 11 } : undefined}>
      <span className="dot" style={size === 's' ? { width: 11, height: 11 } : undefined}>
        <svg width="7" height="7" viewBox="0 0 10 10" fill="#fff">
          <path d="M5 0 6.2 3.5H10L7 5.7 8.1 9.3 5 7.1 1.9 9.3 3 5.7 0 3.5h3.8L5 0Z" />
        </svg>
      </span>
      <b>{value}</b>
      {count && <span className="c5" style={{ fontWeight: 500 }}>({count})</span>}
    </span>
  );
}

/* ---------------- Stepper / Add ---------------- */
export function AddControl({ qty, onAdd, onRemove, small, customisable, dataWt }) {
  if (!qty) {
    return (
      <button data-wt={dataWt} className={`addbtn${small ? ' sm' : ''}`} onClick={onAdd}>
        ADD{customisable ? <sup style={{ fontSize: 8, marginLeft: 1 }}>+</sup> : null}
      </button>
    );
  }
  return (
    <div data-wt={dataWt} className={`stepper${small ? ' sm' : ''}`}>
      <button onClick={onRemove}>−</button>
      <span className="tnum">{qty}</span>
      <button onClick={onAdd}>+</button>
    </div>
  );
}

/* ---------------- Progress bar ---------------- */
export function Bar({ pct, tone = '', lockAt }) {
  return (
    <div className={`bar ${tone}`}>
      <i style={{ width: `${Math.max(0, Math.min(100, pct))}%` }} />
      {lockAt != null && <span className="lockline" style={{ left: `${lockAt}%` }} />}
    </div>
  );
}

/* ---------------- Countdown ring ---------------- */
export function Ring({ pct, size = 44, sw = 4, color = 'var(--brand)', track = 'var(--surface-3)', children }) {
  const r = (size - sw) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div style={{ position: 'relative', width: size, height: size, flex: 'none' }}>
      <svg className="ring" width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={sw} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={sw}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.max(0, Math.min(1, pct)))}
          style={{ transition: 'stroke-dashoffset .4s linear' }}
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>{children}</div>
    </div>
  );
}

/* ---------------- Fee ladder ---------------- */
export function FeeLadder({ count, compact }) {
  return (
    <div className="ladder">
      {FEE_TIERS.map((t, i) => {
        const active = count >= t.min && count <= t.max;
        const done = count > t.max;
        const next = !active && !done && FEE_TIERS.findIndex((x) => count >= x.min && count <= x.max) + 1 === i;
        return (
          <div key={t.fee} className={`step${active ? ' on' : done ? ' done' : next ? ' next' : ''}`}>
            <div className="f">₹{t.fee}</div>
            {!compact && <div className="n">{t.max === Infinity ? `${t.min}+` : t.min === t.max ? t.min : `${t.min}-${t.max}`}</div>}
          </div>
        );
      })}
    </div>
  );
}

/* ---------------- Callout ---------------- */
export function Callout({ tone = '', icon, title, children, style }) {
  return (
    <div className={`callout ${tone}`} style={style}>
      {icon && <div className="ci">{icon}</div>}
      <div className="grow">
        {title && <div className="t-h3" style={{ marginBottom: 2 }}>{title}</div>}
        <div className="t-bodys c3">{children}</div>
      </div>
    </div>
  );
}

/* ---------------- Sheet ---------------- */
export function Sheet({ open, onClose, children, foot, title, sub, maxH = '86%' }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="sheet"
            style={{ maxHeight: maxH }}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 420, damping: 38 }}
          >
            <div className="sheet-grab" />
            {title && (
              <div style={{ padding: '6px 16px 0' }}>
                <div className="t-h1">{title}</div>
                {sub && <div className="t-bodys c4" style={{ marginTop: 3 }}>{sub}</div>}
              </div>
            )}
            <div className="sheet-body">{children}</div>
            {foot && <div className="sheet-foot">{foot}</div>}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/* ---------------- Bill rows ---------------- */
export function BillRow({ label, value, strike, tone, bold, note, sub }) {
  return (
    <div style={{ padding: '7px 0' }}>
      <div className="row-b">
        <div className={`${bold ? 't-h3' : 't-bodys'} ${tone === 'green' ? 'c-green' : 'c3'}`}>{label}</div>
        <div className={`${bold ? 't-h3' : 't-bodys'} tnum ${tone === 'green' ? 'c-green' : 'c2'}`}>
          {strike != null && <span className="strike c5" style={{ marginRight: 6 }}>{inr(strike)}</span>}
          {typeof value === 'number' ? inr(value) : value}
        </div>
      </div>
      {(note || sub) && <div className="t-caps c5" style={{ marginTop: 2 }}>{note || sub}</div>}
    </div>
  );
}

/* ---------------- Section header ---------------- */
export function SecTitle({ children, right, sub }) {
  return (
    <div className="row-b" style={{ marginBottom: 10 }}>
      <div>
        <div className="t-h2">{children}</div>
        {sub && <div className="metric">{sub}</div>}
      </div>
      {right}
    </div>
  );
}

/* ---------------- List row ---------------- */
export function Row({ icon, title, sub, right, onClick, tone }) {
  return (
    <button className="row-b" style={{ width: '100%', padding: '13px 0', textAlign: 'left' }} onClick={onClick}>
      <div className="row gap3 grow" style={{ minWidth: 0 }}>
        {icon && (
          <div
            className="center"
            style={{
              width: 34, height: 34, borderRadius: 10, flex: 'none',
              background: tone === 'campus' ? 'var(--campus-tint)' : 'var(--surface-2)',
              color: tone === 'campus' ? 'var(--campus)' : 'var(--ink-3)',
            }}
          >
            {icon}
          </div>
        )}
        <div className="grow" style={{ minWidth: 0 }}>
          <div className="t-h3 ell">{title}</div>
          {sub && <div className="t-caps c5 ell" style={{ marginTop: 2 }}>{sub}</div>}
        </div>
      </div>
      {right ?? <IcChevron size={17} stroke="var(--ink-6)" />}
    </button>
  );
}

/* ---------------- Empty ---------------- */
export function Empty({ icon, title, body, cta }) {
  return (
    <div className="center col gap3" style={{ padding: '56px 28px', textAlign: 'center' }}>
      <div className="center" style={{ width: 64, height: 64, borderRadius: 20, background: 'var(--surface-3)', color: 'var(--ink-5)' }}>
        {icon}
      </div>
      <div className="t-h2">{title}</div>
      <div className="t-bodys c4">{body}</div>
      {cta}
    </div>
  );
}

/* ---------------- Check list item ---------------- */
export function CheckItem({ children, tone = 'green' }) {
  return (
    <div className="row gap2" style={{ alignItems: 'flex-start', padding: '5px 0' }}>
      <span
        className="center"
        style={{
          width: 16, height: 16, borderRadius: 5, flex: 'none', marginTop: 1,
          background: tone === 'green' ? 'var(--green-tint)' : 'var(--campus-tint)',
          color: tone === 'green' ? 'var(--green)' : 'var(--campus)',
        }}
      >
        <IcCheck size={11} sw={2.6} />
      </span>
      <span className="t-bodys c3 grow">{children}</span>
    </div>
  );
}

export { feeForCount, inr };

/* ---------------- Swiggy section rule ----------------
   Uppercase, tracked, flanked by hairlines. Replaces the old
   title + explanatory sub-line pattern. */
export function SecRule({ children, left }) {
  return (
    <div className={`sec-rule${left ? ' left' : ''}`}>
      <span>{children}</span>
    </div>
  );
}

/* ---------------- Metric line ----------------
   The ONLY thing allowed under a feature name. Numbers, not prose.
   Pass parts as an array; they are joined with Swiggy's middot. */
export function Metric({ parts, hot }) {
  const items = parts.filter(Boolean);
  return (
    <div className="metric">
      {items.map((p, i) => (
        <React.Fragment key={i}>
          {i > 0 && <span className="sep">·</span>}
          <span className={i === 0 && hot ? 'hot' : undefined}>{p}</span>
        </React.Fragment>
      ))}
    </div>
  );
}
