import { createStackNavigator } from '@react-navigation/stack';
import BreedListScreen from '../screens/BreedList/BreedListScreen';
import BreedDetailScreen from '../screens/BreedDetail/BreedDetailScreen';
import { withErrorBoundary } from '../components/ErrorBoundary';
import type { RootStackParamList } from './types';

const Stack = createStackNavigator<RootStackParamList>();

const BreedList = withErrorBoundary(BreedListScreen);
const BreedDetail = withErrorBoundary(BreedDetailScreen);

export default function RootNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="BreedList"
        component={BreedList}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="BreedDetail"
        component={BreedDetail}
        options={{ title: 'Breed' }}
      />
    </Stack.Navigator>
  );
}
