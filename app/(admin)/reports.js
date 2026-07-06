import { useState } from 'react';
import { View, StyleSheet, ScrollView, Share } from 'react-native';
import { Text, Button, TextInput, SegmentedButtons, Snackbar } from 'react-native-paper';
import * as FileSystem from 'expo-file-system';
import { API_BASE_URL } from '../../constants/config';
import { storage } from '../../utils/storage';
import { getErrorMessage } from '../../services/api';
import AdminHeader from '../../components/admin/AdminHeader';
import AdminCard from '../../components/admin/AdminCard';
import { adminTheme } from '../../constants/adminTheme';

export default function ReportsScreen() {
  const [format, setFormat] = useState('csv');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState('');

  const handleExport = async () => {
    setLoading(true);
    try {
      const token = await storage.getAccessToken();
      const params = new URLSearchParams({ format });
      if (from) params.append('from', from);
      if (to) params.append('to', to);

      const ext = format === 'excel' ? 'xlsx' : 'csv';
      const filename = `attendance-report-${Date.now()}.${ext}`;
      const fileUri = `${FileSystem.documentDirectory}${filename}`;
      const url = `${API_BASE_URL}/reports/attendance?${params.toString()}`;

      const result = await FileSystem.downloadAsync(url, fileUri, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (result.status !== 200) {
        throw new Error('Export failed. Check date range and try again.');
      }

      await Share.share({
        url: result.uri,
        title: `Attendance Report (${format.toUpperCase()})`,
      });
      setSnackbar('Report exported successfully');
    } catch (err) {
      setSnackbar(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <AdminHeader title="Reports" subtitle="Export attendance data" icon="file-chart-outline" />

      <AdminCard>
        <Text style={styles.section}>Export Format</Text>
        <SegmentedButtons
          value={format}
          onValueChange={setFormat}
          buttons={[
            { value: 'csv', label: 'CSV' },
            { value: 'excel', label: 'Excel' },
          ]}
        />
        <TextInput label="From (YYYY-MM-DD)" value={from} onChangeText={setFrom} mode="outlined" style={styles.input} outlineColor={adminTheme.colors.border} />
        <TextInput label="To (YYYY-MM-DD)" value={to} onChangeText={setTo} mode="outlined" style={styles.input} outlineColor={adminTheme.colors.border} />
        <Button mode="contained" icon="download" onPress={handleExport} loading={loading} buttonColor={adminTheme.colors.primary} style={styles.btn}>
          Export Report
        </Button>
      </AdminCard>

      <AdminCard>
        <Text style={styles.section}>Available</Text>
        <Text style={styles.meta}>• Daily / weekly / monthly via date range</Text>
        <Text style={styles.meta}>• Share exported CSV or Excel files</Text>
      </AdminCard>

      <Snackbar visible={!!snackbar} onDismiss={() => setSnackbar('')}>{snackbar}</Snackbar>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: adminTheme.colors.screenBg },
  section: { fontWeight: '700', color: adminTheme.colors.text, marginBottom: 12 },
  meta: { color: adminTheme.colors.textMuted, fontSize: 13, marginTop: 4 },
  input: { marginTop: 12, backgroundColor: '#FFFFFF' },
  btn: { marginTop: 16, borderRadius: 10 },
});
