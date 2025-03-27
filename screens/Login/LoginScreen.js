import React, { useState, useContext, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ImageBackground,
  StatusBar,
  Switch,
  StyleSheet,
  Alert,
  Image,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { UserContext } from "../../screens/UserContext";
import { useToast } from "react-native-toast-notifications";
import { loginUser, version } from "../../API/API";
import { Video } from "expo-av";


export default function LoginScreen({ navigation }) {
  const { email, setEmail } = useContext(UserContext);
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const toast = useToast();

  useEffect(() => {
    const checkRememberedUser = async () => {
      const rememberedEmail = await AsyncStorage.getItem("rememberedEmail");
      const rememberedPassword = await AsyncStorage.getItem("rememberedPassword");
      const isRemembered = await AsyncStorage.getItem("rememberUser");

      if (isRemembered === "true" && rememberedEmail && rememberedPassword) {
        setEmail(rememberedEmail);
        setPassword(rememberedPassword);
        setRememberMe(true);
      }
    };
    checkRememberedUser();
  }, []);

  const handleLogin = async () => {
    if (!email || !password) {
      toast.show("Por favor, ingresa tu correo y contraseña.", {
        type: "danger",
        placement: "top",
        duration: 3000,
      });
      return;
    }

    try {
      const credentials = { email: email.trim(), password };
      const userData = await loginUser(credentials);

      await AsyncStorage.setItem("userData", JSON.stringify(userData));

      if (rememberMe) {
        await AsyncStorage.setItem("rememberedEmail", email.trim());
        await AsyncStorage.setItem("rememberedPassword", password);
        await AsyncStorage.setItem("rememberUser", "true");
      } else {
        await AsyncStorage.removeItem("rememberedEmail");
        await AsyncStorage.removeItem("rememberedPassword");
        await AsyncStorage.setItem("rememberUser", "false");
      }

      toast.show("Inicio de sesión exitoso", {
        type: "success",
        placement: "top",
        duration: 3000,
      });

      navigation.navigate("Main");
    } catch (error) {
      console.error("Error en el inicio de sesión:", error);

      toast.show(
        error.response?.data?.message || "Correo o contraseña incorrectos",
        {
          type: "danger",
          placement: "top",
          duration: 3000,
        }
      );
    }
  };

  // Función para iniciar sesión como invitado, limpiando AsyncStorage y almacenando solo la info de invitado
  const handleGuestLogin = () => {
    Alert.alert(
      "Continuar sin perfil",
      "En este modo no podrás añadir a favoritos, subir ni modificar eventos, ya que será una versión reducida.",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Continuar",
          onPress: async () => {
            try {
              // Limpiar todo lo almacenado en AsyncStorage
              await AsyncStorage.clear();
            } catch (error) {
              console.error("Error al limpiar AsyncStorage:", error);
            }
            // Establecer el usuario como "invitado"
            setEmail("invitado");
            // Guardar en AsyncStorage solo la información de usuario invitado
            const guestData = { email: "invitado" };
            await AsyncStorage.setItem("userData", JSON.stringify(guestData));
            navigation.navigate("Main");
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Video
        source={require("../../assets/videos/videoBackground.mp4")} // Asegúrate de tener el video en esta ruta
        style={styles.backgroundVideo}
        rate={1.0}
        volume={0.0}
        isMuted
        resizeMode="cover"
        shouldPlay
        isLooping
      />
      {/* Overlay para oscurecer el video y mejorar la legibilidad */}
      <View style={styles.overlay} />
          <View style={styles.bannerContainer}>
            <Image
              source={require("../../assets/l4s.png")}
              style={styles.bannerImage}
            />
          </View>
      <View style={styles.formContainerLogin}>
          <Text style={styles.title}>Inicia Sesión</Text>
          <TextInput
            placeholder="Correo electrónico"
            placeholderTextColor="#ccc"
            style={styles.input}
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
          <TextInput
            placeholder="Contraseña"
            placeholderTextColor="#ccc"
            style={styles.input}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
          <View style={styles.switchContainer}>
            <Text style={styles.switchLabel}>Recordar usuario</Text>
            <Switch
              value={rememberMe}
              onValueChange={setRememberMe}
              trackColor={{ false: "#ccc", true: "#FACC02" }}
              thumbColor={rememberMe ? "#FACC02" : "#f4f4f4"}
            />
          </View>
          <TouchableOpacity style={styles.modernButton} onPress={handleLogin}>
            <Text style={styles.modernButtonText}>Iniciar Sesión</Text>
          </TouchableOpacity>
          <View style={styles.additionalButtonsContainer}>
            <TouchableOpacity
              style={styles.modernRegisterButton}
              onPress={() => navigation.navigate("Register")}
            >
              <Text style={styles.modernRegisterButtonText}>Unirme al club</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.additionalButton}
              onPress={() =>
                toast.show("Funcionalidad no implementada aún.", {
                  type: "warning",
                  placement: "top",
                  duration: 3000,
                })
              }
            >
              <Text style={styles.additionalButtonText}>
                ¿Olvidaste tu contraseña?
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.additionalButton}
              onPress={handleGuestLogin}
            >
              <Text style={styles.additionalButtonText}>Visita el club</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.versionContainer}>
            <Text style={styles.versionText}>Version {version}</Text>
          </View>
        </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",  // Centra verticalmente
    alignItems: "center",      // Centra horizontalmente
  },
  backgroundVideo: {
    position: "absolute",
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
  },
  formContainerLogin: {
    backgroundColor: "rgba(0, 0, 0, 0)",
   
    borderRadius: 10,
    width: "85%",
    alignItems: "center",
  },
  title: {
    fontSize: 30,
    color: "#fff",
    marginBottom: 20,
    fontWeight: "bold",
  },
  input: {
    width: "100%",
    height: 50,
    backgroundColor: "rgba(0, 0, 0, 0.62)",
    borderRadius: 15,
    paddingHorizontal: 15,
    color: "#fff",
    marginBottom: 15,
  },
  modernButton: {
    backgroundColor: "#FACC02",
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderRadius: 15,
    width: "100%",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  modernButtonText: {
    color: "black",
    fontSize: 14,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  switchContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 20,
  },
  switchLabel: {
    color: "#fff",
    fontSize: 16,
  },
  additionalButtonsContainer: {
    marginTop: 20,
    width: "100%",
    alignItems: "center",
  },
  additionalButton: {
    marginTop: 10,
  },
  additionalButtonText: {
    color: "#1e90ff",
    fontSize: 16,
    textDecorationLine: "underline",
  },
  modernRegisterButton: {
    backgroundColor: "#ff5c5c",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 15,
    width: "100%",
    alignItems: "center",
    marginVertical: 10,
    elevation: 4,
  },
  modernRegisterButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  bannerContainer: {
    alignItems: "center",
    padding: 10,
  },
  bannerImage: {
    width: 350,
    height: 60,
    resizeMode: "contain",
  },
  versionContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 999,
  },
  versionText: {
    color: "rgba(128, 128, 128, 0.6)",
    fontSize: 14,
  },
});
