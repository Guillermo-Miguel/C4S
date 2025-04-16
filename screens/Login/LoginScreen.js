import React, { useState, useContext, useEffect, useRef } from "react";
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
  Animated,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { UserContext } from "../../screens/UserContext";
import { useToast } from "react-native-toast-notifications";
import { loginUser, version, enviarCorreoSesion } from "../../API/API";
import { Video } from "expo-av";
import { Ionicons } from "@expo/vector-icons";


export default function LoginScreen({ navigation }) {
  const { email, setEmail } = useContext(UserContext);
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const toast = useToast();
  const [showPassword, setShowPassword] = useState(false);


  // Animación para el botón "Unirme al club"
  const animatedButton = useRef(new Animated.Value(0)).current;
  const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);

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

    // Animación que alterna entre dos colores
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedButton, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: false,
        }),
        Animated.timing(animatedButton, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: false,
        }),
      ])
    ).start();
  }, []);

  const registerButtonColor = animatedButton.interpolate({
    inputRange: [0, 1],
    outputRange: ['#7600b5', '#a600ff'],
  });


  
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
        // Normaliza el email
        const normalizedEmail = email.trim().toLowerCase();
    
        // Usa el email normalizado en las credenciales
        const credentials = { email: normalizedEmail, password };
        const userData = await loginUser(credentials);
    
        // Crea un objeto que reemplace el email con la versión normalizada
        const normalizedUserData = { ...userData, email: userData.email.toLowerCase() };
    
        await AsyncStorage.setItem("userData", JSON.stringify(normalizedUserData));
    
        if (rememberMe) {
          await AsyncStorage.setItem("rememberedEmail", normalizedEmail);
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
        },
      
        enviarCorreoSesion(normalizedEmail),
      
      );
    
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


  

  // Función para iniciar sesión como invitado
  const handleGuestLogin = () => {
    Alert.alert(
      "Continuar sin perfil",
      "En este modo no podrás añadir a favoritos, subir ni modificar eventos, ya que será una versión reducida.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Continuar",
          onPress: async () => {
            try {
              await AsyncStorage.clear();
            } catch (error) {
              console.error("Error al limpiar AsyncStorage:", error);
            }
            setEmail("invitado".trim().toLowerCase());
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
        source={require("../../assets/videos/videoBackground.mp4")}
        style={styles.backgroundVideo}
        rate={1.0}
        volume={0.0}
        isMuted
        resizeMode="cover"
        shouldPlay
        isLooping
      />
      {/* Overlay para oscurecer el video */}
      <View style={styles.overlay} />

      {/* Banner (imagen) en la parte superior, fuera del recuadro del formulario */}
      <View style={styles.bannerContainer}>
        <Image
          source={require("../../assets/l4s.png")}
          style={styles.bannerImage}
        />
      </View>

      {/* Caja (formulario) centrada */}
      <View style={styles.formWrapper}>
        <View style={styles.formContainerLogin}>
          <Text style={styles.title}>Inicia Sesión</Text>
          <TextInput
  placeholder="Correo electrónico"
  placeholderTextColor="#ccc"
  style={styles.input}
  keyboardType="email-address"
  autoCapitalize="none"
  value={email}
  onChangeText={(text) => setEmail(text.trim().toLowerCase())}
/>

<View style={styles.passwordContainer}>
  <TextInput
    placeholder="Contraseña"
    placeholderTextColor="#ccc"
    style={styles.passwordInput}
    secureTextEntry={!showPassword}
    value={password}
    onChangeText={setPassword}
  />
  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
    <Ionicons
      name={showPassword ? "eye-off" : "eye"}
      size={22}
      color="#ccc"
    />
  </TouchableOpacity>
</View>


          <View style={styles.switchContainer}>
            <Text style={styles.switchLabel}>Recordar usuario</Text>
            <Switch
              value={rememberMe}
              onValueChange={setRememberMe}
              trackColor={{ false: "#ccc", true: "#7600b5" }}
              thumbColor={rememberMe ? "#FACC02" : "#f4f4f4"}
            />
          </View>
          <TouchableOpacity style={styles.modernButton} onPress={handleLogin}>
            <Text style={styles.modernButtonText}>Iniciar Sesión</Text>
          </TouchableOpacity>
          <View style={styles.additionalButtonsContainer}>
            <AnimatedTouchableOpacity
              style={[styles.modernRegisterButton, { backgroundColor: registerButtonColor }]}
              onPress={() => navigation.navigate("Register")}
            >
              <Text style={styles.modernRegisterButtonText}>Unirme al club</Text>
            </AnimatedTouchableOpacity>
            <TouchableOpacity
              style={styles.additionalButton}
              onPress={() => navigation.navigate("UpdatePassword")}

              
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
          {/* La versión se muestra justo debajo de los botones adicionales */}
          <View style={styles.versionContainer}>
            <Text style={styles.versionText}>Version {version}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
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
  bannerContainer: {
    alignItems: "center",
    padding: 10,
    marginTop: 80,
  },
  bannerImage: {
    width: 350,
    height: 60,
    resizeMode: "contain",
  },
  formWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  formContainerLogin: {
    backgroundColor: "rgba(0, 0, 0, 0.0)",
    borderRadius: 10,
    width: "85%",
    paddingBottom: 20,
  },
  title: {
    fontSize: 30,
    color: "#fff",
    marginBottom: 20,
    fontWeight: "bold",
    textAlign: "center",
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
    shadowOffset: { width: 0, height: 4 },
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
  versionContainer: {
    marginTop: 20,
    alignItems: "center",
  },
  versionText: {
    color: "rgb(226, 226, 226)",
    fontSize: 14,
  },

  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.62)",
    borderRadius: 15,
    marginBottom: 15,
    paddingHorizontal: 10,
  },
  passwordInput: {
    flex: 1,
    height: 50,
    color: "#fff",
    paddingHorizontal: 10,
  },
  eyeButton: {
    padding: 10,
  }
  
});
