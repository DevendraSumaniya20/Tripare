import { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Image,
  Linking,
  Modal,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import Ripple from 'react-native-material-ripple';
import { X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BreedImage } from '../../domain/entities/Breed';
import { darkColors, fontSize, radius, spacing } from '../../core/theme';
import { humanize } from '../labels';

type Props = {
  images: readonly BreedImage[];
  /** Open at this photo; null = closed. */
  index: number | null;
  onClose: () => void;
};

const open = (url: string | null) => {
  if (url) {
    Linking.openURL(url).catch(() => undefined);
  }
};

export function ImageViewer({ images, index, onClose }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [current, setCurrent] = useState(index ?? 0);

  useEffect(() => {
    if (index !== null) {
      setCurrent(index);
    }
  }, [index]);

  const onScrollEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) =>
      setCurrent(Math.round(e.nativeEvent.contentOffset.x / width)),
    [width],
  );

  const image = images[current];
  const a = image?.attribution;

  return (
    <Modal
      visible={index !== null}
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
      supportedOrientations={['portrait', 'landscape']}
    >
      <View style={styles.backdrop}>
        {index !== null ? (
          <FlatList
            data={images}
            keyExtractor={img => img.id}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            initialScrollIndex={index}
            getItemLayout={(_, i) => ({
              length: width,
              offset: width * i,
              index: i,
            })}
            onMomentumScrollEnd={onScrollEnd}
            windowSize={3}
            initialNumToRender={1}
            renderItem={({ item }) => (
              <Image
                source={{ uri: item.large }}
                style={{ width, height }}
                resizeMode="contain"
                accessibilityLabel={`Photo by ${
                  item.attribution.author ?? 'unknown author'
                }`}
              />
            )}
          />
        ) : null}

        <View style={[styles.topBar, { top: insets.top + spacing.sm }]}>
          <Text style={styles.counter}>
            {current + 1} / {images.length}
          </Text>
          <Ripple
            onPress={onClose}
            style={styles.close}
            rippleContainerBorderRadius={radius.pill}
            accessibilityRole="button"
            accessibilityLabel="Close photo viewer"
            hitSlop={8}
          >
            <X size={22} color={c.textPrimary} strokeWidth={2.2} />
          </Ripple>
        </View>

        {a ? (
          <View
            style={[
              styles.attribution,
              { paddingBottom: insets.bottom + spacing.md },
            ]}
          >
            <Text style={styles.line}>
              <Text style={styles.key}>Photo </Text>
              {a.author ?? 'Unknown author'}
            </Text>
            <Text style={styles.line}>
              <Text style={styles.key}>License </Text>
              {a.licenseUrl ? (
                <Text
                  style={styles.link}
                  onPress={() => open(a.licenseUrl)}
                  accessibilityRole="link"
                >
                  {a.license ?? 'View license'}
                </Text>
              ) : (
                a.license ?? 'Not specified'
              )}
            </Text>
            <Text style={styles.line}>
              <Text style={styles.key}>Source </Text>
              {a.sourceUrl ? (
                <Text
                  style={styles.link}
                  onPress={() => open(a.sourceUrl)}
                  accessibilityRole="link"
                >
                  {a.source ? humanize(a.source) : 'View source'}
                </Text>
              ) : a.source ? (
                humanize(a.source)
              ) : (
                'Not specified'
              )}
            </Text>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

// Viewer is always dark, whatever the app theme.
const c = darkColors;
const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: '#000' },
  topBar: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  counter: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.16)',
    color: c.textPrimary,
    fontSize: fontSize.small,
    fontWeight: '600',
  },
  close: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  attribution: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    backgroundImage:
      'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.85) 45%)',
  },
  line: { fontSize: fontSize.small, color: c.textPrimary },
  key: { color: c.textSecondary },
  link: { color: c.accent, fontWeight: '600', textDecorationLine: 'underline' },
});
