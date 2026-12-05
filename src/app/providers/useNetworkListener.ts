import { useEffect } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { store } from '../../presentation/store';
import { setExpensive, setOnline } from '../../presentation/store/networkSlice';

export function useNetworkListener() {
  useEffect(
    () =>
      // addEventListener returns the unsubscribe fn, used as effect cleanup.
      NetInfo.addEventListener(state => {
        // null means "unknown yet": treat as online until proven otherwise.
        store.dispatch(
          setOnline(
            state.isConnected !== false && state.isInternetReachable !== false,
          ),
        );
        store.dispatch(
          setExpensive(state.details?.isConnectionExpensive === true),
        );
      }),
    [],
  );
}
