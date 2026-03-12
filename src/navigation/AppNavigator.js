// ═══════════════════════════════════════════════════
//  AppNavigator.js — Main Navigation Switch
// ═══════════════════════════════════════════════════

import React from 'react';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AppState, ActivityIndicator, View, Platform } from 'react-native';

import CalculatorScreen  from '../screens/Auth/CalculatorScreen';
import HiddenLoginScreen from '../screens/Auth/HiddenLoginScreen';
import WelcomeScreen     from '../screens/Auth/WelcomeScreen';
import RegisterScreen    from '../screens/Auth/RegisterScreen';
import LoginScreen       from '../screens/Auth/LoginScreen';
import OtpScreen         from '../screens/Auth/OtpScreen';
import SetupScreen       from '../screens/Auth/SetupScreen';
import DashboardScreen   from '../screens/Main/DashboardScreen';
import ChatDetailScreen  from '../screens/Main/ChatDetailScreen';
import CallScreen        from '../screens/Main/CallScreen';
import ContactListScreen from '../screens/Main/ContactListScreen';
import SettingsMainScreen from '../screens/Settings/SettingsMainScreen';
import NotificationMask  from '../screens/Settings/NotificationMask';
import GestureSettings   from '../screens/Settings/GestureSettings';
import AppDisguise       from '../screens/Settings/AppDisguise';
import SecuritySettings  from '../screens/Settings/SecuritySettings';
import MediaVaultScreen  from '../screens/Vault/MediaVaultScreen';
import IntruderLogScreen from '../screens/Vault/IntruderLogScreen';
import PrivateBrowser    from '../screens/Vault/PrivateBrowser';
import { Colors } from '../constants/Colors';
import { readAuthState } from '../storage/AuthStorage';
import { AuthContext } from '../context/AuthContext';

const Stack = createNativeStackNavigator();
const navigationRef = React.createRef();

// Shared screen options: no header, fade animation
const screenOpts = {
  headerShown: false,
  animation: 'fade',
  gestureEnabled: false, // prevent swipe-back from exposing app
  contentStyle: { backgroundColor: Colors.dark.background },
};

// Slide animation for private screens
const slideOpts = {
  headerShown: false,
  animation: 'slide_from_right',
  gestureEnabled: false,
  contentStyle: { backgroundColor: Colors.dark.background },
};

export default function AppNavigator() {
  const [authState, setAuthState] = React.useState(null);
  const [booting, setBooting] = React.useState(true);
  const authRef = React.useRef({ loggedIn: false, registered: false });
  const lockTimerRef = React.useRef(null);
  const appStateRef = React.useRef(AppState.currentState);
  const lastRouteNameRef = React.useRef(null);

  const refreshAuthState = React.useCallback(async () => {
    const state = await readAuthState();
    authRef.current = state;
    setAuthState(state);
    return state;
  }, []);

  React.useEffect(() => {
    refreshAuthState().finally(() => setBooting(false));
  }, [refreshAuthState]);

  React.useEffect(() => {
    if (!authState) return;
    authRef.current = authState;
  }, [authState]);

  const navTheme = {
    ...DarkTheme,
    colors: {
      ...DarkTheme.colors,
      background: Colors.dark.background,
      card: Colors.dark.background,
      border: Colors.glass.border,
      text: Colors.textPrimary,
      primary: Colors.textPrimary,
    },
  };

  React.useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      appStateRef.current = state;

      const shouldLock =
        state === 'background' ||
        (Platform.OS === 'ios' && state === 'inactive');

      if (!shouldLock) {
        if (lockTimerRef.current) {
          clearTimeout(lockTimerRef.current);
          lockTimerRef.current = null;
        }
        return;
      }

      if (lockTimerRef.current) return;

      const delay = (lastRouteNameRef.current === 'Call' || lastRouteNameRef.current === 'ChatDetail')
        ? 4500
        : 1200;
      lockTimerRef.current = setTimeout(() => {
        lockTimerRef.current = null;

        const stillShouldLock =
          appStateRef.current === 'background' ||
          (Platform.OS === 'ios' && appStateRef.current === 'inactive');
        if (!stillShouldLock) return;

        const nav = navigationRef.current;
        if (!nav) return;
        const route = nav.getCurrentRoute?.();
        const dest = authRef.current?.loggedIn ? 'Calculator' : 'Welcome';
        if (route?.name === dest) return;
        nav.reset({
          index: 0,
          routes: [{ name: dest }],
        });
      }, delay);
    });

    return () => {
      if (lockTimerRef.current) {
        clearTimeout(lockTimerRef.current);
        lockTimerRef.current = null;
      }
      sub.remove();
    };
  }, []);

  if (booting) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.dark.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={Colors.textPrimary} />
      </View>
    );
  }

  const initialRouteName = authState?.loggedIn
    ? (authState?.onboardingCompleted ? 'Dashboard' : 'Setup')
    : 'Welcome';

  return (
    <AuthContext.Provider value={{ authState, setAuthState, refreshAuthState }}>
      <NavigationContainer
        theme={navTheme}
        ref={navigationRef}
        onStateChange={() => {
          const nav = navigationRef.current;
          const route = nav?.getCurrentRoute?.();
          lastRouteNameRef.current = route?.name ?? null;
        }}
      >
        <Stack.Navigator
          key={initialRouteName}
          initialRouteName={initialRouteName}
          screenOptions={screenOpts}
        >
          <Stack.Screen name="Welcome"    component={WelcomeScreen}   options={screenOpts} />
          <Stack.Screen name="Register"   component={RegisterScreen}  options={slideOpts} />
          <Stack.Screen name="Login"      component={LoginScreen}     options={slideOpts} />
          <Stack.Screen name="Otp"        component={OtpScreen}       options={slideOpts} />
          <Stack.Screen name="Setup"      component={SetupScreen}     options={slideOpts} />

          <Stack.Screen name="Calculator"   component={CalculatorScreen}  options={screenOpts} />
          <Stack.Screen name="HiddenLogin"  component={HiddenLoginScreen} options={{ ...screenOpts, animation: 'fade_from_bottom' }} />

          <Stack.Screen name="Dashboard"    component={DashboardScreen}   options={screenOpts} />
          <Stack.Screen name="ChatDetail"   component={ChatDetailScreen}  options={slideOpts} />
          <Stack.Screen name="Call"         component={CallScreen}        options={{ ...screenOpts, animation: 'fade_from_bottom' }} />
          <Stack.Screen name="ContactList"  component={ContactListScreen} options={slideOpts} />

          <Stack.Screen name="Settings"         component={SettingsMainScreen} options={slideOpts} />
          <Stack.Screen name="NotificationMask" component={NotificationMask}   options={slideOpts} />
          <Stack.Screen name="GestureSettings"  component={GestureSettings}    options={slideOpts} />
          <Stack.Screen name="AppDisguise"      component={AppDisguise}        options={slideOpts} />
          <Stack.Screen name="SecuritySettings" component={SecuritySettings}   options={slideOpts} />

          <Stack.Screen name="MediaVault"    component={MediaVaultScreen}  options={slideOpts} />
          <Stack.Screen name="IntruderLog"   component={IntruderLogScreen} options={slideOpts} />
          <Stack.Screen name="PrivateBrowser" component={PrivateBrowser}  options={{ ...slideOpts, animation: 'fade_from_bottom' }} />
        </Stack.Navigator>
      </NavigationContainer>
    </AuthContext.Provider>
  );
}
