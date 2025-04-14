import React, { useEffect, useRef, useContext } from "react";
import { View, TouchableOpacity, Text, StyleSheet, Animated } from "react-native";
import LottieView from "lottie-react-native";
import { LinearGradient } from "expo-linear-gradient";

import { UserContext } from "../screens/UserContext"; // Ajusta la ruta si es diferente
import { updateUserAchievements } from "../API/API"; // Asegúrate que esté exportado correctamente


export const EasterEggOverlay = ({ onClose }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const user = useContext(UserContext);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, scaleAnim]);

  return (
    <Animated.View
      style={[
        styles.easterEggOverlay,
        { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
      ]}
    >
      <View style={styles.easterEggContent}>
        <Text style={styles.easterEggTitle}>¡Easter Egg Descubierto!</Text>
        <LottieView
          source={require("../assets/animations/easteregg.json")}
          autoPlay
          loop
          style={styles.lottieAnimation}
        />
        <Text style={styles.easterEggMessage}>
          Has descubierto un secreto oculto en la aplicación. ¡Felicidades! Aquí tienes más información sobre esta función especial que te premia por tu curiosidad.
        </Text>
        <TouchableOpacity
  onPress={async () => {
    try {
      await updateUserAchievements(user.email, { logro1: true });
      onClose();
    } catch (error) {
      console.error("Error al actualizar logro1:", error);
    }
  }}
  style={styles.backButton}
>
  <LinearGradient
    colors={["#a18cd1", "#fbc2eb"]}
    style={styles.buttonGradient}
  >
    <Text style={styles.backButtonText}>Obtener premio</Text>
  </LinearGradient>
</TouchableOpacity>

      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  easterEggOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.75)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
    padding: 20,
  },
  easterEggContent: {
    backgroundColor: "#222",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    width: "100%",

  },
  easterEggTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFD700",
    marginBottom: 10,
    textAlign: "center",
  },
  lottieAnimation: {
    width: 130,
    height: 130,
    marginBottom: 10,
    transform: [{ scale: 2 }],
  },
  easterEggMessage: {
    fontSize: 16,
    color: "#fff",
    textAlign: "center",
    marginBottom: 20,
  },
  backButton: {
    marginHorizontal: 5,
  },
  backButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  buttonGradient: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 30,
    alignItems: "center",
  },
});

export default EasterEggOverlay;
