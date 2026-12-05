import { useMemo, type ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import Ripple from 'react-native-material-ripple';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  breedSelectors,
  groupSelectors,
  useGetBreedsQuery,
  useGetGroupsQuery,
} from '../../../data/remote/dogApi';
import {
  COAT_FILTERS,
  FILTER_TRAITS,
  SIZE_BANDS,
  activeFilterCount,
  matchesFilters,
  type HypoallergenicFilter,
} from '../../../domain/usecases/breedFilters';
import { SIZE_BAND_LABELS } from '../../../domain/usecases/breedSize';
import { X } from 'lucide-react-native';
import {
  fonts,
  fontSize,
  radius,
  spacing,
  type ColorTokens,
} from '../../../core/theme';
import { Chip } from '../../components/Chip';
import { SegmentedControl } from '../../components/SegmentedControl';
import { useTheme, useThemedStyles } from '../../hooks/useTheme';
import { COAT_LABELS, FILTER_TRAIT_LABELS } from '../../labels';
import type { RootStackScreenProps } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  clearGroups,
  resetSheetFilters,
  setHypoallergenic,
  setTraitMin,
  toggleCoat,
  toggleGroup,
  toggleSizeBand,
} from '../../store/filtersSlice';

const HYPO_OPTIONS: { value: HypoallergenicFilter; label: string }[] = [
  { value: 'any', label: 'Any' },
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
];

const SCORE_OPTIONS = [
  { value: 0, label: 'Any' },
  { value: 2, label: '2+' },
  { value: 3, label: '3+' },
  { value: 4, label: '4+' },
  { value: 5, label: '5' },
];

export default function FiltersScreen({
  navigation,
}: RootStackScreenProps<'Filters'>) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const filters = useAppSelector(state => state.filters);
  const { data: catalog } = useGetBreedsQuery();
  const { data: groupData } = useGetGroupsQuery();

  const breeds = useMemo(
    () => (catalog ? breedSelectors.selectAll(catalog.breeds) : []),
    [catalog],
  );
  const groups = useMemo(
    () => (groupData ? groupSelectors.selectAll(groupData) : []),
    [groupData],
  );
  const matchCount = useMemo(
    () => breeds.filter(b => matchesFilters(b, filters)).length,
    [breeds, filters],
  );
  const hasAnyFilter =
    activeFilterCount(filters) > 0 || filters.groupIds.length > 0;

  return (
    <View style={styles.screen}>
      {/* iOS stack modals already sit below the status bar; Android modals are full screen. */}
      <View
        style={[
          styles.header,
          Platform.OS === 'android' && { paddingTop: insets.top + spacing.md },
        ]}
      >
        <Ripple
          onPress={() => navigation.goBack()}
          style={styles.headerButton}
          rippleContainerBorderRadius={radius.pill}
          accessibilityRole="button"
          accessibilityLabel="Close filters"
        >
          <X size={22} color={colors.textPrimary} strokeWidth={2.2} />
        </Ripple>
        <Text style={styles.title} accessibilityRole="header">
          Filters
        </Text>
        <Ripple
          onPress={() => {
            dispatch(resetSheetFilters());
            dispatch(clearGroups());
          }}
          disabled={!hasAnyFilter}
          style={styles.headerButton}
          rippleContainerBorderRadius={radius.pill}
          accessibilityRole="button"
          accessibilityState={{ disabled: !hasAnyFilter }}
        >
          <Text style={[styles.reset, !hasAnyFilter && styles.resetDisabled]}>
            Reset
          </Text>
        </Ripple>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Section title="Breed group">
          <View style={styles.chips}>
            {groups.map(g => (
              <Chip
                key={g.id}
                label={g.name}
                selected={filters.groupIds.includes(g.id)}
                onPress={() => dispatch(toggleGroup(g.id))}
              />
            ))}
          </View>
        </Section>

        <Section
          title="Size"
          hint="Average adult weight. Small under 10 kg, medium under 25, large under 45, giant 45+."
        >
          <View style={styles.chips}>
            {SIZE_BANDS.map(band => (
              <Chip
                key={band}
                label={SIZE_BAND_LABELS[band]}
                selected={filters.sizeBands.includes(band)}
                onPress={() => dispatch(toggleSizeBand(band))}
              />
            ))}
          </View>
        </Section>

        <Section title="Coat">
          <View style={styles.chips}>
            {COAT_FILTERS.map(coat => (
              <Chip
                key={coat}
                label={COAT_LABELS[coat]}
                selected={filters.coats.includes(coat)}
                onPress={() => dispatch(toggleCoat(coat))}
              />
            ))}
          </View>
        </Section>

        <Section title="Hypoallergenic">
          <SegmentedControl
            options={HYPO_OPTIONS}
            value={filters.hypoallergenic}
            onChange={v => dispatch(setHypoallergenic(v))}
            accessibilityLabel="Hypoallergenic"
          />
        </Section>

        <Section title="Temperament" hint="Minimum score, out of 5">
          {FILTER_TRAITS.map(trait => (
            <View key={trait} style={styles.traitRow}>
              <Text style={styles.traitLabel}>
                {FILTER_TRAIT_LABELS[trait]}
              </Text>
              <SegmentedControl
                options={SCORE_OPTIONS}
                value={filters.traitMin[trait]}
                onChange={min => dispatch(setTraitMin({ trait, min }))}
                accessibilityLabel={`${FILTER_TRAIT_LABELS[trait]}, minimum score`}
              />
            </View>
          ))}
        </Section>
      </ScrollView>

      <View
        style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}
      >
        <Ripple
          style={[styles.apply, matchCount === 0 && styles.applyEmpty]}
          onPress={() => navigation.goBack()}
          rippleContainerBorderRadius={radius.pill}
          accessibilityRole="button"
        >
          <Text
            style={[
              styles.applyText,
              matchCount === 0 && styles.applyTextEmpty,
            ]}
          >
            {matchCount === 0
              ? 'No matches'
              : `Show ${matchCount} ${matchCount === 1 ? 'breed' : 'breeds'}`}
          </Text>
        </Ripple>
      </View>
    </View>
  );
}

function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

const makeStyles = (c: ColorTokens) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.background },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.md,
      paddingTop: spacing.md,
      paddingBottom: spacing.sm,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: c.border,
    },
    headerButton: {
      minWidth: 64,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.sm,
    },
    title: {
      fontFamily: fonts.display,
      fontSize: fontSize.title + 4,
      color: c.textPrimary,
    },
    reset: {
      fontSize: fontSize.body,
      fontWeight: '600',
      color: c.accent,
      textAlign: 'right',
    },
    resetDisabled: { color: c.textMuted },
    content: { padding: spacing.lg, gap: spacing.xl },
    section: { gap: spacing.xs },
    sectionTitle: {
      fontSize: fontSize.body,
      fontWeight: '700',
      color: c.textPrimary,
    },
    hint: { fontSize: fontSize.caption, color: c.textMuted },
    sectionBody: { marginTop: spacing.sm, gap: spacing.md },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    traitRow: { gap: spacing.sm },
    traitLabel: { fontSize: fontSize.small, color: c.textSecondary },
    footer: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
      backgroundColor: c.background,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: c.border,
    },
    apply: {
      alignItems: 'center',
      paddingVertical: spacing.lg,
      borderRadius: radius.pill,
      backgroundColor: c.accent,
    },
    applyEmpty: { backgroundColor: c.surfaceMuted },
    applyText: {
      fontSize: fontSize.body,
      fontWeight: '700',
      color: c.textOnAccent,
    },
    applyTextEmpty: { color: c.textSecondary },
  });
