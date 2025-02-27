import React, { useEffect } from "react";
import { View, StyleSheet, Dimensions, SafeAreaView } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";

export default function SkeletonLoader() {
  const { width } = Dimensions.get("window"); // Obtener el ancho de la pantalla
  const shimmerOpacity = useSharedValue(0.3); // Opacidad de los skeletons
  const gradientPosition = useSharedValue(-width); // Posición inicial del degradado

  useEffect(() => {
    // Animación de opacidad
    shimmerOpacity.value = withRepeat(
      withTiming(1, { duration: 1000 }),
      -1,
      true,
    );

    // Animación de la posición del degradado
    gradientPosition.value = withRepeat(
      withTiming(width, { duration: 1500 }),
      -1,
      false,
    );
  }, []);

  const animatedGradientStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: gradientPosition.value }],
  }));

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: shimmerOpacity.value,
  }));

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Línea degradada animada */}
      <View style={styles.gradientContainer}>
        <Animated.View
          style={[
            animatedGradientStyle,
            { width: width * 3 }, // Doble del ancho de la pantalla
          ]}
        >
          <LinearGradient
            colors={["#FF7E5F", "#FEB47B", "#FF7E5F"]} // Colores del degradado
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.gradientLine}
          />
        </Animated.View>
      </View>

      {/* Skeleton Loader */}
      <View style={styles.container}>
        <Animated.View style={[styles.skeletonBox, animatedStyle]} />
        <Animated.View style={[styles.skeletonBox, animatedStyle]} />
        <Animated.View style={[styles.skeletonBox, animatedStyle]} />
        <Animated.View style={[styles.skeletonButton, animatedStyle]} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "black",
  },
  gradientContainer: {
    height: 5, // Altura de la barra animada
    overflow: "hidden",
  },
  gradientLine: {
    height: "100%",
    width: "100%", // Asegúrate de que el degradado ocupe todo el contenedor
  },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  skeletonBox: {
    width: 300,
    height: 50,
    backgroundColor: "#ccc",
    borderRadius: 10,
    marginVertical: 10,
  },
  skeletonButton: {
    width: 250,
    height: 50,
    backgroundColor: "#ccc",
    borderRadius: 25,
    marginVertical: 20,
  },
});
