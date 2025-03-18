import React from "react";
import { StyleSheet, View, Text, TouchableOpacity } from "react-native";
import { BlurView } from "expo-blur";
import LottieView from "lottie-react-native";
import { useNavigation } from "@react-navigation/native";

const RequiredLogin = () => {
  const navigation = useNavigation();

  const handleGoHome = () => {
    navigation.replace("Login"); // Reemplaza la pantalla actual por "Login"
  };

  const handleGoRegister = () => {
    navigation.replace("Register"); // Reemplaza la pantalla actual por "Register"
  };

  return (
    <BlurView intensity={80} tint="dark" style={styles.blurContainer}>
      <View style={styles.overlayContent}>
        <LottieView
          source={require("../assets/animations/RequiredLogin.json")}
          autoPlay={true}
          loop={true}
          style={styles.lottieAnimation}
        />
        <Text style={styles.overlayMessage}>
          Para acceder a esta función, inicia sesión con tu cuenta
        </Text>
        <TouchableOpacity style={styles.overlayButton} onPress={handleGoHome}>
          <Text style={styles.overlayButtonText}>Iniciar Sesión</Text>
        </TouchableOpacity>
        <Text style={styles.overlayMessage}>
          O regístrate creando un perfil.
        </Text>
        <TouchableOpacity style={styles.overlayButton} onPress={handleGoRegister}>
          <Text style={styles.overlayButtonText}>Regístrate</Text>
        </TouchableOpacity>
      </View>
    </BlurView>
  );
};

export default RequiredLogin;

const styles = StyleSheet.create({
  blurContainer: {
    ...StyleSheet.absoluteFillObject,
  },
  overlayContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  lottieAnimation: {
    width: 200,
    height: 200,
    marginBottom: 20,
  },
  overlayMessage: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 30,
    marginTop: 30
  },
  overlayButton: {
    backgroundColor: "#FFCC00",
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  overlayButtonText: {
    color: "#000",
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
  },
});
