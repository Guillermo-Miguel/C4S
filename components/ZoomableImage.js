import React, { useState } from "react";
import {
  Modal,
  View,
  Image,
  TouchableOpacity,
  StyleSheet,
  Text,
} from "react-native";
import {
  PinchGestureHandler,
  PanGestureHandler,
} from "react-native-gesture-handler";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedGestureHandler,
  withTiming,
} from "react-native-reanimated";

export default function ZoomableImage({ source, style }) {
  const [isModalVisible, setModalVisible] = useState(false);

  // Valores compartidos para escala y traducción
  const scale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  // Handler para el gesto de pinch (zoom)
  const pinchHandler = useAnimatedGestureHandler({
    onActive: (event) => {
      scale.value = event.scale;
    },
    onEnd: () => {
      if (scale.value <= 1) {
        scale.value = withTiming(1, { duration: 600 });
        translateX.value = withTiming(0, { duration: 600 });
        translateY.value = withTiming(0, { duration: 600 });
      }
    },
  });

  // Handler para el gesto de pan (mover)
  const panHandler = useAnimatedGestureHandler({
    onActive: (event) => {
      if (scale.value > 1) {
        translateX.value = event.translationX;
        translateY.value = event.translationY;
      }
    },
    onEnd: () => {
      scale.value = withTiming(1, { duration: 600 });
      translateX.value = withTiming(0, { duration: 600 });
      translateY.value = withTiming(0, { duration: 600 });
    },
  });

  // Estilo animado para aplicar escala y traducción
  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: scale.value },
        { translateX: translateX.value },
        { translateY: translateY.value },
      ],
    };
  });

  return (
    <View>
      {/* Imagen principal (sin zoom) */}
      <TouchableOpacity onPress={() => setModalVisible(true)}>
        <Image source={source} style={style} />
      </TouchableOpacity>

      {/* Modal para zoom y pan */}
      <Modal
        visible={isModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          {/* Botón para cerrar */}
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setModalVisible(false)}
          >
            <Text style={styles.closeButtonText}>Cerrar</Text>
          </TouchableOpacity>

          {/* Imagen interactiva */}
          <PanGestureHandler onGestureEvent={panHandler}>
            <Animated.View style={{ flex: 1 }}>
              <PinchGestureHandler onGestureEvent={pinchHandler}>
                <Animated.Image
                  source={source}
                  style={[styles.fullscreenImage, animatedStyle]}
                />
              </PinchGestureHandler>
            </Animated.View>
          </PanGestureHandler>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.9)",
    justifyContent: "center",
    alignItems: "center",
  },
  closeButton: {
    position: "absolute",
    top: 40,
    right: 20,
    zIndex: 10,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    padding: 10,
    borderRadius: 20,
  },
  closeButtonText: {
    color: "black",
    fontWeight: "bold",
    fontSize: 14,
  },
  fullscreenImage: {
    width: 500,
    height: "100%",
    resizeMode: "contain",
  },
});
