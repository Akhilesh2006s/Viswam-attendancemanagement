import React from 'react';
import { StyleSheet } from 'react-native';
import { Card } from 'react-native-paper';
import { cardStyle } from '../../constants/adminTheme';

export default function AdminCard({ children, onPress, style }) {
  return (
    <Card style={[styles.card, style]} mode="contained" onPress={onPress}>
      <Card.Content style={styles.content}>{children}</Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    ...cardStyle,
    marginBottom: 12,
  },
  content: { paddingVertical: 4 },
});
