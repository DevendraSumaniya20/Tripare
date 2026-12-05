import { Text, View } from 'react-native';
import { ScaledSheet } from 'react-native-size-matters';
import type { RootStackScreenProps } from '../../navigation/types';

// Placeholder until the breed detail feature lands.
export default function BreedDetailScreen({
  route,
}: RootStackScreenProps<'BreedDetail'>) {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Breed id: {route.params.breedId}</Text>
    </View>
  );
}

const styles = ScaledSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  text: { fontSize: '16@ms' },
});
