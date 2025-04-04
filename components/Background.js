import React, { useState, useEffect } from "react";
import { View, ImageBackground, ActivityIndicator, StyleSheet } from "react-native";
import { Asset } from "expo-asset";

const BackgroundWrapper = ({ children }) => {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    async function loadImage() {
      await Asset.loadAsync(require("../assets/back.png"));
      setIsReady(true);
    }
    loadImage();
  }, []);

  if (!isReady) {
    // Puedes mostrar un spinner o una pantalla de carga
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FFF" />
      </View>
    );
  }

  return (
    <ImageBackground
      source={require("../assets/back.png")}
      style={StyleSheet.absoluteFill}
      resizeMode="cover"
      
    >
      {/* Overlay opcional para oscurecer la imagen */}
      <View style={styles.overlay} />
      {children}
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: "black",
    justifyContent: "center",
    alignItems: "center",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.63)",
    
  },
});

export default BackgroundWrapper;
