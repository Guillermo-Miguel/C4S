// components/ChatsSection.js
// components/ChatsSection.js
import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Alert,
  TouchableOpacity,
  ImageBackground,
  Animated,
  Easing,
  Keyboard,
  ScrollView,
  Modal // <- AÑADIDO
} from "react-native";
import { API_URL } from "../API/API";
import { FontAwesome5 } from "@expo/vector-icons";
import RequiredLogin from "../components/RequiredLogin"; // <- AÑADIDO (ajusta ruta si es necesario)

const AnimatedFontAwesome5 = Animated.createAnimatedComponent(FontAwesome5);

export default function ChatsSection({ chats: initialChats, userName = "Anónimo", eventId }) {
  const [chats, setChats] = useState(initialChats || []);
  const [newMessage, setNewMessage] = useState("");
  const [showRequiredLogin, setShowRequiredLogin] = useState(false); // <- NUEVO
  const inputRef = useRef(null);

  const sendAnim = useRef(new Animated.Value(0)).current;
  const sendColor = sendAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#FFAA00', '#FFCC00']
  });

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(sendAnim, {
          toValue: 1,
          duration: 1500,
          easing: Easing.linear,
          useNativeDriver: false,
        }),
        Animated.timing(sendAnim, {
          toValue: 0,
          duration: 1500,
          easing: Easing.linear,
          useNativeDriver: false,
        }),
      ])
    ).start();
  }, []);

  const handleReply = (chat) => {
    setNewMessage(`@${chat.user} `);
    inputRef.current?.focus();
  };

  const handleSend = async () => {
    if (userName.toLowerCase() === "invitado") {
      setShowRequiredLogin(true); // <- Mostrar modal si es invitado
      return;
    }

    if (!newMessage.trim()) return;

    try {
      const url = `${API_URL}/evento/addChat/${eventId}?user=${encodeURIComponent(userName)}&mensaje=${encodeURIComponent(newMessage)}`;
      const response = await fetch(url, { method: "POST" });
      if (response.ok) {
        const newChat = { id: Date.now().toString(), user: userName, mensaje: newMessage };
        setChats((prevChats) => [...prevChats, newChat]);
        setNewMessage("");
        Keyboard.dismiss();
      } else {
        const errorText = await response.text();
        Alert.alert("Error", `No se pudo enviar el mensaje: ${errorText}`);
      }
    } catch (error) {
      console.error("Error enviando chat:", error);
      Alert.alert("Error", "No se pudo conectar al servidor");
    }
  };

  const handleDeleteChat = async (chatId) => {
    try {
      const url = `${API_URL}/evento/deleteChat/${eventId}/${chatId}`;
      const response = await fetch(url, { method: "DELETE" });
      if (response.ok) {
        setChats((prevChats) => prevChats.filter((chat) => chat.id !== chatId));
      } else {
        const errorText = await response.text();
        Alert.alert("Error", `No se pudo eliminar el mensaje: ${errorText}`);
      }
    } catch (error) {
      console.error("Error eliminando chat:", error);
      Alert.alert("Error", "No se pudo conectar al servidor");
    }
  };

  const handleLongPress = (chat) => {
    if (chat.user === userName) {
      Alert.alert(
        "Eliminar mensaje",
        "¿Deseas eliminar este mensaje?",
        [
          { text: "Cancelar", style: "cancel" },
          { text: "Aceptar", onPress: () => handleDeleteChat(chat.id) }
        ],
        { cancelable: true }
      );
    }
  };

  return (
    <ImageBackground 
      source={require("../assets/chat/back.jpg")} 
      style={styles.background}
      blurRadius={10}
    >
      <View style={styles.container}>
        <Text style={styles.title}>Comentarios</Text>
        <ScrollView 
          style={styles.chatList}
          nestedScrollEnabled={true}
          contentContainerStyle={{ paddingVertical: 5 }}
        >
          {chats.map((chat, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => handleReply(chat)}
              onLongPress={() => handleLongPress(chat)}
              activeOpacity={0.7}
            >
              <View style={styles.chatContainer}>
                <Text style={styles.chatUser}>{chat.user}:</Text>
                <Text style={styles.chatMessage}>{chat.mensaje}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <View style={styles.inputContainer}>
          <TextInput
            ref={inputRef}
            style={styles.input}
            placeholder="Escribe tu comentario..."
            placeholderTextColor="#aaa"
            value={newMessage}
            onChangeText={setNewMessage}
          />
          <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
            <AnimatedFontAwesome5 
              name="paper-plane" 
              size={24} 
              style={{ color: sendColor }} 
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Modal con RequiredLogin */}
      <Modal
        visible={showRequiredLogin}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowRequiredLogin(false)}
      >
        <RequiredLogin />
      </Modal>
    </ImageBackground>
  );
}


const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: "100%",
    height: "150%",
  },
  container: {
    paddingVertical: 15,
    paddingHorizontal: 15,
    backgroundColor: "rgba(255, 255, 255, 0)",
    borderRadius: 10,
    margin: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 10,
    textAlign: "center",
    color: "#333",
  },
  chatList: {
    height: 500, // Altura fija para permitir scroll interno
    marginHorizontal: 0,
    marginBottom: 15,
  },
  chatContainer: {
    backgroundColor: "rgba(255, 204, 0, 0.86)",
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    marginHorizontal: 0,
  },
  chatUser: {
    fontWeight: "bold",
    color: "#444",
    marginBottom: 4,
  },
  chatMessage: {
    fontSize: 16,
    color: "#555",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#ccc",
    paddingTop: 10,
  },
  input: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 25,
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: "#ccc",
    fontSize: 16,
    color: "#333",
  },
  sendButton: {
    marginLeft: 10,
    padding: 8,
    borderRadius: 25,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
  },
});
