import { forwardRef, type ReactNode } from 'react';
import {
  Pressable,
  type AccessibilityState,
  type Insets,
  type StyleProp,
  type ViewInstance,
  type ViewProps,
  type ViewStyle,
} from 'react-native';

export interface ComposerGlassButtonProps {
  accessibilityHint?: string;
  accessibilityLabel: string;
  accessibilityState?: AccessibilityState;
  accessibilityValue?: string;
  active?: boolean;
  artworkSize?: number;
  children?: ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  disabled?: boolean;
  disabledStyle?: StyleProp<ViewStyle>;
  fallbackStyle?: StyleProp<ViewStyle>;
  hitSize?: number;
  hitSlop?: number | Insets;
  nativeID?: string;
  onLayout?: ViewProps['onLayout'];
  onPress?: () => void;
  pressedStyle?: StyleProp<ViewStyle>;
  prominent?: boolean;
  size?: number;
  testID?: string;
}

export function useComposerGlassButtonAvailable(): boolean {
  return false;
}

export const ComposerGlassButton = forwardRef<ViewInstance, ComposerGlassButtonProps>(
  function ComposerGlassButton(
    {
      accessibilityHint,
      accessibilityLabel,
      accessibilityState,
      active = false,
      children,
      disabled = false,
      disabledStyle,
      fallbackStyle,
      hitSlop,
      nativeID,
      onLayout,
      onPress,
      pressedStyle,
      testID,
    },
    ref,
  ) {
    const interactionDisabled = disabled || !onPress;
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
  },
);
