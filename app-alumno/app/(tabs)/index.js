import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, StatusBar, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// --- CONFIGURACIÓN DE ESTILO FUTURISTA ---
const THEME = {
  background: '#121212',
  cardBg: '#1E1E1E',
  accent: '#CCFF00', // Verde Neón
  textPrimary: '#FFFFFF',
  textSecondary: '#A0A0A0',
  danger: '#FF453A'
};

export default function App() {
  const [rutina, setRutina] = useState(null);
  const [loading, setLoading] = useState(true);

  // Simulamos pedir datos al Backend (Reemplaza con tu IP local real)
  // IMPORTANTE: En Android Emulator usa '10.0.2.2', en físico usa tu IP de la PC (ej: 192.168.1.X)
  const API_URL = 'http://192.168.0.174:3000/api/routines/student/1'; 

  useEffect(() => {
    fetchRutina();
  }, []);

  const fetchRutina = async () => {
    try {
      // 1. LLAMADA REAL (Descomentada) ✅
      const response = await fetch(API_URL);
      const data = await response.json();
      
      // Si el servidor nos devuelve error o mensaje
      if (data.message) {
        console.log("Mensaje del servidor:", data.message);
      } else {
        setRutina(data); // Guardamos la rutina real
      }
      setLoading(false);

      
    } catch (error) {
      console.error("Error conectando al servidor:", error);
      alert("No se pudo conectar al servidor. Revisa tu IP.");
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, {justifyContent: 'center', alignItems: 'center'}]}>
        <ActivityIndicator size="large" color={THEME.accent} />
        <Text style={{color: THEME.textSecondary, marginTop: 10}}>Cargando sistema...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={THEME.background} />
      
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.greeting}>HOLA, CAMPEÓN</Text>
        <Text style={styles.title}>{rutina?.routineName || "Sin Rutina"}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {rutina?.days.map((day, index) => (
          <View key={index} style={styles.dayCard}>
            <View style={styles.dayHeader}>
              <Text style={styles.dayTitle}>{day.day_name}</Text>
              <View style={styles.tag}>
                <Text style={styles.tagText}>{day.exercises.length} EJERCICIOS</Text>
              </View>
            </View>

            {/* LISTA DE EJERCICIOS */}
            {day.exercises.map((ex, i) => (
              <View key={i} style={styles.exerciseRow}>
                <View style={styles.exerciseInfo}>
                  <Text style={styles.exerciseName}>{ex.name}</Text>
                  <Text style={styles.exerciseDetails}>
                    {ex.sets} series x {ex.reps_range} reps • RIR {ex.target_rir}
                  </Text>
                </View>
                <TouchableOpacity style={styles.btnStart}>
                  <Text style={styles.btnStartText}>Go</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.background,
  },
  header: {
    padding: 20,
    marginBottom: 10,
  },
  greeting: {
    color: THEME.accent,
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    marginBottom: 5,
    textTransform: 'uppercase',
  },
  title: {
    color: THEME.textPrimary,
    fontSize: 28,
    fontWeight: '800', // Extra bold
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  // CARD DE DÍA (Estilo "Glass" simplificado)
  dayCard: {
    backgroundColor: THEME.cardBg,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#333', // Borde sutil
    // Sombras suaves
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
    paddingBottom: 10,
  },
  dayTitle: {
    color: THEME.textPrimary,
    fontSize: 18,
    fontWeight: 'bold',
  },
  tag: {
    backgroundColor: 'rgba(204, 255, 0, 0.1)', // Verde transparente
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(204, 255, 0, 0.3)',
  },
  tagText: {
    color: THEME.accent,
    fontSize: 10,
    fontWeight: 'bold',
  },
  // ROW EJERCICIO
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    backgroundColor: '#252525', // Ligeramente más claro que la card
    padding: 12,
    borderRadius: 12,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    color: THEME.textPrimary,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  exerciseDetails: {
    color: THEME.textSecondary,
    fontSize: 13,
  },
  btnStart: {
    backgroundColor: THEME.accent,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: THEME.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 5, // Efecto "Glow" en Android
  },
  btnStartText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 12,
  },
});