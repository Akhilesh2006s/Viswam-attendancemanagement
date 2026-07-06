import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import {
  Text, TextInput, Button, Snackbar, Menu, Divider,
} from 'react-native-paper';
import { useLocalSearchParams, router } from 'expo-router';
import { employeeService, locationService } from '../../../services';
import { getErrorMessage } from '../../../services/api';
import { formatCurrency } from '../../../utils/formatters';
import AdminHeader from '../../../components/admin/AdminHeader';
import AdminCard from '../../../components/admin/AdminCard';
import { adminTheme } from '../../../constants/adminTheme';

export default function EmployeeDetailScreen() {
  const { id } = useLocalSearchParams();
  const [locations, setLocations] = useState([]);
  const [locationMenu, setLocationMenu] = useState(false);
  const [statusMenu, setStatusMenu] = useState(false);
  const [saving, setSaving] = useState(false);
  const [snackbar, setSnackbar] = useState('');
  const [form, setForm] = useState({
    name: '', phone: '', department: '', designation: '',
    salaryBasic: '', salaryAllowances: '', status: 'active', assignedLocation: '',
  });

  useEffect(() => {
    Promise.all([employeeService.getById(id), locationService.getAll()]).then(([empRes, locRes]) => {
      const emp = empRes.data.data;
      setLocations(locRes.data.data || []);
      setForm({
        name: emp.name || '',
        phone: emp.phone || '',
        department: emp.department || '',
        designation: emp.designation || '',
        salaryBasic: String(emp.salary?.basic ?? ''),
        salaryAllowances: String(emp.salary?.allowances ?? ''),
        status: emp.status || 'active',
        assignedLocation: emp.assignedLocation?._id || emp.assignedLocation || '',
      });
    });
  }, [id]);

  const update = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await employeeService.update(id, {
        name: form.name,
        phone: form.phone,
        department: form.department,
        designation: form.designation,
        status: form.status,
        assignedLocation: form.assignedLocation || null,
        salary: {
          basic: Number(form.salaryBasic) || 0,
          allowances: Number(form.salaryAllowances) || 0,
        },
      });
      setSnackbar('Employee updated successfully');
    } catch (err) {
      setSnackbar(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await employeeService.delete(id);
      setSnackbar('Employee deactivated');
      setTimeout(() => router.back(), 600);
    } catch (err) {
      setSnackbar(getErrorMessage(err));
    }
  };

  const selectedLoc = locations.find((l) => l._id === form.assignedLocation);

  return (
    <ScrollView style={styles.container}>
      <AdminHeader title="Edit Employee" subtitle="Update profile, salary & office" icon="account-edit" />

      <AdminCard>
        <Text style={styles.label}>Full Name</Text>
        <TextInput mode="outlined" value={form.name} onChangeText={(v) => update('name', v)} style={styles.input} outlineColor={adminTheme.colors.border} />

        <Text style={styles.label}>Phone</Text>
        <TextInput mode="outlined" value={form.phone} onChangeText={(v) => update('phone', v)} keyboardType="phone-pad" style={styles.input} outlineColor={adminTheme.colors.border} />

        <Text style={styles.label}>Department</Text>
        <TextInput mode="outlined" value={form.department} onChangeText={(v) => update('department', v)} style={styles.input} outlineColor={adminTheme.colors.border} />

        <Text style={styles.label}>Designation</Text>
        <TextInput mode="outlined" value={form.designation} onChangeText={(v) => update('designation', v)} style={styles.input} outlineColor={adminTheme.colors.border} />

        <Divider style={styles.divider} />
        <Text style={styles.section}>Compensation</Text>
        <Text style={styles.label}>Basic Salary (₹)</Text>
        <TextInput mode="outlined" value={form.salaryBasic} onChangeText={(v) => update('salaryBasic', v)} keyboardType="numeric" style={styles.input} outlineColor={adminTheme.colors.border} />
        <Text style={styles.label}>Allowances (₹)</Text>
        <TextInput mode="outlined" value={form.salaryAllowances} onChangeText={(v) => update('salaryAllowances', v)} keyboardType="numeric" style={styles.input} outlineColor={adminTheme.colors.border} />
        <Text style={styles.hint}>Net base: {formatCurrency((Number(form.salaryBasic) || 0) + (Number(form.salaryAllowances) || 0))}</Text>
      </AdminCard>

      <AdminCard>
        <Text style={styles.section}>Assignment</Text>
        <Menu visible={locationMenu} onDismiss={() => setLocationMenu(false)} anchor={
          <Button mode="outlined" onPress={() => setLocationMenu(true)} style={styles.menuBtn} textColor={adminTheme.colors.text}>
            Office: {selectedLoc?.name || 'Select location'}
          </Button>
        }>
          {locations.map((loc) => (
            <Menu.Item key={loc._id} title={loc.name} onPress={() => { update('assignedLocation', loc._id); setLocationMenu(false); }} />
          ))}
        </Menu>

        <Menu visible={statusMenu} onDismiss={() => setStatusMenu(false)} anchor={
          <Button mode="outlined" onPress={() => setStatusMenu(true)} style={styles.menuBtn} textColor={adminTheme.colors.text}>
            Status: {form.status}
          </Button>
        }>
          {['active', 'inactive', 'terminated'].map((s) => (
            <Menu.Item key={s} title={s} onPress={() => { update('status', s); setStatusMenu(false); }} />
          ))}
        </Menu>
      </AdminCard>

      <View style={styles.actions}>
        <Button mode="contained" onPress={handleSave} loading={saving} buttonColor={adminTheme.colors.primary} style={styles.saveBtn}>
          Save Changes
        </Button>
        <Button mode="outlined" textColor={adminTheme.colors.error} onPress={handleDelete} style={styles.deleteBtn}>
          Deactivate Employee
        </Button>
      </View>

      <Snackbar visible={!!snackbar} onDismiss={() => setSnackbar('')}>{snackbar}</Snackbar>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: adminTheme.colors.screenBg },
  label: { color: adminTheme.colors.textMuted, fontSize: 12, marginBottom: 4, marginTop: 8 },
  input: { backgroundColor: '#FFFFFF' },
  section: { fontWeight: '700', color: adminTheme.colors.text, fontSize: 15, marginBottom: 4 },
  divider: { marginVertical: 12 },
  hint: { color: adminTheme.colors.success, marginTop: 4, fontWeight: '600' },
  menuBtn: { marginTop: 8, borderColor: adminTheme.colors.border },
  actions: { padding: 20, paddingBottom: 40 },
  saveBtn: { borderRadius: 10, marginBottom: 10 },
  deleteBtn: { borderRadius: 10, borderColor: adminTheme.colors.error },
});
