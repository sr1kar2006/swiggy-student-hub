import React, { useEffect } from 'react';
import { StoreProvider } from './store/store.jsx';
import { preloadAppMedia } from './data/media.js';
import PhoneFrame from './shell/PhoneFrame.jsx';

export default function App() {
  useEffect(() => {
    preloadAppMedia();
  }, []);

  return (
    <StoreProvider>
      <PhoneFrame />
    </StoreProvider>
  );
}
