import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Searchbar, useTheme } from 'react-native-paper';

export default function SearchHeader({ value, onChangeText, placeholder = 'Search...' }) {
  const theme = useTheme();
  return (
    <View style={[styles.wrap, { backgroundColor: theme.colors.background }]}>
      <Searchbar
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        style={styles.search}
        inputStyle={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  search: {
    elevation: 0,
    borderRadius: 12,
  },
  input: {
    fontSize: 14,
  },
});
