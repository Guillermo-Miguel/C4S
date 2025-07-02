import React, { useState, useEffect } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  TouchableWithoutFeedback,
  Keyboard,
  Platform
} from "react-native";
import Toast from "react-native-toast-message";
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
  const [emailStatus, setEmailStatus] = useState("idle"); // idle, checking, valid, invalid
  const [isSending, setIsSending] = useState(false); // NUEVO estado
  const [passwordStrength, setPasswordStrength] = useState(0); // de 0 a 100
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  
  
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
      Toast.show("Por favor, introduce un correo válido", {
        type: "danger",
        placement: "top",
        duration: 3000,
      });
      return;
    }
    
    if (password === "" || confirmPassword === "") {
      Toast.show("Por favor, introduzca una contraseña", {
        type: "danger",
        placement: "top",
        duration: 3000,
      });
      return;
    }
    
    if (password !== confirmPassword) {
      Toast.show("Las contraseñas no coinciden", {
        type: "danger",
        placement: "top",
        duration: 3000,
      });
      return;
    }
    
    if (emailStatus !== "valid") {
      Toast.show("Correo inválido o ya registrado", {
        type: "danger",
        placement: "top",
        duration: 3000,
      });
      return;
    }
    
    try {
      setIsSending(true); // Deshabilita el botón y muestra loading
      
      const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
      await sendVerificationEmail(email, verificationCode);
      
      setIsSending(false); // Reactiva el botón
      
      navigation.navigate("VerifyEmail", {
        email,
        verificationCode,
        password,
        roles: ["ROLE_USUARIO"]
      });
      
    } catch (error) {
      setIsSending(false); // Reactiva el botón si hay error
      console.error("Error comprobando correo:", error);
      Toast.show("Error al comprobar el correo", {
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
        Toast.show("Correo enviado", {
          type: "info",
          placement: "top",
          duration: 3000,
        });
      } else {
        console.error("Error al enviar el correo, código de estado:", response.status);
        Toast.show("Error al enviar correo", {
          type: "danger",
          placement: "top",
          duration: 3000,
        });
      }
    } catch (error) {
      console.error("Error de red:", error);
      Toast.show("Error de red", {
        type: "danger",
        placement: "top",
        duration: 3000,
      });
    }
  };
  
  const evaluatePasswordStrength = (pwd) => {
    let strength = 0;
    if (pwd.length >= 6) strength += 30;
    if (/[A-Z]/.test(pwd)) strength += 20;
    if (/[0-9]/.test(pwd)) strength += 20;
    if (/[^A-Za-z0-9]/.test(pwd)) strength += 30;
    return strength;
  };
  
  if (isLoading) {
    return <SkeletonLoader />; // Muestra el skeleton loader mientras se carga
  }
  
 return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: styles.container.backgroundColor || "#000" }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.select({ ios: 0, android: 20 })}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView
          style={{ flex: 1, backgroundColor: "transparent" }}
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.container, { padding: 16 }]}>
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

{/* Campo de contraseña */}
{/* Campo contraseña con botón de mostrar */}
<View style={{ flexDirection: 'row', alignItems: 'center', position: 'relative' }}>
  <TextInput
    placeholder="Contraseña"
    placeholderTextColor="#ccc"
    style={[styles.input, { flex: 1, paddingRight: 40 }]} // paddingRight para dejar hueco al icono
    secureTextEntry={!showPassword}
    value={password}
    onChangeText={(text) => {
      setPassword(text);
      setPasswordStrength(evaluatePasswordStrength(text));
    }}
  />
  <TouchableOpacity
    onPress={() => setShowPassword(!showPassword)}
    style={{
      position: 'absolute',
      right: 10,
      top: '50%',
      transform: [{ translateY: -20 }] // centrado vertical (24px/2)
    }}
    
  >
    <MaterialIcons name={showPassword ? "visibility-off" : "visibility"} size={24} color="#aaa" />
  </TouchableOpacity>
</View>








       {/* Campo confirmar contraseña con botón de mostrar */}
<View style={{ flexDirection: 'row', alignItems: 'center', position: 'relative' }}>
  <TextInput
    placeholder="Confirmar Contraseña"
    placeholderTextColor="#ccc"
    style={[styles.input, { flex: 1, paddingRight: 40 }]}
    secureTextEntry={!showConfirmPassword}
    value={confirmPassword}
    onChangeText={setConfirmPassword}
  />
  <TouchableOpacity
    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
    style={{
      position: 'absolute',
      right: 10,
      top: '50%',
      transform: [{ translateY: -20 }] // centrado vertical (24px/2)
    }}
    
  >
    <MaterialIcons name={showConfirmPassword ? "visibility-off" : "visibility"} size={28} color="#aaa" />
  </TouchableOpacity>
</View>

{/* Barra y texto alineados a la izquierda */}
{password.length > 0 && (
  <View style={{ alignItems: 'flex-start', width: '100%', marginVertical: 10 }}>
    {/* Barra contenedor */}
    <View
      style={{
        width: '100%',
        height: 10,
        backgroundColor: '#ddd',
        borderRadius: 5,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Barra interna */}
      <View
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: `${passwordStrength}%`,
          backgroundColor:
            passwordStrength < 30
              ? 'red'
              : passwordStrength < 60
              ? 'orange'
              : passwordStrength < 80
              ? 'gold'
              : 'green',
        }}
      />
    </View>

    {/* Texto de fuerza */}
    <Text
      style={{
        marginTop: 4,
        fontSize: 12,
        textAlign: 'left',
        alignSelf: 'flex-start',
        color:
          passwordStrength < 30
            ? 'red'
            : passwordStrength < 60
            ? 'orange'
            : passwordStrength < 80
            ? '#b59f00'
            : 'green',
      }}
    >
      {passwordStrength < 30
        ? 'Contraseña muy débil'
        : passwordStrength < 60
        ? 'Contraseña débil'
        : passwordStrength < 80
        ? 'Contraseña aceptable'
        : 'Contraseña fuerte'}
    </Text>
  </View>
)}

<TouchableOpacity
  style={[styles.modernButton, isSending && { opacity: 0.6 }]}
  onPress={handleRegister}
  disabled={isSending}
>
  {isSending ? (
    <ActivityIndicator color="#fff" />
  ) : (
    <Text style={styles.modernButtonText}>Registrarse</Text>
  )}
</TouchableOpacity>
</View>
          </View>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
 
  );
}
