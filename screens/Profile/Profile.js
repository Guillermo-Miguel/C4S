import React, { useState, useContext } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { FontAwesome5 } from "@expo/vector-icons";
import { UserContext } from "../UserContext";

export default function Profile() {
  const [profileData, setProfileData] = useState({
    name: "Nombre de Usuario",
    bio: "Esta es mi biografía.",
    age: "25",
    preferences: "Indiferente",
    profilePicture: null,
  });
  const [isEditing, setIsEditing] = useState(false);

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

  const selectPreference = (preference) => {
    setProfileData({ ...profileData, preferences: preference });
  };

  const { email } = useContext(UserContext); // Accede al contexto para obtener el correo

  return (
    <SafeAreaView style={styles.container}>
      {/* Imagen de perfil */}
      <View style={styles.profilePictureContainer}>
        <TouchableOpacity
          onPress={handleProfileImageChange}
          style={styles.centeredContent}
        >
          <Image
            source={
              profileData.profilePicture
                ? { uri: profileData.profilePicture }
                : require("../../assets/profile.png") // Cambia por tu ruta de imagen predeterminada
            }
            style={styles.profileImage}
          />
        </TouchableOpacity>
      </View>

      {/* Información del perfil */}
      <View style={styles.profileCard}>
        <View style={styles.infoContainer}>
          <Text style={styles.userEmail}>{email}</Text>
          <Text style={styles.label}>Nombre:</Text>
          {isEditing ? (
            <TextInput
              style={styles.input}
              value={profileData.name}
              onChangeText={(text) =>
                setProfileData({ ...profileData, name: text })
              }
            />
          ) : (
            <Text style={styles.infoText}>{profileData.name}</Text>
          )}

          <Text style={styles.label}>Edad:</Text>
          {isEditing ? (
            <TextInput
              style={styles.input}
              value={profileData.age}
              keyboardType="numeric"
              onChangeText={(text) =>
                setProfileData({ ...profileData, age: text })
              }
            />
          ) : (
            <Text style={styles.infoText}>{profileData.age} años</Text>
          )}

          <Text style={styles.label}>Biografía:</Text>
          {isEditing ? (
            <TextInput
              style={[styles.input, styles.textArea]}
              value={profileData.bio}
              onChangeText={(text) =>
                setProfileData({ ...profileData, bio: text })
              }
              multiline
            />
          ) : (
            <Text style={styles.infoText}>{profileData.bio}</Text>
          )}

          <Text style={styles.label}>Preferencias:</Text>
          <View style={styles.preferencesContainer}>
            {["Coches", "Motos", "Indiferente"].map((preference) => (
              <TouchableOpacity
                key={preference}
                style={[
                  styles.preferenceOption,
                  profileData.preferences === preference &&
                    styles.preferenceSelected,
                ]}
                onPress={() => isEditing && selectPreference(preference)}
              >
                <FontAwesome5
                  name={
                    preference === "Coches"
                      ? "car"
                      : preference === "Motos"
                      ? "motorcycle"
                      : "ellipsis-h"
                  }
                  size={24}
                  style={[
                    styles.preferenceIcon,
                    profileData.preferences === preference &&
                      styles.preferenceIconSelected,
                  ]}
                />
                <Text
                  style={[
                    styles.preferenceText,
                    profileData.preferences === preference &&
                      styles.preferenceTextSelected,
                  ]}
                >
                  {preference}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {/* Botón flotante para editar */}
      <TouchableOpacity style={styles.floatingButton} onPress={toggleEdit}>
        <Text style={styles.floatingButtonText}>
          {isEditing ? "Guardar" : "Editar"}
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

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
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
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
  input: {
    backgroundColor: "#f9f9f9",
    borderRadius: 5,
    padding: 10,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#ddd",
    marginBottom: 15,
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  preferencesContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  preferenceOption: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    marginHorizontal: 5,
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#f9f9f9",
    borderWidth: 1,
    borderColor: "#ddd",
  },
  preferenceSelected: {
    borderColor: "#007bff",
    borderWidth: 2,
  },
  preferenceIcon: {
    color: "#555",
  },
  preferenceIconSelected: {
    color: "#007bff",
  },
  preferenceText: {
    marginTop: 5,
    fontSize: 14,
    color: "#555",
  },
  preferenceTextSelected: {
    color: "#007bff",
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
    elevation: 5,
  },
  floatingButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
