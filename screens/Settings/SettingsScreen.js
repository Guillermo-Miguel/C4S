import React, { useContext, useEffect, useState } from "react";
import {
  View,
  TouchableOpacity,
  Text,
  FlatList,
  Linking,
  Alert,
  Image,
} from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage"; // Importa AsyncStorage

import styles from "../../styles";
import { UserContext } from "../UserContext";

export default function SettingsScreen({ navigation }) {
  const { email, setEmail } = useContext(UserContext); // Accede al contexto para obtener el correo y el setter
  const [role, setRole] = useState(null); // Estado para almacenar el rol del usuario

  useEffect(() => {
    // Recupera el rol del usuario desde AsyncStorage
    const fetchRole = async () => {
      const userData = await AsyncStorage.getItem("userData");
      if (userData) {
        const parsedData = JSON.parse(userData);
        setRole(parsedData.roles[0]); // Supongo que roles es un array
      }
    };

    fetchRole();
  }, []);

  const handleLogout = async () => {
    Alert.alert(
      "Cerrar Sesión",
      "¿Estás seguro de que deseas cerrar sesión?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Cerrar Sesión",
          style: "destructive",
          onPress: async () => {
            // Limpia la memoria
            await AsyncStorage.removeItem("userData");
            await AsyncStorage.removeItem("rememberedEmail");
            await AsyncStorage.removeItem("rememberedPassword");
            await AsyncStorage.removeItem("rememberUser");

            // Limpia el contexto
            setEmail("");

            // Navega al inicio de sesión
            navigation.reset({
              index: 0,
              routes: [{ name: "Login" }],
            });
          },
        },
      ]
    );
  };

  const settingsOptions = [
    {
      key: "1",
      title: "Abrir Instagram",
      icon: "instagram",
      action: () =>
        Linking.openURL("https://www.instagram.com/live4speed.oficial/"),
    },
    {
      key: "2",
      title: "Contacta con nosotros",
      icon: "envelope",
      action: () => Linking.openURL("mailto:live4speedofficial@gmail.com"),
    },
    {
      key: "3",
      title: "Cerrar Sesión",
      icon: "sign-out",
      action: handleLogout,
    },
  ];

  // Agregar opciones adicionales si el rol es "ROLE_MODERADOR"
  if (role === "ROLE_MODERADOR") {
   /* settingsOptions.push({
      key: "4",
      title: "Super Su",
      icon: "user-secret",
      action: () => navigation.navigate("SuperSu"),
    });*/
    settingsOptions.push({
      key: "4",
      title: "Administrar Anuncios",
      icon: "bullhorn",
      action: () => navigation.navigate("Anuncios"),
    });
  }

  return (
    <View style={styles.containerSettings}>
       <View style={styles.bannerContainer}>
                        <Image
                          source={require("../../assets/l4s.png")} // Reemplaza con tu imagen
                          style={styles.bannerImage}
                        />
                      </View>
      <FlatList
        data={settingsOptions}
        keyExtractor={(item) => item.key}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.settingsOption} onPress={item.action}>
            <FontAwesome name={item.icon} size={24} color="#1e90ff" />
            <Text style={styles.settingsOptionText}>{item.title}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
