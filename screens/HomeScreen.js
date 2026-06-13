import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';

export default function HomeScreen({ navigation }) {
  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: () => navigation.replace('Login') }
    ]);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome! 👋</Text>
      <Text style={styles.subtitle}>You are logged in successfully</Text>

      <TouchableOpacity
        style={styles.measureButton}
        onPress={() => navigation.navigate('Detect')}
      >
        <Text style={styles.measureIcon}>👁️</Text>
        <Text style={styles.measureTitle}>Detect & Measure</Text>
        <Text style={styles.measureSubtitle}>AI Object Detection</Text>
      </TouchableOpacity>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>👁️ Computer Vision</Text>
        <Text style={styles.cardText}>Ready to detect objects</Text>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', justifyContent: 'center', alignItems: 'center', padding: 30 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#ffffff', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#a8a8b3', marginBottom: 30 },
  measureButton: { backgroundColor: '#e94560', padding: 25, borderRadius: 15, width: '100%', alignItems: 'center', marginBottom: 20 },
  measureIcon: { fontSize: 40, marginBottom: 8 },
  measureTitle: { color: '#fff', fontSize: 22, fontWeight: 'bold', marginBottom: 4 },
  measureSubtitle: { color: 'rgba(255,255,255,0.8)', fontSize: 14 },
  card: { backgroundColor: '#16213e', padding: 25, borderRadius: 15, width: '100%', marginBottom: 20, borderWidth: 1, borderColor: '#0f3460' },
  cardTitle: { fontSize: 22, fontWeight: 'bold', color: '#e94560', marginBottom: 8 },
  cardText: { fontSize: 14, color: '#a8a8b3' },
  logoutButton: { backgroundColor: 'transparent', borderWidth: 2, borderColor: '#e94560', padding: 15, borderRadius: 10, width: '100%', alignItems: 'center' },
  logoutText: { color: '#e94560', fontSize: 18, fontWeight: 'bold' },
});