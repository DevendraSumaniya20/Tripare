import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import type { BreedImage } from '../../domain/entities/Breed';
import { radius, spacing, type ColorTokens } from '../../core/theme';
import { useThemedStyles } from '../hooks/useTheme';
import { ImageViewer } from './ImageViewer';
import { LoadingImage } from './LoadingImage';

type Props = {
  images: readonly BreedImage[];
  width: number;
  height: number;
  /** Space the overlapping sheet covers at the bottom, so the dots stay visible above it. */
  bottomInset: number;
};

const AUTOPLAY_MS = 4000;

/** Next slide index, wrapping back to the first after the last. */
export const nextSlide = (index: number, count: number) => (count === 0 ? 0 : (index + 1) % count);

/**
 * Auto-advancing photo pager for the detail hero. Pauses while the user is touching it, while the
 * screen is not focused, and entirely when the OS "Reduce Motion" setting is on.
 * Each slide shows the (usually cached) medium photo first, then the large one over it.
 */
export function HeroCarousel({ images, width, height, bottomInset }: Props) {
  const styles = useThemedStyles(makeStyles);
  const listRef = useRef<FlatList<BreedImage>>(null);
  const [index, setIndex] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const focused = useIsFocused();

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion).catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => sub.remove();
  }, []);

  const autoplay =
    images.length > 1 && focused && !dragging && !reduceMotion && viewerIndex === null;

  useEffect(() => {
    if (!autoplay) {
      return;
    }
    // Restarts on every slide change, so a manual swipe also gets a full 4s before the next advance.
    const id = setTimeout(() => {
      const next = nextSlide(index, images.length);
      listRef.current?.scrollToIndex({ index: next, animated: next !== 0 });
      setIndex(next);
    }, AUTOPLAY_MS);
    return () => clearTimeout(id);
  }, [autoplay, index, images.length]);

  const onScrollEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
      setDragging(false);
    },
    [width],
  );

  return (
    <View style={{ width, height }}>
      <FlatList
        ref={listRef}
        data={images}
        keyExtractor={img => img.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        onScrollBeginDrag={() => setDragging(true)}
        onMomentumScrollEnd={onScrollEnd}
        initialNumToRender={1}
        windowSize={3}
        renderItem={({ item, index: i }) => (
          <Pressable
            style={{ width, height }}
            onPress={() => setViewerIndex(i)}
            accessibilityRole="imagebutton"
            accessibilityLabel={`Photo ${i + 1} of ${images.length}, by ${
              item.attribution.author ?? 'unknown author'
            }. Opens full screen.`}
          >
            <LoadingImage uri={item.medium} />
            <Image source={{ uri: item.large }} style={StyleSheet.absoluteFill} resizeMode="cover" />
          </Pressable>
        )}
      />

      {images.length > 1 ? (
        <View
          style={[styles.dots, { bottom: bottomInset + spacing.md }]}
          pointerEvents="none"
          importantForAccessibility="no-hide-descendants"
        >
          {images.map((img, i) => (
            <View key={img.id} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>
      ) : null}

      <ImageViewer images={images} index={viewerIndex} onClose={() => setViewerIndex(null)} />
    </View>
  );
}

const makeStyles = (c: ColorTokens) =>
  StyleSheet.create({
    dots: {
      position: 'absolute',
      alignSelf: 'center',
      flexDirection: 'row',
      gap: 6,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs + 1,
      borderRadius: radius.pill,
      backgroundColor: 'rgba(0,0,0,0.28)',
    },
    dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.6)' },
    dotActive: { width: 18, backgroundColor: c.accent },
  });
