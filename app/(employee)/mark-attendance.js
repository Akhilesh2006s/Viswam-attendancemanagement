import { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, Image, ScrollView } from 'react-native';
import { Text, Button, Card, ActivityIndicator, Snackbar, useTheme } from 'react-native-paper';
import { attendanceService } from '../../services';
import { getErrorMessage } from '../../services/api';
import { useLocation } from '../../hooks/useLocation';
import { getDeviceInfo } from '../../hooks/useRefresh';
import SelfieCamera from '../../components/SelfieCamera';
import LoadingScreen from '../../components/LoadingScreen';
import { StatusChip } from '../../components/StatusChip';
import { formatTime, formatHours } from '../../utils/formatters';
import { UPLOAD_BASE_URL } from '../../constants/config';

export default function MarkAttendanceScreen() {
  const theme = useTheme();
  const { getCurrentLocation, loading: gpsLoading } = useLocation();
  const [today, setToday] = useState(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState('status'); // status | camera-checkin | camera-checkout
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [snackbar, setSnackbar] = useState('');

  const loadToday = useCallback(async () => {
    try {
      const { data } = await attendanceService.getToday();
      setToday(data.data);
    } catch (err) {
      setSnackbar(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadToday();
  }, [loadToday]);

  const buildFormData = async (photo, type) => {
    const loc = await getCurrentLocation();
    const formData = new FormData();
    formData.append('photo', {
      uri: photo.uri,
      type: 'image/jpeg',
      name: `${type}-${Date.now()}.jpg`,
    });
    formData.append('latitude', String(loc.latitude));
    formData.append('longitude', String(loc.longitude));
    formData.append('gpsAccuracy', String(loc.gpsAccuracy || 0));
    formData.append('deviceInfo', JSON.stringify(getDeviceInfo()));
    return formData;
  };

  const handleCheckInCapture = async (photo) => {
    setStep('status');
    setSubmitting(true);
    setMessage('Verifying GPS and submitting check-in...');
    try {
      const formData = await buildFormData(photo, 'checkin');
      await attendanceService.checkIn(formData);
      setSnackbar('Check-in successful!');
      await loadToday();
    } catch (err) {
      setSnackbar(getErrorMessage(err));
    } finally {
      setSubmitting(false);
      setMessage('');
    }
  };

  const handleCheckOutCapture = async (photo) => {
    setStep('status');
    setSubmitting(true);
    setMessage('Verifying GPS and submitting check-out...');
    try {
      const formData = await buildFormData(photo, 'checkout');
      await attendanceService.checkOut(formData);
      setSnackbar('Check-out successful!');
      await loadToday();
    } catch (err) {
      setSnackbar(getErrorMessage(err));
    } finally {
      setSubmitting(false);
      setMessage('');
    }
  };

  if (loading) return <LoadingScreen message="Loading attendance status..." />;

  if (step === 'camera-checkin') {
    return (
      <SelfieCamera
        onCapture={handleCheckInCapture}
        onCancel={() => setStep('status')}
      />
    );
  }

  if (step === 'camera-checkout') {
    return (
      <SelfieCamera
        onCapture={handleCheckOutCapture}
        onCancel={() => setStep('status')}
      />
    );
  }

  const hasCheckedIn = today?.checkIn?.time;
  const hasCheckedOut = today?.checkOut?.time;

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Card style={styles.card} mode="elevated">
        <Card.Content>
          <Text variant="titleLarge" style={styles.title}>
            Mark Attendance
          </Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant, marginBottom: 16 }}>
            GPS verification + live selfie required
          </Text>

          {today?.status ? <StatusChip status={today.status} /> : null}

          <View style={styles.infoBlock}>
            <Text variant="labelLarge">Check In</Text>
            <Text variant="bodyLarge">{formatTime(today?.checkIn?.time)}</Text>
            {today?.checkIn?.photo ? (
              <Image
                source={{ uri: `${UPLOAD_BASE_URL}${today.checkIn.photo}` }}
                style={styles.thumb}
              />
            ) : null}
          </View>

          <View style={styles.infoBlock}>
            <Text variant="labelLarge">Check Out</Text>
            <Text variant="bodyLarge">{formatTime(today?.checkOut?.time)}</Text>
            {today?.checkOut?.photo ? (
              <Image
                source={{ uri: `${UPLOAD_BASE_URL}${today.checkOut.photo}` }}
                style={styles.thumb}
              />
            ) : null}
          </View>

          {today?.workingHours ? (
            <Text variant="titleMedium" style={{ marginTop: 8 }}>
              Working Hours: {formatHours(today.workingHours)}
            </Text>
          ) : null}
        </Card.Content>
      </Card>

      {submitting ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" />
          <Text style={{ marginTop: 12 }}>{message}</Text>
        </View>
      ) : (
        <View style={styles.actions}>
          {!hasCheckedIn ? (
            <Button
              mode="contained"
              icon="login"
              onPress={() => setStep('camera-checkin')}
              loading={gpsLoading}
              style={styles.btn}
            >
              Check In
            </Button>
          ) : null}

          {hasCheckedIn && !hasCheckedOut ? (
            <Button
              mode="contained"
              icon="logout"
              onPress={() => setStep('camera-checkout')}
              loading={gpsLoading}
              style={styles.btn}
              buttonColor={theme.colors.secondary}
            >
              Check Out
            </Button>
          ) : null}

          {hasCheckedIn && hasCheckedOut ? (
            <Text style={[styles.doneText, { color: theme.colors.success }]}>
              ✓ Attendance completed for today
            </Text>
          ) : null}
        </View>
      )}

      <Snackbar visible={!!snackbar} onDismiss={() => setSnackbar('')} duration={5000}>
        {snackbar}
      </Snackbar>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  card: { borderRadius: 12, marginBottom: 16 },
  title: { fontWeight: '700', marginBottom: 4 },
  infoBlock: { marginTop: 16 },
  thumb: { width: 80, height: 80, borderRadius: 8, marginTop: 8 },
  actions: { padding: 8 },
  btn: { marginBottom: 12, borderRadius: 10 },
  loadingBox: { alignItems: 'center', padding: 32 },
  doneText: { textAlign: 'center', fontSize: 16, fontWeight: '600', padding: 16 },
});
