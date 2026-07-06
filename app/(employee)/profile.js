import { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, TextInput, Button, Card, Snackbar, useTheme, Divider } from 'react-native-paper';
import { router } from 'expo-router';
import { employeeService } from '../../services';
import { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function ProfileScreen() {
  const theme = useTheme();
  const { user, logout, refreshUser } = useAuth();
  const employee = user?.employee;

  const [phone, setPhone] = useState(employee?.phone || '');
  const [emergencyName, setEmergencyName] = useState(employee?.emergencyContact?.name || '');
  const [emergencyPhone, setEmergencyPhone] = useState(employee?.emergencyContact?.phone || '');
  const [emergencyRelation, setEmergencyRelation] = useState(employee?.emergencyContact?.relation || '');
  const [saving, setSaving] = useState(false);
  const [snackbar, setSnackbar] = useState('');

  const handleSave = async () => {
    setSaving(true);
    try {
      await employeeService.updateProfile({
        phone,
        emergencyContact: {
          name: emergencyName,
          phone: emergencyPhone,
          relation: emergencyRelation,
        },
      });
      await refreshUser();
      setSnackbar('Profile updated');
    } catch (err) {
      setSnackbar(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Card style={styles.card} mode="elevated">
        <Card.Content>
          <Text variant="headlineSmall" style={styles.name}>
            {employee?.name}
          </Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            {employee?.employeeId} • {employee?.email}
          </Text>
          <Text variant="bodyMedium" style={{ marginTop: 4 }}>
            {employee?.designation} — {employee?.department}
          </Text>
        </Card.Content>
      </Card>

      <Card style={styles.card} mode="elevated">
        <Card.Content>
          <Text variant="titleMedium" style={{ marginBottom: 12 }}>
            Contact Details
          </Text>
          <TextInput label="Phone" value={phone} onChangeText={setPhone} mode="outlined" style={styles.input} />
          <Divider style={styles.divider} />
          <Text variant="titleSmall" style={{ marginBottom: 8 }}>
            Emergency Contact
          </Text>
          <TextInput label="Name" value={emergencyName} onChangeText={setEmergencyName} mode="outlined" style={styles.input} />
          <TextInput label="Phone" value={emergencyPhone} onChangeText={setEmergencyPhone} mode="outlined" style={styles.input} />
          <TextInput label="Relation" value={emergencyRelation} onChangeText={setEmergencyRelation} mode="outlined" style={styles.input} />
          <Button mode="contained" onPress={handleSave} loading={saving} style={styles.btn}>
            Save Changes
          </Button>
        </Card.Content>
      </Card>

      <Button mode="outlined" textColor={theme.colors.error} onPress={handleLogout} style={styles.logoutBtn}>
        Logout
      </Button>

      <Snackbar visible={!!snackbar} onDismiss={() => setSnackbar('')}>{snackbar}</Snackbar>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  card: { marginBottom: 16, borderRadius: 12 },
  name: { fontWeight: '700' },
  input: { marginBottom: 10 },
  divider: { marginVertical: 12 },
  btn: { marginTop: 8, borderRadius: 10 },
  logoutBtn: { marginBottom: 32, borderRadius: 10 },
});
