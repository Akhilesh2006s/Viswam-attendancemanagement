import { StyleSheet, ScrollView } from 'react-native';
import { Text, Button, Switch, List, Divider } from 'react-native-paper';
import { router } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { useAppTheme } from '../../context/ThemeContext';
import { API_BASE_URL } from '../../constants/config';
import AdminHeader from '../../components/admin/AdminHeader';
import AdminCard from '../../components/admin/AdminCard';
import { adminTheme } from '../../constants/adminTheme';
import { APP_NAME, APP_VERSION } from '../../constants/branding';

export default function SettingsScreen() {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useAppTheme();

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  return (
    <ScrollView style={styles.container}>
      <AdminHeader title="Settings" subtitle="Super admin preferences" icon="cog-outline" />

      <AdminCard>
        <Text style={styles.section}>Account</Text>
        <List.Item
          title={user?.email}
          description={`Role: Super ${user?.role}`}
          left={(props) => <List.Icon {...props} icon="shield-crown" color={adminTheme.colors.primary} />}
          titleStyle={{ color: adminTheme.colors.text, fontWeight: '600' }}
        />
      </AdminCard>

      <AdminCard>
        <Text style={styles.section}>Appearance</Text>
        <List.Item
          title="Dark Mode"
          description={isDark ? 'On' : 'Off (recommended: light)'}
          left={(props) => <List.Icon {...props} icon="theme-light-dark" />}
          right={() => <Switch value={isDark} onValueChange={toggleTheme} />}
        />
      </AdminCard>

      <AdminCard>
        <Text style={styles.section}>API</Text>
        <Text style={styles.meta}>Backend: {API_BASE_URL}</Text>
        <Text style={styles.meta}>Update app.json → extra.apiUrl for your network</Text>
      </AdminCard>

      <AdminCard>
        <Text style={styles.section}>About</Text>
        <Text style={styles.meta}>{APP_NAME} v{APP_VERSION}</Text>
      </AdminCard>

      <Button mode="outlined" textColor={adminTheme.colors.error} onPress={handleLogout} style={styles.logoutBtn}>
        Logout
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: adminTheme.colors.screenBg },
  section: { fontWeight: '700', color: adminTheme.colors.text, marginBottom: 8 },
  meta: { color: adminTheme.colors.textMuted, fontSize: 13, marginTop: 4 },
  logoutBtn: { margin: 20, marginBottom: 40, borderRadius: 10, borderColor: adminTheme.colors.error },
});
