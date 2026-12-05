import { useEffect, useState } from 'react';
import {
  readJson,
  StorageKeys,
  writeJson,
} from '../../data/local/keyValueStorage';
import { useAppDispatch, useAppSelector } from '../../presentation/store';
import {
  isThemePreference,
  setThemePreference,
} from '../../presentation/store/settingsSlice';

/**
 * Loads the saved theme preference once, then saves every change.
 * Returns false until the first read finishes so the app never flashes the wrong theme.
 */
export function useThemePreferencePersistence(): boolean {
  const dispatch = useAppDispatch();
  const preference = useAppSelector(state => state.settings.themePreference);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    readJson(StorageKeys.themePreference, isThemePreference)
      .then(saved => {
        if (active && saved) {
          dispatch(setThemePreference(saved));
        }
      })
      // A failed read just means "use the default".
      .catch(() => undefined)
      .finally(() => active && setHydrated(true));
    return () => {
      active = false;
    };
  }, [dispatch]);

  useEffect(() => {
    if (hydrated) {
      writeJson(StorageKeys.themePreference, preference).catch(() => undefined);
    }
  }, [hydrated, preference]);

  return hydrated;
}
