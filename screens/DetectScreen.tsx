import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  Image,
  Alert,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { RNCamera } from 'react-native-camera';
import Svg, { Rect, G, Text as SvgText } from 'react-native-svg';
import { useCameraPermission } from '../hooks/useCameraPermission';
import { ROBOFLOW_CONFIG } from '../config';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface Detection {
  x: number;
  y: number;
  width: number;
  height: number;
  class: string;
  confidence: number;
}

export default function DetectScreen({ navigation }: any) {
  const { hasPermission, requestPermission } = useCameraPermission();
  const cameraRef = useRef<RNCamera>(null);
  
  const [capturedPhoto, setCapturedPhoto] = useState<{ uri: string; base64?: string } | null>(null);
  const [detections, setDetections] = useState<Detection[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [imageDimensions, setImageDimensions] = useState({ width: 0, height: 0 });

  const handleCapture = async () => {
    if (!cameraRef.current) return;
    
    try {
      const options = { 
        quality: 0.7, 
        base64: true, 
        pauseAfterCapture: true,
        fixOrientation: true,
      };
      const data = await cameraRef.current.takePictureAsync(options);
      setCapturedPhoto({ uri: data.uri, base64: data.base64 });
      
      if (data.base64) {
        analyzeImage(data.base64);
      }
    } catch (err) {
      console.error('Capture error:', err);
      Alert.alert('Error', 'Failed to capture photo. Please try again.');
    }
  };

  const analyzeImage = async (base64: string) => {
    setIsAnalyzing(true);
    try {
      const response = await fetch(
        `https://detect.roboflow.com/${ROBOFLOW_CONFIG.MODEL_ID}/${ROBOFLOW_CONFIG.VERSION}?api_key=${ROBOFLOW_CONFIG.API_KEY}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: base64,
        }
      );

      const result = await response.json();
      
      if (result.predictions && result.predictions.length > 0) {
        setDetections(result.predictions);
        setImageDimensions({ 
          width: result.image.width, 
          height: result.image.height 
        });
      } else {
        setDetections([]);
        Alert.alert('No Objects Found', 'Try moving closer or improving the lighting.');
      }
    } catch (err) {
      console.error('Roboflow error:', err);
      Alert.alert('Analysis Failed', 'Could not connect to AI server. Check your internet.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setCapturedPhoto(null);
    setDetections([]);
    setIsAnalyzing(false);
    if (cameraRef.current) {
      cameraRef.current.resumePreview();
    }
  };

  const calculateSize = (det: Detection) => {
    // Heuristic estimation for Galaxy A07 (non-AR)
    // Assuming object is roughly 40-60cm away
    const relWidth = det.width / imageDimensions.width;
    const relHeight = det.height / imageDimensions.height;
    
    // Constant factor based on typical field of view at 50cm
    const factor = 42.0; 
    const wCm = relWidth * factor;
    const hCm = relHeight * factor;
    
    return `${wCm.toFixed(1)} x ${hCm.toFixed(1)} cm`;
  };

  if (hasPermission === null) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#e94560" />
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <Text style={styles.errorText}>Camera access is required for detection.</Text>
        <TouchableOpacity style={styles.primaryBtn} onPress={requestPermission}>
          <Text style={styles.btnText}>Enable Camera</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.btnText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {!capturedPhoto ? (
        <RNCamera
          ref={cameraRef}
          style={styles.preview}
          type={RNCamera.Constants.Type.back}
          captureAudio={false}
          androidCameraPermissionOptions={{
            title: 'Camera Permission',
            message: 'Allow app to use camera',
            buttonPositive: 'OK',
            buttonNegative: 'Cancel',
          }}
        />
      ) : (
        <View style={styles.preview}>
          {/* 
            Fix: Changed resizeMode to 'cover' to ensure the image fills the entire container.
            Combined with Svg's preserveAspectRatio="xMidYMid slice", this ensures 
            perfect alignment between the image and the detection bounding boxes.
          */}
          <Image 
            source={{ uri: capturedPhoto.uri }} 
            style={styles.capturedImage}
            resizeMode="cover"
          />
          {detections.length > 0 && (
            <Svg 
              style={StyleSheet.absoluteFill} 
              viewBox={`0 0 ${imageDimensions.width} ${imageDimensions.height}`}
              preserveAspectRatio="xMidYMid slice"
            >
              {detections.map((det, i) => (
                <G key={i}>
                  <Rect
                    x={det.x - det.width / 2}
                    y={det.y - det.height / 2}
                    width={det.width}
                    height={det.height}
                    stroke="#e94560"
                    strokeWidth="4"
                    fill="rgba(233, 69, 96, 0.15)"
                  />
                  <SvgText
                    x={det.x - det.width / 2}
                    y={det.y - det.height / 2 - 10}
                    fill="#e94560"
                    fontSize="24"
                    fontWeight="bold"
                  >
                    {det.class.toUpperCase()}
                  </SvgText>
                  <SvgText
                    x={det.x - det.width / 2}
                    y={det.y + det.height / 2 + 25}
                    fill="#ffffff"
                    fontSize="18"
                  >
                    {calculateSize(det)}
                  </SvgText>
                </G>
              ))}
            </Svg>
          )}
        </View>
      )}

      <SafeAreaView style={styles.uiLayer}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.backText}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>AI Object Detector</Text>
          <View style={{ width: 40 }} />
        </View>

        {isAnalyzing && (
          <View style={styles.analysisOverlay}>
            <ActivityIndicator size="large" color="#e94560" />
            <Text style={styles.analysisText}>Processing Image...</Text>
          </View>
        )}

        <View style={styles.controls}>
          {!capturedPhoto ? (
            <TouchableOpacity style={styles.captureBtn} onPress={handleCapture}>
              <View style={styles.captureBtnInner} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
              <Text style={styles.resetBtnText}>NEW SCAN</Text>
            </TouchableOpacity>
          )}
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: '#fff',
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 30,
  },
  preview: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  capturedImage: {
    width: '100%',
    height: '100%',
  },
  uiLayer: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backText: {
    color: '#fff',
    fontSize: 20,
  },
  analysisOverlay: {
    backgroundColor: 'rgba(26, 26, 46, 0.8)',
    padding: 25,
    borderRadius: 15,
    alignItems: 'center',
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: '#e94560',
  },
  analysisText: {
    color: '#fff',
    marginTop: 15,
    fontWeight: '600',
  },
  controls: {
    paddingBottom: 40,
    alignItems: 'center',
  },
  captureBtn: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(233, 69, 96, 0.2)',
  },
  captureBtnInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#e94560',
  },
  resetBtn: {
    backgroundColor: '#e94560',
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 30,
    elevation: 8,
    shadowColor: '#e94560',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
  },
  resetBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    letterSpacing: 1,
  },
  primaryBtn: {
    backgroundColor: '#e94560',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 10,
    marginBottom: 15,
  },
  secondaryBtn: {
    paddingHorizontal: 30,
    paddingVertical: 12,
  },
  btnText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
