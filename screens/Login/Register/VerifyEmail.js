import axios from "axios";
import React, { useState } from "react";
import { View, TextInput, TouchableOpacity, Text } from "react-native";
import styles from "../../../styles";
import { useToast } from "react-native-toast-notifications";
import { API_URL } from "../../../API/API";


const REGISTER_ENDPOINT = "/auth/register-user";

export default function VerifyEmailScreen({ route, navigation }) {
  const { email, password, roles, verificationCode } = route.params;
  const [inputCode, setInputCode] = useState("");
  const toast = useToast();

  const handleVerify = async () => {
    if (inputCode === verificationCode) {
      try {
        const formattedRoles = roles && roles.length > 0 ? roles : ["ROLE_USUARIO"];
  
        const payload = {
          username: email,
          email: email,
          password: password,
          roles: formattedRoles,
        };
  
        console.log("Payload enviado:", payload);
  
        const response = await axios.post(`${API_URL}${REGISTER_ENDPOINT}`, payload, {
          headers: {
            'Content-Type': 'application/json',
          },
        });
  
        console.log(response);
        toast.show("Registro exitoso", {
          type: "success",
          placement: "top",
          duration: 3000,
        });
  
        navigation.navigate("Login");
  
      } catch (error) {
        console.error("Error al registrar:", error.response?.data || error.message);
        toast.show("Error al completar el registro", {
          type: "danger",
          placement: "top",
          duration: 3000,
        });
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
