import { createStackNavigator } from '@react-navigation/stack';
import BreedListScreen from '../screens/BreedList/BreedListScreen';
import BreedDetailScreen from '../screens/BreedDetail/BreedDetailScreen';
import type { RootStackParamList } from './types';

const Stack = createStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="BreedList"
        component={BreedListScreen}
        options={{ title: 'Dog Breeds' }}
      />
      <Stack.Screen
        name="BreedDetail"
        component={BreedDetailScreen}
        options={{ title: 'Breed' }}
      />
    </Stack.Navigator>
  );
}
