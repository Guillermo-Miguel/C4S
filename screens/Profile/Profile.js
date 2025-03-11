import React, { useState, useEffect, useContext } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
} from "react-native";
import LottieView from "lottie-react-native";
import { UserContext } from "../../screens/UserContext";
import { fetchAllEventsByUser } from "../../API/API";
import { useNavigation } from "@react-navigation/native";

export default function Profile() {
  const user = useContext(UserContext);
  const email = user?.email;
  const navigation = useNavigation();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  // "asc": eventos ordenados de fecha más cercana, "desc": de fecha más lejana
  const [sortOrder, setSortOrder] = useState("asc");

  useEffect(() => {
    if (email) {
      loadUserEvents();
    }
  }, [email]);

  const loadUserEvents = async () => {
    if (!email) return;
    setLoading(true);
    try {
      const data = await fetchAllEventsByUser(email);
      setEvents(data);
    } catch (error) {
      console.error("Error al obtener eventos:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditEvent = (event) => {
    navigation.navigate("EditEvent", { event });
  };

  const toggleSortOrder = () => {
    setSortOrder((prevOrder) => (prevOrder === "asc" ? "desc" : "asc"));
  };

  // Ordenamos los eventos según la fecha
  const sortedEvents = [...events].sort((a, b) => {
    const dateA = new Date(a.date);
    const dateB = new Date(b.date);
    return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
  });

  const renderEvent = ({ item }) => {
    const eventDate = new Date(item.date);
    const currentDate = new Date();
    // Si la fecha del evento es futura o actual, se muestra en verde; de lo contrario, en rojo.
    const dateColor = eventDate >= currentDate ? "green" : "red";

    return (
      <TouchableOpacity onPress={() => handleEditEvent(item)}>
        <View style={styles.eventCard}>
          <Text style={styles.eventTitle}>{item.title}</Text>
          <Text style={[styles.eventDate, { color: dateColor }]}>{item.date}</Text>
          <Text style={styles.eventDescription}>{item.description}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.mainContainer}>
        {/* Encabezado de información del usuario */}
        <Text style={styles.headerTitle}>Información del Usuario</Text>
        {/* Animación JSON */}
        <LottieView
          source={require("../../assets/animations/profile.json")}
          autoPlay
          loop
          style={styles.lottieAnimation}
        />
        {/* Tarjeta con datos del usuario */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Username:</Text>
            <Text style={styles.infoValue}>{user?.username || "N/A"}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Email:</Text>
            <Text style={styles.infoValue}>{user?.email || "N/A"}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Edad:</Text>
            <Text style={styles.infoValue}>{user?.age || "N/A"}</Text>
          </View>
        </View>

        {/* Encabezado de eventos en una sola fila */}
        <View style={styles.eventsHeader}>
          <Text style={styles.sectionTitle}>Mis eventos</Text>
          <View style={styles.orderContainer}>
            <Text style={styles.orderLabel}>Ordenar:</Text>
            <TouchableOpacity onPress={toggleSortOrder} style={styles.sortButton}>
              <Text style={styles.sortButtonText}>
                {sortOrder === "asc" ? "Más Cercano" : "Más Lejano"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color="#007bff" />
        ) : sortedEvents.length > 0 ? (
          <FlatList
            data={sortedEvents}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderEvent}
            contentContainerStyle={styles.eventsList}
          />
        ) : (
          <Text style={styles.noEventsText}>No hay eventos disponibles</Text>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#000",
  },
  mainContainer: {
    flex: 1,
    padding: 20,
    backgroundColor: "#000",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
    marginBottom: 10,
  },
  lottieAnimation: {
    width: "100%",
    height: 150,
    alignSelf: "center",
    marginBottom: 20,
  },
  infoCard: {
    backgroundColor: "#121212",
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  infoLabel: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
  },
  infoValue: {
    fontSize: 16,
    color: "#ccc",
  },
  eventsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
  },
  orderContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  orderLabel: {
    fontSize: 16,
    color: "#fff",
    marginRight: 10,
  },
  sortButton: {
    backgroundColor: "#007bff",
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 5,
  },
  sortButtonText: {
    color: "#fff",
    fontSize: 14,
  },
  eventsList: {
    paddingBottom: 20,
  },
  eventCard: {
    backgroundColor: "#121212",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 5,
  },
  eventDate: {
    fontSize: 14,
    marginBottom: 5,
  },
  eventDescription: {
    fontSize: 14,
    color: "#aaa",
  },
  noEventsText: {
    textAlign: "center",
    color: "#777",
    fontSize: 16,
    marginTop: 20,
  },
});
