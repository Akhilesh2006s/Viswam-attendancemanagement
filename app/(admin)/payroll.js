import { useCallback, useEffect, useState } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Text, FAB, Portal, Modal, TextInput, Button, Snackbar, Menu } from 'react-native-paper';
import { payrollService, employeeService } from '../../services';
import { getErrorMessage } from '../../services/api';
import { useRefresh } from '../../hooks/useRefresh';
import LoadingScreen from '../../components/LoadingScreen';
import EmptyState from '../../components/EmptyState';
import EditActions from '../../components/admin/EditActions';
import AdminHeader from '../../components/admin/AdminHeader';
import AdminCard from '../../components/admin/AdminCard';
import { formatCurrency, getMonthName } from '../../utils/formatters';
import { adminTheme } from '../../constants/adminTheme';

export default function AdminPayrollScreen() {
  const [createVisible, setCreateVisible] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [empMenu, setEmpMenu] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [month, setMonth] = useState(String(new Date().getMonth() + 1));
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [bonus, setBonus] = useState('0');
  const [form, setForm] = useState({ basicPay: '', allowances: '', bonus: '', tax: '', status: 'generated' });
  const [submitting, setSubmitting] = useState(false);
  const [snackbar, setSnackbar] = useState('');

  useEffect(() => {
    employeeService.getAll({ limit: 100, status: 'active' }).then(({ data }) => setEmployees(data.data || []));
  }, []);

  const fetchPayroll = useCallback(async () => {
    const { data } = await payrollService.getAll({ limit: 50 });
    return data.data;
  }, []);

  const { data, loading, refreshing, load, refresh } = useRefresh(fetchPayroll);

  useEffect(() => { load(); }, [load]);

  const openEdit = (item) => {
    setEditItem(item);
    setForm({
      basicPay: String(item.basicPay ?? ''),
      allowances: String(item.allowances ?? ''),
      bonus: String(item.bonus ?? ''),
      tax: String(item.deductions?.tax ?? ''),
      status: item.status || 'generated',
    });
  };

  const handleGenerate = async () => {
    if (!selectedEmployee) { setSnackbar('Select an employee'); return; }
    setSubmitting(true);
    try {
      await payrollService.generate({ employeeId: selectedEmployee, month: Number(month), year: Number(year), bonus: Number(bonus) || 0 });
      setCreateVisible(false);
      setSnackbar('Payroll generated');
      refresh();
    } catch (err) {
      setSnackbar(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async () => {
    if (!editItem) return;
    setSubmitting(true);
    try {
      await payrollService.update(editItem._id, {
        basicPay: Number(form.basicPay),
        allowances: Number(form.allowances),
        bonus: Number(form.bonus),
        deductions: { ...editItem.deductions, tax: Number(form.tax) },
        status: form.status,
      });
      setEditItem(null);
      setSnackbar('Payroll updated');
      refresh();
    } catch (err) {
      setSnackbar(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !data) return <LoadingScreen />;

  const selectedEmp = employees.find((e) => e._id === selectedEmployee);

  return (
    <View style={styles.container}>
      <AdminHeader title="Payroll" subtitle="Generate & edit payslips" />

      <FlatList
        data={data || []}
        keyExtractor={(item) => item._id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        ListEmptyComponent={<EmptyState title="No payroll records" message="Tap + to generate payslips." />}
        renderItem={({ item }) => (
          <AdminCard>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text variant="titleMedium" style={styles.name}>{item.employee?.name}</Text>
                <Text style={styles.meta}>{getMonthName(item.month)} {item.year} · {item.status}</Text>
                <Text style={styles.salary}>{formatCurrency(item.netSalary)}</Text>
              </View>
              <EditActions onEdit={() => openEdit(item)} />
            </View>
          </AdminCard>
        )}
        contentContainerStyle={styles.list}
      />

      <FAB icon="plus" style={styles.fab} color="#FFFFFF" onPress={() => setCreateVisible(true)} />

      <Portal>
        <Modal visible={createVisible} onDismiss={() => setCreateVisible(false)} contentContainerStyle={styles.modal}>
          <Text variant="titleLarge" style={styles.modalTitle}>Generate Payroll</Text>
          <Menu visible={empMenu} onDismiss={() => setEmpMenu(false)} anchor={
            <Button mode="outlined" onPress={() => setEmpMenu(true)} style={styles.input}>{selectedEmp?.name || 'Select Employee'}</Button>
          }>
            {employees.map((e) => <Menu.Item key={e._id} title={e.name} onPress={() => { setSelectedEmployee(e._id); setEmpMenu(false); }} />)}
          </Menu>
          <TextInput label="Month" value={month} onChangeText={setMonth} mode="outlined" keyboardType="numeric" style={styles.input} outlineColor={adminTheme.colors.border} />
          <TextInput label="Year" value={year} onChangeText={setYear} mode="outlined" keyboardType="numeric" style={styles.input} outlineColor={adminTheme.colors.border} />
          <TextInput label="Bonus" value={bonus} onChangeText={setBonus} mode="outlined" keyboardType="numeric" style={styles.input} outlineColor={adminTheme.colors.border} />
          <Button mode="contained" onPress={handleGenerate} loading={submitting} buttonColor={adminTheme.colors.primary}>Generate</Button>
        </Modal>

        <Modal visible={!!editItem} onDismiss={() => setEditItem(null)} contentContainerStyle={styles.modal}>
          <Text variant="titleLarge" style={styles.modalTitle}>Edit Payroll</Text>
          <TextInput label="Basic Pay" value={form.basicPay} onChangeText={(v) => setForm((f) => ({ ...f, basicPay: v }))} mode="outlined" keyboardType="numeric" style={styles.input} outlineColor={adminTheme.colors.border} />
          <TextInput label="Allowances" value={form.allowances} onChangeText={(v) => setForm((f) => ({ ...f, allowances: v }))} mode="outlined" keyboardType="numeric" style={styles.input} outlineColor={adminTheme.colors.border} />
          <TextInput label="Bonus" value={form.bonus} onChangeText={(v) => setForm((f) => ({ ...f, bonus: v }))} mode="outlined" keyboardType="numeric" style={styles.input} outlineColor={adminTheme.colors.border} />
          <TextInput label="Tax" value={form.tax} onChangeText={(v) => setForm((f) => ({ ...f, tax: v }))} mode="outlined" keyboardType="numeric" style={styles.input} outlineColor={adminTheme.colors.border} />
          <Button mode="contained" onPress={handleUpdate} loading={submitting} buttonColor={adminTheme.colors.primary}>Save Changes</Button>
        </Modal>
      </Portal>

      <Snackbar visible={!!snackbar} onDismiss={() => setSnackbar('')}>{snackbar}</Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: adminTheme.colors.screenBg },
  list: { paddingHorizontal: 20, paddingBottom: 80 },
  row: { flexDirection: 'row', alignItems: 'center' },
  name: { fontWeight: '700', color: adminTheme.colors.text },
  meta: { color: adminTheme.colors.textMuted, fontSize: 12 },
  salary: { color: adminTheme.colors.success, fontWeight: '700', fontSize: 20, marginTop: 4 },
  fab: { position: 'absolute', right: 20, bottom: 20, backgroundColor: adminTheme.colors.primary },
  modal: { margin: 20, padding: 24, borderRadius: 16, backgroundColor: '#FFFFFF' },
  modalTitle: { fontWeight: '700', marginBottom: 16, color: adminTheme.colors.text },
  input: { marginBottom: 10, backgroundColor: '#FFFFFF' },
});
