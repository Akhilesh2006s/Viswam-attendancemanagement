import { useCallback, useEffect, useState } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Text, FAB, Portal, Modal, TextInput, Button, Snackbar } from 'react-native-paper';
import { locationService } from '../../services';
import { getErrorMessage } from '../../services/api';
import { useRefresh } from '../../hooks/useRefresh';
import LoadingScreen from '../../components/LoadingScreen';
import EmptyState from '../../components/EmptyState';
import EditActions from '../../components/admin/EditActions';
import AdminHeader from '../../components/admin/AdminHeader';
import AdminCard from '../../components/admin/AdminCard';
import { adminTheme } from '../../constants/adminTheme';

export default function LocationsScreen() {
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', latitude: '', longitude: '', radiusMeters: '100', address: '' });
  const [submitting, setSubmitting] = useState(false);
  const [snackbar, setSnackbar] = useState('');

  const fetchLocations = useCallback(async () => {
    const { data } = await locationService.getAll();
    return data.data;
  }, []);

  const { data, loading, refreshing, load, refresh } = useRefresh(fetchLocations);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', latitude: '', longitude: '', radiusMeters: '100', address: '' });
    setModalVisible(true);
  };

  const openEdit = (loc) => {
    setEditing(loc);
    setForm({
      name: loc.name,
      latitude: String(loc.latitude),
      longitude: String(loc.longitude),
      radiusMeters: String(loc.radiusMeters),
      address: loc.address || '',
    });
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.latitude || !form.longitude) {
      setSnackbar('Name, latitude and longitude are required');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        name: form.name,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        radiusMeters: Number(form.radiusMeters) || 100,
        address: form.address,
      };
      if (editing) await locationService.update(editing._id, payload);
      else await locationService.create(payload);
      setModalVisible(false);
      setSnackbar(editing ? 'Location updated' : 'Location created');
      refresh();
    } catch (err) {
      setSnackbar(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await locationService.delete(id);
      setSnackbar('Location deactivated');
      refresh();
    } catch (err) {
      setSnackbar(getErrorMessage(err));
    }
  };

  if (loading && !data) return <LoadingScreen />;

  return (
    <View style={styles.container}>
      <AdminHeader title="Office Locations" subtitle="GPS geofence for attendance" icon="map-marker-radius" />

      <FlatList
        data={data || []}
        keyExtractor={(item) => item._id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        ListEmptyComponent={<EmptyState title="No locations" actionLabel="Add Location" onAction={openCreate} />}
        renderItem={({ item }) => (
          <AdminCard>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text variant="titleMedium" style={styles.name}>{item.name}</Text>
                <Text style={styles.meta}>{item.latitude}, {item.longitude}</Text>
                <Text style={styles.meta}>Radius {item.radiusMeters}m · {item.status}</Text>
                {item.address ? <Text style={styles.meta}>{item.address}</Text> : null}
              </View>
              <EditActions onEdit={() => openEdit(item)} onDelete={() => handleDelete(item._id)} />
            </View>
          </AdminCard>
        )}
        contentContainerStyle={styles.list}
      />

      <FAB icon="plus" style={styles.fab} color="#FFFFFF" onPress={openCreate} />

      <Portal>
        <Modal visible={modalVisible} onDismiss={() => setModalVisible(false)} contentContainerStyle={styles.modal}>
          <Text variant="titleLarge" style={styles.modalTitle}>{editing ? 'Edit Location' : 'Add Location'}</Text>
          {['name', 'latitude', 'longitude', 'radiusMeters', 'address'].map((field) => (
            <TextInput
              key={field}
              label={field.charAt(0).toUpperCase() + field.slice(1)}
              value={form[field]}
              onChangeText={(v) => setForm((f) => ({ ...f, [field]: v }))}
              mode="outlined"
              keyboardType={['latitude', 'longitude', 'radiusMeters'].includes(field) ? 'numeric' : 'default'}
              style={styles.input}
              outlineColor={adminTheme.colors.border}
            />
          ))}
          <Button mode="contained" onPress={handleSave} loading={submitting} buttonColor={adminTheme.colors.primary}>Save</Button>
        </Modal>
      </Portal>

      <Snackbar visible={!!snackbar} onDismiss={() => setSnackbar('')}>{snackbar}</Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: adminTheme.colors.screenBg },
  list: { paddingHorizontal: 20, paddingBottom: 80 },
  row: { flexDirection: 'row' },
  name: { fontWeight: '700', color: adminTheme.colors.text },
  meta: { color: adminTheme.colors.textMuted, fontSize: 12, marginTop: 2 },
  fab: { position: 'absolute', right: 20, bottom: 20, backgroundColor: adminTheme.colors.primary },
  modal: { margin: 20, padding: 24, borderRadius: 16, backgroundColor: '#FFFFFF' },
  modalTitle: { fontWeight: '700', marginBottom: 16 },
  input: { marginBottom: 10, backgroundColor: '#FFFFFF' },
});
