import { useCallback, useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, Dimensions } from 'react-native';
import { Text, ProgressBar } from 'react-native-paper';
import { router } from 'expo-router';
import { dashboardService } from '../../services';
import { useRefresh } from '../../hooks/useRefresh';
import StatCard from '../../components/StatCard';
import LoadingScreen from '../../components/LoadingScreen';
import AdminHeader from '../../components/admin/AdminHeader';
import AdminCard from '../../components/admin/AdminCard';
import { adminTheme } from '../../constants/adminTheme';

const chartWidth = Dimensions.get('window').width - 56;

const QUICK_LINKS = [
  { label: 'Manage Team', icon: 'account-group', route: '/(admin)/employees' },
  { label: 'Payroll', icon: 'cash-multiple', route: '/(admin)/payroll' },
  { label: 'Locations', icon: 'map-marker', route: '/(admin)/locations' },
  { label: 'Reports', icon: 'file-chart', route: '/(admin)/reports' },
];

export default function AdminDashboard() {
  const fetchData = useCallback(async () => {
    const { data } = await dashboardService.getAdmin();
    return data.data;
  }, []);

  const { data, loading, refreshing, load, refresh } = useRefresh(fetchData);

  useEffect(() => {
    load();
  }, [load]);

  if (loading && !data) return <LoadingScreen />;

  const today = data?.today || {};
  const trend = data?.monthlyTrend || [];
  const maxPresent = Math.max(...trend.map((t) => t.present), 1);

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
    >
      <AdminHeader
        title="Command Center"
        subtitle="Real-time workforce intelligence"
        icon="shield-crown"
      />

      <View style={styles.statsRow}>
        <StatCard title="Employees" value={data?.totalEmployees ?? 0} icon="account-group" color={adminTheme.colors.primary} />
        <StatCard title="Present" value={today.present ?? 0} icon="account-check" color={adminTheme.colors.success} />
      </View>
      <View style={styles.statsRow}>
        <StatCard title="Absent" value={today.absent ?? 0} icon="account-off" color={adminTheme.colors.error} />
        <StatCard title="Late" value={today.late ?? 0} icon="clock-alert" color={adminTheme.colors.warning} />
      </View>

      <AdminCard>
        <Text variant="titleMedium" style={styles.cardTitle}>Attendance Today</Text>
        <Text variant="displaySmall" style={{ color: adminTheme.colors.primary, marginVertical: 8 }}>
          {data?.attendancePercentage ?? 0}%
        </Text>
        <ProgressBar progress={(data?.attendancePercentage ?? 0) / 100} color={adminTheme.colors.primary} style={styles.progress} />
        <View style={styles.miniStats}>
          <Text style={styles.miniText}>Working: {today.workingNow ?? 0}</Text>
          <Text style={styles.miniText}>Checked out: {today.checkedOut ?? 0}</Text>
        </View>
      </AdminCard>

      <AdminCard>
        <Text variant="titleMedium" style={styles.cardTitle}>Pending Actions</Text>
        <View style={styles.pendingRow}>
          <Text style={styles.pendingLabel}>Leave requests</Text>
          <Text style={[styles.pendingVal, { color: adminTheme.colors.warning }]}>{data?.pendingLeaves ?? 0}</Text>
        </View>
        <View style={styles.pendingRow}>
          <Text style={styles.pendingLabel}>Payroll drafts</Text>
          <Text style={[styles.pendingVal, { color: adminTheme.colors.secondary }]}>{data?.pendingPayroll ?? 0}</Text>
        </View>
      </AdminCard>

      <Text variant="titleMedium" style={styles.sectionTitle}>Quick Access</Text>
      <View style={styles.quickGrid}>
        {QUICK_LINKS.map((link) => (
          <AdminCard key={link.route} onPress={() => router.push(link.route)} style={styles.quickCard}>
            <Text style={{ color: adminTheme.colors.primary, fontWeight: '600' }}>{link.label}</Text>
          </AdminCard>
        ))}
      </View>

      <AdminCard>
        <Text variant="titleMedium" style={styles.cardTitle}>14-Day Trend</Text>
        {trend.length === 0 ? (
          <Text style={{ color: adminTheme.colors.textMuted }}>No data yet</Text>
        ) : (
          trend.slice(-14).map((item) => (
            <View key={item.date} style={styles.barRow}>
              <Text style={styles.barLabel}>{item.date.slice(5)}</Text>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: (item.present / maxPresent) * (chartWidth - 80) }]} />
              </View>
              <Text style={styles.barVal}>{item.present}</Text>
            </View>
          ))
        )}
      </AdminCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: adminTheme.colors.screenBg },
  statsRow: { flexDirection: 'row', marginHorizontal: 14, marginBottom: 4 },
  cardTitle: { fontWeight: '700', color: adminTheme.colors.text, marginBottom: 4 },
  progress: { height: 6, borderRadius: 3, backgroundColor: adminTheme.colors.border },
  miniStats: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  miniText: { color: adminTheme.colors.textMuted, fontSize: 13 },
  pendingRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: adminTheme.colors.border },
  pendingLabel: { color: adminTheme.colors.text },
  pendingVal: { fontWeight: '700', fontSize: 18 },
  sectionTitle: { marginHorizontal: 20, marginTop: 8, marginBottom: 8, fontWeight: '700', color: adminTheme.colors.text },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 14, gap: 0 },
  quickCard: { width: '47%', marginHorizontal: '1.5%' },
  barRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  barLabel: { width: 44, color: adminTheme.colors.textMuted, fontSize: 12 },
  barTrack: { flex: 1, height: 6, backgroundColor: adminTheme.colors.border, borderRadius: 3, marginHorizontal: 8, overflow: 'hidden' },
  barFill: { height: '100%', backgroundColor: adminTheme.colors.primary, borderRadius: 3 },
  barVal: { color: adminTheme.colors.text, fontSize: 12, fontWeight: '600' },
});
