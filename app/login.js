import { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Text, TextInput, Button, Snackbar } from 'react-native-paper';
import { router } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { ROLES } from '../constants/config';
import { adminTheme } from '../constants/adminTheme';
import { APP_NAME, APP_TAGLINE } from '../constants/branding';

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError('Please enter email and password');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const user = await login(email, password);
      if (!user?.role) {
        setError('Login failed. Invalid server response.');
        return;
      }
      if (user.role === ROLES.ADMIN) router.replace('/(admin)');
      else router.replace('/(employee)');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.brandBlock}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>AF</Text>
          </View>
          <Text style={styles.brand}>{APP_NAME}</Text>
          <Text style={styles.tagline}>{APP_TAGLINE}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Welcome back</Text>
          <Text style={styles.cardSub}>Sign in to your account</Text>

          <TextInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            mode="outlined"
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
            outlineColor={adminTheme.colors.border}
            activeOutlineColor={adminTheme.colors.primary}
          />
          <TextInput
            label="Password"
            value={password}
            onChangeText={setPassword}
            mode="outlined"
            secureTextEntry={!showPassword}
            right={<TextInput.Icon icon={showPassword ? 'eye-off' : 'eye'} onPress={() => setShowPassword(!showPassword)} />}
            style={styles.input}
            outlineColor={adminTheme.colors.border}
            activeOutlineColor={adminTheme.colors.primary}
          />

          <Button
            mode="contained"
            onPress={handleLogin}
            loading={loading}
            disabled={loading}
            buttonColor={adminTheme.colors.primary}
            style={styles.button}
            contentStyle={styles.buttonContent}
            labelStyle={styles.buttonLabel}
          >
            Sign In
          </Button>
        </View>

        <Text style={styles.footer}>{APP_NAME} · Super Admin · Employee · GPS</Text>
      </ScrollView>

      <Snackbar visible={!!error} onDismiss={() => setError('')} duration={4000} style={{ backgroundColor: adminTheme.colors.error }}>
        {error}
      </Snackbar>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 28 },
  brandBlock: { alignItems: 'center', marginBottom: 36 },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 22,
    backgroundColor: adminTheme.colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: adminTheme.colors.border,
  },
  logoText: { fontSize: 26, fontWeight: '800', color: adminTheme.colors.primary },
  brand: { fontSize: 24, fontWeight: '800', color: adminTheme.colors.text, letterSpacing: 0.5 },
  tagline: { color: adminTheme.colors.textMuted, marginTop: 4, fontSize: 14 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 28,
    borderWidth: 1,
    borderColor: adminTheme.colors.border,
    ...adminTheme.shadow,
  },
  cardTitle: { fontSize: 22, fontWeight: '700', color: adminTheme.colors.text },
  cardSub: { color: adminTheme.colors.textMuted, marginBottom: 24, marginTop: 4 },
  input: { marginBottom: 14, backgroundColor: '#FFFFFF' },
  button: { marginTop: 8, borderRadius: 12 },
  buttonContent: { paddingVertical: 8 },
  buttonLabel: { fontSize: 16, fontWeight: '700', letterSpacing: 0.3 },
  footer: { textAlign: 'center', marginTop: 28, color: adminTheme.colors.textMuted, fontSize: 12 },
});
