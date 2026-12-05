import type { StackScreenProps } from '@react-navigation/stack';

export type RootStackParamList = {
  BreedList: undefined;
  BreedDetail: { breedId: string };
};

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  StackScreenProps<RootStackParamList, T>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
