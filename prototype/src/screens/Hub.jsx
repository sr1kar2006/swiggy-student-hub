import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useStore, myBatch } from '../store/store.jsx';
import { CAMPUS, hostelById } from '../data/campus.js';
import { feeForCount } from '../lib/pricing.js';
import { assetUrl } from '../data/media.js';
import TopVerticalHeader from '../shell/TopVerticalHeader.jsx';
import MapCanvas from '../components/MapCanvas.jsx';
import { Bar } from '../components/UI.jsx';
import { IcChevron, IcPin } from '../components/Icons.jsx';

export default function StudentHub() {
  const { state, dispatch } = useStore();
  const [locating, setLocating] = useState(false);
  const mine = myBatch(state);
  const hostel = hostelById(state.hostelId);
  const go = (screen, params) => dispatch({ type: 'NAV', screen, params });

  // Ask for location access when opening Student Hub for the first time
  if (!state.locationGranted) {
    const allowLocation = () => {
      setLocating(true);
      try {
        navigator.geolocation?.getCurrentPosition(() => {}, () => {}, { timeout: 1000 });
      } catch { /* ignore */ }
      setTimeout(() => {
        dispatch({ type: 'GRANT_LOCATION' });
        setLocating(false);
      }, 600);
    };

    return (
      <div style={{ position: 'absolute', inset: 0, background: '#fff' }}>
        <div className="body has-nav">
          <TopVerticalHeader theme="dark" active="hub">
            <div style={{ padding: '10px 16px 14px' }}>
              <div style={{ font: '800 18px/1.2 var(--font)', color: '#fff' }}>
                Student Hub
              </div>
            </div>
          </TopVerticalHeader>

          <div style={{ padding: '20px 18px 28px' }}>
            <div className="center" style={{ width: 52, height: 52, borderRadius: 16, background: 'var(--brand-tint)', color: 'var(--brand)' }}>
              <IcPin size={26} />
            </div>
            <div className="sp4" />
            <div className="t-hero">What is your location?</div>
            <div className="sp2" />
            <div className="t-body c4">
              Allow location to confirm you are on campus and enable Main Gate delivery.
            </div>
            <div className="sp4" />
            <MapCanvas height={185} you={null} activeDropId="dp-main-gate" showFence />
            <div className="sp5" />
            <button className="btn block lg" data-wt="allow-location-btn" onClick={allowLocation} disabled={locating}>
              {locating ? 'Detecting campus location...' : 'Allow location access'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ position: 'absolute', inset: 0, background: 'var(--surface-2)' }}>
      <div className="body has-nav">
        <TopVerticalHeader theme="dark" active="hub">
          <div style={{ padding: '10px 16px 12px' }}>
            <div className="row-b">
              <div style={{ font: '800 18px/1.1 var(--font)', color: '#fff' }}>
                Student Hub
              </div>
              <span className="pill green" style={{ fontSize: 10, fontWeight: 800 }}>
                {CAMPUS.shortName}
              </span>
            </div>
          </div>
        </TopVerticalHeader>

        <div style={{ padding: '12px 14px 0' }}>
          {/* Live Campus Map: Main Gate delivery only */}
          <div className="card" data-wt="hub-map-card" style={{ background: '#fff', padding: 12, marginBottom: 12 }}>
            <div className="row-b" style={{ marginBottom: 8 }}>
              <div className="row gap1">
                <IcPin size={15} stroke="var(--brand)" />
                <span className="t-h3">You are at {hostel?.name}</span>
              </div>
              <span className="pill brand" style={{ fontSize: 10, fontWeight: 700 }}>
                Main Gate delivery
              </span>
            </div>

            <MapCanvas
              height={168}
              you={hostel ? [hostel.x, hostel.y] : [30, 30]}
              activeDropId="dp-main-gate"
              showFence
              showClusters
            />
          </div>

          {mine && (
            <motion.button
              initial={{ y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              style={{ width: '100%', textAlign: 'left', marginBottom: 12 }}
              onClick={() => go('batchDetail', { id: mine.id })}
            >
              <div className="card" style={{ padding: 14, background: '#fff' }}>
                <div className="row-b" style={{ marginBottom: 10 }}>
                  <div className="row gap2">
                    <span className="pill brand">LIVE</span>
                    <span className="t-h3">{mine.id}</span>
                  </div>
                  <span className={`pill ${mine.state === 'open' ? 'green' : mine.state === 'locked' ? 'amber' : ''}`}>
                    {mine.state === 'open' ? 'Open' : mine.state === 'locked' ? 'Locked' : 'Shipped'}
                  </span>
                </div>
                <Bar pct={(mine.value / mine.cap) * 100} tone="brand" lockAt={87.5} />
                <div className="row-b" style={{ marginTop: 8 }}>
                  <span className="t-caps c-brand" style={{ fontWeight: 700 }}>
                    {mine.orderCount} orders, ₹{feeForCount(mine.orderCount)} fee
                  </span>
                  <span className="t-caps c5 tnum">
                    {mine.state === 'checked_out' ? 'On the way' : `${Math.ceil(mine.secondsLeft / 60)} min left`}
                  </span>
                </div>
              </div>
            </motion.button>
          )}

          {/* The 4 Student Hub Features with photos and one crisp plain-English line */}
          <div className="col gap2">
            <FeatureCard
              dataWt="hub-card-batch"
              img="/images/food8.jpg"
              name="Batch"
              badge="Instamart & Food"
              desc="Share dark-store Instamart or restaurant Food deliveries to Main Gate and earn Batch Credits."
              onClick={() => go('batchHub')}
            />
            <FeatureCard
              dataWt="hub-card-ahead"
              img="/images/plate-food1.jpg"
              name="Ahead"
              badge="Weekly plan"
              desc="Plan next week's meals around your semester timetable."
              onClick={() => go('ahead')}
            />
            <FeatureCard
              dataWt="hub-card-surplus"
              img="/images/surf-excel.jpg"
              name="Below Retail"
              badge="Pool & surplus"
              desc="Pool Instamart essentials in your Bhavan or pick up closing bags."
              onClick={() => go('surplus')}
            />
            <FeatureCard
              dataWt="hub-card-spaces"
              img="/images/food5.jpg"
              name="Spaces"
              badge="3 PM to 7 PM"
              desc="Book quiet cafe desks with full food and coffee credit."
              onClick={() => go('spaces')}
            />
          </div>

          <div className="sp8" />
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ img, name, badge, desc, onClick, dataWt }) {
  return (
    <button
      data-wt={dataWt}
      className="card row gap3"
      style={{
        width: '100%',
        padding: 11,
        background: '#fff',
        textAlign: 'left',
        alignItems: 'center',
      }}
      onClick={onClick}
    >
      <img
        src={assetUrl(img)}
        alt={name}
        style={{
          width: 66,
          height: 66,
          borderRadius: 13,
          objectFit: 'cover',
          flex: 'none',
          background: 'var(--surface-3)',
        }}
      />
      <div className="grow" style={{ minWidth: 0 }}>
        <div className="row gap2" style={{ alignItems: 'center' }}>
          <span className="t-h2">{name}</span>
          <span className="pill brand" style={{ fontSize: 10, fontWeight: 800 }}>
            {badge}
          </span>
        </div>
        <div className="t-caps c4" style={{ marginTop: 4, lineHeight: 1.35, fontWeight: 500 }}>
          {desc}
        </div>
      </div>
      <IcChevron size={17} stroke="var(--ink-5)" />
    </button>
  );
}
