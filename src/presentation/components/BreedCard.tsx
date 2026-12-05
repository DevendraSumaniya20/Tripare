import { memo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Ripple from 'react-native-material-ripple';
import type { Breed } from '../../domain/entities/Breed';
import { SIZE_BAND_LABELS, sizeBandOf } from '../../domain/usecases/breedSize';
import { fontSize, radius, spacing, type ColorTokens } from '../../core/theme';
import { useTheme, useThemedStyles } from '../hooks/useTheme';

type Props = {
  breed: Breed;
  groupName: string | null;
  onPress: (breedId: string) => void;
};

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Photo card: medium (450x600) image matches the 3:4 card at 2-4 columns. */
export const BreedCard = memo(function BreedCardView({
  breed,
  groupName,
  onPress,
}: Props) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const image = breed.images[0];
  const band = sizeBandOf(breed);
  const life = breed.lifeSpanYears;
  const tags = breed.temperament.slice(0, 2);

  return (
    <Ripple
      style={styles.card}
      onPress={() => onPress(breed.id)}
      rippleColor={colors.accent}
      rippleContainerBorderRadius={radius.lg}
      accessibilityRole="button"
      accessibilityLabel={[breed.name, groupName, band && SIZE_BAND_LABELS[band]]
        .filter(Boolean)
        .join(', ')}
    >
      <View style={styles.media}>
        {image ? (
          // key forces a fresh Image when FlashList recycles the cell, so the old photo never flashes.
          <Image
            key={image.id}
            source={{ uri: image.medium }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>{breed.name[0]}</Text>
          </View>
        )}
        <View style={styles.scrim} pointerEvents="none" />

        {band ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{SIZE_BAND_LABELS[band]}</Text>
          </View>
        ) : null}

        <View style={styles.overlay}>
          <Text style={styles.name} numberOfLines={1}>
            {breed.name}
          </Text>
          {tags.length > 0 ? (
            <View style={styles.tags}>
              {tags.map(tag => (
                <View key={tag} style={styles.tag}>
                  <Text style={styles.tagText} numberOfLines={1}>
                    {tag}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.meta} numberOfLines={1}>
          {life ? `${life.min}–${life.max} yrs` : '—'}
        </Text>
        {breed.coat.length ? (
          <Text style={styles.meta} numberOfLines={1}>
            {capitalize(breed.coat.length)} coat
          </Text>
        ) : null}
      </View>
    </Ripple>
  );
});

const makeStyles = (c: ColorTokens) =>
  StyleSheet.create({
    card: {
      backgroundColor: c.surface,
      borderRadius: radius.lg,
      overflow: 'hidden',
      boxShadow: `0 6px 18px ${c.shadow}`,
    },
    media: {
      aspectRatio: 3 / 4,
      backgroundColor: c.surfaceMuted,
      borderRadius: radius.lg,
      overflow: 'hidden',
    },
    placeholder: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: c.accentSoft,
    },
    placeholderText: {
      fontSize: fontSize.display,
      fontWeight: '700',
      color: c.accent,
    },
    scrim: { ...StyleSheet.absoluteFill, backgroundImage: c.imageScrim },
    badge: {
      position: 'absolute',
      top: spacing.sm,
      left: spacing.sm,
      paddingHorizontal: spacing.sm,
      paddingVertical: 3,
      borderRadius: radius.pill,
      backgroundColor: c.badgeOnImage,
    },
    badgeText: {
      fontSize: fontSize.caption,
      fontWeight: '600',
      color: c.badgeOnImageText,
    },
    overlay: {
      position: 'absolute',
      left: spacing.md,
      right: spacing.md,
      bottom: spacing.md,
    },
    name: {
      color: c.textOnImage,
      fontSize: fontSize.body,
      fontWeight: '700',
    },
    tags: {
      flexDirection: 'row',
      gap: spacing.xs,
      marginTop: spacing.xs,
      overflow: 'hidden',
    },
    tag: {
      flexShrink: 1,
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
      borderRadius: radius.pill,
      backgroundColor: c.chipOnImage,
    },
    tagText: {
      color: c.textOnImage,
      fontSize: fontSize.caption,
      textTransform: 'capitalize',
    },
    footer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: spacing.xs,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
    },
    meta: { fontSize: fontSize.caption, color: c.textSecondary, flexShrink: 1 },
  });
