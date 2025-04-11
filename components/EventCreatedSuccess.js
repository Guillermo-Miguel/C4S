import React from "react";
import { View, Text, StyleSheet, Dimensions } from "react-native";
import { BlurView } from "expo-blur";
import LottieView from "lottie-react-native";

const { width, height } = Dimensions.get("window");

export default function EventCreatedSuccess() {
  return (
    <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFill}>
      <View style={styles.container}>
        <LottieView
          source={require("../assets/animations/check.json")} // Ruta a tu animación
          autoPlay
          loop={false}
          style={styles.animation}
        />
        <Text style={styles.text}>¡Evento creado con éxito!</Text>
      </View>
    </BlurView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  animation: {
    width: width * 0.6,
    height: width * 0.6,
  },
  text: {
    color: "white",
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 20,
    textAlign: "center",
  },
});
