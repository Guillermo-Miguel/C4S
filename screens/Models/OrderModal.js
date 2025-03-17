import React, { useRef, useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Easing,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";

export default function OrderModal({ visible, onClose, onSort }) {
  // Animación para deslizar el modal de abajo hacia arriba
  const translateY = useRef(new Animated.Value(300)).current;
  // Animación para la selección de opciones
  const animationValue = useRef(new Animated.Value(0)).current;
  const [selectedOption, setSelectedOption] = useState(null);

  useEffect(() => {
    if (visible) {
      Animated.timing(translateY, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }).start();
    }
  }, [visible, translateY]);

  const handleSelect = (criteria, option) => {
    setSelectedOption(option);
    Animated.sequence([
      Animated.timing(animationValue, {
        toValue: 1,
        duration: 500,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(animationValue, {
        toValue: 0,
        duration: 300,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start(() => {
      onSort(criteria); // Ejecuta la función de ordenación
      // Animación de salida deslizando hacia abajo antes de cerrar
      Animated.timing(translateY, {
        toValue: 300,
        duration: 300,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }).start(() => {
        onClose();
        setSelectedOption(null);
        // Reiniciamos el valor para la próxima apertura
        translateY.setValue(300);
      });
    });
  };

  const handleClose = () => {
    Animated.timing(translateY, {
      toValue: 300,
      duration: 300,
      easing: Easing.in(Easing.quad),
      useNativeDriver: true,
    }).start(() => {
      onClose();
      translateY.setValue(300);
    });
  };

  const animatedStyle = (option) => ({
    transform: [
      {
        scale:
          selectedOption === option
            ? animationValue.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 1.2],
              })
            : 1,
      },
      {
        rotate:
          selectedOption === option
            ? animationValue.interpolate({
                inputRange: [0, 1],
                outputRange: ["0deg", "360deg"],
              })
            : "0deg",
      },
    ],
  });

  return (
    <Modal visible={visible} animationType="fade" transparent={true}>
      <View style={styles.modalOverlay}>
        <Animated.View
          style={[
            styles.modalContent,
            { transform: [{ translateY }] },
          ]}
        >
          <BlurView intensity={80} tint="default" style={styles.blurContainer}>
            <Text style={styles.modalTitle}>Ordenar por</Text>

            {/* Opciones de Ordenación */}
            <TouchableOpacity
              style={styles.optionButton}
              onPress={() => handleSelect("dateAsc", "dateAsc")}
            >
              <Animated.View style={animatedStyle("dateAsc")}>
                <MaterialIcons name="calendar-today" size={40} color="#FFCC00" />
              </Animated.View>
              <Text style={styles.optionText}>Fecha (Más Cercano)</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.optionButton}
              onPress={() => handleSelect("dateDesc", "dateDesc")}
            >
              <Animated.View style={animatedStyle("dateDesc")}>
                <MaterialIcons name="date-range" size={40} color="#FFCC00" />
              </Animated.View>
              <Text style={styles.optionText}>Fecha (Más Lejano)</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.optionButton}
              onPress={() => handleSelect("priceAsc", "priceAsc")}
            >
              <Animated.View style={animatedStyle("priceAsc")}>
                <MaterialIcons name="attach-money" size={40} color="#FFCC00" />
              </Animated.View>
              <Text style={styles.optionText}>Precio (Más Barato)</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.optionButton}
              onPress={() => handleSelect("priceDesc", "priceDesc")}
            >
              <Animated.View style={animatedStyle("priceDesc")}>
                <MaterialIcons name="money-off" size={40} color="#FFCC00" />
              </Animated.View>
              <Text style={styles.optionText}>Precio (Más Caro)</Text>
            </TouchableOpacity>

            {/* Botón para cerrar */}
            <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
              <Text style={styles.closeButtonText}>Cerrar</Text>
            </TouchableOpacity>
          </BlurView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "flex-end", // Posiciona el modal en la parte inferior
    alignItems: "center",
  },
  modalContent: {
    width: "90%",
    marginBottom: 50, // Espacio en la parte inferior
    borderRadius: 30, // Bordes redondeados
    overflow: "hidden", // Asegura que el contenido respete el borderRadius
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 15,
  },
  blurContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 30,
    padding: 30,
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 25,
    color: "#fff",
  },
  optionButton: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  optionText: {
    marginLeft: 20,
    fontSize: 18,
    color: "#fff",
  },
  closeButton: {
    marginTop: 30,
    backgroundColor: "#FFCC00",
    borderRadius: 15,
    paddingVertical: 15,
    paddingHorizontal: 30,
  },
  closeButtonText: {
    color: "#333",
    fontSize: 18,
    fontWeight: "700",
  },
});
