import React from 'react';
import { StoreProvider } from './store/store.jsx';
import PhoneFrame from './shell/PhoneFrame.jsx';

export default function App() {
  return (
    <StoreProvider>
      <PhoneFrame />
    </StoreProvider>
  );
}
