import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function SplashScreen({ navigation }) {
  useEffect(() => {
    setTimeout(() => {
      navigation.replace('Login');
    }, 3000);
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>👁️</Text>
      <Text style={styles.title}>AbdullahApp</Text>
      <Text style={styles.subtitle}>Powered by Computer Vision</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', justifyContent: 'center', alignItems: 'center' },
  logo: { fontSize: 80, marginBottom: 20 },
  title: { fontSize: 36, fontWeight: 'bold', color: '#e94560', marginBottom: 10 },
  subtitle: { fontSize: 16, color: '#a8a8b3' },
});