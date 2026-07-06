import { useCallback, useEffect, useState } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import {
  Text, Card, Button, FAB, Portal, Modal, TextInput, Snackbar, useTheme, Menu,
} from 'react-native-paper';
import { leaveService } from '../../services';
import { getErrorMessage } from '../../services/api';
import { useRefresh } from '../../hooks/useRefresh';
import LoadingScreen from '../../components/LoadingScreen';
import EmptyState from '../../components/EmptyState';
import { StatusChip } from '../../components/StatusChip';
import { LEAVE_TYPES } from '../../constants/config';
import { formatDate } from '../../utils/formatters';
import { useAuth } from '../../context/AuthContext';

export default function EmployeeLeaveScreen() {
  const theme = useTheme();
  const { user, refreshUser } = useAuth();
  const [modalVisible, setModalVisible] = useState(false);
  const [leaveType, setLeaveType] = useState('casual');
  const [menuVisible, setMenuVisible] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [snackbar, setSnackbar] = useState('');

  const fetchLeaves = useCallback(async () => {
    const { data } = await leaveService.getHistory();
    return data.data;
  }, []);

  const { data, loading, refreshing, load, refresh } = useRefresh(fetchLeaves);

  useEffect(() => {
    load();
    refreshUser().catch(() => {});
  }, [load, refreshUser]);

  const handleApply = async () => {
    if (!startDate || !endDate || !reason.trim()) {
      setSnackbar('Please fill all fields');
      return;
    }
    setSubmitting(true);
    try {
      await leaveService.apply({ leaveType, startDate, endDate, reason });
      setModalVisible(false);
      setStartDate('');
      setEndDate('');
      setReason('');
      setSnackbar('Leave applied successfully');
      refresh();
    } catch (err) {
      setSnackbar(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (id) => {
    try {
      await leaveService.cancel(id);
      setSnackbar('Leave cancelled');
      refresh();
    } catch (err) {
      setSnackbar(getErrorMessage(err));
    }
  };

  if (loading && !data) return <LoadingScreen />;

  const balance = user?.employee?.leaveBalance || {};

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Card style={styles.balanceCard} mode="elevated">
        <Card.Content>
          <Text variant="titleMedium">Leave Balance</Text>
          <View style={styles.balanceRow}>
            {Object.entries(balance).map(([type, days]) => (
              <View key={type} style={styles.balanceItem}>
                <Text variant="headlineSmall" style={{ color: theme.colors.primary }}>
                  {days}
                </Text>
                <Text variant="labelSmall" style={{ textTransform: 'capitalize' }}>
                  {type}
                </Text>
              </View>
            ))}
          </View>
        </Card.Content>
      </Card>

      <FlatList
        data={data || []}
        keyExtractor={(item) => item._id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        ListEmptyComponent={<EmptyState title="No leave requests" message="Apply for leave using the + button." />}
        renderItem={({ item }) => (
          <Card style={styles.card} mode="elevated">
            <Card.Content>
              <View style={styles.row}>
                <Text variant="titleMedium" style={{ textTransform: 'capitalize' }}>
                  {item.leaveType.replace('_', ' ')}
                </Text>
                <StatusChip status={item.status} type="leave" />
              </View>
              <Text variant="bodyMedium" style={{ marginTop: 4 }}>
                {formatDate(item.startDate)} — {formatDate(item.endDate)}
              </Text>
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                {item.totalDays} day(s) • {item.reason}
              </Text>
              {item.status === 'pending' ? (
                <Button mode="text" textColor={theme.colors.error} onPress={() => handleCancel(item._id)}>
                  Cancel
                </Button>
              ) : null}
            </Card.Content>
          </Card>
        )}
        contentContainerStyle={styles.list}
      />

      <FAB icon="plus" style={styles.fab} onPress={() => setModalVisible(true)} />

      <Portal>
        <Modal
          visible={modalVisible}
          onDismiss={() => setModalVisible(false)}
          contentContainerStyle={[styles.modal, { backgroundColor: theme.colors.surface }]}
        >
          <Text variant="titleLarge" style={{ marginBottom: 16 }}>
            Apply Leave
          </Text>

          <Menu
            visible={menuVisible}
            onDismiss={() => setMenuVisible(false)}
            anchor={
              <Button mode="outlined" onPress={() => setMenuVisible(true)} style={styles.input}>
                Type: {LEAVE_TYPES.find((t) => t.value === leaveType)?.label}
              </Button>
            }
          >
            {LEAVE_TYPES.map((t) => (
              <Menu.Item
                key={t.value}
                onPress={() => { setLeaveType(t.value); setMenuVisible(false); }}
                title={t.label}
              />
            ))}
          </Menu>

          <TextInput label="Start Date (YYYY-MM-DD)" value={startDate} onChangeText={setStartDate} mode="outlined" style={styles.input} />
          <TextInput label="End Date (YYYY-MM-DD)" value={endDate} onChangeText={setEndDate} mode="outlined" style={styles.input} />
          <TextInput label="Reason" value={reason} onChangeText={setReason} mode="outlined" multiline style={styles.input} />

          <Button mode="contained" onPress={handleApply} loading={submitting} style={styles.submitBtn}>
            Submit
          </Button>
        </Modal>
      </Portal>

      <Snackbar visible={!!snackbar} onDismiss={() => setSnackbar('')}>{snackbar}</Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  balanceCard: { margin: 16, borderRadius: 12 },
  balanceRow: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 12 },
  balanceItem: { alignItems: 'center' },
  list: { padding: 16, paddingTop: 0, paddingBottom: 80 },
  card: { marginBottom: 10, borderRadius: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  fab: { position: 'absolute', right: 16, bottom: 16 },
  modal: { margin: 24, padding: 24, borderRadius: 16 },
  input: { marginBottom: 12 },
  submitBtn: { marginTop: 8 },
});
