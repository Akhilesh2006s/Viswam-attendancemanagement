import { useCallback, useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Text, Card, Button, useTheme } from 'react-native-paper';
import { router } from 'expo-router';
import { dashboardService } from '../../services';
import { useRefresh } from '../../hooks/useRefresh';
import { useAuth } from '../../context/AuthContext';
import LoadingScreen from '../../components/LoadingScreen';
import { StatusChip } from '../../components/StatusChip';
import { formatTime, formatHours, formatCurrency } from '../../utils/formatters';

export default function EmployeeDashboard() {
  const theme = useTheme();
  const { user } = useAuth();

  const fetchData = useCallback(async () => {
    const { data } = await dashboardService.getEmployee();
    return data.data;
  }, []);

  const { data, loading, refreshing, load, refresh } = useRefresh(fetchData);

  useEffect(() => {
    load();
  }, [load]);

  if (loading && !data) return <LoadingScreen />;

  const today = data?.todayStatus || {};
  const employee = user?.employee;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
    >
      <Text variant="headlineSmall" style={styles.greeting}>
        Hello, {employee?.name?.split(' ')[0] || 'there'} 👋
      </Text>
      <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant, marginBottom: 20 }}>
        {employee?.designation || 'Employee'} • {employee?.department || '—'}
      </Text>

      <Card style={styles.card} mode="elevated">
        <Card.Content>
          <View style={styles.cardHeader}>
            <Text variant="titleMedium">Today&apos;s Attendance</Text>
            {today.status && today.status !== 'not_checked_in' ? (
              <StatusChip status={today.status} />
            ) : null}
          </View>

          <View style={styles.timeRow}>
            <View style={styles.timeBlock}>
              <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                Check In
              </Text>
              <Text variant="titleLarge">{formatTime(today.checkInTime)}</Text>
            </View>
            <View style={styles.timeBlock}>
              <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                Check Out
              </Text>
              <Text variant="titleLarge">{formatTime(today.checkOutTime)}</Text>
            </View>
            <View style={styles.timeBlock}>
              <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                Hours
              </Text>
              <Text variant="titleLarge">{formatHours(today.workingHours)}</Text>
            </View>
          </View>

          <Button
            mode="contained"
            icon="camera-account"
            onPress={() => router.push('/(employee)/mark-attendance')}
            style={styles.markBtn}
          >
            Mark Attendance
          </Button>
        </Card.Content>
      </Card>

      <View style={styles.statsRow}>
        <Card style={[styles.miniCard, { backgroundColor: theme.colors.primaryContainer }]} mode="contained">
          <Card.Content>
            <Text variant="labelMedium">Attendance %</Text>
            <Text variant="headlineSmall" style={{ color: theme.colors.primary }}>
              {data?.attendancePercentage ?? 0}%
            </Text>
          </Card.Content>
        </Card>
        <Card style={[styles.miniCard, { backgroundColor: theme.colors.secondaryContainer }]} mode="contained">
          <Card.Content>
            <Text variant="labelMedium">Pending Leaves</Text>
            <Text variant="headlineSmall" style={{ color: theme.colors.secondary }}>
              {data?.pendingLeaves ?? 0}
            </Text>
          </Card.Content>
        </Card>
      </View>

      <Card style={styles.card} mode="elevated">
        <Card.Content>
          <Text variant="titleMedium" style={{ marginBottom: 12 }}>
            Leave Balance
          </Text>
          {data?.leaveBalance ? (
            Object.entries(data.leaveBalance).map(([type, days]) => (
              <View key={type} style={styles.balanceRow}>
                <Text style={{ textTransform: 'capitalize' }}>{type}</Text>
                <Text variant="titleMedium">{days} days</Text>
              </View>
            ))
          ) : (
            <Text style={{ color: theme.colors.onSurfaceVariant }}>No balance data</Text>
          )}
        </Card.Content>
      </Card>

      {data?.salarySummary ? (
        <Card style={styles.card} mode="elevated">
          <Card.Content>
            <Text variant="titleMedium">Latest Payslip</Text>
            <Text variant="bodyMedium" style={{ marginTop: 4, color: theme.colors.onSurfaceVariant }}>
              {data.salarySummary.month}/{data.salarySummary.year}
            </Text>
            <Text variant="headlineSmall" style={{ color: theme.colors.success, marginTop: 8 }}>
              {formatCurrency(data.salarySummary.netSalary)}
            </Text>
          </Card.Content>
        </Card>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  greeting: { fontWeight: '700' },
  card: { marginBottom: 16, borderRadius: 12 },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  timeBlock: { alignItems: 'center', flex: 1 },
  markBtn: { borderRadius: 10 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  miniCard: { flex: 1, borderRadius: 12 },
  balanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#ddd',
  },
});
