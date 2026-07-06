import { useState, useEffect } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Text, TextInput, Button, Snackbar, Menu } from 'react-native-paper';
import { router } from 'expo-router';
import { employeeService, locationService } from '../../../services';
import { getErrorMessage } from '../../../services/api';
import { adminTheme } from '../../../constants/adminTheme';

export default function CreateEmployeeScreen() {
  const [locations, setLocations] = useState([]);
  const [form, setForm] = useState({
    employeeId: '', name: '', email: '', phone: '', department: '', designation: '',
    password: '', assignedLocation: '', salaryBasic: '', salaryAllowances: '',
  });
  const [locationMenu, setLocationMenu] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [snackbar, setSnackbar] = useState('');

  useEffect(() => {
    locationService.getAll().then(({ data }) => setLocations(data.data || []));
  }, []);

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async () => {
    if (!form.employeeId || !form.name || !form.email || !form.password) {
      setSnackbar('Required: Employee ID, Name, Email, Password');
      return;
    }
    setSubmitting(true);
    try {
      await employeeService.create({
        employeeId: form.employeeId,
        name: form.name,
        email: form.email,
        phone: form.phone,
        department: form.department,
        designation: form.designation,
        password: form.password,
        assignedLocation: form.assignedLocation || undefined,
        salary: { basic: Number(form.salaryBasic) || 0, allowances: Number(form.salaryAllowances) || 0 },
      });
      setSnackbar('Employee created');
      setTimeout(() => router.back(), 800);
    } catch (err) {
      setSnackbar(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const selectedLocation = locations.find((l) => l._id === form.assignedLocation);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>New Employee</Text>
      <Text style={styles.sub}>Fill in details to create an account</Text>

      {['employeeId', 'name', 'email', 'phone', 'department', 'designation', 'password'].map((field) => (
        <TextInput
          key={field}
          label={field.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase())}
          value={form[field]}
          onChangeText={(v) => update(field, v)}
          mode="outlined"
          secureTextEntry={field === 'password'}
          autoCapitalize={field === 'email' ? 'none' : 'sentences'}
          style={styles.input}
          outlineColor={adminTheme.colors.border}
        />
      ))}

      <TextInput label="Basic Salary" value={form.salaryBasic} onChangeText={(v) => update('salaryBasic', v)} mode="outlined" keyboardType="numeric" style={styles.input} outlineColor={adminTheme.colors.border} />
      <TextInput label="Allowances" value={form.salaryAllowances} onChangeText={(v) => update('salaryAllowances', v)} mode="outlined" keyboardType="numeric" style={styles.input} outlineColor={adminTheme.colors.border} />

      <Menu visible={locationMenu} onDismiss={() => setLocationMenu(false)} anchor={
        <Button mode="outlined" onPress={() => setLocationMenu(true)} style={styles.input} textColor={adminTheme.colors.text}>
          Office: {selectedLocation?.name || 'Select location'}
        </Button>
      }>
        {locations.map((loc) => (
          <Menu.Item key={loc._id} title={loc.name} onPress={() => { update('assignedLocation', loc._id); setLocationMenu(false); }} />
        ))}
      </Menu>

      <Button mode="contained" onPress={handleSubmit} loading={submitting} buttonColor={adminTheme.colors.primary} style={styles.btn}>
        Create Employee
      </Button>

      <Snackbar visible={!!snackbar} onDismiss={() => setSnackbar('')}>{snackbar}</Snackbar>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: adminTheme.colors.screenBg },
  title: { fontSize: 22, fontWeight: '700', color: adminTheme.colors.text },
  sub: { color: adminTheme.colors.textMuted, marginBottom: 20, marginTop: 4 },
  input: { marginBottom: 10, backgroundColor: '#FFFFFF' },
  btn: { marginTop: 8, marginBottom: 32, borderRadius: 10 },
});
