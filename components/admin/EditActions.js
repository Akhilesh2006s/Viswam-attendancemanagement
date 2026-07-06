import React from 'react';
import { View, StyleSheet } from 'react-native';
import { IconButton, useTheme } from 'react-native-paper';
import { adminTheme } from '../../constants/adminTheme';

export default function EditActions({ onEdit, onDelete, editIcon = 'pencil-outline' }) {
  const theme = useTheme();

  return (
    <View style={styles.row}>
      {onEdit ? (
        <IconButton
          icon={editIcon}
          size={20}
          iconColor={adminTheme.colors.primary}
          onPress={onEdit}
          style={styles.btn}
        />
      ) : null}
      {onDelete ? (
        <IconButton
          icon="delete-outline"
          size={20}
          iconColor={adminTheme.colors.error}
          onPress={onDelete}
          style={styles.btn}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  btn: { margin: 0 },
});
