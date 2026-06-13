import { useState, useEffect, useCallback } from 'react';
import { PermissionsAndroid, Platform } from 'react-native';

export const useCameraPermission = () => {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  const requestPermission = useCallback(async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Camera Permission',
            message: 'This app needs access to your camera to detect and measure objects.',
            buttonPositive: 'OK',
            buttonNegative: 'Cancel',
          }
        );
        setHasPermission(granted === PermissionsAndroid.RESULTS.GRANTED);
      } catch (err) {
        console.warn('Permission request error:', err);
        setHasPermission(false);
      }
    } else {
      // For iOS, permissions are typically handled by the OS when the camera component mounts.
      // We return true here to allow the component to render.
      setHasPermission(true);
    }
  }, []);

  useEffect(() => {
    const checkPermission = async () => {
      if (Platform.OS === 'android') {
        const isGranted = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.CAMERA);
        setHasPermission(isGranted);
      } else {
        // On iOS, we assume true and let the camera component handle the system prompt
        setHasPermission(true);
      }
    };
    checkPermission();
  }, []);

  return { hasPermission, requestPermission };
};

export default useCameraPermission;
