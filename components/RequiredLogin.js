import React, { useState, useEffect } from "react";
import { 
  SafeAreaView, 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  Dimensions 
} from "react-native";
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withRepeat, 
  withTiming 
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";

const SkeletonLoader = () => {
  const { width } = Dimensions.get("window");
  const shimmerOpacity = useSharedValue(0.3);
  const gradientPosition = useSharedValue(-width);

  useEffect(() => {
    shimmerOpacity.value = withRepeat(
      withTiming(1, { duration: 1000 }),
      -1,
      true
    );
    gradientPosition.value = withRepeat(
      withTiming(width, { duration: 1500 }),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: shimmerOpacity.value,
  }));

  return (
    <View style={styles.skeletonContainer}>
      <Animated.View style={[styles.skeletonBox, animatedStyle]} />
      <Animated.View style={[styles.skeletonBox, animatedStyle]} />
      <Animated.View style={[styles.skeletonBox, animatedStyle]} />
      <Animated.View style={[styles.skeletonButton, animatedStyle]} />
    </View>
  );
};

const RequiredLoginContent = ({ navigation }) => {
  const handleGoHome = () => {
    if (navigation) {
      navigation.navigate("Home"); // Asegúrate de ajustar la ruta según tu navegación
    }
  };

  return (
    <View style={styles.contentContainer}>
      <Text style={styles.messageText}>
        No puedes usar esta función a no ser que inicies sesión.
      </Text>
      <TouchableOpacity style={styles.button} onPress={handleGoHome}>
        <Text style={styles.buttonText}>Volver al inicio</Text>
      </TouchableOpacity>
    </View>
  );
};

const RequiredLoginWithLoader = ({ navigation }) => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <SafeAreaView style={styles.safeContainer}>
      {isLoading ? <SkeletonLoader /> : <RequiredLoginContent navigation={navigation} />}
    </SafeAreaView>
  );
};

export default RequiredLoginWithLoader;

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: "#1c1c1e",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  skeletonContainer: {
    justifyContent: "center",
    alignItems: "center",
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
  contentContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  messageText: {
    color: "#ff453a",
    fontSize: 20,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 30,
  },
  button: {
    backgroundColor: "#007aff",
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
  },
});
