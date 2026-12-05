import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  RefreshControl,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { FlashList, type ListRenderItem } from '@shopify/flash-list';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  breedSelectors,
  groupSelectors,
  useGetBreedsQuery,
  useGetGroupsQuery,
} from '../../../data/remote/dogApi';
import {
  buildBreedListItems,
  type BreedListItem,
} from '../../../domain/usecases/breedList';
import { activeFilterCount } from '../../../domain/usecases/breedFilters';
import { CloudAlert, SearchX, WifiOff } from 'lucide-react-native';
import {
  columnsForWidth,
  fonts,
  fontSize,
  spacing,
  type ColorTokens,
} from '../../../core/theme';
import { formatRelativeTime } from '../../../core/utils/time';
import { BreedCard } from '../../components/BreedCard';
import { EmptyState } from '../../components/EmptyState';
import { GroupStoryRow, type GroupStory } from '../../components/GroupStoryRow';
import { FilterButton } from '../../components/IconButtons';
import { SearchBar } from '../../components/SearchBar';
import { SectionHeader } from '../../components/SectionHeader';
import {
  BreedListSkeleton,
  GroupStoryRowSkeleton,
} from '../../components/Skeleton';
import { StatusBanner } from '../../components/StatusBanner';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { useNow } from '../../hooks/useNow';
import { useTheme, useThemedStyles } from '../../hooks/useTheme';
import type { TabScreenProps } from '../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  clearGroups,
  resetAll,
  setQuery,
  toggleGroup,
} from '../../store/filtersSlice';

const SEARCH_DEBOUNCE_MS = 250;
const GUTTER = spacing.sm;

export default function BreedListScreen({
  navigation,
}: TabScreenProps<'Breeds'>) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const numColumns = columnsForWidth(width);
  const isOnline = useAppSelector(state => state.network.isOnline);
  const now = useNow(60_000);

  const breedsQuery = useGetBreedsQuery();
  const groupsQuery = useGetGroupsQuery();

  const dispatch = useAppDispatch();
  const filters = useAppSelector(state => state.filters);
  const [searchText, setSearchText] = useState(filters.query);
  const debouncedQuery = useDebouncedValue(searchText, SEARCH_DEBOUNCE_MS);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    dispatch(setQuery(debouncedQuery));
  }, [dispatch, debouncedQuery]);

  const breeds = useMemo(
    () =>
      breedsQuery.data ? breedSelectors.selectAll(breedsQuery.data.breeds) : [],
    [breedsQuery.data],
  );
  const groups = useMemo(
    () => (groupsQuery.data ? groupSelectors.selectAll(groupsQuery.data) : []),
    [groupsQuery.data],
  );
  const groupNames = useMemo(
    () => new Map(groups.map(g => [g.id, g.name])),
    [groups],
  );
  const stories = useMemo<GroupStory[]>(
    () =>
      groups.map(g => ({
        id: g.id,
        name: g.name,
        thumb:
          breeds.find(b => b.groupId === g.id && b.images.length > 0)?.images[0]
            .thumb ?? null,
      })),
    [groups, breeds],
  );
  const items = useMemo(
    () => buildBreedListItems(breeds, groups, filters),
    [breeds, groups, filters],
  );
  const shownCount =
    items.length - items.filter(i => i.type === 'header').length;

  const onToggleGroup = useCallback(
    (id: string) => dispatch(toggleGroup(id)),
    [dispatch],
  );
  const onClearGroups = useCallback(() => dispatch(clearGroups()), [dispatch]);
  const clearAll = useCallback(() => {
    setSearchText('');
    dispatch(resetAll());
  }, [dispatch]);
  const openFilters = useCallback(
    () => navigation.navigate('Filters'),
    [navigation],
  );
  const openBreed = useCallback(
    (breedId: string) => navigation.navigate('BreedDetail', { breedId }),
    [navigation],
  );
  const { refetch: refetchBreeds } = breedsQuery;
  const { refetch: refetchGroups } = groupsQuery;
  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([refetchBreeds(), refetchGroups()]);
    } finally {
      setRefreshing(false);
    }
  }, [refetchBreeds, refetchGroups]);

  const renderItem = useCallback<ListRenderItem<BreedListItem>>(
    ({ item }) =>
      item.type === 'header' ? (
        <View style={styles.cell}>
          <SectionHeader title={item.title} count={item.count} />
        </View>
      ) : (
        <View style={[styles.cell, styles.cardCell]}>
          <BreedCard
            breed={item.breed}
            groupName={
              item.breed.groupId
                ? groupNames.get(item.breed.groupId) ?? null
                : null
            }
            onPress={openBreed}
          />
        </View>
      ),
    [styles, groupNames, openBreed],
  );

  const fetchedAt = breedsQuery.data?.fetchedAt;
  const syncLabel = breedsQuery.isLoading
    ? 'Syncing…'
    : fetchedAt
    ? `Last synced ${formatRelativeTime(fetchedAt, now)}`
    : 'Not synced yet';
  const failedPages = breedsQuery.data?.failedPages.length ?? 0;

  const banner = !isOnline ? (
    <StatusBanner
      tone="offline"
      message="You're offline. Showing saved breeds."
    />
  ) : breedsQuery.isError && breedsQuery.data ? (
    <StatusBanner
      tone="warning"
      message="Couldn't update. Showing saved breeds."
      actionLabel="Retry"
      onAction={refresh}
    />
  ) : failedPages > 0 ? (
    <StatusBanner
      tone="warning"
      message="Some breeds didn't load."
      actionLabel="Retry"
      onAction={refresh}
    />
  ) : null;

  const listHeader = (
    <View style={styles.listHeader}>
      {banner}
      {stories.length === 0 &&
      groupsQuery.isLoading &&
      !breedsQuery.isLoading ? (
        <GroupStoryRowSkeleton />
      ) : null}
      {stories.length > 0 ? (
        <GroupStoryRow
          groups={stories}
          selectedIds={filters.groupIds}
          onToggle={onToggleGroup}
          onClear={onClearGroups}
        />
      ) : null}
      {breeds.length > 0 ? (
        <Text style={styles.resultCount}>
          {shownCount === breeds.length
            ? `${breeds.length} ${breeds.length === 1 ? 'breed' : 'breeds'}`
            : `${shownCount} of ${breeds.length} breeds`}
        </Text>
      ) : null}
    </View>
  );

  const emptyState = breedsQuery.isLoading ? (
    <View style={styles.skeleton}>
      <BreedListSkeleton width={width} />
    </View>
  ) : breedsQuery.isError && !breedsQuery.data ? (
    <EmptyState
      icon={isOnline ? CloudAlert : WifiOff}
      title="Couldn't load breeds"
      message={
        isOnline
          ? "The server didn't respond."
          : 'Go online once to download the breeds.'
      }
      actionLabel="Try again"
      onAction={refresh}
    />
  ) : (
    <EmptyState
      icon={SearchX}
      title="No matches"
      message={
        filters.query ? `Nothing for “${filters.query}”.` : 'Try fewer filters.'
      }
      actionLabel="Clear all"
      onAction={clearAll}
    />
  );

  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.md }]}>
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <Text style={styles.brand}>Tripare</Text>
          <View style={styles.syncRow}>
            <View
              style={[
                styles.syncDot,
                {
                  backgroundColor: isOnline ? colors.success : colors.textMuted,
                },
              ]}
            />
            <Text style={styles.syncText}>{syncLabel}</Text>
          </View>
        </View>
        <Text style={styles.title}>Dog breeds</Text>
        <View style={styles.searchRow}>
          <View style={styles.searchField}>
            <SearchBar
              value={searchText}
              onChangeText={setSearchText}
              placeholder="Search breeds"
            />
          </View>
          <FilterButton
            count={activeFilterCount(filters)}
            onPress={openFilters}
          />
        </View>
      </View>

      <FlashList
        key={numColumns}
        data={items}
        renderItem={renderItem}
        keyExtractor={item => item.key}
        getItemType={item => item.type}
        numColumns={numColumns}
        overrideItemLayout={(layout, item) => {
          if (item.type === 'header') {
            layout.span = numColumns;
          }
        }}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={emptyState}
        contentContainerStyle={{
          paddingHorizontal: spacing.lg - GUTTER / 2,
          paddingBottom: spacing.xl,
        }}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={colors.accent}
            colors={[colors.accent]}
          />
        }
      />
    </View>
  );
}

const makeStyles = (c: ColorTokens) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.background },
    header: {
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.md,
      gap: spacing.md,
    },
    brandRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    brand: { fontSize: fontSize.title, fontWeight: '800', color: c.accent },
    searchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    searchField: { flex: 1 },
    syncRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    syncDot: { width: 7, height: 7, borderRadius: 4 },
    syncText: { fontSize: fontSize.caption, color: c.textSecondary },
    title: {
      fontFamily: fonts.display,
      fontSize: fontSize.display + 6,
      color: c.textPrimary,
    },
    // Negative margin cancels the list's horizontal padding so the story row and banner go edge to edge.
    listHeader: {
      marginHorizontal: -(spacing.lg - GUTTER / 2),
      paddingTop: spacing.xs,
      gap: spacing.md,
    },
    resultCount: {
      paddingHorizontal: spacing.lg,
      fontSize: fontSize.small,
      color: c.textMuted,
    },
    cell: { paddingHorizontal: GUTTER / 2 },
    cardCell: { paddingBottom: spacing.lg },
    // The skeleton brings its own gutters; cancel the list's so it lines up with real cards.
    skeleton: { marginHorizontal: -(spacing.lg - GUTTER / 2) },
  });
