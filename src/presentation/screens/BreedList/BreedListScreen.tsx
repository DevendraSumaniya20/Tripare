import { Text, View } from 'react-native';
import Ripple from 'react-native-material-ripple';
import { ScaledSheet } from 'react-native-size-matters';
import { useAppSelector } from '../../store';
import type { RootStackScreenProps } from '../../navigation/types';

// Placeholder until the breed list feature lands.
export default function BreedListScreen({
  navigation,
}: RootStackScreenProps<'BreedList'>) {
  const isOnline = useAppSelector(state => state.network.isOnline);

  return (
    <View style={styles.container}>
      <Text style={styles.text}>{isOnline ? 'Online' : 'Offline'}</Text>
      <Ripple
        style={styles.button}
        onPress={() =>
          navigation.navigate('BreedDetail', { breedId: 'placeholder' })
        }
        accessibilityRole="button"
      >
        <Text style={styles.buttonText}>Open sample detail</Text>
      </Ripple>
    </View>
  );
}

const styles = ScaledSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  text: { fontSize: '16@ms', marginBottom: '12@vs' },
  button: {
    paddingHorizontal: '16@s',
    paddingVertical: '10@vs',
    borderRadius: '8@ms',
    backgroundColor: '#3b5bdb',
  },
  buttonText: { color: '#fff', fontSize: '14@ms' },
});
