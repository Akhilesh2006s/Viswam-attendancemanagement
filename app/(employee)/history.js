import { useCallback, useEffect, useState } from 'react';
import { View, StyleSheet, FlatList, RefreshControl, Image } from 'react-native';
import { Text, Card, Chip, SegmentedButtons, useTheme, Modal, Portal, Button } from 'react-native-paper';
import { attendanceService } from '../../services';
import { useRefresh } from '../../hooks/useRefresh';
import LoadingScreen from '../../components/LoadingScreen';
import EmptyState from '../../components/EmptyState';
import { StatusChip } from '../../components/StatusChip';
import { formatTime, formatDate, formatHours } from '../../utils/formatters';
import { UPLOAD_BASE_URL } from '../../constants/config';

export default function AttendanceHistoryScreen() {
  const theme = useTheme();
  const [viewMode, setViewMode] = useState('list');
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(null);

  const fetchHistory = useCallback(async () => {
    const params = { limit: 60 };
    if (statusFilter) params.status = statusFilter;
    const { data } = await attendanceService.getHistory(params);
    return data.data;
  }, [statusFilter]);

  const { data, loading, refreshing, load, refresh } = useRefresh(fetchHistory);

  useEffect(() => {
    load();
  }, [load]);

  if (loading && !data) return <LoadingScreen />;

  const renderItem = ({ item }) => (
    <Card style={styles.card} mode="elevated" onPress={() => setSelected(item)}>
      <Card.Content>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text variant="titleMedium">{item.date}</Text>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
              {item.officeLocation?.name || 'Office'}
            </Text>
          </View>
          <StatusChip status={item.status} />
        </View>
        <View style={styles.timeRow}>
          <Text variant="bodySmall">In: {formatTime(item.checkIn?.time)}</Text>
          <Text variant="bodySmall">Out: {formatTime(item.checkOut?.time)}</Text>
          <Text variant="bodySmall">{formatHours(item.workingHours)}</Text>
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <SegmentedButtons
        value={viewMode}
        onValueChange={setViewMode}
        buttons={[
          { value: 'list', label: 'List' },
          { value: 'calendar', label: 'Calendar' },
        ]}
        style={styles.segment}
      />

      <View style={styles.filters}>
        {['', 'present', 'absent', 'late', 'half_day', 'leave'].map((s) => (
          <Chip
            key={s || 'all'}
            selected={statusFilter === s}
            onPress={() => setStatusFilter(s)}
            compact
            style={styles.filterChip}
          >
            {s ? s.replace('_', ' ') : 'All'}
          </Chip>
        ))}
      </View>

      {viewMode === 'calendar' ? (
        <FlatList
          data={data || []}
          keyExtractor={(item) => item._id}
          numColumns={7}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
          ListEmptyComponent={
            <EmptyState title="No records" message="Your attendance history will appear here." />
          }
          renderItem={({ item }) => {
            const day = item.date.split('-')[2];
            const colorMap = {
              present: theme.colors.success,
              absent: theme.colors.error,
              late: theme.colors.warning,
              half_day: '#EF6C00',
              leave: theme.colors.primary,
            };
            return (
              <View style={styles.calCell}>
                <Text variant="labelSmall">{day}</Text>
                <View
                  style={[
                    styles.calDot,
                    { backgroundColor: colorMap[item.status] || theme.colors.outline },
                  ]}
                />
              </View>
            );
          }}
          contentContainerStyle={styles.list}
        />
      ) : (
        <FlatList
          data={data || []}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
          ListEmptyComponent={
            <EmptyState title="No records" message="Your attendance history will appear here." />
          }
          contentContainerStyle={styles.list}
        />
      )}

      <Portal>
        <Modal visible={!!selected} onDismiss={() => setSelected(null)} contentContainerStyle={[styles.modal, { backgroundColor: theme.colors.surface }]}>
          {selected ? (
            <>
              <Text variant="titleLarge">{formatDate(selected.date)}</Text>
              <StatusChip status={selected.status} />
              <Text style={styles.modalRow}>Check In: {formatTime(selected.checkIn?.time)}</Text>
              <Text style={styles.modalRow}>Check Out: {formatTime(selected.checkOut?.time)}</Text>
              <Text style={styles.modalRow}>Hours: {formatHours(selected.workingHours)}</Text>
              <Text style={styles.modalRow}>Office: {selected.officeLocation?.name || '—'}</Text>
              {selected.checkIn?.photo ? (
                <Image source={{ uri: `${UPLOAD_BASE_URL}${selected.checkIn.photo}` }} style={styles.modalPhoto} />
              ) : null}
              <Button onPress={() => setSelected(null)} style={{ marginTop: 16 }}>
                Close
              </Button>
            </>
          ) : null}
        </Modal>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  segment: { margin: 16, marginBottom: 8 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: 6, marginBottom: 8 },
  filterChip: { marginBottom: 4 },
  list: { padding: 16, paddingTop: 0, flexGrow: 1 },
  card: { marginBottom: 10, borderRadius: 12 },
  row: { flexDirection: 'row', alignItems: 'center' },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  calCell: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  calDot: { width: 8, height: 8, borderRadius: 4, marginTop: 4 },
  modal: { margin: 24, padding: 24, borderRadius: 16 },
  modalRow: { marginTop: 8 },
  modalPhoto: { width: '100%', height: 200, borderRadius: 8, marginTop: 12 },
});
