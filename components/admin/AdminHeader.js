import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { adminTheme } from '../../constants/adminTheme';
import { APP_NAME, APP_VERSION } from '../../constants/branding';

export default function AdminHeader({ title, subtitle, icon = 'shield-crown' }) {
  const theme = useTheme();

  return (
    <View style={[styles.wrap, { backgroundColor: adminTheme.colors.screenBg }]}>
      <View style={styles.badgeRow}>
        <View style={[styles.badge, { backgroundColor: adminTheme.colors.primaryLight }]}>
          <MaterialCommunityIcons name={icon} size={18} color={adminTheme.colors.primary} />
          <Text style={[styles.badgeText, { color: adminTheme.colors.primary }]}>{APP_NAME}</Text>
        </View>
      </View>
      <Text variant="headlineSmall" style={[styles.title, { color: adminTheme.colors.text }]}>
        {title}
      </Text>
      {subtitle ? (
        <Text variant="bodyMedium" style={{ color: adminTheme.colors.textMuted }}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 },
  badgeRow: { flexDirection: 'row', marginBottom: 8 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  title: { fontWeight: '700', marginBottom: 4 },
});
