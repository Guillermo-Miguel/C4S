import React, { useState, useRef } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
} from "react-native";
import LottieView from "lottie-react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { tutorialSteps } from "../components/stepsTutorial";

export default function TutorialModal({ visible, onClose }) {
  const [currentStep, setCurrentStep] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  // Transición animada: fade out, cambio de paso y fade in.
  const animateTransition = (callback) => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      callback();
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    });
  };

  const handleNext = () => {
    if (currentStep < tutorialSteps.length - 1) {
      animateTransition(() => setCurrentStep(currentStep + 1));
    } else {
      onClose();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      animateTransition(() => setCurrentStep(currentStep - 1));
    }
  };

  const handleSkip = () => {
    onClose();
  };

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.modalBackground}>
        <BlurView intensity={60} tint="dark" style={styles.absolute} />
        <Animated.View style={[styles.modalContent, { opacity: fadeAnim }]}>
          <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
            <Text style={styles.skipButtonText}>Saltar</Text>
          </TouchableOpacity>
          <Text style={styles.title}>{tutorialSteps[currentStep].title}</Text>
          <LottieView
            source={tutorialSteps[currentStep].lottie}
            autoPlay
            loop={
              tutorialSteps[currentStep].title === "Bienvenido al club"
                ? false
                : true
            }
            style={styles.animation}
          />
          <Text style={styles.instructions}>
            {tutorialSteps[currentStep].description}
          </Text>
          <View style={styles.navigationContainer}>
            {currentStep > 0 && (
              <TouchableOpacity
                style={styles.navButton}
                onPress={handlePrevious}
              >
                <LinearGradient
                  colors={["#ff9a9e", "#fad0c4"]}
                  style={styles.buttonGradient}
                >
                  <Text style={styles.buttonText}>Anterior</Text>
                </LinearGradient>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.navButton} onPress={handleNext}>
              <LinearGradient
                colors={["#a18cd1", "#fbc2eb"]}
                style={styles.buttonGradient}
              >
                <Text style={styles.buttonText}>
                  {currentStep < tutorialSteps.length - 1
                    ? "Siguiente"
                    : "Comenzar"}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
          <View style={styles.progressContainer}>
            {tutorialSteps.map((step, index) => (
              <View
                key={step.id}
                style={[
                  styles.progressDot,
                  index === currentStep && styles.activeDot,
                ]}
              />
            ))}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const { width } = Dimensions.get("window");

const styles = StyleSheet.create({
  absolute: {
    ...StyleSheet.absoluteFillObject,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.49)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: width * 0.9,
    backgroundColor: "#2c2c2c",
    borderRadius: 25,
    padding: 25,
    alignItems: "center",
    position: "relative",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 15,
  },
  skipButton: {
    position: "absolute",
    top: -25,
    right: 15,
    zIndex: 2,
    padding: 2,
  },
  skipButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  title: {
    fontSize: 26,
    color: "#fff",
    fontWeight: "bold",
    marginBottom: 15,
    textAlign: "center",
  },
  animation: {
    width: 250,
    height: 250,
    marginBottom: 15,
  },
  instructions: {
    fontSize: 18,
    color: "#e0e0e0",
    textAlign: "center",
    marginVertical: 15,
  },
  navigationContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginVertical: 15,
  },
  navButton: {
    flex: 1,
    marginHorizontal: 5,
  },
  buttonGradient: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 30,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  progressContainer: {
    flexDirection: "row",
    marginTop: 15,
  },
  progressDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#555",
    marginHorizontal: 6,
  },
  activeDot: {
    backgroundColor: "#fff",
  },
});
