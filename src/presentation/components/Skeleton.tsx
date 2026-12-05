import { useEffect, type ReactNode } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  View,
  type DimensionValue,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {
  columnsForWidth,
  radius,
  spacing,
  type ColorTokens,
} from '../../core/theme';
import { useTheme, useThemedStyles } from '../hooks/useTheme';

// One shared pulse for every skeleton on screen: a single native-driver loop, not one per block.
const pulse = new Animated.Value(0);
let running = 0;
const loop = Animated.loop(
  Animated.sequence([
    Animated.timing(pulse, {
      toValue: 1,
      duration: 700,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }),
    Animated.timing(pulse, {
      toValue: 0,
      duration: 700,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }),
  ]),
);
const opacity = pulse.interpolate({
  inputRange: [0, 1],
  outputRange: [0.45, 1],
});

function usePulse() {
  useEffect(() => {
    if (running++ === 0) {
      loop.start();
    }
    return () => {
      if (--running === 0) {
        loop.stop();
      }
    };
  }, []);
}

type BlockProps = {
  width?: DimensionValue;
  height?: DimensionValue;
  round?: number;
  style?: StyleProp<ViewStyle>;
};

export function Skeleton({
  width = '100%',
  height = 12,
  round = radius.sm,
  style,
}: BlockProps) {
  const { colors } = useTheme();
  usePulse();
  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius: round,
          backgroundColor: colors.surfaceMuted,
          opacity,
        },
        style,
      ]}
    />
  );
}

/** Wraps a skeleton layout and hides it from screen readers, announcing "Loading" instead. */
function SkeletonGroup({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      style={style}
      accessible
      accessibilityLabel="Loading"
      accessibilityRole="progressbar"
    >
      {children}
    </View>
  );
}

/** Same footprint as BreedCard: 3:4 photo + footer row. */
export function BreedCardSkeleton() {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.card}>
      <Skeleton height="auto" round={radius.lg} style={styles.cardMedia} />
      <View style={styles.cardFooter}>
        <Skeleton width="40%" height={10} />
        <Skeleton width="30%" height={10} />
      </View>
    </View>
  );
}

/** Same footprint as GroupStoryRow: ringed circles with a label. */
export function GroupStoryRowSkeleton() {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.storyRow}>
      {Array.from({ length: 5 }, (_, i) => (
        <View key={i} style={styles.story}>
          <Skeleton width={64} height={64} round={radius.pill} />
          <Skeleton width={44} height={8} />
        </View>
      ))}
    </View>
  );
}

export function BreedListSkeleton({ width }: { width: number }) {
  const styles = useThemedStyles(makeStyles);
  const columns = columnsForWidth(width);
  return (
    <SkeletonGroup>
      <GroupStoryRowSkeleton />
      <View style={styles.sectionHeader}>
        <Skeleton width={160} height={16} />
        <Skeleton width={28} height={16} round={radius.pill} />
      </View>
      <View style={styles.grid}>
        {Array.from({ length: columns * 2 }, (_, i) => (
          <View
            key={i}
            style={{
              width: `${100 / columns}%`,
              paddingHorizontal: spacing.sm / 2,
            }}
          >
            <BreedCardSkeleton />
          </View>
        ))}
      </View>
    </SkeletonGroup>
  );
}

export function BreedDetailSkeleton({ heroHeight }: { heroHeight: number }) {
  const styles = useThemedStyles(makeStyles);
  return (
    <SkeletonGroup style={styles.detail}>
      <Skeleton height={heroHeight} round={0} />
      <View style={styles.detailBody}>
        <Skeleton width="60%" height={28} />
        <Skeleton width="30%" height={14} />
        <Skeleton height={72} round={radius.lg} />
        <Skeleton height={40} round={radius.pill} />
        {[100, 95, 98, 70].map((w, i) => (
          <Skeleton key={i} width={`${w}%`} height={12} />
        ))}
      </View>
    </SkeletonGroup>
  );
}

const makeStyles = (c: ColorTokens) =>
  StyleSheet.create({
    card: {
      borderRadius: radius.lg,
      backgroundColor: c.surface,
      paddingBottom: spacing.sm,
      marginBottom: spacing.lg,
    },
    cardMedia: { aspectRatio: 3 / 4 },
    cardFooter: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.md,
      paddingTop: spacing.sm,
    },
    storyRow: {
      flexDirection: 'row',
      gap: spacing.md,
      paddingHorizontal: spacing.lg,
      overflow: 'hidden',
    },
    story: { alignItems: 'center', gap: spacing.xs },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.xl,
      paddingBottom: spacing.md,
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      paddingHorizontal: spacing.lg - spacing.sm / 2,
    },
    detail: { flex: 1, backgroundColor: c.background },
    detailBody: { padding: spacing.lg, gap: spacing.md },
  });
