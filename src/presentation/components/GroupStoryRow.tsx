import { memo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Ripple from 'react-native-material-ripple';
import { moderateScale } from 'react-native-size-matters';
import { fontSize, radius, spacing, type ColorTokens } from '../../core/theme';
import { useThemedStyles } from '../hooks/useTheme';
import { LoadingImage } from './LoadingImage';

export type GroupStory = { id: string; name: string; thumb: string | null };

type Props = {
  groups: readonly GroupStory[];
  selectedIds: readonly string[];
  onToggle: (groupId: string) => void;
  onClear: () => void;
};

const shortName = (name: string) => name.replace(/ (Group|Class)$/, '');

/** Story-style row of circular group avatars; multi-select group filter. */
export const GroupStoryRow = memo(function GroupStoryRowView({
  groups,
  selectedIds,
  onToggle,
  onClear,
}: Props) {
  const styles = useThemedStyles(makeStyles);
  const allSelected = selectedIds.length === 0;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      <Ripple
        style={styles.item}
        onPress={onClear}
        rippleContainerBorderRadius={radius.pill}
        accessibilityRole="button"
        accessibilityLabel="All groups"
        accessibilityState={{ selected: allSelected }}
      >
        <View style={[styles.ring, allSelected && styles.ringSelected]}>
          <View style={[styles.avatar, styles.allAvatar]}>
            <Text style={styles.allText}>All</Text>
          </View>
        </View>
        <Text style={[styles.label, allSelected && styles.labelSelected]}>
          All breeds
        </Text>
      </Ripple>

      {groups.map(group => {
        const selected = selectedIds.includes(group.id);
        return (
          <Ripple
            key={group.id}
            style={styles.item}
            onPress={() => onToggle(group.id)}
            rippleContainerBorderRadius={radius.pill}
            accessibilityRole="button"
            accessibilityLabel={group.name}
            accessibilityState={{ selected }}
          >
            <View style={[styles.ring, selected && styles.ringSelected]}>
              {group.thumb ? (
                <View style={[styles.avatar, styles.clip]}>
                  <LoadingImage uri={group.thumb} />
                </View>
              ) : (
                <View style={[styles.avatar, styles.placeholder]}>
                  <Text style={styles.placeholderText}>{group.name[0]}</Text>
                </View>
              )}
            </View>
            <Text
              style={[styles.label, selected && styles.labelSelected]}
              numberOfLines={1}
            >
              {shortName(group.name)}
            </Text>
          </Ripple>
        );
      })}
    </ScrollView>
  );
});

const AVATAR = moderateScale(58);
const RING_GAP = 3;

const makeStyles = (c: ColorTokens) =>
  StyleSheet.create({
    row: { paddingHorizontal: spacing.lg, gap: spacing.md },
    item: { alignItems: 'center', width: AVATAR + spacing.md },
    ring: {
      padding: RING_GAP,
      borderRadius: radius.pill,
      borderWidth: 2,
      borderColor: c.border,
    },
    ringSelected: { borderColor: c.accent },
    avatar: {
      width: AVATAR,
      height: AVATAR,
      borderRadius: radius.pill,
      backgroundColor: c.surfaceMuted,
    },
    clip: { overflow: 'hidden' },
    allAvatar: {
      backgroundColor: c.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
    allText: {
      color: c.textOnAccent,
      fontSize: fontSize.body,
      fontWeight: '700',
    },
    placeholder: { alignItems: 'center', justifyContent: 'center' },
    placeholderText: {
      color: c.textSecondary,
      fontSize: fontSize.title,
      fontWeight: '600',
    },
    label: {
      marginTop: spacing.xs,
      fontSize: fontSize.caption,
      color: c.textSecondary,
    },
    labelSelected: { color: c.accent, fontWeight: '600' },
  });
