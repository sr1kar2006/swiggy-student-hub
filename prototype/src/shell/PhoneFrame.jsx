import React, { useRef, useState } from 'react';
import StatusBar from './StatusBar.jsx';
import BottomNav from './BottomNav.jsx';
import Toasts from './Toasts.jsx';
import Navigator from './Navigator.jsx';
import CoachOverlay from './CoachOverlay.jsx';
import Watermark from './Watermark.jsx';
import { useStore } from '../store/store.jsx';
import Launch from '../intro/Launch.jsx';

const NO_NAV = new Set([
  'splash', 'permission', 'signin', 'hubIntro', 'hubAdded',
  'checkout', 'payment', 'upiPin', 'processing', 'success',
  'tracking', 'aheadCheckout', 'spaceCheckout', 'search', 'account',
]);

const LIGHT_STATUS = new Set(['splash', 'processing', 'success', 'signin', 'food', 'dineout', 'scenes', 'hub']);

export default function PhoneFrame() {
  const { state } = useStore();
  const top = state.stack[state.stack.length - 1];
  const showNav = !NO_NAV.has(top.screen);

  const [coachMode, setCoachMode] = useState('idle'); // 'idle' | 'active' | 'done'
  const stageRef = useRef(null);
  const phoneRef = useRef(null);
  const [launching, setLaunching] = useState(
    () => !matchMedia('(prefers-reduced-motion: reduce)').matches && !new URLSearchParams(location.search).has('skipIntro'),
  );

  return (
    <div ref={stageRef} className={launching ? 'stage launching' : coachMode === 'active' ? 'stage coach-active' : 'stage'}>
      <div className="stage-phone-wrap">
        <div ref={phoneRef} className="phone">
          <div className="screen-root" style={{ '--cta-bottom': showNav ? 'calc(var(--nav-h) + max(0px, env(safe-area-inset-bottom, 0px) - 6px))' : '0px' }}>
            <div className="notch" />
            <Navigator />
            <StatusBar light={LIGHT_STATUS.has(top.screen)} />
            <Toasts />
            {showNav && <BottomNav />}
            <div className={`home-ind${LIGHT_STATUS.has(top.screen) ? ' light' : ''}`} />
          </div>
        </div>
      </div>

      <CoachOverlay
        mode={coachMode}
        onModeChange={setCoachMode}
        stageRef={stageRef}
        phoneRef={phoneRef}
      />
      {launching && <Launch stageRef={stageRef} phoneRef={phoneRef} finish={setLaunching} />}
      <Watermark launching={launching} />
    </div>
  );
}
