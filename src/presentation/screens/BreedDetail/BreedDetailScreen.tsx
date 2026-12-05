import { useRef, useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Animated,
  Image,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  useGetBreedByIdQuery,
  useGetBreedsQuery,
  useGetGroupsQuery,
} from '../../../data/remote/dogApi';
import { TRAIT_KEYS, type Breed, type Range } from '../../../domain/entities/Breed';
import { SIZE_BAND_LABELS, sizeBandOf } from '../../../domain/usecases/breedSize';
import { fontSize, radius, spacing, type ColorTokens } from '../../../core/theme';
import { Chip } from '../../components/Chip';
import { EmptyState } from '../../components/EmptyState';
import { BackButton } from '../../components/IconButtons';
import { MasonryGallery } from '../../components/MasonryGallery';
import { SegmentedControl } from '../../components/SegmentedControl';
import { TraitScale } from '../../components/TraitScale';
import { useTheme, useThemedStyles } from '../../hooks/useTheme';
import { TRAIT_LABELS } from '../../labels';
import type { RootStackScreenProps } from '../../navigation/types';

type Tab = 'overview' | 'traits' | 'gallery';
const TABS: { value: Tab; label: string }[] = [
  { value: 'overview', label: 'Overview' },
  { value: 'traits', label: 'Traits' },
  { value: 'gallery', label: 'Gallery' },
];

const CONTENT_MAX_WIDTH = 720;
const EXERCISE_SCALE_MAX = 120;

const capitalize = (s: string | null) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : null);

const fmtRange = (r: Range | null, unit: string) =>
  r ? (r.min === r.max ? `${r.min} ${unit}` : `${r.min}–${r.max} ${unit}`) : '—';

/** Overall span across the male and female ranges. */
const combine = (a: Range | null, b: Range | null): Range | null => {
  const ranges = [a, b].filter((r): r is Range => r !== null);
  return ranges.length === 0
    ? null
    : {
        min: Math.min(...ranges.map(r => r.min)),
        max: Math.max(...ranges.map(r => r.max)),
      };
};

export default function BreedDetailScreen({
  navigation,
  route,
}: RootStackScreenProps<'BreedDetail'>) {
  const { breedId } = route.params;
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const contentWidth = Math.min(width, CONTENT_MAX_WIDTH) - spacing.lg * 2;
  const [tab, setTab] = useState<Tab>('overview');
  const scrollY = useRef(new Animated.Value(0)).current;

  // Cached catalog row renders instantly; the single-breed request refreshes it.
  const { cached } = useGetBreedsQuery(undefined, {
    selectFromResult: ({ data }) => ({ cached: data?.breeds.entities[breedId] }),
  });
  const detail = useGetBreedByIdQuery(breedId);
  const breed: Breed | undefined = detail.data ?? cached;
  const { groupName } = useGetGroupsQuery(undefined, {
    selectFromResult: ({ data }) => ({
      groupName: breed?.groupId ? data?.entities[breed.groupId]?.name ?? null : null,
    }),
  });

  // Falls back to the list when opened with no history (e.g. a future deep link).
  const goBack = () =>
    navigation.canGoBack() ? navigation.goBack() : navigation.navigate('BreedList');
  const back = <BackButton onPress={goBack} />;

  if (!breed) {
    return (
      <View style={[styles.screen, styles.center, { paddingTop: insets.top }]}>
        <View style={[styles.backFloating, { top: insets.top + spacing.sm }]}>{back}</View>
        {detail.isError ? (
          <EmptyState
            title="Couldn't load this breed"
            message="Check your connection and try again."
            actionLabel="Try again"
            onAction={detail.refetch}
          />
        ) : (
          <ActivityIndicator color={colors.accent} />
        )}
      </View>
    );
  }

  const hero = breed.images[0];
  const band = sizeBandOf(breed);
  const heroHeight = Math.min(width * 1.05, 560);
  const fadeStart = heroHeight - insets.top - spacing.xxl * 2;
  const statusBarOpacity = scrollY.interpolate({
    inputRange: [fadeStart, fadeStart + spacing.xxl],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.screen}>
      <Animated.ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + spacing.xxl }}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
          useNativeDriver: true,
        })}
        scrollEventThrottle={16}
      >
        <View style={[styles.hero, { height: heroHeight }]}>
          {hero ? (
            <Image source={{ uri: hero.large }} style={StyleSheet.absoluteFill} resizeMode="cover" />
          ) : (
            <View style={styles.heroPlaceholder}>
              <Text style={styles.heroInitial}>{breed.name[0]}</Text>
            </View>
          )}
        </View>

        <View style={styles.sheet}>
          <View style={styles.content}>
            <View style={styles.titleRow}>
              <Text style={styles.name} accessibilityRole="header">
                {breed.name}
              </Text>
              {band ? (
                <View style={styles.bandPill}>
                  <Text style={styles.bandText}>{SIZE_BAND_LABELS[band]}</Text>
                </View>
              ) : null}
            </View>
            {groupName ? <Text style={styles.group}>{groupName}</Text> : null}

            <View style={styles.stats}>
              <Stat value={fmtRange(breed.lifeSpanYears, '')} label="Years" />
              <Stat value={fmtRange(combine(breed.maleWeightKg, breed.femaleWeightKg), '')} label="Weight kg" />
              <Stat value={fmtRange(combine(breed.maleHeightCm, breed.femaleHeightCm), '')} label="Height cm" />
            </View>

            <SegmentedControl
              options={TABS}
              value={tab}
              onChange={setTab}
              role="tab"
              accessibilityLabel="Breed sections"
            />

            {tab === 'overview' ? <Overview breed={breed} /> : null}
            {tab === 'traits' ? <Traits breed={breed} /> : null}
            {tab === 'gallery' ? <MasonryGallery images={breed.images} width={contentWidth} /> : null}
          </View>
        </View>
      </Animated.ScrollView>

      <Animated.View
        pointerEvents="none"
        style={[styles.statusBar, { height: insets.top, opacity: statusBarOpacity }]}
      />
      <View style={[styles.backFloating, { top: insets.top + spacing.sm }]}>{back}</View>
      {detail.isFetching && !detail.data ? (
        <View style={[styles.refreshing, { top: insets.top + spacing.md }]}>
          <ActivityIndicator size="small" color={colors.accent} />
        </View>
      ) : null}
    </View>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.stat} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text style={styles.statValue}>{value.trim()}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.block}>
      <Text style={styles.blockTitle}>{title}</Text>
      {children}
    </View>
  );
}

function Row({ label, value }: { label: string; value: string | null }) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value ?? '—'}</Text>
    </View>
  );
}

function Chips({ values }: { values: readonly string[] }) {
  const styles = useThemedStyles(makeStyles);
  return values.length === 0 ? (
    <Text style={styles.muted}>None listed</Text>
  ) : (
    <View style={styles.chips}>
      {values.map(v => (
        <Chip key={v} label={v} />
      ))}
    </View>
  );
}

function Overview({ breed }: { breed: Breed }) {
  const styles = useThemedStyles(makeStyles);
  const yesNo = breed.hypoallergenic === null ? null : breed.hypoallergenic ? 'Yes' : 'No';
  return (
    <View style={styles.tabBody}>
      {breed.description ? <Text style={styles.description}>{breed.description}</Text> : null}

      <Block title="Size">
        <View style={styles.card}>
          <Row label="Male weight" value={fmtRange(breed.maleWeightKg, 'kg')} />
          <Row label="Female weight" value={fmtRange(breed.femaleWeightKg, 'kg')} />
          <Row label="Male height" value={fmtRange(breed.maleHeightCm, 'cm')} />
          <Row label="Female height" value={fmtRange(breed.femaleHeightCm, 'cm')} />
          <Row label="Life span" value={fmtRange(breed.lifeSpanYears, 'years')} />
        </View>
      </Block>

      <Block title="Origin">
        <View style={styles.card}>
          <Row label="Country" value={breed.origin.country} />
          <Row label="Region" value={breed.origin.region} />
          <Row label="Era" value={breed.origin.era} />
        </View>
      </Block>

      <Block title="Coat">
        <View style={styles.card}>
          <Row label="Type" value={capitalize(breed.coat.type)} />
          <Row label="Length" value={capitalize(breed.coat.length)} />
          <Row label="Hypoallergenic" value={yesNo} />
        </View>
        <Chips values={breed.coat.colors} />
      </Block>

      <Block title="Also known as">
        <Chips values={breed.otherNames} />
      </Block>

      <Block title="Recognized by">
        <Chips values={breed.recognizedBy} />
      </Block>
    </View>
  );
}

function Traits({ breed }: { breed: Breed }) {
  const styles = useThemedStyles(makeStyles);
  const minutes = breed.traits.exerciseMinutes;
  return (
    <View style={styles.tabBody}>
      <Block title="Temperament">
        <Chips values={breed.temperament} />
      </Block>
      <Block title="Scores">
        <View style={[styles.card, styles.scores]}>
          {TRAIT_KEYS.filter(k => k !== 'exerciseMinutes').map(key => (
            <TraitScale key={key} label={TRAIT_LABELS[key]} value={breed.traits[key]} max={5} />
          ))}
          <TraitScale
            label={TRAIT_LABELS.exerciseMinutes}
            value={minutes}
            max={EXERCISE_SCALE_MAX}
            valueLabel={minutes === null ? undefined : `${minutes} min/day`}
          />
        </View>
      </Block>
    </View>
  );
}

const makeStyles = (c: ColorTokens) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.background },
    center: { justifyContent: 'center' },
    hero: { backgroundColor: c.surfaceMuted },
    heroPlaceholder: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: c.accentSoft,
    },
    heroInitial: { fontSize: fontSize.display * 2, fontWeight: '800', color: c.accent },
    // The sheet slides up over the photo, like the reference profile card.
    sheet: {
      marginTop: -radius.lg * 1.6,
      borderTopLeftRadius: radius.lg * 1.6,
      borderTopRightRadius: radius.lg * 1.6,
      backgroundColor: c.background,
    },
    content: {
      width: '100%',
      maxWidth: CONTENT_MAX_WIDTH,
      alignSelf: 'center',
      padding: spacing.lg,
      paddingTop: spacing.xl,
      gap: spacing.lg,
    },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
    name: {
      flexShrink: 1,
      fontSize: fontSize.display,
      fontWeight: '800',
      color: c.textPrimary,
      letterSpacing: -0.5,
    },
    bandPill: {
      paddingHorizontal: spacing.sm,
      paddingVertical: 3,
      borderRadius: radius.pill,
      backgroundColor: c.accentSoft,
    },
    bandText: { fontSize: fontSize.caption, fontWeight: '700', color: c.accent },
    group: { marginTop: -spacing.md, fontSize: fontSize.body, color: c.accent, fontWeight: '600' },
    stats: {
      flexDirection: 'row',
      paddingVertical: spacing.md,
      borderRadius: radius.lg,
      backgroundColor: c.surface,
      boxShadow: `0 4px 14px ${c.shadow}`,
    },
    stat: { flex: 1, alignItems: 'center', gap: 2 },
    statValue: { fontSize: fontSize.title, fontWeight: '800', color: c.textPrimary },
    statLabel: { fontSize: fontSize.caption, color: c.textMuted },
    tabBody: { gap: spacing.xl },
    description: { fontSize: fontSize.body, lineHeight: fontSize.body * 1.5, color: c.textSecondary },
    block: { gap: spacing.sm },
    blockTitle: { fontSize: fontSize.body, fontWeight: '700', color: c.textPrimary },
    card: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: radius.md,
      backgroundColor: c.surface,
    },
    scores: { paddingVertical: spacing.md, gap: spacing.lg },
    infoRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: spacing.md,
      paddingVertical: spacing.sm,
    },
    infoLabel: { fontSize: fontSize.small, color: c.textMuted },
    infoValue: {
      flexShrink: 1,
      fontSize: fontSize.small,
      color: c.textPrimary,
      fontWeight: '600',
      textAlign: 'right',
    },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    muted: { fontSize: fontSize.small, color: c.textMuted },
    backFloating: { position: 'absolute', left: spacing.lg },
    statusBar: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: c.background },
    refreshing: { position: 'absolute', right: spacing.lg },
  });
