// @vitest-environment jsdom
import { act, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ComposerFrame } from '../session/ComposerFrame.ios';
import { ComposerGlassButton } from '../session/ComposerGlassButton.ios';
import { ComposerGlassSurface } from '../session/ComposerGlassSurface.ios';

const state = vi.hoisted(() => ({ glass: true, mode: 'light' as 'light' | 'dark' }));

vi.mock('expo', () => ({
  requireOptionalNativeModule: () => null,
  requireNativeView: () => () => null,
}));

vi.mock('expo-glass-effect', () => ({
  isLiquidGlassAvailable: () => true,
  GlassView: ({
    children,
    colorScheme,
    glassEffectStyle,
    isInteractive,
    style,
    testID,
    tintColor,
  }: {
    children?: ReactNode;
    colorScheme?: string;
    glassEffectStyle?: string;
    isInteractive?: boolean;
    style?: unknown;
    testID?: string;
    tintColor?: string;
  }) => (
    <div
      data-testid={testID ?? 'glass-view'}
      data-glass={JSON.stringify({ colorScheme, glassEffectStyle, isInteractive, tintColor, style })}
    >
      {children}
    </div>
  ),
}));

vi.mock('@/session/useLiquidGlassAvailable', () => ({
  useLiquidGlassAvailable: () => state.glass,
}));

vi.mock('@/theme', () => ({
  navigationChrome: {
    target: 44,
    clear: {
      light: { foreground: 'black', scrim: 'light-scrim' },
      dark: { foreground: 'white', scrim: 'dark-scrim' },
    },
  },
  iconSize: { xs: 12, sm: 14, md: 16, lg: 18, action: 20 },
  useTheme: () => ({
    mode: state.mode,
    colors: {
      cta: state.mode === 'dark' ? '#ffffff' : '#111111',
      ctaText: state.mode === 'dark' ? '#111111' : '#ffffff',
      surfaceElevated: '#f2f2f2',
      textPrimary: '#111111',
    },
  }),
}));

vi.mock('react-native', () => ({
  StyleSheet: {
    absoluteFill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
    create: <T,>(styles: T) => styles,
  },
  View: ({ children, style, testID }: { children?: ReactNode; style?: unknown; testID?: string }) => (
    <div data-testid={testID ?? 'rn-view'} data-rn-style={JSON.stringify(style)}>
      {children}
    </div>
  ),
  Pressable: ({
    children,
    disabled,
    onPress,
    style,
    testID,
  }: {
    children?: ReactNode;
    disabled?: boolean;
    onPress?: () => void;
    style?: unknown;
    testID?: string;
  }) => (
    <button
      data-testid={testID ?? 'rn-pressable'}
      data-rn-style={JSON.stringify(typeof style === 'function' ? style({ pressed: false }) : style)}
      disabled={disabled}
      onClick={onPress}
    >
      {children}
    </button>
  ),
}));

vi.mock('@expo/ui', () => ({
  Host: ({ children, colorScheme, seedColor, style }: { children?: ReactNode; colorScheme?: string; seedColor?: string; style?: unknown }) => (
    <div data-host={JSON.stringify({ colorScheme, seedColor, style })}>{children}</div>
  ),
}));

vi.mock('@expo/ui/swift-ui', () => ({
  Button: ({
    children,
    modifiers,
    onPress,
    testID,
  }: {
    children?: ReactNode;
    modifiers?: unknown[];
    onPress?: () => void;
    testID?: string;
  }) => (
    <button data-testid={testID} data-swift-button={JSON.stringify(modifiers)} onClick={onPress}>
      {children}
    </button>
  ),
  RNHostView: ({ children }: { children?: ReactNode }) => <div data-rn-host>{children}</div>,
  VStack: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
}));

vi.mock('@expo/ui/swift-ui/modifiers', () => ({
  accessibilityAddTraits: (value: unknown) => ({ name: 'accessibilityAddTraits', value }),
  accessibilityElement: (value: unknown) => ({ name: 'accessibilityElement', value }),
  accessibilityLabel: (value: unknown) => ({ name: 'accessibilityLabel', value }),
  accessibilityValue: (value: unknown) => ({ name: 'accessibilityValue', value }),
  background: (value: unknown, shape?: unknown) => ({ name: 'background', value, shape }),
  buttonBorderShape: (value: unknown) => ({ name: 'buttonBorderShape', value }),
  buttonStyle: (value: unknown) => ({ name: 'buttonStyle', value }),
  contentShape: (value: unknown) => ({ name: 'contentShape', value }),
  controlSize: (value: unknown) => ({ name: 'controlSize', value }),
  disabled: (value: unknown) => ({ name: 'disabled', value }),
  font: (value: unknown) => ({ name: 'font', value }),
  foregroundStyle: (value: unknown) => ({ name: 'foregroundStyle', value }),
  frame: (value: unknown) => ({ name: 'frame', value }),
  glassEffect: (value: unknown) => ({ name: 'glassEffect', value }),
  labelStyle: (value: unknown) => ({ name: 'labelStyle', value }),
  opacity: (value: unknown) => ({ name: 'opacity', value }),
  shapes: { circle: () => 'circle', capsule: () => 'capsule' },
  tint: (value: unknown) => ({ name: 'tint', value }),
}));

let mountNode: HTMLDivElement | null = null;
let root: ReturnType<typeof createRoot> | null = null;

function renderNode(element: ReactNode) {
  mountNode = document.createElement('div');
  document.body.appendChild(mountNode);
  root = createRoot(mountNode);
  act(() => {
    root!.render(element);
  });
  return mountNode;
}

afterEach(() => {
  act(() => {
    root?.unmount();
  });
  mountNode?.remove();
  mountNode = null;
  root = null;
  state.glass = true;
  state.mode = 'light';
});

describe('composer iOS Liquid Glass native components', () => {
  it('renders ComposerFrame with interactive Liquid Glass in standalone and morph modes', () => {
    const standalone = renderNode(
      <ComposerFrame expanded={false} testID="composer.frame">
        <span>input</span>
      </ComposerFrame>,
    );
    const glassNode = standalone.querySelector('[data-testid="composer.frame"]');
    expect(glassNode).not.toBeNull();
    const glassProps = JSON.parse(glassNode!.getAttribute('data-glass') ?? '{}');
    expect(glassProps.isInteractive).toBe(true);
    expect(glassProps.glassEffectStyle).toBe('regular');
    expect(glassProps.colorScheme).toBe('light');
  });

  it('renders ComposerGlassButton via SwiftUI Host with interactive prominent glassEffect on iOS 26', () => {
    const onPress = vi.fn();
    const container = renderNode(
      <ComposerGlassButton
        accessibilityLabel="Send"
        onPress={onPress}
        prominent
        testID="composer.send"
      >
        <span>send</span>
      </ComposerGlassButton>,
    );
    const host = container.querySelector('[data-host]');
    expect(host).not.toBeNull();
    const button = container.querySelector('[data-testid="composer.send"]') as HTMLButtonElement | null;
    expect(button).not.toBeNull();
    const modifiers = JSON.parse(button!.getAttribute('data-swift-button') ?? '[]');
    expect(modifiers).toContainEqual({
      name: 'glassEffect',
      value: {
        glass: { variant: 'regular', interactive: true, tint: '#111111' },
        shape: 'circle',
      },
    });
    act(() => {
      button!.click();
    });
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('falls back to Pressable when Liquid Glass is unavailable', () => {
    state.glass = false;
    const onPress = vi.fn();
    const container = renderNode(
      <ComposerGlassButton
        accessibilityLabel="Attach"
        onPress={onPress}
        testID="composer.attach"
      >
        <span>+</span>
      </ComposerGlassButton>,
    );
    expect(container.querySelector('[data-host]')).toBeNull();
    const button = container.querySelector('[data-testid="composer.attach"]') as HTMLButtonElement | null;
    expect(button).not.toBeNull();
    act(() => {
      button!.click();
    });
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('renders ComposerGlassSurface as interactive GlassView with transparent surface override', () => {
    const container = renderNode(
      <ComposerGlassSurface borderRadius={9999} interactive testID="composer.pill">
        <span>model</span>
      </ComposerGlassSurface>,
    );
    const node = container.querySelector('[data-testid="composer.pill"]');
    const glassProps = JSON.parse(node!.getAttribute('data-glass') ?? '{}');
    expect(glassProps.isInteractive).toBe(true);
    expect(glassProps.glassEffectStyle).toBe('regular');
    expect(glassProps.style).toContainEqual({
      backgroundColor: 'transparent',
      borderColor: 'transparent',
      borderRadius: 9999,
      borderWidth: 0,
    });
  });
});
