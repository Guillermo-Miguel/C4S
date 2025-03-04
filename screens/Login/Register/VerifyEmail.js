import axios from "axios";
import React, { useState } from "react";
import { View, TextInput, TouchableOpacity, Text } from "react-native";
import styles from "../../../styles";
import { useToast } from "react-native-toast-notifications";

const API_URL = "http://192.168.31.11:9191"; // Cambia por tu URL base
const REGISTER_ENDPOINT = "/auth/register-user";

export default function VerifyEmailScreen({ route, navigation }) {
  const { email, password, roles, verificationCode } = route.params;
  const [inputCode, setInputCode] = useState("");
  const toast = useToast();

  const handleVerify = async () => {
    if (inputCode === verificationCode) {
      try {
        // Formatea los roles para enviarlos en el formato esperado
        const formattedRoles = roles && roles.length > 0 ? roles.map(role => role.toLowerCase()) : ["usuario"];
        
        const payload = {
          username: email, // Asigna el email como username
          email: email,
          password: password,
          roles: formattedRoles, // Enviar roles en formato compatible
        };
        
        console.log("Payload enviado:", payload);
        
        const response = await axios.post(`${API_URL}${REGISTER_ENDPOINT}`, payload);
        
        toast.show(response.data.message || "Registro exitoso", {
          type: "success",
          placement: "top",
          duration: 3000,
        });

        // Navega a la pantalla de inicio de sesión
        navigation.navigate("Login");
      } catch (error) {
        console.error("Error al registrar:", error);
        toast.show(
          "Error al completar el registro",
          {
            type: "danger",
            placement: "top",
            duration: 3000,
          }
        );
      }
    } else {
      toast.show("El código ingresado es incorrecto.", {
        type: "danger",
        placement: "top",
        duration: 3000,
      });
    }
  };

  const handleResend = () => {
    const newCode = Math.floor(100000 + Math.random() * 900000).toString();
    console.log(`Reenviando código a ${email}: ${newCode}`);
    toast.show("Correo reenviado con un nuevo código.", {
      type: "info",
      placement: "top",
      duration: 3000,
    });
  };

  return (
    <View style={styles.containerCentered}>
      <Text style={styles.titleVE}>Verificar Correo</Text>
      <Text style={styles.subtitle}>
        Hemos enviado un código a:
        <Text style={styles.emailHighlight}> {email}</Text>
      </Text>
      <TextInput
        placeholder="Código de verificación"
        placeholderTextColor="white"
        style={styles.inputVE}
        keyboardType="numeric"
        value={inputCode}
        onChangeText={setInputCode}
      />
      <TouchableOpacity style={styles.modernButtonVE} onPress={handleVerify}>
        <Text style={styles.modernButtonTextVE}>Verificar</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.additionalButtonVE}
        onPress={handleResend}
      >
        <Text style={styles.additionalButtonTextVE}>Reenviar Código</Text>
      </TouchableOpacity>
    </View>
  );
}
