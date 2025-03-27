import React, { useContext, useEffect, useState } from "react";
import {
  SafeAreaView,
  View,
  TouchableOpacity,
  Text,
  FlatList,
  Linking,
  Alert,
  Image,
  StyleSheet,
} from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { UserContext } from "../UserContext";
import { version } from "../../API/API";


export default function SettingsScreen({ navigation }) {
  const { email, setEmail } = useContext(UserContext);
  const [role, setRole] = useState(null);

  useEffect(() => {
    const fetchRole = async () => {
      const userData = await AsyncStorage.getItem("userData");
      if (userData) {
        const parsedData = JSON.parse(userData);
        setRole(parsedData.roles[0]);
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
            await AsyncStorage.removeItem("userData");
            await AsyncStorage.removeItem("rememberedEmail");
            await AsyncStorage.removeItem("rememberedPassword");
            await AsyncStorage.removeItem("rememberUser");

            setEmail("");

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
      action: () =>
        Linking.openURL("mailto:live4speedofficial@gmail.com"),
    },
    {
      key: "3",
      title: "Cerrar Sesión",
      icon: "sign-out",
      action: handleLogout,
    },
    {
    key: "5",
    title: "Tutorial",
    icon: "bullhorn",
    action: () => navigation.navigate("Tutorial"),
  }
  ];

  if (role === "ROLE_MODERADOR") {
    settingsOptions.push({
      key: "4",
      title: "Verificador de eventos (Super Usuario)",
      icon: "bullhorn",
      action: () => navigation.navigate("VerificarL4S"),
    });
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.bannerContainer}>
          <Image
            source={require("../../assets/l4s.png")}
            style={styles.bannerImage}
          />
        </View>
        <FlatList
          data={settingsOptions}
          keyExtractor={(item) => item.key}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.optionContainer}
              onPress={item.action}
            >
              <FontAwesome name={item.icon} size={24} color="#1e90ff" />
              <Text style={styles.optionText}>{item.title}</Text>
            </TouchableOpacity>
          )}
        />
      </View>
      <View style={styles.versionContainer}>
      <Text style={styles.versionText}>Version {version}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#000",
  },
  container: {
    flex: 1,
    padding: 5,
    backgroundColor: "#000",
  },
  bannerContainer: {
    alignItems: "center",
    marginBottom: 30,
  },
  bannerImage: {
    width: 280,
    height: 50,
    resizeMode: "contain",
  },
  optionContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#121212",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  optionText: {
    color: "#fff",
    fontSize: 16,
    marginLeft: 10,
  },
  versionContainer: {
    position: "absolute",
    bottom: 90,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  versionText: {
    color: "rgba(128, 128, 128, 0.6)",
    fontSize: 14,
  },
});
