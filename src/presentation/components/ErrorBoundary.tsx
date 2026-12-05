import { Component, type ComponentType, type ReactNode } from 'react';
import { StyleSheet, View, useColorScheme } from 'react-native';
import { darkColors, lightColors } from '../../core/theme';
import { EmptyState } from './EmptyState';

type Props = { children: ReactNode };
type State = { hasError: boolean };

function Fallback({ onRetry }: { onRetry: () => void }) {
  const colors = useColorScheme() === 'dark' ? darkColors : lightColors;
  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <EmptyState
        title="Something went wrong"
        message="This screen hit an unexpected error."
        actionLabel="Try again"
        onAction={onRetry}
      />
    </View>
  );
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    // shortcut: console only, wire a crash reporter (e.g. Sentry) before release.
    console.error('ErrorBoundary caught', error);
  }

  render() {
    return this.state.hasError ? (
      <Fallback onRetry={() => this.setState({ hasError: false })} />
    ) : (
      this.props.children
    );
  }
}

export function withErrorBoundary<P extends object>(Screen: ComponentType<P>) {
  return function Bounded(props: P) {
    return (
      <ErrorBoundary>
        <Screen {...props} />
      </ErrorBoundary>
    );
  };
}

const styles = StyleSheet.create({
  fill: { flex: 1, justifyContent: 'center' },
});
