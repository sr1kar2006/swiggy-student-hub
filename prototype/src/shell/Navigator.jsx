import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/store.jsx';

import { Splash, Permission } from '../screens/Onboarding.jsx';
import { HubIntro, SignIn, HubAdded } from '../screens/StudentOnboarding.jsx';
import SwiggyHome from '../screens/SwiggyHome.jsx';
import Search from '../screens/Search.jsx';
import { FoodHome, Restaurant } from '../screens/Food.jsx';
import { ImHome, ImCategory } from '../screens/Instamart.jsx';
import { DineoutHome, Venue } from '../screens/Dineout.jsx';
import Scenes from '../screens/Scenes.jsx';
import Cart from '../screens/Cart.jsx';
import StudentHub from '../screens/Hub.jsx';
import { BatchHub, BatchDetail, BatchBrowse } from '../screens/Batch.jsx';
import { AheadPlanner, AheadCheckout } from '../screens/Ahead.jsx';
import Surplus, { ClosingMenu } from '../screens/Surplus.jsx';
import { SpacesList, SpaceDetail, SpaceCheckout } from '../screens/Spaces.jsx';
import { Checkout, Payment, UpiPin, Processing, Success } from '../screens/Checkout.jsx';
import Tracking from '../screens/Tracking.jsx';
import { Orders, OrderDetail } from '../screens/Orders.jsx';
import Account from '../screens/Account.jsx';
import Economics from '../screens/Economics.jsx';
import PartnerView from '../screens/PartnerView.jsx';

const REGISTRY = {
  splash: Splash,
  permission: Permission,

  hubIntro: HubIntro,
  signin: SignIn,
  hubAdded: HubAdded,

  swiggy: SwiggyHome,
  search: Search,
  food: FoodHome,
  restaurant: Restaurant,
  cart: Cart,

  instamart: ImHome,
  imCategory: ImCategory,

  dineout: DineoutHome,
  venue: Venue,
  scenes: Scenes,

  hub: StudentHub,
  batchHub: BatchHub,
  batchDetail: BatchDetail,
  batchBrowse: BatchBrowse,
  ahead: AheadPlanner,
  aheadCheckout: AheadCheckout,
  surplus: Surplus,
  closingMenu: ClosingMenu,
  spaces: SpacesList,
  spaceDetail: SpaceDetail,
  spaceCheckout: SpaceCheckout,

  checkout: Checkout,
  payment: Payment,
  upiPin: UpiPin,
  processing: Processing,
  success: Success,
  tracking: Tracking,

  orders: Orders,
  orderDetail: OrderDetail,
  account: Account,
  economics: Economics,
  partnerView: PartnerView,
};

/** Screens that slide up like a modal rather than pushing from the right. */
const MODAL = new Set(['checkout', 'payment', 'upiPin', 'cart', 'aheadCheckout', 'spaceCheckout']);
/** Screens that cross-fade (tab switches and full-bleed moments). */
const FADE = new Set(['splash', 'permission', 'signin', 'hubAdded', 'processing', 'success', 'swiggy', 'food', 'instamart', 'dineout', 'scenes', 'hub', 'orders', 'account']);

export default function Navigator() {
  const { state } = useStore();
  const top = state.stack[state.stack.length - 1];
  const Screen = REGISTRY[top.screen] || FoodHome;
  const depth = state.stack.length;
  const key = `${top.screen}-${depth}-${state.coachRevision || 0}`;

  const variant = MODAL.has(top.screen)
    ? { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' } }
    : FADE.has(top.screen)
      ? { initial: { opacity: 0, scale: 0.995 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0 } }
      : { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '28%', opacity: 0.6 } };

  return (
    <AnimatePresence initial={false} mode="popLayout">
      <motion.div
        key={key}
        data-screen={top.screen}
        {...variant}
        transition={{ type: 'spring', stiffness: 460, damping: 42, mass: 0.8 }}
        style={{ position: 'absolute', inset: 0, background: 'var(--surface-2)', overflow: 'hidden' }}
      >
        <Screen {...top.params} />
      </motion.div>
    </AnimatePresence>
  );
}
