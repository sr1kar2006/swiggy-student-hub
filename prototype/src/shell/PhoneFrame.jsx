import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import StatusBar from './StatusBar.jsx';
import BottomNav from './BottomNav.jsx';
import Toasts from './Toasts.jsx';
import Navigator from './Navigator.jsx';
import WalkthroughPanel from './WalkthroughPanel.jsx';
import GhostCursor from './GhostCursor.jsx';
import { useStore } from '../store/store.jsx';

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

  const [wtMode, setWtMode] = useState('idle'); // 'idle' | 'playing' | 'paused' | 'done'
  const stageRef = useRef(null);
  const phoneRef = useRef(null);
  const [dims, setDims] = useState({ stageW: 1400, phoneW: 412 });

  useEffect(() => {
    const measure = () => {
      const sw = stageRef.current?.clientWidth || window.innerWidth;
      const pw = phoneRef.current?.getBoundingClientRect().width || 412;
      setDims((prev) =>
        Math.abs(prev.stageW - sw) > 1 || Math.abs(prev.phoneW - pw) > 1
          ? { stageW: sw, phoneW: pw }
          : prev,
      );
    };
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (ro && stageRef.current) ro.observe(stageRef.current);
    window.addEventListener('resize', measure);
    return () => {
      window.removeEventListener('resize', measure);
      if (ro) ro.disconnect();
    };
  }, []);

  const isDesktop = dims.stageW > 960;
  const isTourActive = wtMode === 'playing' || wtMode === 'paused';

  // Compute smooth GPU positions for desktop split / center choreography
  let phoneOffsetX = 0;
  let panelX = 28;
  let panelW = 340;

  if (isDesktop) {
    const rightMargin = 34;
    if (isTourActive) {
      // Slide phone smoothly to the right edge; center active step card on the left
      phoneOffsetX = Math.max(0, dims.stageW / 2 - dims.phoneW / 2 - rightMargin);
      const openLeftW = Math.max(360, dims.stageW - dims.phoneW - rightMargin);
      panelW = Math.min(540, openLeftW - 56);
      panelX = Math.max(28, (openLeftW - panelW) / 2);
    } else {
      // Free use: phone glides cleanly to center; start/replay button pushed to left edge
      phoneOffsetX = 0;
      const leftGap = Math.max(240, (dims.stageW - dims.phoneW) / 2);
      panelW = Math.min(340, Math.max(220, leftGap - 48));
      panelX = Math.max(24, (leftGap - panelW) / 2 - 12);
    }
  }

  return (
    <div ref={stageRef} className="stage">
      {isDesktop && (
        <WalkthroughPanel
          mode={wtMode}
          onModeChange={setWtMode}
          panelX={panelX}
          panelW={panelW}
        />
      )}
      <motion.div
        className="stage-phone-wrap"
        animate={isDesktop ? { x: phoneOffsetX } : { x: 0 }}
        transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
      >
        <div ref={phoneRef} className="phone">
          <div className="screen-root" style={{ '--cta-bottom': showNav ? 'var(--nav-h)' : '0px' }}>
            <div className="notch" />
            <Navigator />
            <StatusBar light={LIGHT_STATUS.has(top.screen)} />
            <Toasts />
            <GhostCursor />
            {showNav && <BottomNav />}
            <div className={`home-ind${LIGHT_STATUS.has(top.screen) ? ' light' : ''}`} />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
