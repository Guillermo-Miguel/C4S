import React, { useRef, useState } from "react";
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

export default function OrderModal({ visible, onClose, onSort }) {
  const animationValue = useRef(new Animated.Value(0)).current;
  const [selectedOption, setSelectedOption] = useState(null);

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
      onClose(); // Cierra el modal
      setSelectedOption(null); // Restablece la selección
    });
  };

  const animatedStyle = (option) => ({
    transform: [
      {
        scale: selectedOption === option
          ? animationValue.interpolate({
              inputRange: [0, 1],
              outputRange: [1, 3], // Aumenta el tamaño durante la animación
            })
          : 1,
      },
    ],
    opacity: selectedOption === option
      ? animationValue.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 0], // Se desvanece mientras se anima
        })
      : 1,
  });

  return (
    <Modal visible={visible} animationType="fade" transparent={true}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Ordenar por</Text>

          {/* Opciones de Ordenación */}
          <TouchableOpacity
            style={styles.optionButton}
            onPress={() => handleSelect("dateAsc", "dateAsc")}
          >
            <Animated.View style={animatedStyle("dateAsc")}>
              <MaterialIcons name="calendar-today" size={24} color="#6200ee" />
            </Animated.View>
            <Text style={styles.optionText}>Fecha (Más Cercano)</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.optionButton}
            onPress={() => handleSelect("dateDesc", "dateDesc")}
          >
            <Animated.View style={animatedStyle("dateDesc")}>
              <MaterialIcons name="date-range" size={24} color="#6200ee" />
            </Animated.View>
            <Text style={styles.optionText}>Fecha (Más Lejano)</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.optionButton}
            onPress={() => handleSelect("priceAsc", "priceAsc")}
          >
            <Animated.View style={animatedStyle("priceAsc")}>
              <MaterialIcons name="attach-money" size={24} color="#6200ee" />
            </Animated.View>
            <Text style={styles.optionText}>Precio (Más Barato)</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.optionButton}
            onPress={() => handleSelect("priceDesc", "priceDesc")}
          >
            <Animated.View style={animatedStyle("priceDesc")}>
              <MaterialIcons name="money-off" size={24} color="#6200ee" />
            </Animated.View>
            <Text style={styles.optionText}>Precio (Más Caro)</Text>
          </TouchableOpacity>

          {/* Botón para Cerrar */}
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>Cerrar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    backgroundColor: "white",
    borderRadius: 15,
    padding: 20,
    width: "90%",
    alignItems: "center",
    elevation: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#333",
  },
  optionButton: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  optionText: {
    marginLeft: 15,
    fontSize: 16,
    color: "#333",
  },
  closeButton: {
    marginTop: 20,
    backgroundColor: "#6200ee",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  closeButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
});
