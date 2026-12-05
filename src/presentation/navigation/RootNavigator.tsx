import { createStackNavigator } from '@react-navigation/stack';
import BreedListScreen from '../screens/BreedList/BreedListScreen';
import BreedDetailScreen from '../screens/BreedDetail/BreedDetailScreen';
import FiltersScreen from '../screens/Filters/FiltersScreen';
import { withErrorBoundary } from '../components/ErrorBoundary';
import type { RootStackParamList } from './types';

const Stack = createStackNavigator<RootStackParamList>();

const BreedList = withErrorBoundary(BreedListScreen);
const BreedDetail = withErrorBoundary(BreedDetailScreen);
const Filters = withErrorBoundary(FiltersScreen);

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
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Filters"
        component={Filters}
        options={{ headerShown: false, presentation: 'modal' }}
      />
    </Stack.Navigator>
  );
}
