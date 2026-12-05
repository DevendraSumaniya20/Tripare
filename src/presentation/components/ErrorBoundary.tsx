import { Component, type ComponentType, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { EmptyState } from './EmptyState';

type Props = { children: ReactNode };
type State = { hasError: boolean };

function Fallback({ onRetry }: { onRetry: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <EmptyState
        title="Something broke"
        message="Try again, or go back and reopen this screen."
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
