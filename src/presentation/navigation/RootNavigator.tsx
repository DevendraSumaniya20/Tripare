import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import BreedListScreen from '../screens/BreedList/BreedListScreen';
import BreedDetailScreen from '../screens/BreedDetail/BreedDetailScreen';
import FiltersScreen from '../screens/Filters/FiltersScreen';
import MoreScreen from '../screens/More/MoreScreen';
import { withErrorBoundary } from '../components/ErrorBoundary';
import { FloatingTabBar } from './FloatingTabBar';
import type { RootStackParamList, TabParamList } from './types';

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const BreedList = withErrorBoundary(BreedListScreen);
const More = withErrorBoundary(MoreScreen);
const BreedDetail = withErrorBoundary(BreedDetailScreen);
const Filters = withErrorBoundary(FiltersScreen);

const renderTabBar: React.ComponentProps<
  typeof Tab.Navigator
>['tabBar'] = props => <FloatingTabBar {...props} />;

function Tabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }} tabBar={renderTabBar}>
      <Tab.Screen name="Breeds" component={BreedList} />
      <Tab.Screen name="More" component={More} />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={Tabs} />
      <Stack.Screen name="BreedDetail" component={BreedDetail} />
      <Stack.Screen
        name="Filters"
        component={Filters}
        options={{ presentation: 'modal' }}
      />
    </Stack.Navigator>
  );
}
