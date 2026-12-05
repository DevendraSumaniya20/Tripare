import { memo, useMemo, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Ripple from 'react-native-material-ripple';
import type { BreedImage } from '../../domain/entities/Breed';
import { fontSize, radius, spacing, type ColorTokens } from '../../core/theme';
import { useThemedStyles } from '../hooks/useTheme';
import { ImageViewer } from './ImageViewer';

type Props = { images: readonly BreedImage[]; width: number };

/** Width/height ratios cycled per photo so tiles stagger instead of lining up. */
const TILE_ASPECTS = [0.75, 1, 1.2, 0.8, 1, 0.7];
const COLUMNS = 2;

type Tile = { image: BreedImage; index: number; height: number };

/** Greedy masonry: each photo goes to the currently shorter column. */
export function layoutMasonry(
  images: readonly BreedImage[],
  columnWidth: number,
  gap: number,
): Tile[][] {
  const columns: Tile[][] = Array.from({ length: COLUMNS }, () => []);
  const heights = new Array<number>(COLUMNS).fill(0);
  images.forEach((image, index) => {
    const height = Math.round(columnWidth / TILE_ASPECTS[index % TILE_ASPECTS.length]);
    const col = heights.indexOf(Math.min(...heights));
    columns[col].push({ image, index, height });
    heights[col] += height + gap;
  });
  return columns;
}

/** Two-column masonry grid (medium variant); tap opens the full-screen viewer. */
export const MasonryGallery = memo(function MasonryGalleryView({ images, width }: Props) {
  const styles = useThemedStyles(makeStyles);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const gap = spacing.sm;
  const columnWidth = (width - gap * (COLUMNS - 1)) / COLUMNS;
  const columns = useMemo(
    () => layoutMasonry(images, columnWidth, gap),
    [images, columnWidth, gap],
  );

  if (images.length === 0) {
    return <Text style={styles.empty}>No photos for this breed yet.</Text>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.count}>
        {images.length} {images.length === 1 ? 'photo' : 'photos'} · tap to view
      </Text>
      <View style={[styles.grid, { gap }]}>
        {columns.map((column, c) => (
          <View key={c} style={{ width: columnWidth, gap }}>
            {column.map(({ image, index, height }) => (
              <Ripple
                key={image.id}
                style={[styles.tile, { height }]}
                onPress={() => setOpenIndex(index)}
                rippleContainerBorderRadius={radius.md}
                accessibilityRole="imagebutton"
                accessibilityLabel={`Photo ${index + 1} of ${images.length}, by ${
                  image.attribution.author ?? 'unknown author'
                }`}
              >
                <Image
                  source={{ uri: image.medium }}
                  style={StyleSheet.absoluteFill}
                  resizeMode="cover"
                />
                {image.attribution.author ? (
                  <>
                    <View style={styles.scrim} pointerEvents="none" />
                    <Text style={styles.author} numberOfLines={1}>
                      {image.attribution.author}
                    </Text>
                  </>
                ) : null}
              </Ripple>
            ))}
          </View>
        ))}
      </View>

      <ImageViewer
        images={images}
        index={openIndex}
        onClose={() => setOpenIndex(null)}
      />
    </View>
  );
});

const makeStyles = (c: ColorTokens) =>
  StyleSheet.create({
    container: { gap: spacing.md },
    count: { fontSize: fontSize.small, color: c.textMuted },
    grid: { flexDirection: 'row' },
    tile: {
      borderRadius: radius.md,
      overflow: 'hidden',
      backgroundColor: c.surfaceMuted,
    },
    scrim: { ...StyleSheet.absoluteFill, backgroundImage: c.imageScrim },
    author: {
      position: 'absolute',
      left: spacing.sm,
      right: spacing.sm,
      bottom: spacing.sm,
      fontSize: fontSize.caption,
      color: c.textOnImage,
    },
    empty: { fontSize: fontSize.small, color: c.textSecondary, textAlign: 'center' },
  });
