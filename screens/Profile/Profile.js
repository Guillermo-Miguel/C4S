import React, { useState, useEffect, useContext } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  FlatList,
  ActivityIndicator,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { UserContext } from "../../screens/UserContext";
import { fetchAllEventsByUser } from "../../API/API";
import { useNavigation } from "@react-navigation/native";

export default function Profile() {
  const navigation = useNavigation();
  const handleEditEvent = (event) => {
    navigation.navigate("EditEvent", { event });
  };
  const [profileData, setProfileData] = useState({
    name: "Nombre de Usuario",
    bio: "Esta es mi biografía.",
    age: "25",
    preferences: "Indiferente",
    profilePicture: null,
  });

  const [isEditing, setIsEditing] = useState(false);
  const [events, setEvents] = useState([]); // Estado para guardar los eventos
  const [loading, setLoading] = useState(false); // Estado de carga

  // Obtener usuario desde el contexto
  const user = useContext(UserContext);
  const email = user?.email;

  useEffect(() => {
    if (email) {
      loadUserEvents();
    }
  }, [email]);

  const loadUserEvents = async () => {
    if (!email) {
      console.warn("No hay un email disponible en el contexto.");
      return;
    }

    setLoading(true);
    try {
      console.log("Obteniendo eventos para el email:", email);
      const data = await fetchAllEventsByUser(email);
      setEvents(data);
    } catch (error) {
      Alert.alert("Error al obtener eventos", error?.message || "Error desconocido");
    } finally {
      setLoading(false);
    }
  };

  const handleProfileImageChange = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permiso denegado",
        "Se requiere acceso a la galería para cambiar la imagen de perfil."
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setProfileData({ ...profileData, profilePicture: result.assets[0].uri });
    }
  };

  const toggleEdit = () => {
    if (isEditing) {
      Alert.alert("Perfil actualizado", "Tu perfil ha sido actualizado.");
    }
    setIsEditing(!isEditing);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Imagen de perfil */}
      <View style={styles.profilePictureContainer}>
        <TouchableOpacity onPress={handleProfileImageChange} style={styles.centeredContent}>
          <Image
            source={
              profileData.profilePicture
                ? { uri: profileData.profilePicture }
                : require("../../assets/profile.png")
            }
            style={styles.profileImage}
          />
        </TouchableOpacity>
      </View>

      {/* Información del perfil */}
      <View style={styles.profileCard}>
        <View style={styles.infoContainer}>
          <Text style={styles.userEmail}>{email || "Cargando email..."}</Text>
          <Text style={styles.label}>Nombre:</Text>
          {isEditing ? (
            <TextInput
              style={styles.input}
              value={profileData.name}
              onChangeText={(text) => setProfileData({ ...profileData, name: text })}
            />
          ) : (
            <Text style={styles.infoText}>{profileData.name}</Text>
          )}
        </View>
      </View>

      {/* Botón flotante para editar */}
      <TouchableOpacity style={styles.floatingButton} onPress={toggleEdit}>
        <Text style={styles.floatingButtonText}>
          {isEditing ? "Guardar" : "Editar"}
        </Text>
      </TouchableOpacity>

      {/* Lista de eventos */}
      <Text style={styles.sectionTitle}>Eventos del usuario</Text>
      {loading ? (
        <ActivityIndicator size="large" color="#007bff" />
      ) : events.length > 0 ? (
        <FlatList
          data={events}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => handleEditEvent(item)}>
            <View style={styles.eventCard}>
              <Text style={styles.eventTitle}>{item.title}</Text>
              <Text style={styles.eventDate}>{item.date}</Text>
              <Text style={styles.eventDescription}>{item.description}</Text>
            </View>
          </TouchableOpacity>
          )}
        />
      ) : (
        <Text style={styles.noEventsText}>No hay eventos disponibles</Text>
      )}
    </SafeAreaView>
  );
}

// 🎨 Estilos
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    marginTop: 60,
    backgroundColor: "#f4f4f4",
  },
  profilePictureContainer: {
    alignItems: "center",
    marginBottom: 20,
  },
  centeredContent: {
    alignItems: "center",
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#ddd",
  },
  profileCard: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
  },
  infoContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 5,
    color: "#333",
  },
  infoText: {
    fontSize: 16,
    color: "#555",
    marginBottom: 15,
    backgroundColor: "#f9f9f9",
    padding: 10,
    borderRadius: 5,
  },
  floatingButton: {
    backgroundColor: "#007bff",
    padding: 15,
    borderRadius: 50,
    position: "absolute",
    bottom: 20,
    right: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  floatingButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    marginTop: 20,
  },
  eventCard: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 5,
  },
  eventDate: {
    fontSize: 14,
    color: "#666",
    marginBottom: 5,
  },
  eventDescription: {
    fontSize: 14,
    color: "#444",
  },
  noEventsText: {
    textAlign: "center",
    color: "#777",
    fontSize: 16,
    marginTop: 20,
  },
});
