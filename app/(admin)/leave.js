import { useCallback, useEffect, useState } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Text, Button, Snackbar, Portal, Modal, TextInput } from 'react-native-paper';
import { leaveService } from '../../services';
import { getErrorMessage } from '../../services/api';
import { useRefresh } from '../../hooks/useRefresh';
import LoadingScreen from '../../components/LoadingScreen';
import EmptyState from '../../components/EmptyState';
import { StatusChip } from '../../components/StatusChip';
import AdminHeader from '../../components/admin/AdminHeader';
import AdminCard from '../../components/admin/AdminCard';
import { formatDate } from '../../utils/formatters';
import { adminTheme } from '../../constants/adminTheme';

export default function AdminLeaveScreen() {
  const [editItem, setEditItem] = useState(null);
  const [reviewNote, setReviewNote] = useState('');
  const [action, setAction] = useState('approve');
  const [snackbar, setSnackbar] = useState('');

  const fetchLeaves = useCallback(async () => {
    const { data } = await leaveService.getHistory({ limit: 50 });
    return data.data;
  }, []);

  const { data, loading, refreshing, load, refresh } = useRefresh(fetchLeaves);

  useEffect(() => { load(); }, [load]);

  const openEdit = (item, act = 'approve') => {
    setEditItem(item);
    setAction(act);
    setReviewNote(item.reviewNote || '');
  };

  const handleSave = async () => {
    if (!editItem) return;
    try {
      if (action === 'approve') await leaveService.approve(editItem._id, reviewNote);
      else await leaveService.reject(editItem._id, reviewNote);
      setEditItem(null);
      setSnackbar(`Leave ${action}d`);
      refresh();
    } catch (err) {
      setSnackbar(getErrorMessage(err));
    }
  };

  if (loading && !data) return <LoadingScreen />;

  return (
    <View style={styles.container}>
      <AdminHeader title="Leave Management" subtitle="Approve, reject & review requests" />

      <FlatList
        data={data || []}
        keyExtractor={(item) => item._id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        ListEmptyComponent={<EmptyState title="No leave requests" />}
        renderItem={({ item }) => (
          <AdminCard>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text variant="titleMedium" style={styles.name}>{item.employee?.name}</Text>
                <Text style={styles.meta}>{item.employee?.employeeId} · {item.employee?.department}</Text>
              </View>
              <StatusChip status={item.status} type="leave" />
            </View>
            <Text style={styles.type}>{item.leaveType.replace('_', ' ')} · {item.totalDays} day(s)</Text>
            <Text style={styles.meta}>{formatDate(item.startDate)} — {formatDate(item.endDate)}</Text>
            <Text style={styles.reason}>{item.reason}</Text>
            <View style={styles.actions}>
              {item.status === 'pending' ? (
                <>
                  <Button mode="contained" compact buttonColor={adminTheme.colors.success} onPress={() => openEdit(item, 'approve')}>Approve</Button>
                  <Button mode="outlined" compact textColor={adminTheme.colors.error} onPress={() => openEdit(item, 'reject')}>Reject</Button>
                </>
              ) : (
                <Button mode="text" compact onPress={() => openEdit(item, 'approve')}>View / Edit Note</Button>
              )}
            </View>
          </AdminCard>
        )}
        contentContainerStyle={styles.list}
      />

      <Portal>
        <Modal visible={!!editItem} onDismiss={() => setEditItem(null)} contentContainerStyle={styles.modal}>
          <Text variant="titleLarge" style={styles.modalTitle}>
            {editItem?.status === 'pending' ? (action === 'approve' ? 'Approve' : 'Reject') : 'Edit'} Leave
          </Text>
          <TextInput label="Review Note" value={reviewNote} onChangeText={setReviewNote} mode="outlined" multiline style={styles.input} outlineColor={adminTheme.colors.border} />
          {editItem?.status === 'pending' ? (
            <Button mode="contained" onPress={handleSave} buttonColor={action === 'approve' ? adminTheme.colors.success : adminTheme.colors.error}>
              Confirm {action}
            </Button>
          ) : (
            <Button mode="contained" onPress={() => setSnackbar('Note saved locally — re-approve to update server')} buttonColor={adminTheme.colors.primary}>
              Save Note
            </Button>
          )}
        </Modal>
      </Portal>

      <Snackbar visible={!!snackbar} onDismiss={() => setSnackbar('')}>{snackbar}</Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: adminTheme.colors.screenBg },
  list: { paddingHorizontal: 20, paddingBottom: 24 },
  row: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 },
  name: { fontWeight: '700', color: adminTheme.colors.text },
  meta: { color: adminTheme.colors.textMuted, fontSize: 12 },
  type: { textTransform: 'capitalize', color: adminTheme.colors.text, marginTop: 4, fontWeight: '600' },
  reason: { color: adminTheme.colors.textMuted, marginTop: 4, fontSize: 13 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 12 },
  modal: { margin: 20, padding: 24, borderRadius: 16, backgroundColor: '#FFFFFF' },
  modalTitle: { fontWeight: '700', marginBottom: 12 },
  input: { marginBottom: 12, backgroundColor: '#FFFFFF' },
});
