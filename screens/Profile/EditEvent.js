import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Animated,
} from "react-native";
import { updateEvent } from "../../API/API";

export default function EditEvent({ route, navigation }) {
  const { event } = route.params;
  const [eventData, setEventData] = useState({ ...event });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const progress = useRef(new Animated.Value(0)).current; // Barra de progreso

  const handleChange = (field, value) => {
    setEventData({ ...eventData, [field]: value });
  };

  const handleSave = async () => {
    setLoading(true);
    setError(null);
    progress.setValue(0);

    // 🔹 La barra de progreso avanza hasta el 80% en 3 segundos
    Animated.timing(progress, {
      toValue: 80,
      duration: 3000,
      useNativeDriver: false,
    }).start();

    try {
      console.log("Guardando cambios...");
      const success = await updateEvent(event.id, eventData); // ⬅️ Ahora la función devuelve `true` o `false`

      if (success) {
        // ✅ Si el servidor responde bien, la barra se llena al 100% y cierra la pantalla
        Animated.timing(progress, {
          toValue: 100,
          duration: 500,
          useNativeDriver: false,
        }).start(() => {
          Alert.alert("Éxito", "Evento actualizado correctamente.");
          setTimeout(() => {
            setLoading(false);
            navigation.goBack(); // Vuelve a la pantalla anterior
          }, 1000);
        });
      } else {
        throw new Error("Error en el servidor"); // ⬅️ Si `updateEvent` devolvió `false`, lanzamos un error manualmente
      }
    } catch (error) {
      console.error("Error al actualizar evento:", error);
      setError("No se pudo actualizar el evento.");

      // ❌ Si hay error, la barra de progreso se pone roja y muestra mensaje de error
      Animated.timing(progress, {
        toValue: 100,
        duration: 500,
        useNativeDriver: false,
      }).start(() => {
        Alert.alert("Error", "No se pudo actualizar el evento.");
        setTimeout(() => setLoading(false), 2000);
      });
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Editar Evento</Text>

      <Text style={styles.label}>Título</Text>
      <TextInput
        style={styles.input}
        value={eventData.title}
        onChangeText={(text) => handleChange("title", text)}
      />

      <Text style={styles.label}>Descripción</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        multiline
        value={eventData.description}
        onChangeText={(text) => handleChange("description", text)}
      />

      <Text style={styles.label}>Fecha</Text>
      <TextInput
        style={styles.input}
        value={eventData.date}
        onChangeText={(text) => handleChange("date", text)}
      />

      <Text style={styles.label}>Ubicación</Text>
      <TextInput
        style={styles.input}
        value={eventData.province}
        onChangeText={(text) => handleChange("province", text)}
      />

      {/* Indicador de carga */}
      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007bff" />
          <Text style={styles.loadingText}>
            {error ? "Error al actualizar" : "Actualizando..."}
          </Text>

          {/* Barra de progreso */}
          <View style={styles.progressBar}>
            <Animated.View
              style={[
                styles.progressFill,
                {
                  width: progress.interpolate({
                    inputRange: [0, 100],
                    outputRange: ["0%", "100%"],
                  }),
                  backgroundColor: error ? "red" : "#007bff",
                },
              ]}
            />
          </View>
        </View>
      )}

      {/* Botón para guardar cambios */}
      <TouchableOpacity
        style={[styles.saveButton, loading && styles.disabledButton]}
        onPress={handleSave}
        disabled={loading}
      >
        <Text style={styles.saveButtonText}>
          {loading ? "Guardando..." : "Guardar Cambios"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

// 🎨 Estilos
const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f4f4f4" },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 10 },
  label: { fontSize: 16, fontWeight: "bold", marginTop: 15 },
  input: {
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 5,
    marginTop: 5,
    fontSize: 16,
  },
  textArea: { height: 100, textAlignVertical: "top" },
  saveButton: {
    backgroundColor: "#007bff",
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
    alignItems: "center",
  },
  saveButtonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  disabledButton: { backgroundColor: "#999" },

  // Indicador de carga
  loadingContainer: {
    alignItems: "center",
    marginTop: 20,
  },
  loadingText: {
    fontSize: 16,
    color: "#555",
    marginTop: 5,
  },

  // Barra de progreso
  progressBar: {
    width: "100%",
    height: 10,
    backgroundColor: "#ddd",
    borderRadius: 5,
    marginTop: 10,
  },
  progressFill: {
    height: 10,
    borderRadius: 5,
  },
});
