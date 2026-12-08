import { Host } from '@expo/ui';
import { Button, RNHostView, VStack } from '@expo/ui/swift-ui';
import {
  accessibilityAddTraits,
  accessibilityElement,
  accessibilityLabel as nativeAccessibilityLabel,
  accessibilityValue as nativeAccessibilityValue,
  disabled as disabledModifier,
  frame,
  labelStyle,
  opacity,
} from '@expo/ui/swift-ui/modifiers';
import { forwardRef } from 'react';
import { Pressable, StyleSheet, View, type ViewInstance } from 'react-native';
import { useNativeGlassButtonStyle } from '@/platform/chrome/nativeGlassButtonStyle.ios';
import { useTheme } from '@/theme';
import { MOBILE_COMPOSER_CONTROL_SIZE } from './composerVoiceButtonAnchor';
import { useLiquidGlassAvailable } from './useLiquidGlassAvailable';
import type { ComposerGlassButtonProps } from './ComposerGlassButton';

export function useComposerGlassButtonAvailable(): boolean {
  return useLiquidGlassAvailable();
}

export const ComposerGlassButton = forwardRef<ViewInstance, ComposerGlassButtonProps>(
  function ComposerGlassButton(
    {
      accessibilityHint,
      accessibilityLabel,
      accessibilityState,
      accessibilityValue,
      active = false,
      artworkSize = 20,
      children,
      containerStyle,
      disabled = false,
      disabledStyle,
      fallbackStyle,
      hitSize,
      hitSlop,
      nativeID,
      onLayout,
      onPress,
      pressedStyle,
      prominent = false,
      size = MOBILE_COMPOSER_CONTROL_SIZE,
      testID,
    },
    ref,
  ) {
    const glass = useLiquidGlassAvailable();
    const { colors, mode } = useTheme();
    const interactionDisabled = disabled || !onPress;
    const activeProminent = prominent && !interactionDisabled;
    const glassStyle = useNativeGlassButtonStyle({
      shape: 'circle',
      prominent: activeProminent,
      size,
    });

    if (!glass) {
      return (
        <Pressable
          ref={ref}
          accessibilityHint={accessibilityHint}
          accessibilityLabel={accessibilityLabel}
          accessibilityRole="button"
          accessibilityState={{
            disabled: interactionDisabled,
            selected: active || undefined,
            ...accessibilityState,
          }}
          disabled={interactionDisabled}
          hitSlop={hitSlop}
          nativeID={nativeID}
          onLayout={onLayout}
          onPress={onPress}
          style={({ pressed }) => [
            fallbackStyle,
            pressed && !interactionDisabled && pressedStyle,
            interactionDisabled && disabledStyle,
          ]}
          testID={testID}
        >
          {children}
        </Pressable>
      );
    }

    const button = (
      <Host
        colorScheme={mode}
        seedColor={activeProminent ? colors.cta : colors.textPrimary}
        ignoreSafeArea="all"
        style={{ width: size, height: size }}
      >
        <Button
          onPress={() => {
            if (!interactionDisabled) onPress?.();
          }}
          testID={testID}
          modifiers={[
            labelStyle('iconOnly'),
            accessibilityElement('ignore'),
            nativeAccessibilityLabel(accessibilityLabel),
            ...(accessibilityValue ? [nativeAccessibilityValue(accessibilityValue)] : []),
            ...(active ? [accessibilityAddTraits(['isSelected'])] : []),
            disabledModifier(interactionDisabled),
            ...glassStyle,
            ...(interactionDisabled ? [opacity(0.48)] : []),
          ]}
        >
          <VStack modifiers={[frame({ width: artworkSize, height: artworkSize })]}>
            <RNHostView>
              <View pointerEvents="none" style={styles.artwork}>
                {children}
              </View>
            </RNHostView>
          </VStack>
        </Button>
      </Host>
    );

    const frameSize = hitSize != null && hitSize > size ? hitSize : size;
    if (hitSize != null && hitSize > size) {
      return (
        <Pressable
          ref={ref}
          accessible={false}
          disabled={interactionDisabled}
          nativeID={nativeID}
          onLayout={onLayout}
          onPress={interactionDisabled ? undefined : onPress}
          style={[styles.container, { width: frameSize, height: frameSize }, containerStyle]}
        >
          {button}
        </Pressable>
      );
    }

    return (
      <View
        ref={ref}
        nativeID={nativeID}
        onLayout={onLayout}
        style={[styles.container, { width: frameSize, height: frameSize }, containerStyle]}
      >
        {button}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  artwork: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
});
