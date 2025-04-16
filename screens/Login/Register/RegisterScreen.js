import React, { useState, useEffect } from "react";
import { View, TextInput, TouchableOpacity, Text, Image, ActivityIndicator } from "react-native";
import { useToast } from "react-native-toast-notifications";
import { MaterialIcons } from '@expo/vector-icons';
import styles from "../../../styles";
import mainLogo from "../../../assets/l4s.png";
import SkeletonLoader from "../../../components/SkeletonLoader";
import { API_URL } from "../../../API/API";


export default function RegisterScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(true); // Controla si está cargando
  const toast = useToast();
  const [emailStatus, setEmailStatus] = useState("idle"); // idle, checking, valid, invalid

useEffect(() => {
  const timer = setTimeout(() => {
    setIsLoading(false);
  }, 1100);

  return () => clearTimeout(timer);
}, []);

  
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      const checkEmail = async () => {
        if (!validateEmail(email)) {
          setEmailStatus("invalid");
          return;
        }
  
        setEmailStatus("checking");
  
        try {
          const res = await fetch(`${API_URL}/email/check-email`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email })
          });
  
          const result = await res.json();
          setEmailStatus(result.exists ? "invalid" : "valid");
  
        } catch (error) {
          console.error("Error al verificar email", error);
          setEmailStatus("invalid");
        }
      };
  
      if (email !== "") {
        checkEmail();
      } else {
        setEmailStatus("idle");
      }
  
    }, 500); // Espera 500ms después de escribir
  
    return () => clearTimeout(delayDebounceFn);
  }, [email]);
  

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleRegister = async () => {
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
  
    try {
      
  
     
  
      if (emailStatus !== "valid") {
        toast.show("Correo inválido o ya registrado", {
          type: "danger",
          placement: "top",
          duration: 3000,
        });
        return;
      }
      
      // Si no existe, continúa con el proceso
      const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
      await sendVerificationEmail(email, verificationCode);
      navigation.navigate("VerifyEmail", {
        email,
        verificationCode,
        password,
        roles: ["ROLE_USUARIO"]
      });
  
    } catch (error) {
      console.error("Error comprobando correo:", error);
      toast.show("Error al comprobar el correo", {
        type: "danger",
        placement: "top",
        duration: 3000,
      });
    }
  };
  

  const sendVerificationEmail = async (email, code) => {
    try {
      const response = await fetch(`${API_URL}/email/send-code`, {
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
      <View style={{ flexDirection: "row", alignItems: "center", position: "relative" }}>
      <TextInput
  placeholder="Correo electrónico"
  placeholderTextColor="#ccc"
  style={[styles.input, { flex: 1 }]}
  keyboardType="email-address"
  autoCapitalize="none"
  value={email}
  onChangeText={(text) => setEmail(text.trim().toLowerCase())}

/>

  {emailStatus === "checking" && (
    <ActivityIndicator size="small" color="#999" style={{ position: "absolute", right: 10 }} />
  )}
  {emailStatus === "valid" && (
    <MaterialIcons name="check-circle" size={24} color="green" style={{ position: "absolute", right: 10 }} />
  )}
  {emailStatus === "invalid" && (
    <MaterialIcons name="error" size={24} color="red" style={{ position: "absolute", right: 10 }} />
  )}
</View>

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
