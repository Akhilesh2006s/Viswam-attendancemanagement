import React, { useState } from 'react';
import { View, StyleSheet, Image } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Button, Text, IconButton, useTheme } from 'react-native-paper';

export default function SelfieCamera({ onCapture, onCancel }) {
  const theme = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState('front');
  const cameraRef = React.useRef(null);
  const [capturing, setCapturing] = useState(false);

  if (!permission) {
    return <View style={styles.center}><Text>Requesting camera permission...</Text></View>;
  }

  if (!permission.granted) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <Text variant="titleMedium" style={styles.msg}>Camera access required</Text>
        <Text variant="bodyMedium" style={styles.msg}>
          A live selfie is required to mark attendance.
        </Text>
        <Button mode="contained" onPress={requestPermission} style={styles.btn}>
          Grant Permission
        </Button>
        <Button onPress={onCancel}>Cancel</Button>
      </View>
    );
  }

  const takePicture = async () => {
    if (!cameraRef.current || capturing) return;
    setCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.7,
        skipProcessing: false,
      });
      onCapture(photo);
    } catch (err) {
      console.error(err);
    } finally {
      setCapturing(false);
    }
  };

  return (
    <View style={styles.container}>
      <CameraView ref={cameraRef} style={styles.camera} facing={facing}>
        <View style={styles.overlay}>
          <View style={styles.topBar}>
            <IconButton icon="close" iconColor="#fff" onPress={onCancel} />
            <Text style={styles.hint}>Position your face in the frame</Text>
            <IconButton
              icon="camera-flip"
              iconColor="#fff"
              onPress={() => setFacing((f) => (f === 'front' ? 'back' : 'front'))}
            />
          </View>
          <View style={styles.faceGuide} />
          <View style={styles.bottomBar}>
            <Button
              mode="contained"
              loading={capturing}
              onPress={takePicture}
              style={styles.captureBtn}
              contentStyle={styles.captureContent}
            >
              Capture Selfie
            </Button>
          </View>
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  camera: { flex: 1 },
  overlay: {
    flex: 1,
    justifyContent: 'space-between',
    backgroundColor: 'transparent',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 48,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  hint: { color: '#fff', fontSize: 14 },
  faceGuide: {
    width: 220,
    height: 280,
    alignSelf: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.6)',
    borderRadius: 120,
  },
  bottomBar: {
    padding: 24,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
  },
  captureBtn: { width: '100%', borderRadius: 12 },
  captureContent: { paddingVertical: 8 },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  msg: { textAlign: 'center', marginBottom: 12 },
  btn: { marginBottom: 12 },
});
