import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, List } from 'react-native-paper';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AdminHeader from '../../components/admin/AdminHeader';
import AdminCard from '../../components/admin/AdminCard';
import { adminTheme } from '../../constants/adminTheme';

const MENU_ITEMS = [
  { title: 'Payroll', description: 'Generate & edit payslips', icon: 'cash-multiple', route: '/(admin)/payroll', color: '#059669' },
  { title: 'Locations', description: 'Office GPS geofence settings', icon: 'map-marker-radius', route: '/(admin)/locations', color: '#1E3A8A' },
  { title: 'Reports', description: 'Export CSV & Excel reports', icon: 'file-chart-outline', route: '/(admin)/reports', color: '#6366F1' },
  { title: 'Settings', description: 'Preferences & account', icon: 'cog-outline', route: '/(admin)/settings', color: '#64748B' },
];

export default function AdminMoreScreen() {
  return (
    <ScrollView style={styles.container}>
      <AdminHeader title="More Tools" subtitle="Payroll, locations, reports & settings" icon="tune-variant" />

      {MENU_ITEMS.map((item) => (
        <AdminCard key={item.route} onPress={() => router.push(item.route)}>
          <View style={styles.row}>
            <View style={[styles.iconWrap, { backgroundColor: `${item.color}15` }]}>
              <MaterialCommunityIcons name={item.icon} size={24} color={item.color} />
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="titleMedium" style={styles.title}>{item.title}</Text>
              <Text style={styles.desc}>{item.description}</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={22} color={adminTheme.colors.textMuted} />
          </View>
        </AdminCard>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: adminTheme.colors.screenBg },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  iconWrap: { width: 48, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  title: { fontWeight: '700', color: adminTheme.colors.text },
  desc: { color: adminTheme.colors.textMuted, fontSize: 12, marginTop: 2 },
});
