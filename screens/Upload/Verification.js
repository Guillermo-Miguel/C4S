import React, { useState } from "react";
import { View, Modal, Button } from "react-native";
import CreatedEvent from "./CreatedEvent";

export default function ParentComponent() {
  const [isFormVisible, setIsFormVisible] = useState(false);

  // Función para manejar el envío del formulario
  const handleFormSubmit = (formData) => {
    console.log("Datos del formulario enviados:", formData);
    // Aquí puedes procesar los datos, enviarlos a una API, etc.
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Button title="Abrir Formulario" onPress={() => setIsFormVisible(true)} />
      <Modal visible={isFormVisible} animationType="slide">
        <CreatedEvent
          onSubmit={handleFormSubmit} // Se pasa la función al componente
          onClose={() => setIsFormVisible(false)} // Para cerrar el formulario
        />
      </Modal>
    </View>
  );
}
