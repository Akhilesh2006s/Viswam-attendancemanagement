import { useCallback, useEffect, useState } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Text, Chip, Portal, Modal, Button, TextInput, Snackbar, Menu } from 'react-native-paper';
import { attendanceService, employeeService } from '../../services';
import { getErrorMessage } from '../../services/api';
import { useRefresh } from '../../hooks/useRefresh';
import LoadingScreen from '../../components/LoadingScreen';
import EmptyState from '../../components/EmptyState';
import { StatusChip } from '../../components/StatusChip';
import EditActions from '../../components/admin/EditActions';
import AdminHeader from '../../components/admin/AdminHeader';
import AdminCard from '../../components/admin/AdminCard';
import { formatTime, formatHours } from '../../utils/formatters';
import { adminTheme } from '../../constants/adminTheme';

const STATUS_OPTIONS = ['present', 'absent', 'late', 'half_day', 'leave'];

export default function AdminAttendanceScreen() {
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [empMenu, setEmpMenu] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [checkOutTime, setCheckOutTime] = useState('');
  const [status, setStatus] = useState('present');
  const [reason, setReason] = useState('');
  const [statusMenu, setStatusMenu] = useState(false);
  const [snackbar, setSnackbar] = useState('');

  useEffect(() => {
    employeeService.getAll({ limit: 100 }).then(({ data }) => setEmployees(data.data || []));
  }, []);

  const fetchHistory = useCallback(async () => {
    const params = { limit: 30 };
    if (selectedEmployee) params.employeeId = selectedEmployee;
    const { data } = await attendanceService.getHistory(params);
    return data.data;
  }, [selectedEmployee]);

  const { data, loading, refreshing, load, refresh } = useRefresh(fetchHistory);

  useEffect(() => { load(); }, [load]);

  const openEdit = (item) => {
    setEditItem(item);
    setCheckOutTime(item.checkOut?.time ? new Date(item.checkOut.time).toISOString().slice(0, 16) : '');
    setStatus(item.status || 'present');
    setReason(item.regularizationReason || '');
  };

  const handleSave = async () => {
    if (!editItem) return;
    try {
      await attendanceService.regularize(editItem._id, {
        checkOutTime: checkOutTime || undefined,
        status,
        reason: reason || 'Super admin edit',
      });
      setEditItem(null);
      setSnackbar('Attendance updated');
      refresh();
    } catch (err) {
      setSnackbar(getErrorMessage(err));
    }
  };

  if (loading && !data) return <LoadingScreen />;

  const selectedEmp = employees.find((e) => e._id === selectedEmployee);

  return (
    <View style={styles.container}>
      <AdminHeader title="Attendance" subtitle="View & edit all records" />

      <Menu visible={empMenu} onDismiss={() => setEmpMenu(false)} anchor={
        <Chip icon="filter-variant" onPress={() => setEmpMenu(true)} style={styles.filter} textStyle={{ color: adminTheme.colors.primary }}>
          {selectedEmp?.name || 'All Employees'}
        </Chip>
      }>
        <Menu.Item title="All Employees" onPress={() => { setSelectedEmployee(''); setEmpMenu(false); }} />
        {employees.map((e) => (
          <Menu.Item key={e._id} title={e.name} onPress={() => { setSelectedEmployee(e._id); setEmpMenu(false); }} />
        ))}
      </Menu>

      <FlatList
        data={data || []}
        keyExtractor={(item) => item._id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        ListEmptyComponent={<EmptyState title="No attendance records" />}
        renderItem={({ item }) => (
          <AdminCard>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text variant="titleMedium" style={styles.name}>{item.date}</Text>
                <Text style={styles.meta}>
                  In {formatTime(item.checkIn?.time)} · Out {formatTime(item.checkOut?.time)} · {formatHours(item.workingHours)}
                </Text>
              </View>
              <StatusChip status={item.status} />
              <EditActions onEdit={() => openEdit(item)} />
            </View>
          </AdminCard>
        )}
        contentContainerStyle={styles.list}
      />

      <Portal>
        <Modal visible={!!editItem} onDismiss={() => setEditItem(null)} contentContainerStyle={styles.modal}>
          <Text variant="titleLarge" style={styles.modalTitle}>Edit Attendance</Text>
          <Text style={styles.modalSub}>Date: {editItem?.date}</Text>

          <TextInput label="Check-out Time" value={checkOutTime} onChangeText={setCheckOutTime} mode="outlined" placeholder="2026-07-06T18:00" style={styles.input} outlineColor={adminTheme.colors.border} />

          <Menu visible={statusMenu} onDismiss={() => setStatusMenu(false)} anchor={
            <Button mode="outlined" onPress={() => setStatusMenu(true)} style={styles.input}>Status: {status}</Button>
          }>
            {STATUS_OPTIONS.map((s) => (
              <Menu.Item key={s} title={s.replace('_', ' ')} onPress={() => { setStatus(s); setStatusMenu(false); }} />
            ))}
          </Menu>

          <TextInput label="Reason / Notes" value={reason} onChangeText={setReason} mode="outlined" multiline style={styles.input} outlineColor={adminTheme.colors.border} />
          <Button mode="contained" onPress={handleSave} buttonColor={adminTheme.colors.primary} style={styles.saveBtn}>Save Changes</Button>
        </Modal>
      </Portal>

      <Snackbar visible={!!snackbar} onDismiss={() => setSnackbar('')}>{snackbar}</Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: adminTheme.colors.screenBg },
  filter: { marginHorizontal: 20, marginBottom: 8, alignSelf: 'flex-start', backgroundColor: adminTheme.colors.primaryLight },
  list: { paddingHorizontal: 20, paddingBottom: 24 },
  row: { flexDirection: 'row', alignItems: 'center' },
  name: { fontWeight: '700', color: adminTheme.colors.text },
  meta: { color: adminTheme.colors.textMuted, fontSize: 12, marginTop: 4 },
  modal: { margin: 20, padding: 24, borderRadius: 16, backgroundColor: '#FFFFFF' },
  modalTitle: { fontWeight: '700', color: adminTheme.colors.text },
  modalSub: { color: adminTheme.colors.textMuted, marginVertical: 8 },
  input: { marginBottom: 10, backgroundColor: '#FFFFFF' },
  saveBtn: { borderRadius: 10, marginTop: 8 },
});
