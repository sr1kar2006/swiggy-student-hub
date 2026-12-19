import React from 'react';

// Original icon set drawn for this prototype.
const S = ({ children, size = 20, stroke = 'currentColor', fill = 'none', sw = 1.8, vb = 24 }) => (
  <svg width={size} height={size} viewBox={`0 0 ${vb} ${vb}`} fill={fill} stroke={stroke}
    strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

export const IcBack = (p) => <S {...p}><path d="M15 19 8 12l7-7" /></S>;
export const IcChevron = (p) => <S {...p}><path d="m9 6 6 6-6 6" /></S>;
export const IcChevronDown = (p) => <S {...p}><path d="m6 9 6 6 6-6" /></S>;
export const IcSearch = (p) => <S {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.2-3.2" /></S>;
export const IcClose = (p) => <S {...p}><path d="M18 6 6 18M6 6l12 12" /></S>;
export const IcPlus = (p) => <S {...p}><path d="M12 5v14M5 12h14" /></S>;
export const IcMinus = (p) => <S {...p}><path d="M5 12h14" /></S>;
export const IcCheck = (p) => <S {...p}><path d="m4 12 5.5 5.5L20 7" /></S>;
export const IcClock = (p) => <S {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 1.8" /></S>;
export const IcPin = (p) => (
  <S {...p}><path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" /><circle cx="12" cy="10" r="2.6" /></S>
);
export const IcUsers = (p) => (
  <S {...p}><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" /><path d="M16 5.2a3.2 3.2 0 0 1 0 6.1M17.5 20c0-2.3-.8-4-2-5" /></S>
);
export const IcBag = (p) => (
  <S {...p}><path d="M6 8h12l-1 12H7L6 8Z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></S>
);
export const IcCart = (p) => (
  <S {...p}><path d="M3 4h2.2l2.1 10.4a1.6 1.6 0 0 0 1.6 1.3h7.6a1.6 1.6 0 0 0 1.6-1.3L19.5 8H6" /><circle cx="9.5" cy="19.5" r="1.3" /><circle cx="16.5" cy="19.5" r="1.3" /></S>
);
export const IcHome = (p) => (
  <S {...p}><path d="M4 11 12 4l8 7v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-8Z" /></S>
);
export const IcBolt = (p) => <S {...p}><path d="M13 3 5.5 13.5H11L10.5 21 18.5 10H13l0-7Z" /></S>;
export const IcStore = (p) => (
  <S {...p}><path d="M4 9.5 5.5 5h13L20 9.5" /><path d="M4 9.5a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0" /><path d="M5.5 11.5V20h13v-8.5" /><path d="M10 20v-5h4v5" /></S>
);
export const IcFork = (p) => (
  <S {...p}><path d="M7 3v6a2.4 2.4 0 0 0 4.8 0V3M9.4 11v10" /><path d="M16.5 3c-1.4 1.4-2 3-2 5s.7 3 2 3.2V21" /></S>
);
export const IcTable = (p) => (
  <S {...p}><path d="M3 9h18M5.5 9v10M18.5 9v10M4 9 6 5h12l2 4" /></S>
);
export const IcSpark = (p) => (
  <S {...p}><path d="M12 3.5 13.7 9l5.5 1.7-5.5 1.7L12 18l-1.7-5.6L4.8 10.7 10.3 9 12 3.5Z" /></S>
);
export const IcTag = (p) => (
  <S {...p}><path d="M4 11V5a1 1 0 0 1 1-1h6l9 9-7 7-9-9Z" /><circle cx="8" cy="8" r="1.4" /></S>
);
export const IcCalendar = (p) => (
  <S {...p}><rect x="3.5" y="5.5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17M8 3.5v4M16 3.5v4" /></S>
);
export const IcLeaf = (p) => (
  <S {...p}><path d="M20 4C9 4 4 9 4 15c0 2.5 1.5 5 1.5 5S9 12 20 9c0 0-1 7-8 9" /></S>
);
export const IcWifi = (p) => (
  <S {...p}><path d="M4 9.5a12 12 0 0 1 16 0M7 13a7.6 7.6 0 0 1 10 0M10 16.4a3 3 0 0 1 4 0" /><circle cx="12" cy="19.5" r="1" fill="currentColor" /></S>
);
export const IcPlug = (p) => (
  <S {...p}><path d="M9 3v5M15 3v5M6.5 8h11v2.5a5.5 5.5 0 0 1-11 0V8ZM12 16v5" /></S>
);
export const IcShield = (p) => (
  <S {...p}><path d="M12 3.5 5 6v6c0 4.3 3 7.4 7 8.5 4-1.1 7-4.2 7-8.5V6l-7-2.5Z" /><path d="m9 12 2.2 2.2L15.5 10" /></S>
);
export const IcBell = (p) => (
  <S {...p}><path d="M6.5 10a5.5 5.5 0 1 1 11 0c0 4 1.5 5.5 1.5 5.5H5s1.5-1.5 1.5-5.5Z" /><path d="M10 18.5a2.2 2.2 0 0 0 4 0" /></S>
);
export const IcUser = (p) => (
  <S {...p}><circle cx="12" cy="8" r="3.6" /><path d="M4.5 20c0-3.8 3.4-6.2 7.5-6.2s7.5 2.4 7.5 6.2" /></S>
);
export const IcWallet = (p) => (
  <S {...p}><rect x="3.5" y="6" width="17" height="13" rx="3" /><path d="M3.5 10h17" /><circle cx="16.5" cy="14.5" r="1.3" fill="currentColor" stroke="none" /></S>
);
export const IcReceipt = (p) => (
  <S {...p}><path d="M6 3.5h12v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4v-17Z" /><path d="M9 8h6M9 12h6" /></S>
);
export const IcRider = (p) => (
  <S {...p}><circle cx="6" cy="17.5" r="2.8" /><circle cx="18" cy="17.5" r="2.8" /><path d="M6 17.5 10 9h4l2 8.5M10 9l-1-3H7" /><path d="M14 9h3.5" /></S>
);
export const IcShare = (p) => (
  <S {...p}><circle cx="17" cy="6" r="2.4" /><circle cx="6" cy="12" r="2.4" /><circle cx="17" cy="18" r="2.4" /><path d="m8.2 10.8 6.6-3.6M8.2 13.2l6.6 3.6" /></S>
);
export const IcRefresh = (p) => (
  <S {...p}><path d="M20 12a8 8 0 1 1-2.6-5.9" /><path d="M20 4v4.5h-4.5" /></S>
);
export const IcTerminal = (p) => (
  <S {...p}><rect x="3" y="4.5" width="18" height="15" rx="2.5" /><path d="m7.5 10 2.5 2-2.5 2M12.5 14.5h4" /></S>
);
export const IcSlider = (p) => (
  <S {...p}><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></S>
);
export const IcInfo = (p) => (
  <S {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 11v5.5" /><circle cx="12" cy="7.8" r="0.9" fill="currentColor" stroke="none" /></S>
);
export const IcLock = (p) => (
  <S {...p}><rect x="5" y="10.5" width="14" height="9.5" rx="2.5" /><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" /></S>
);
export const IcFlame = (p) => (
  <S {...p}><path d="M12 21c3.6 0 6-2.4 6-5.6 0-3.9-3.4-5.1-3.4-8.9 0 0-2.2 1-2.6 3.6C11 8.6 10 7 10 7S6 9.4 6 15.4C6 18.6 8.4 21 12 21Z" /></S>
);
export const IcGift = (p) => (
  <S {...p}><rect x="3.5" y="9" width="17" height="11" rx="2" /><path d="M3.5 13h17M12 9v11" /><path d="M12 9S10.5 4 8 4a2 2 0 0 0 0 5h4ZM12 9s1.5-5 4-5a2 2 0 0 1 0 5h-4Z" /></S>
);
export const IcSwap = (p) => (
  <S {...p}><path d="M4 8h13l-3-3M20 16H7l3 3" /></S>
);
export const IcCoffee = (p) => (
  <S {...p}><path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z" /><path d="M16 10.5h1.8a2.6 2.6 0 0 1 0 5.2H16" /><path d="M7 5.5v-2M10.5 5.5v-2M14 5.5v-2" /></S>
);
export const IcGrid = (p) => (
  <S {...p}><rect x="4" y="4" width="6.5" height="6.5" rx="1.6" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6" /></S>
);
export const IcQr = (p) => (
  <S {...p} sw={1.6}><rect x="3.5" y="3.5" width="7" height="7" rx="1.4" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.4" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.4" /><path d="M13.5 13.5h3v3h-3zM19 13.5h1.5M13.5 19v1.5M17.5 17.5h3v3h-3z" /></S>
);
export const IcHeart = ({ filled = false, size = 20, stroke = 'currentColor', ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? '#e23744' : 'rgba(0,0,0,0.32)'} stroke={filled ? '#e23744' : stroke} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" {...p}>
    <path d="M12 20.4s-7-4.5-9.2-8.4C1 8.8 2.8 5 6.6 5c2.1 0 3.7 1.1 5.4 2.9C13.7 6.1 15.3 5 17.4 5c3.8 0 5.6 3.8 3.8 7-2.2 3.9-9.2 8.4-9.2 8.4Z" />
  </svg>
);
export const IcPercent = (p) => (
  <S {...p}><circle cx="12" cy="12" r="9" /><path d="m9 15 6-6" /><circle cx="9.2" cy="9.2" r=".9" fill="currentColor" stroke="none" /><circle cx="14.8" cy="14.8" r=".9" fill="currentColor" stroke="none" /></S>
);
export const IcHelp = (p) => (
  <S {...p}><circle cx="12" cy="12" r="9" /><path d="M9.6 9.5a2.4 2.4 0 1 1 3.7 2c-.9.6-1.3 1.1-1.3 2v.4" /><circle cx="12" cy="16.8" r=".9" fill="currentColor" stroke="none" /></S>
);
export const IcMenu = (p) => (
  <S {...p}><path d="M4.5 7h15M4.5 12h15M4.5 17h15" /></S>
);
export const IcBookmark = (p) => (
  <S {...p}><path d="M6.5 4.5h11v15.5L12 16l-5.5 4V4.5Z" /></S>
);
export const IcChef = (p) => (
  <S {...p}><path d="M7 15h10v3.5H7zM6.5 15a4 4 0 0 1-.5-7.9A4.5 4.5 0 0 1 14.5 6a4 4 0 0 1 3 8.9" /></S>
);
export const IcCard = (p) => (
  <S {...p}><rect x="3" y="5.5" width="18" height="13" rx="2.5" /><path d="M3 10h18M7 14.5h4" /></S>
);
export const IcBriefcase = (p) => (
  <S {...p}><rect x="3.5" y="7.5" width="17" height="12" rx="2.2" /><path d="M8.5 7.5V5.5a1.5 1.5 0 0 1 1.5-1.5h4a1.5 1.5 0 0 1 1.5 1.5v2M3.5 12h17" /></S>
);
export const IcTrain = (p) => (
  <S {...p}><rect x="5.5" y="3.5" width="13" height="13" rx="3" /><path d="M5.5 11.5h13M9 19l-2 2M15 19l2 2M8.5 14.5h.1M15.5 14.5h.1" /></S>
);
export const IcCrown = (p) => (
  <S {...p}><path d="m4 17 1.5-9 4.5 4 2-5 2 5 4.5-4L20 17H4Z" /><path d="M5 19.5h14" /></S>
);
export const IcTicket = (p) => (
  <S {...p}><path d="M4 7.5h16v3a2 2 0 0 0 0 3v3H4v-3a2 2 0 0 0 0-3v-3Z" /><path d="M10 7.5v9" /></S>
);
export const IcDotsVert = (p) => (
  <S {...p}><circle cx="12" cy="5.5" r="1.2" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" /><circle cx="12" cy="18.5" r="1.2" fill="currentColor" stroke="none" /></S>
);
export const SwiggyMark = ({ size = 24, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d="M12 2.2C7.4 2.2 4 5.6 4 10c0 5.1 6.7 10.9 7.5 11.6.3.2.7.2 1 0C13.3 20.9 20 15.1 20 10c0-4.4-3.4-7.8-8-7.8Z"
      fill={color}
    />
    <path
      d="M8.8 10.5c0-1.6 1.4-2.8 3.2-2.8 1.5 0 2.7.9 3 2.1h-3.1v1.7h4.2c-.3 1.9-1.9 3.3-4.1 3.3-1.8 0-3.2-1.2-3.2-2.8v-1.5Z"
      fill="#fff"
    />
  </svg>
);

/** Status-bar glyphs */
export const IcSignal = ({ size = 17 }) => (
  <svg width={size} height={size * 0.68} viewBox="0 0 17 12" fill="currentColor">
    <rect x="0" y="8" width="3" height="4" rx="1" />
    <rect x="4.5" y="5.5" width="3" height="6.5" rx="1" />
    <rect x="9" y="3" width="3" height="9" rx="1" />
    <rect x="13.5" y="0.5" width="3" height="11.5" rx="1" />
  </svg>
);
export const IcWifiBar = ({ size = 16 }) => (
  <svg width={size} height={size * 0.75} viewBox="0 0 16 12" fill="currentColor">
    <path d="M8 11.2 1.2 4.3a9.6 9.6 0 0 1 13.6 0L8 11.2Z" opacity="0.95" />
  </svg>
);
export const IcBattery = ({ size = 25 }) => (
  <svg width={size} height={size * 0.5} viewBox="0 0 25 12" fill="none">
    <rect x="0.6" y="0.6" width="20" height="10.8" rx="3" stroke="currentColor" strokeOpacity="0.4" />
    <rect x="2.2" y="2.2" width="16" height="7.6" rx="1.8" fill="currentColor" />
    <path d="M22.4 4.2v3.6c1-.3 1.5-.9 1.5-1.8s-.5-1.5-1.5-1.8Z" fill="currentColor" fillOpacity="0.4" />
  </svg>
);

/** The Student Hub mark — original: a graduation cap over a delivery bag. */
export const HubMark = ({ size = 24, color = '#fff' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M12 3 2.8 7.2 12 11.4l9.2-4.2L12 3Z" fill={color} />
    <path d="M6.4 9.6v3.2c0 1.9 2.5 3.4 5.6 3.4s5.6-1.5 5.6-3.4V9.6" stroke={color} strokeWidth="1.7" strokeLinecap="round" fill="none" />
    <path d="M20.6 8v4.4" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
    <circle cx="20.6" cy="14" r="1.4" fill={color} />
    <path d="M8.5 18.6h7l-.6 3.2h-5.8l-.6-3.2Z" fill={color} opacity="0.9" />
  </svg>
);

/** Batch mark — three parcels converging on one route. */
export const BatchMark = ({ size = 24, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2.5" y="4" width="6" height="5.5" rx="1.4" />
    <rect x="2.5" y="13.5" width="6" height="5.5" rx="1.4" />
    <rect x="15.5" y="8.8" width="6" height="6.4" rx="1.6" />
    <path d="M9 7h2.5c1.4 0 2 .9 2.3 1.8M9 16h2.5c1.4 0 2-.9 2.3-1.8" />
  </svg>
);
