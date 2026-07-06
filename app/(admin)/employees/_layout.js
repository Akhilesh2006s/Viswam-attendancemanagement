import { Stack } from 'expo-router';
import { adminTheme } from '../../../constants/adminTheme';

export default function EmployeesLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: adminTheme.colors.border },
        headerTintColor: adminTheme.colors.text,
        headerTitleStyle: { fontWeight: '700', color: adminTheme.colors.text },
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="create" options={{ title: 'Add Employee' }} />
      <Stack.Screen name="[id]" options={{ title: 'Edit Employee' }} />
    </Stack>
  );
}
