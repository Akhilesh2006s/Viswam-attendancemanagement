import { useCallback, useEffect, useState } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Text, FAB } from 'react-native-paper';
import { router } from 'expo-router';
import { employeeService } from '../../../services';
import { useRefresh } from '../../../hooks/useRefresh';
import LoadingScreen from '../../../components/LoadingScreen';
import EmptyState from '../../../components/EmptyState';
import SearchHeader from '../../../components/SearchHeader';
import EditActions from '../../../components/admin/EditActions';
import AdminHeader from '../../../components/admin/AdminHeader';
import AdminCard from '../../../components/admin/AdminCard';
import { adminTheme } from '../../../constants/adminTheme';

export default function EmployeesListScreen() {
  const [search, setSearch] = useState('');

  const fetchEmployees = useCallback(async () => {
    const { data } = await employeeService.getAll({ search: search || undefined, limit: 50 });
    return data.data;
  }, [search]);

  const { data, loading, refreshing, load, refresh } = useRefresh(fetchEmployees);

  useEffect(() => {
    const timer = setTimeout(() => load(), search ? 400 : 0);
    return () => clearTimeout(timer);
  }, [load, search]);

  if (loading && !data) return <LoadingScreen />;

  return (
    <View style={styles.container}>
      <AdminHeader title="Team" subtitle="Create, edit & manage employees" icon="account-group" />
      <SearchHeader value={search} onChangeText={setSearch} placeholder="Search by name, ID, email..." />

      <FlatList
        data={data || []}
        keyExtractor={(item) => item._id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        ListEmptyComponent={<EmptyState title="No employees" actionLabel="Add Employee" onAction={() => router.push('/(admin)/employees/create')} />}
        renderItem={({ item }) => (
          <AdminCard onPress={() => router.push(`/(admin)/employees/${item._id}`)}>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text variant="titleMedium" style={styles.name}>{item.name}</Text>
                <Text style={styles.meta}>{item.employeeId} · {item.department || '—'}</Text>
                <Text style={styles.meta}>{item.designation}</Text>
              </View>
              <View style={styles.right}>
                <Text style={[styles.status, { color: item.status === 'active' ? adminTheme.colors.success : adminTheme.colors.error }]}>
                  {item.status}
                </Text>
                <EditActions onEdit={() => router.push(`/(admin)/employees/${item._id}`)} />
              </View>
            </View>
          </AdminCard>
        )}
        contentContainerStyle={styles.list}
      />

      <FAB icon="plus" style={styles.fab} color="#FFFFFF" onPress={() => router.push('/(admin)/employees/create')} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: adminTheme.colors.screenBg },
  list: { paddingHorizontal: 20, paddingBottom: 80 },
  row: { flexDirection: 'row', alignItems: 'center' },
  name: { fontWeight: '700', color: adminTheme.colors.text },
  meta: { color: adminTheme.colors.textMuted, fontSize: 12, marginTop: 2 },
  right: { alignItems: 'flex-end' },
  status: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', marginBottom: 4 },
  fab: { position: 'absolute', right: 20, bottom: 20, backgroundColor: adminTheme.colors.primary },
});
