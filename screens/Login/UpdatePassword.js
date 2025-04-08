import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Easing,
  ActivityIndicator,
} from 'react-native';
import LottieView from 'lottie-react-native';
import { API_URL } from '../../API/API';

export const ForgotPasswordScreen = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [emailSent, setEmailSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const messageOpacity = useRef(new Animated.Value(0)).current;
  const lottieRef = useRef(null);

  useEffect(() => {
    let timer;
    if (cooldown > 0) {
      timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [cooldown]);

  const showMessage = (text, type) => {
    setMessage(text);
    setMessageType(type);
    Animated.sequence([
      Animated.timing(messageOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
        easing: Easing.out(Easing.ease),
      }),
      Animated.delay(5000),
      Animated.timing(messageOpacity, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
        easing: Easing.in(Easing.ease),
      }),
    ]).start();
  };

  const handlePasswordRequest = async () => {
    if (!email) {
      showMessage('Por favor, introduce tu email', 'error');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/password/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });

      const data = await response.text();
      if (response.ok) {
        showMessage(data, 'success');
        if (lottieRef.current) {
          lottieRef.current.play(0, 100);
        }
        setEmailSent(true);
        setCooldown(30);
      } else {
        showMessage(data || 'Error al enviar la solicitud de recuperación.', 'error');
      }
    } catch (error) {
      console.error('Error en la solicitud de recuperación:', error);
      showMessage('No se pudo enviar la solicitud.', 'error');
    }
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <LottieView
        ref={lottieRef}
        source={require('../../assets/animations/check.json')}
        loop={false}
        autoPlay={false}
   
        style={styles.lottie}
      />

      <Text style={styles.title}>Recuperar Contraseña</Text>
      <Text style={styles.infoText}>
        Se enviará un correo para restablecer tu contraseña.
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Introduce tu email"
        placeholderTextColor="#ccc"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />

      <TouchableOpacity
        style={[
          styles.button,
          (loading || cooldown > 0) && styles.buttonDisabled,
        ]}
        onPress={handlePasswordRequest}
        disabled={loading || cooldown > 0}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>
            {emailSent ? 'Reenviar' : 'Enviar Email'}
          </Text>
        )}
      </TouchableOpacity>

      {emailSent && cooldown > 0 && (
        <Text style={styles.cooldownText}>
          Podrás volver a solicitar un correo en: (0:{cooldown < 10 ? `0${cooldown}` : cooldown})
        </Text>
      )}

      <Animated.View style={[styles.messageContainer, { opacity: messageOpacity }]}>
        <Text
          style={[
            styles.messageText,
            messageType === 'error' ? styles.errorText : styles.successText,
          ]}
        >
          {message}
        </Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000', // Fondo negro
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  lottie: {
    width: 100,
    height: 100,
    alignSelf: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 15,
  },
  infoText: {
    color: '#ccc',
    textAlign: 'center',
    marginBottom: 25,
    fontSize: 16,
  },
  input: {
    height: 50,
    borderColor: '#444',
    borderWidth: 1,
    borderRadius: 12,
    backgroundColor: '#111',
    paddingHorizontal: 15,
    fontSize: 16,
    color: '#fff',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#1DA1F2',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  cooldownText: {
    color: '#aaa',
    textAlign: 'center',
    marginTop: 10,
  },
  messageContainer: {
    alignItems: 'center',
    padding: 10,
  },
  messageText: {
    fontSize: 16,
  },
  errorText: {
    color: 'red',
  },
  successText: {
    color: 'lightgreen',
  },
});

export default ForgotPasswordScreen;
