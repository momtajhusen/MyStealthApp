// ═══════════════════════════════════════════════════
//  App.js — Ghost App Entry Point
//  Disguised as Calculator · Powered by Ghost Engine
// ═══════════════════════════════════════════════════

import React, { useEffect } from 'react';
import { StatusBar, LogBox, Platform } from 'react-native';
import AppNavigator from './src/navigation/AppNavigator';

// Suppress noisy RN warnings in production
LogBox.ignoreLogs([
  'Non-serializable values were found in the navigation state',
  'ViewPropTypes will be removed',
]);

export default function App() {
  useEffect(() => {
    // In production: init SQLCipher, load encrypted keys, etc.
  }, []);

  return (
    <>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />
      <AppNavigator />
    </>
  );
}
