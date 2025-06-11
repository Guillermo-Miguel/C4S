import React, { useState, useContext, useRef, useEffect } from "react";

import {
  SafeAreaView,
  View,
  Text,
  Image,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
  Alert,
  Animated, 
  Easing,

} from "react-native";
import { Swipeable } from "react-native-gesture-handler";
import LottieView from "lottie-react-native";
import { UserContext } from "../../screens/UserContext";
import { fetchAllEventsByUser, deleteEvent } from "../../API/API";
import { useNavigation } from "@react-navigation/native";
import * as Notifications from 'expo-notifications';
import { BlurView } from "expo-blur";
import RequiredLogin from "../../components/RequiredLogin";
import { useFocusEffect } from "@react-navigation/native";



const handleGoHome = () => {
  if (navigation) {
    navigation.navigate("Login"); // Ajusta la ruta según tu navegación
  }
};



export default function Profile() {
  const user = useContext(UserContext);
  const emailMayus = user?.email;
  const email = emailMayus.trim().toLowerCase();
  const navigation = useNavigation();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  // "asc": eventos ordenados de fecha más cercana, "desc": de fecha más lejana
  const [sortOrder, setSortOrder] = useState("asc");

    // 👇 AQUÍ va la animación del glow
    const glowAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 5500,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: false,
          }),
          Animated.timing(glowAnim, {
            toValue: 0,
            duration: 5500,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: false,
          }),
        ])
      ).start();
    }, []);
    
  
    const interpolatedGlowColor = glowAnim.interpolate({
      inputRange: [0, 0.5, 1],
      outputRange: ["#ffcc00", "#ff33cc", "#00ffff"],
    });

  useFocusEffect(
    React.useCallback(() => {
      if (email) {
        loadUserEvents();
      }
    }, [email])
  );
  

  const loadUserEvents = async () => {
    if (!email) return;
    setLoading(true);
    try {
      const data = await fetchAllEventsByUser(email);
      setEvents(data);
    } catch (error) {
      console.error("Error al obtener eventos:", error);
    } finally {
      // Añade un pequeño retraso antes de ocultar el spinner
      setTimeout(() => setLoading(false), 500); // 500ms es ideal
    }
  };
  

  const handleEditEvent = (event) => {
    navigation.navigate("EditEvent", { event });
  };

  const toggleSortOrder = () => {
    setSortOrder((prevOrder) => (prevOrder === "asc" ? "desc" : "asc"));
  };

  // Función para confirmar eliminación del evento
  const confirmDelete = (item) => {
    Alert.alert(
      "Confirmar eliminación",
      "¿Estás seguro de eliminar este evento?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () => handleDeleteEvent(item.id),
        },
      ]
    );
  };

  // Función para eliminar el evento (llama a la API y actualiza el estado)
  const handleDeleteEvent = async (eventId) => {
    try {
      // Llama a la función deleteEvent pasándole la id del evento
      await deleteEvent(eventId);
      // Actualiza el estado eliminando el evento borrado
      setEvents((prevEvents) =>
        prevEvents.filter((event) => event.id !== eventId)
      );
      
      // Envía una notificación local indicando que se eliminó el evento
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Evento Eliminado",
          body: "El evento se ha borrado correctamente",
        },
        trigger: null, // Notificación inmediata
      });
    } catch (error) {
      console.error("Error eliminando el evento:", error);
      // En caso de error, también puedes notificarlo
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Error",
          body: "No se pudo eliminar el evento",
        },
        trigger: null,
      });
    }
  };
  // Renderiza la acción de borrado al deslizar con la animación Lottie
  const renderRightActions = (progress, dragX, item) => {
    return (
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => confirmDelete(item)}
      >
        <LottieView
          source={require("../../assets/animations/trash.json")}
          autoPlay
          loop
          style={styles.trashAnimation}
        />
      </TouchableOpacity>
    );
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
    let dateColor = "";

    if (item.cancel) {
      dateColor = "red";
    } else if (currentDate < eventDate) {
      dateColor = "green";
    } else if (currentDate.toDateString() === eventDate.toDateString()) {
      dateColor = "#FFCC00";
    } else {
      dateColor = "grey";
    }



    return (
      <Swipeable
        renderRightActions={(progress, dragX) =>
          renderRightActions(progress, dragX, item)
        }
      >
        <TouchableOpacity onPress={() => handleEditEvent(item)}>
          <View style={styles.eventCard}>
            <View style={styles.eventContainer}>
              {item.image && (
                <Image
                source={{ uri: `data:image/jpeg;base64,${item.image}` }}
                  style={styles.eventImage}
                />
              )}
              <View style={styles.eventText}>
                <Text style={styles.eventTitle}>{item.title}</Text>
                <Text style={[styles.eventDate, { color: dateColor }]}>
                  {item.date}
                </Text>
                <Text style={styles.eventDescription}>{item.description}</Text>
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </Swipeable>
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
          {/*<View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Username:</Text>
            <Text style={styles.infoValue}>{user?.username || "N/A"}</Text>
          </View>*/}
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Email:</Text>
            <Text style={styles.infoValue}>{email || "N/A"}</Text>
          </View>
          <Animated.View
  style={[
    styles.achievementButtonWrapper,
    { shadowColor: interpolatedGlowColor, borderColor: interpolatedGlowColor },
  ]}
>
  <TouchableOpacity
    onPress={() => navigation.navigate("Achievements")}
    activeOpacity={0.9}
    style={styles.achievementButton}
  >
    <View style={styles.buttonContent}>
      <LottieView
        source={require("../../assets/animations/trophy.json")}
        autoPlay
        loop
        style={styles.sideLottie}
      />

      <View style={styles.textWrapper}>
        <Text style={styles.achievementButtonText}>Logros</Text>
      </View>

      <LottieView
        source={require("../../assets/animations/trophy.json")}
        autoPlay
        loop
        style={styles.sideLottie}
      />
    </View>
  </TouchableOpacity>
</Animated.View>




       {/*}   <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Edad:</Text>
            <Text style={styles.infoValue}>{user?.age || "N/A"}</Text>
          </View>*/}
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

        {loading && events.length === 0 ? (
  <ActivityIndicator size="large" color="#007bff" />
) : 
 sortedEvents.length > 0 ? (
<FlatList
  data={sortedEvents}
  keyExtractor={(item) => item.id.toString()}
  renderItem={renderEvent}
  contentContainerStyle={styles.eventsList}
  refreshing={loading}
  onRefresh={loadUserEvents}
/>

        ) : (
          <Text style={styles.noEventsText}>No hay eventos disponibles</Text>
        )}
      </View>
           {/* Bloqueador para usuarios invitados */}
{user.email === "invitado" && (
  <BlurView
    intensity={80}
    tint="dark"
    pointerEvents="auto"            // capta los toques
    style={[
      StyleSheet.absoluteFill,
      styles.guestOverlay,          // ⬅️ nuevo estilo
    ]}
  >
    <RequiredLogin onGoHome={handleGoHome} />
  </BlurView>
)}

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
  // añade en StyleSheet
guestOverlay: {
  zIndex: 9999,   // iOS
  elevation: 999, // Android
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
  eventContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  eventImage: {
    width: 50,
    height: 50,
    borderRadius: 5,
    marginRight: 10,
    resizeMode: "cover",
  },
  eventText: {
    flex: 1,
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
  deleteButton: {
    backgroundColor: "red",
    justifyContent: "center",
    alignItems: "center",
    width: 80,
    marginVertical: 10,
    borderRadius: 10,
  },
  trashAnimation: {
    width: 50,
    height: 50,
  },

  achievementButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1e1e1e",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
    shadowColor: "#ffcc00",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
    elevation: 6,
    marginTop: 20,
    borderWidth: 1,
    borderColor: "#ffcc00",
  },

  achievementButtonText: {
    color: "#ffcc00",
    fontSize: 20,
    fontWeight: "bold",
    textShadowColor: "#000",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  achievementButtonWrapper: {
  borderWidth: 1.5,
  borderRadius: 14,
  padding: 2,
  marginTop: 20,
  shadowOffset: { width: 0, height: 0 },
  shadowOpacity: 0.9,
  shadowRadius: 10,
  elevation: 10,
},
achievementButton: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: "#1e1e1e",
  borderRadius: 12,
  paddingVertical: 12,
  paddingHorizontal: 20,
},
buttonContent: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  width: "100%",
},

sideLottie: {
  width: 40,
  height: 40,
  transform: [{ scale: 1.8 }],
},

textWrapper: {
  flex: 1,
  alignItems: "center",
  justifyContent: "center",
},


  
});
