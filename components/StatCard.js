import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { cardStyle, adminTheme } from '../constants/adminTheme';

export default function StatCard({ title, value, icon, color, subtitle }) {
  const accent = color || adminTheme.colors.primary;

  return (
    <Card style={styles.card} mode="contained">
      <Card.Content style={styles.content}>
        <View style={[styles.iconWrap, { backgroundColor: `${accent}12` }]}>
          <MaterialCommunityIcons name={icon} size={22} color={accent} />
        </View>
        <Text variant="headlineSmall" style={[styles.value, { color: adminTheme.colors.text }]}>
          {value}
        </Text>
        <Text variant="labelMedium" style={{ color: adminTheme.colors.textMuted }}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="bodySmall" style={{ color: adminTheme.colors.textMuted, marginTop: 4 }}>
            {subtitle}
          </Text>
        ) : null}
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    ...cardStyle,
    flex: 1,
    minWidth: '45%',
    margin: 6,
  },
  content: { alignItems: 'flex-start' },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  value: { fontWeight: '800' },
});
