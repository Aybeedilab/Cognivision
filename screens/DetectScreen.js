import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Image, ActivityIndicator } from 'react-native';
import { RNCamera } from 'react-native-camera';

const ROBOFLOW_API_KEY = 'OP7zqoeTRX9cduFeZlqR';
const MODEL_ID = 'bottle-zbrfk';
const VERSION = '6';

export default function DetectScreen({ navigation }) {
  const cameraRef = useRef(null);
  const [photo, setPhoto] = useState(null);
  const [detections, setDetections] = useState([]);
  const [loading, setLoading] = useState(false);

  const takePicture = async () => {
    if (!cameraRef.current) return;
    setLoading(true);
    try {
      const data = await cameraRef.current.takePictureAsync({ base64: true, quality: 0.5 });
      setPhoto(data.uri);
      await detectObjects(data.base64);
    } catch (e) {
      Alert.alert('Error', 'Failed to capture image');
      setLoading(false);
    }
  };

  const detectObjects = async (base64) => {
    try {
      const response = await fetch(
        `https://serverless.roboflow.com/${MODEL_ID}/${VERSION}?api_key=${ROBOFLOW_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: base64,
        }
      );
      const result = await response.json();
      setDetections(result.predictions || []);
    } catch (e) {
      Alert.alert('Detection failed', 'Could not reach Roboflow API');
    }
    setLoading(false);
  };

  const reset = () => {
    setPhoto(null);
    setDetections([]);
  };

  if (photo) {
    return (
      <View style={styles.container}>
        <View style={styles.imageContainer}>
          <Image source={{ uri: photo }} style={styles.preview} />
          {detections.map((d, i) => (
            <View
              key={i}
              style={{
                position: 'absolute',
                left: d.x - d.width / 2,
                top: d.y - d.height / 2,
                width: d.width,
                height: d.height,
                borderWidth: 2,
                borderColor: '#e94560',
              }}
            >
              <Text style={styles.label}>{d.class}</Text>
            </View>
          ))}
        </View>

        <View style={styles.resultBox}>
          <Text style={styles.resultTitle}>
            {detections.length > 0
              ? `Detected ${detections.length} object${detections.length > 1 ? 's' : ''}`
              : 'No objects detected'}
          </Text>
          {detections.map((d, i) => (
            <Text key={i} style={styles.resultText}>
              📦 {d.class} — {Math.round(d.width)}px × {Math.round(d.height)}px
            </Text>
          ))}
          <TouchableOpacity style={styles.button} onPress={reset}>
            <Text style={styles.buttonText}>🔄 Detect Again</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.backText}>← Back to Home</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <RNCamera
        ref={cameraRef}
        style={styles.camera}
        type={RNCamera.Constants.Type.back}
        captureAudio={false}
        androidCameraPermissionOptions={{
          title: 'Camera Permission',
          message: 'App needs access to camera for object detection',
          buttonPositive: 'OK',
          buttonNegative: 'Cancel',
        }}
      />
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.instruction}>👁️ Point at an object</Text>
      </View>
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.captureBtn} onPress={takePicture} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.captureText}>📸 Detect</Text>}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  camera: { flex: 1 },
  imageContainer: { flex: 1, position: 'relative' },
  preview: { width: '100%', height: '100%', resizeMode: 'contain' },
  topBar: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.6)', padding: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  instruction: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  bottomBar: { position: 'absolute', bottom: 30, left: 0, right: 0, alignItems: 'center' },
  captureBtn: { backgroundColor: '#e94560', padding: 20, borderRadius: 50, width: 200, alignItems: 'center' },
  captureText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  resultBox: { backgroundColor: '#1a1a2e', padding: 20, borderTopWidth: 1, borderColor: '#e94560' },
  resultTitle: { color: '#e94560', fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
  resultText: { color: '#a8a8b3', fontSize: 14, marginBottom: 5 },
  label: { color: '#fff', backgroundColor: '#e94560', padding: 4, fontSize: 12 },
  button: { backgroundColor: '#e94560', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 15 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  backBtn: { padding: 10, alignItems: 'center', marginTop: 5 },
  backText: { color: '#e94560', fontSize: 16 },
});