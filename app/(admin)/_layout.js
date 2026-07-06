import { Tabs } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { Redirect } from 'expo-router';
import LoadingScreen from '../../components/LoadingScreen';
import { ROLES } from '../../constants/config';
import { adminTheme } from '../../constants/adminTheme';
import { APP_NAME } from '../../constants/branding';

export default function AdminLayout() {
  const { user, loading } = useAuth();

  if (loading) return <LoadingScreen />;
  if (!user) return <Redirect href="/login" />;
  if (user.role !== ROLES.ADMIN) return <Redirect href="/(employee)" />;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: adminTheme.colors.tabActive,
        tabBarInactiveTintColor: adminTheme.colors.tabInactive,
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: adminTheme.colors.border,
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        headerStyle: {
          backgroundColor: '#FFFFFF',
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: adminTheme.colors.border,
        },
        headerTintColor: adminTheme.colors.text,
        headerTitleStyle: { fontWeight: '700', color: adminTheme.colors.text },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          headerTitle: APP_NAME,
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="view-dashboard-outline" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="employees"
        options={{
          title: 'Team',
          headerShown: false,
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="account-group-outline" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="attendance"
        options={{
          title: 'Attendance',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="calendar-check-outline" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="leave"
        options={{
          title: 'Leave',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="calendar-remove-outline" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: 'More',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="tune-variant" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen name="payroll" options={{ href: null, title: 'Payroll' }} />
      <Tabs.Screen name="locations" options={{ href: null, title: 'Locations' }} />
      <Tabs.Screen name="reports" options={{ href: null, title: 'Reports' }} />
      <Tabs.Screen name="settings" options={{ href: null, title: 'Settings' }} />
    </Tabs>
  );
}
