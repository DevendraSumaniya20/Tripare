import { useState } from 'react';
import { Image, StyleSheet, type ImageResizeMode } from 'react-native';
import { Skeleton } from './Skeleton';

type Props = {
  uri: string;
  resizeMode?: ImageResizeMode;
  accessibilityLabel?: string;
};

/**
 * Fills its parent; shows a pulsing skeleton until the photo has loaded.
 * Give it `key={image.id}` inside recycled lists so state resets per photo.
 */
export function LoadingImage({
  uri,
  resizeMode = 'cover',
  accessibilityLabel,
}: Props) {
  const [loaded, setLoaded] = useState(false);
  return (
    <>
      {loaded ? null : (
        <Skeleton height="100%" round={0} style={StyleSheet.absoluteFill} />
      )}
      <Image
        source={{ uri }}
        style={StyleSheet.absoluteFill}
        resizeMode={resizeMode}
        onLoad={() => setLoaded(true)}
        // Stop the pulse on failure too; the muted background stays as the fallback.
        onError={() => setLoaded(true)}
        accessibilityLabel={accessibilityLabel}
      />
    </>
  );
}
