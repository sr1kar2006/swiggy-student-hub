import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/store.jsx';
import { mcp } from '../data/mcp/client.js';
import { CAMPUS } from '../data/campus.js';
import MapCanvas from '../components/MapCanvas.jsx';
import { AppBar, CheckItem } from '../components/UI.jsx';
import {
  HubMark, BatchMark, IcClock, IcFlame, IcCoffee,
  IcCheck, IcShield, IcChevron,
} from '../components/Icons.jsx';

/* ======================================================================
   Student Hub activation — reached from Settings, never from first run.
   intro → simulated Google sign-in → added to the bar.
   ====================================================================== */

/* ---------------------------- 1. Intro ---------------------------- */
const PITCH = [
  { Icon: BatchMark, mark: true, name: 'Batch', metric: '₹9 delivery' },
  { Icon: IcClock, name: 'Ahead', metric: '12% off weekly' },
  { Icon: IcFlame, name: 'Below Retail', metric: 'Up to 60% off' },
  { Icon: IcCoffee, name: 'Spaces', metric: 'Free café desks' },
];

export function HubIntro() {
  const { dispatch } = useStore();

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#fff' }}>
      <div className="body pad-status" style={{ paddingBottom: 150 }}>
        <AppBar title="Student Rewards" />

        <div className="hub-gradient" style={{ padding: '22px 18px 24px' }}>
          <div
            className="center"
            style={{ width: 52, height: 52, borderRadius: 16, background: 'var(--brand)' }}
          >
            <HubMark size={28} color="#fff" />
          </div>
          <div className="sp4" />
          <div style={{ font: '800 24px/1.2 var(--font)', color: '#fff', letterSpacing: '-.02em' }}>
            Student Hub
          </div>
          <div style={{ font: '600 13px/1.4 var(--font)', color: 'rgba(255,255,255,.78)', marginTop: 4 }}>
            Free · {CAMPUS.shortName}
          </div>
        </div>

        <div style={{ padding: 18 }}>
          {PITCH.map(({ Icon, name, metric, mark }) => (
            <div
              key={name}
              className="row gap3"
              style={{ padding: '14px 0', borderBottom: '1px solid var(--line-2)' }}
            >
              <div
                className="center"
                style={{ width: 38, height: 38, borderRadius: 11, background: 'var(--brand-tint)', flex: 'none' }}
              >
                {mark ? <Icon size={19} color="var(--brand)" /> : <Icon size={19} stroke="var(--brand)" />}
              </div>
              <div className="grow">
                <div className="t-h3">{name}</div>
                <div className="metric"><span className="hot">{metric}</span></div>
              </div>
            </div>
          ))}

          <div className="sp4" />
          <span className="pill green"><IcShield size={12} stroke="currentColor" /> {CAMPUS.name} verified</span>
          <div className="sp8" />
        </div>
      </div>

      <div className="cta-bar">
        <button className="btn block lg" data-wt="verify-email-btn" onClick={() => dispatch({ type: 'NAV', screen: 'signin' })}>
          Verify with college email
        </button>
      </div>
    </div>
  );
}

/* ------------------- 2. Simulated Google sign-in ------------------- */
const ACCOUNTS = [
  { id: 'a1', name: 'Aarav Sharma', email: 'aarav.sharma07@gmail.com', hue: 210, college: false },
  { id: 'a2', name: 'Aarav Sharma', email: 'f20240412@pilani.bits-pilani.ac.in', hue: 24, college: true },
];

export function SignIn({ initialStage = 'choose', initialPicked = null }) {
  const { dispatch } = useStore();
  const [stage, setStage] = useState(initialStage); // choose | custom | consent | verifying
  const [picked, setPicked] = useState(initialPicked);
  const [customEmail, setCustomEmail] = useState('');
  const [err, setErr] = useState('');

  const pick = (a) => {
    if (!a.college) {
      setErr('Personal Gmail is not eligible. Select a .ac.in or .edu campus email.');
      return;
    }
    setErr('');
    setPicked(a);
    setStage('consent');
  };

  const approve = async () => {
    setStage('verifying');
    const res = await mcp('food', 'campus.verify_student', { email: picked.email, campusId: CAMPUS.id });
    setTimeout(() => {
      dispatch({ type: 'VERIFY', email: picked.email });
      dispatch({ type: 'REPLACE', screen: 'hubAdded' });
    }, 1100);
    return res;
  };

  return (
    <div style={{ position: 'absolute', inset: 0, background: 'var(--surface-2)' }}>
      <div className="body pad-status">
        <AppBar title="Student email" sub={CAMPUS.shortName} />

        <div style={{ padding: '16px 16px 40px' }}>
          <div className="card-flat" style={{ background: '#fff', padding: 18, borderRadius: 16 }}>
            {stage === 'choose' && (
              <>
                <div className="row gap3" style={{ alignItems: 'center' }}>
                  <div
                    className="center"
                    style={{ width: 38, height: 38, borderRadius: '50%', border: '1px solid var(--line)', font: '800 17px/1 var(--font)', color: '#4285f4', flex: 'none' }}
                  >
                    G
                  </div>
                  <div>
                    <div className="t-h2">Choose Google account</div>
                    <div className="t-caps c5" style={{ marginTop: 2 }}>Use your .ac.in campus email</div>
                  </div>
                </div>
                <div className="divider" style={{ margin: '14px 0 8px' }} />
                {ACCOUNTS.map((a) => (
                  <button
                    key={a.id}
                    data-wt={a.college ? 'email-college' : 'email-personal'}
                    className="row gap3"
                    style={{ width: '100%', padding: '11px 0', textAlign: 'left', opacity: a.college ? 1 : 0.68 }}
                    onClick={() => pick(a)}
                  >
                    <div
                      className="center"
                      style={{ width: 36, height: 36, borderRadius: '50%', background: a.college ? 'var(--brand-tint)' : 'var(--surface-2)', color: a.college ? 'var(--brand-dark)' : 'var(--ink-4)', font: '800 14px/1 var(--font)', flex: 'none' }}
                    >
                      {a.name[0]}
                    </div>
                    <div className="grow" style={{ minWidth: 0 }}>
                      <div className="t-h3">{a.name}</div>
                      <div className="t-caps c5 ell">{a.email}</div>
                    </div>
                    {a.college && <span className="pill green">.ac.in</span>}
                  </button>
                ))}
                {err && (
                  <div className="t-caps c-red" style={{ marginTop: 6, fontWeight: 700 }}>{err}</div>
                )}
                <div className="divider" style={{ margin: '8px 0' }} />
                <button className="row gap3" style={{ width: '100%', padding: '10px 0' }} onClick={() => { setErr(''); setStage('custom'); }}>
                  <div className="center" style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--surface-2)', color: 'var(--ink-4)', flex: 'none' }}>+</div>
                  <div className="t-h3 c4">Add another college email</div>
                </button>
              </>
            )}

            {stage === 'custom' && (
              <>
                <div className="t-h2">Enter college email</div>
                <div className="t-caps c5" style={{ marginTop: 3 }}>Accepted domains: .ac.in or .edu</div>
                <div className="sp4" />
                <input
                  className="field"
                  type="email"
                  placeholder="name@college.ac.in"
                  value={customEmail}
                  onChange={(e) => setCustomEmail(e.target.value)}
                />
                {err && <div className="t-caps c-red" style={{ marginTop: 6, fontWeight: 700 }}>{err}</div>}
                <div className="sp4" />
                <div className="row gap2" style={{ justifyContent: 'flex-end' }}>
                  <button className="btn ghost-dark sm" onClick={() => { setErr(''); setStage('choose'); }}>Back</button>
                  <button
                    className="btn sm"
                    onClick={() => {
                      const e = customEmail.trim().toLowerCase();
                      if (!/^[^@\s]+@[^@\s]+\.(ac\.in|edu|edu\.in)$/.test(e)) {
                        setErr('Enter a valid .ac.in or .edu email');
                        return;
                      }
                      setErr('');
                      setPicked({ id: 'custom', name: e.split('@')[0], email: e, college: true });
                      setStage('consent');
                    }}
                  >
                    Next
                  </button>
                </div>
              </>
            )}

            {stage === 'consent' && (
              <>
                <div className="row gap2" style={{ alignItems: 'center' }}>
                  <div className="center" style={{ width: 30, height: 30, borderRadius: '50%', border: '1px solid var(--line)', font: '800 13px/1 var(--font)', color: '#4285f4' }}>G</div>
                  <IcChevron size={14} stroke="var(--ink-6)" />
                  <div className="center" style={{ width: 30, height: 30, borderRadius: 9, background: 'var(--brand)' }}>
                    <HubMark size={16} color="#fff" />
                  </div>
                </div>
                <div className="sp3" />
                <div className="t-h1">Confirm student ID</div>
                <div className="t-caps c5" style={{ marginTop: 4 }}>{picked.email}</div>
                <div className="sp4" />
                <CheckItem>Checks campus email domain only</CheckItem>
                <CheckItem>Unlocks Student Hub on home screen</CheckItem>
                <div className="sp4" />
                <div className="row gap2" style={{ justifyContent: 'flex-end' }}>
                  <button className="btn ghost-dark sm" onClick={() => setStage('choose')}>Cancel</button>
                  <button className="btn sm" data-wt="signin-continue" onClick={approve}>Continue</button>
                </div>
              </>
            )}

            {stage === 'verifying' && (
              <div className="center col gap3" style={{ padding: '26px 0' }}>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }}
                  style={{ width: 32, height: 32, borderRadius: '50%', border: '3px solid var(--surface-3)', borderTopColor: 'var(--brand)' }}
                />
                <div className="t-h3">Verifying {picked.email.split('@')[1]}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------- 3. Added to the bar (campus + Batch Points) ------------- */
export function HubAdded() {
  const { state, dispatch } = useStore();
  const [step, setStep] = useState(0);

  useEffect(() => {
    const a = setTimeout(() => setStep(1), 700);
    const b = setTimeout(() => setStep(2), 1500);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#fff' }}>
      <div className="body pad-status" style={{ paddingBottom: 160 }}>
        <div style={{ padding: '26px 18px 0' }}>
          <motion.div
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 15 }}
            className="center"
            style={{ width: 56, height: 56, borderRadius: 16, background: 'var(--green)' }}
          >
            <IcCheck size={28} sw={3} stroke="#fff" />
          </motion.div>

          <div className="sp4" />
          <div className="t-hero">Student Hub unlocked</div>
          <div className="metric" style={{ marginTop: 4 }}>
            <span>{state.email}</span>
          </div>

          <div className="sp4" />
          <MapCanvas height={180} you={[30, 30]} activeDropId={step >= 2 ? 'dp-main-gate' : null} showFence />
          <div className="sp3" />
          <div className="row gap2">
            <span className="pill green"><IcCheck size={11} sw={3} /> {CAMPUS.shortName}</span>
            {step >= 1 && (
              <motion.span className="pill brand" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                Geofence matched
              </motion.span>
            )}
          </div>

          <div className="sp3" />
          <div className="t-caps c5">Main Gate drop · Location opens inside Student Hub</div>
          <div className="sp8" />
        </div>
      </div>

      <div className="cta-bar">
        <button className="btn block lg" data-wt="hub-added-open-hub" onClick={() => dispatch({ type: 'TAB', tab: 'hub' })}>
          Open Student Hub
        </button>
        <div className="sp2" />
        <button
          className="t-cap c5"
          data-wt="hub-added-back-food"
          style={{ width: '100%', padding: 6 }}
          onClick={() => dispatch({ type: 'TAB', tab: 'food' })}
        >
          Go back to Food
        </button>
      </div>
    </div>
  );
}
