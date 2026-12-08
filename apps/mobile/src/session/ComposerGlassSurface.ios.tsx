import { GlassView } from 'expo-glass-effect';
import { View } from 'react-native';
import { useTheme } from '@/theme';
import { useLiquidGlassAvailable } from './useLiquidGlassAvailable';
import type { ComposerGlassSurfaceProps } from './ComposerGlassSurface';

export function ComposerGlassSurface({
  borderRadius,
  children,
  interactive = true,
  style,
  tintColor,
  variant = 'regular',
  ...rest
}: ComposerGlassSurfaceProps) {
  const { mode } = useTheme();
  const glass = useLiquidGlassAvailable();
  if (!glass) {
    return (
      <View {...rest} style={style}>
        {children}
      </View>
    );
  }
  return (
    <GlassView
      {...rest}
      colorScheme={mode}
      glassEffectStyle={variant}
      isInteractive={interactive}
      tintColor={tintColor}
      style={[
        style,
        {
          backgroundColor: 'transparent',
          borderColor: 'transparent',
          borderRadius,
          borderWidth: 0,
        },
      ]}
    >
      {children}
    </GlassView>
  );
}
