import React, { useState, useEffect } from "react";
import { View, TextInput, TouchableOpacity, Text, Image } from "react-native";
import { useToast } from "react-native-toast-notifications";
import styles from "../../../styles";
import mainLogo from "../../../assets/l4s.png";
import SkeletonLoader from "../../../components/SkeletonLoader"; // Importa el Skeleton Loader
import { API_URL } from "../../../API/API"


export default function RegisterScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(true); // Controla si está cargando
  const toast = useToast();

  useEffect(() => {
    // Simula la carga de datos como la imagen del logo
    const timer = global.setTimeout(() => setIsLoading(false), 1100); // Simula 2 segundos de carga
    return () => global.clearTimeout(timer); // Limpia el temporizador
  }, []);

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleRegister = () => {
    if (!validateEmail(email)) {
      toast.show("Por favor, introduce un correo válido", {
        type: "danger",
        placement: "top",
        duration: 3000,
      });
      return;
    }

    if (password === "" || confirmPassword === "") {
      toast.show("Por favor, introduzca una contraseña", {
        type: "danger",
        placement: "top",
        duration: 3000,
      });
      return;
    }

    if (password !== confirmPassword) {
      toast.show("Las contraseñas no coinciden", {
        type: "danger",
        placement: "top",
        duration: 3000,
      });
      return;
    }

    // Generar código de verificación y navegar al verificador
    const verificationCode = Math.floor(
      100000 + Math.random() * 900000,
    ).toString();
    sendVerificationEmail(email, verificationCode); // Simula el envío
    navigation.navigate("VerifyEmail", { email, verificationCode, password, roles: ["ROLE_USUARIO"] }); // Navega con datos
  };

  const sendVerificationEmail = async (email, code) => {
    try {
      const response = await fetch("http://192.168.31.11:9191/email/send-code", {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
          // Si tu API requiere autenticación, incluye aquí el header Authorization:
          // 'Authorization': 'Bearer <tu-token>'
        },
        body: JSON.stringify({ email, code })
      });
  
      if (response.ok) {
        console.log(`Correo enviado a ${email} con código: ${code}`);
        toast.show("Correo enviado", {
          type: "info",
          placement: "top",
          duration: 3000,
        });
      } else {
        console.error("Error al enviar el correo, código de estado:", response.status);
        toast.show("Error al enviar correo", {
          type: "danger",
          placement: "top",
          duration: 3000,
        });
      }
    } catch (error) {
      console.error("Error de red:", error);
      toast.show("Error de red", {
        type: "danger",
        placement: "top",
        duration: 3000,
      });
    }
  };
  

  if (isLoading) {
    return <SkeletonLoader />; // Muestra el skeleton loader mientras se carga
  }

  return (
    <View style={styles.container}>
      <Image source={mainLogo} style={styles.registerImage} />
      <View style={styles.formContainer}>
        <TextInput
          placeholder="Correo electrónico"
          placeholderTextColor="#ccc"
          style={styles.input}
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          placeholder="Contraseña"
          placeholderTextColor="#ccc"
          style={styles.input}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
        <TextInput
          placeholder="Confirmar Contraseña"
          placeholderTextColor="#ccc"
          style={styles.input}
          secureTextEntry
          value={confirmPassword}
          onChangeText={setConfirmPassword}
        />
        <TouchableOpacity style={styles.modernButton} onPress={handleRegister}>
          <Text style={styles.modernButtonText}>Registrarse</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
