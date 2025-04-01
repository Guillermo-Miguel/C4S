// components/ChatsSection.js
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Alert,
  TouchableOpacity,
  ImageBackground,
  ScrollView,
} from "react-native";
import { API_URL } from "../API/API";

export default function ChatsSection({ chats: initialChats, userName = "Anónimo", eventId }) {
  const [chats, setChats] = useState(initialChats || []);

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

  const confirmDeleteChat = (chatId) => {
    Alert.alert(
      "Eliminar mensaje",
      "¿Deseas eliminar este mensaje?",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Aceptar", onPress: () => handleDeleteChat(chatId) }
      ],
      { cancelable: true }
    );
  };

  return (
    <ImageBackground 
      source={require("../assets/back.png")} 
      style={styles.background}
    >
      <View style={styles.container}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>Comentarios</Text>
        </View>
        <ScrollView 
          style={styles.chatList}
          nestedScrollEnabled={true}
          contentContainerStyle={{ paddingVertical: 5 }}
        >
          {chats.map((chat, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => confirmDeleteChat(chat.id)}
              activeOpacity={0.7}
            >
              <View style={styles.chatContainer}>
                <Text style={styles.chatUser}>{chat.user}:</Text>
                <Text style={styles.chatMessage}>{chat.mensaje}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  container: {
    paddingVertical: 15,
    paddingHorizontal: 15,
    backgroundColor: "rgba(0, 0, 0, 0)",
    borderRadius: 10,
    margin: 10,
  },
  titleContainer: {
    borderWidth: 2,
    borderColor: "black",
    padding: 5,
    backgroundColor: "black",
    borderRadius: 5,
    alignSelf: "center",
    marginBottom: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
    textAlign: "center",
    color: "#fff",
    fontFamily: "Georgia",
  },
  chatList: {
    height: 500, // Altura fija para permitir scroll interno
    marginHorizontal: 0,
    marginBottom: 15,
  },
  chatContainer: {
    backgroundColor: "rgb(255, 204, 0)",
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
});
