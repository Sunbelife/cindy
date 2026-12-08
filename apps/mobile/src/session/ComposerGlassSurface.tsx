import { View, type ViewProps } from 'react-native';

export interface ComposerGlassSurfaceProps extends ViewProps {
  borderRadius: number;
  interactive?: boolean;
  tintColor?: string;
  variant?: 'regular' | 'clear';
}

export function ComposerGlassSurface({
  borderRadius: _borderRadius,
  children,
  interactive: _interactive,
  style,
  tintColor: _tintColor,
  variant: _variant,
  ...rest
}: ComposerGlassSurfaceProps) {
  return (
    <View {...rest} style={style}>
      {children}
    </View>
  );
}
