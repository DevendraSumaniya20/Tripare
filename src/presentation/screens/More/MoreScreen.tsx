import { useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import Ripple from 'react-native-material-ripple';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  useGetBreedsQuery,
  useGetGroupsQuery,
} from '../../../data/remote/dogApi';
import {
  fonts,
  fontSize,
  radius,
  spacing,
  type ColorTokens,
} from '../../../core/theme';
import { formatRelativeTime } from '../../../core/utils/time';
import { Card, InfoRow, Section } from '../../components/Section';
import { SegmentedControl } from '../../components/SegmentedControl';
import { useNow } from '../../hooks/useNow';
import { useTheme, useThemedStyles } from '../../hooks/useTheme';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  setThemePreference,
  type ThemePreference,
} from '../../store/settingsSlice';

const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

const DOG_API_DOCS = 'https://dogapi.dog/docs/api-v2';

export default function MoreScreen() {
  const { colors, isDark } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const now = useNow(60_000);
  const preference = useAppSelector(state => state.settings.themePreference);
  const isOnline = useAppSelector(state => state.network.isOnline);
  const breeds = useGetBreedsQuery();
  const groups = useGetGroupsQuery();
  const [syncing, setSyncing] = useState(false);

  const fetchedAt = breeds.data?.fetchedAt;
  const syncNow = async () => {
    setSyncing(true);
    try {
      await Promise.all([breeds.refetch(), groups.refetch()]);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + spacing.md },
      ]}
    >
      <Text style={styles.brand}>Tripare</Text>
      <Text style={styles.title} accessibilityRole="header">
        More
      </Text>

      <Section
        title="Appearance"
        hint={
          preference === 'system'
            ? `Matches your phone (${isDark ? 'dark' : 'light'})`
            : undefined
        }
      >
        <SegmentedControl
          options={THEME_OPTIONS}
          value={preference}
          onChange={value => dispatch(setThemePreference(value))}
          accessibilityLabel="Theme"
        />
      </Section>

      <Section title="Saved on this phone">
        <Card>
          <InfoRow
            label="Breeds saved"
            value={String(breeds.data?.breeds.ids.length ?? 0)}
          />
          <InfoRow
            label="Groups saved"
            value={String(groups.data?.ids.length ?? 0)}
          />
          <InfoRow
            label="Last synced"
            value={fetchedAt ? formatRelativeTime(fetchedAt, now) : 'Never'}
          />
          <InfoRow
            label="Connection"
            value={isOnline ? 'Online' : 'Offline'}
            accessory={
              <View
                style={[
                  styles.dot,
                  {
                    backgroundColor: isOnline
                      ? colors.success
                      : colors.textMuted,
                  },
                ]}
              />
            }
          />
        </Card>
        <Ripple
          style={[
            styles.button,
            (!isOnline || syncing) && styles.buttonDisabled,
          ]}
          onPress={syncNow}
          disabled={!isOnline || syncing}
          rippleContainerBorderRadius={radius.pill}
          accessibilityRole="button"
          accessibilityState={{ disabled: !isOnline || syncing, busy: syncing }}
        >
          <Text
            style={[
              styles.buttonText,
              (!isOnline || syncing) && styles.buttonTextDisabled,
            ]}
          >
            {syncing
              ? 'Syncing…'
              : isOnline
              ? 'Sync now'
              : 'Waiting for a connection'}
          </Text>
        </Ripple>
      </Section>

      <Section title="About">
        <Card>
          <Text style={styles.paragraph}>
            Breed data and photos from the{' '}
            <Text
              style={styles.link}
              onPress={() =>
                Linking.openURL(DOG_API_DOCS).catch(() => undefined)
              }
              accessibilityRole="link"
            >
              Dog API
            </Text>
            . Each photo shows its author and license.
          </Text>
        </Card>
      </Section>
    </ScrollView>
  );
}

const makeStyles = (c: ColorTokens) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.background },
    content: {
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.xl,
      gap: spacing.lg,
    },
    brand: { fontSize: fontSize.title, fontWeight: '800', color: c.accent },
    title: {
      marginTop: -spacing.sm,
      fontFamily: fonts.display,
      fontSize: fontSize.display + 6,
      color: c.textPrimary,
    },
    dot: { width: 8, height: 8, borderRadius: 4 },
    button: {
      alignItems: 'center',
      paddingVertical: spacing.md,
      borderRadius: radius.pill,
      backgroundColor: c.accent,
    },
    buttonDisabled: { backgroundColor: c.surfaceMuted },
    buttonText: {
      fontSize: fontSize.body,
      fontWeight: '700',
      color: c.textOnAccent,
    },
    buttonTextDisabled: { color: c.textSecondary },
    paragraph: {
      paddingVertical: spacing.sm,
      fontSize: fontSize.small,
      lineHeight: fontSize.small * 1.5,
      color: c.textSecondary,
    },
    link: { color: c.accent, fontWeight: '600' },
  });
