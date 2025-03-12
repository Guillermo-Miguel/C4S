import React, { useState, useEffect } from "react";
import {
  SafeAreaView,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { fetchUnverifiedEvents, updateEventoVerificado, updateEventoEliminado } from "../../API/API";

export default function EventList() {
  const [eventList, setEventList] = useState([]);
  const navigation = useNavigation();

  // Cargar eventos no verificados
  const loadUnverifiedEvents = async () => {
    try {
      const events = await fetchUnverifiedEvents();
      setEventList(events);
    } catch (error) {
      Alert.alert("Error", "No se pudieron cargar los eventos.");
      console.error(error);
    }
  };

  // Ejecutar al montar el componente
  useEffect(() => {
    loadUnverifiedEvents();
  }, []);

  // Confirmar y manejar aceptación de un evento
  const handleAccept = (id) => {
    Alert.alert(
      "Confirmación",
      "¿Estás seguro de que deseas verificar este evento?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Aceptar",
          onPress: async () => {
            try {
              await updateEventoVerificado(id);
              Alert.alert("Evento Aceptado", `Has aceptado el evento con ID: ${id}`);
              setEventList((prev) => prev.filter((event) => event.id !== id));
            } catch (error) {
              Alert.alert("Error", "No se pudo actualizar el estado del evento.");
              console.error(error);
            }
          },
        },
      ]
    );
  };

  // Confirmar y manejar rechazo de un evento
  const handleDeny = (id) => {
    Alert.alert(
      "Eliminación",
      "¿Estás seguro de que deseas denegar y eliminar este evento?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Eliminar",
          onPress: async () => {
            await updateEventoEliminado(id);
            Alert.alert("Evento Denegado", `Has denegado el evento con ID: ${id}`);
            setEventList((prev) => prev.filter((event) => event.id !== id));
          },
        },
      ]
    );
  };

  // Navegar al detalle del evento
  const handlePress = (item) => {
    navigation.navigate("Detail", { item });
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => handlePress(item)}
      style={styles.eventCard}
    >
      <Image source={{ uri: `data:image/jpeg;base64,${item.image}` }} 
      style={styles.eventImage} />
      <Text style={styles.eventTitle}>{item.title}</Text>
      <Text style={styles.eventDetails}>{item.description}</Text>
      <Text style={styles.eventDetails}>Fecha: {item.date}</Text>
      <Text style={styles.eventDetails}>Lugar: {item.site}</Text>
      <Text style={styles.eventDetails}>Estilo: {item.style}</Text>
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.acceptButton]}
          onPress={() => handleAccept(item.id)}
        >
          <Text style={styles.buttonText}>Aceptar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.denyButton]}
          onPress={() => handleDeny(item.id)}
        >
          <Text style={styles.buttonText}>Denegar</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Lista de Eventos</Text>
      <FlatList
        data={eventList}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No hay eventos disponibles.</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f4f4f4",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  eventCard: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  eventImage: {
    width: "100%",
    height: 150,
    borderRadius: 8,
    marginBottom: 10,
  },
  eventTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 5,
  },
  eventDetails: {
    fontSize: 14,
    color: "#555",
    marginBottom: 5,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  button: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
    marginHorizontal: 5,
  },
  acceptButton: {
    backgroundColor: "#28a745",
  },
  denyButton: {
    backgroundColor: "#dc3545",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  emptyText: {
    textAlign: "center",
    color: "#555",
    marginTop: 20,
  },
});
