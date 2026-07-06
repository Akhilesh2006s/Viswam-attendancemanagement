import React from 'react';
import { StyleSheet } from 'react-native';
import { Chip } from 'react-native-paper';
import { ATTENDANCE_STATUS, LEAVE_STATUS } from '../constants/config';
import { capitalize } from '../utils/formatters';

export function StatusChip({ status, type = 'attendance' }) {
  const map = type === 'leave' ? LEAVE_STATUS : ATTENDANCE_STATUS;
  const config = map[status] || { label: capitalize(status), color: '#757575' };

  return (
    <Chip
      compact
      textStyle={styles.chipText}
      style={[styles.chip, { backgroundColor: `${config.color}22` }]}
    >
      {config.label}
    </Chip>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignSelf: 'flex-start',
  },
  chipText: {
    fontSize: 12,
  },
});
