import React, { useMemo, useRef } from 'react';
import { Animated, Pressable, Easing } from 'react-native';

export function useFadeSlideIn({ distance = 10, duration = 240 } = {}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(distance)).current;

  useMemo(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [distance, duration, opacity, translateY]);

  return useMemo(
    () => ({
      opacity,
      transform: [{ translateY }],
    }),
    [opacity, translateY]
  );
}

export function MicroTap({
  children,
  containerStyle,
  style,
  pressedScale = 0.98,
  onPress,
  onLongPress,
  delayLongPress,
  disabled,
  hitSlop,
  accessibilityRole,
  accessibilityLabel,
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const pressIn = () => {
    Animated.spring(scale, { toValue: pressedScale, useNativeDriver: true, speed: 26, bounciness: 0 }).start();
  };
  const pressOut = () => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 26, bounciness: 0 }).start();
  };

  return (
    <Animated.View style={[{ transform: [{ scale }] }, containerStyle]}>
      <Pressable
        disabled={disabled}
        onPress={onPress}
        onLongPress={onLongPress}
        delayLongPress={delayLongPress}
        hitSlop={hitSlop}
        onPressIn={pressIn}
        onPressOut={pressOut}
        accessibilityRole={accessibilityRole}
        accessibilityLabel={accessibilityLabel}
        style={({ pressed }) => [style, { opacity: disabled ? 0.4 : pressed ? 0.92 : 1 }]}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}
