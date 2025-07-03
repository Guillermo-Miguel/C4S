import React, { useRef, useEffect, useContext } from "react";
import {
  View,
  ImageBackground,
  Text,
  TouchableOpacity,
  Linking,
  ScrollView,
  Animated,
  Alert,
  Share,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Modal
} from "react-native";
import { FontAwesome5 } from "@expo/vector-icons";
import MapView, { Marker } from "react-native-maps";
import {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import styles from "../styles";
import ZoomableImage from "../components/ZoomableImage";
import * as Calendar from "expo-calendar";
import LottieView from "lottie-react-native";
import ChatsSection from "../components/ChatsSection";
import { UserContext } from "../screens/UserContext";
import BackgroundWrapper from "../components/Background"; // Asegúrate de la ruta
import RequiredLogin from "../components/RequiredLogin"; // Ajusta la ruta si es distinta
import { updateUserAchievements } from "../API/API";




export default function DetailEvent({ route }) {
  const { item } = route.params;
  const user = useContext(UserContext);
  const email = user?.email;
  const [showRequiredLogin, setShowRequiredLogin] = React.useState(false);
  const isInvitado = !email || email.trim().toLowerCase() === "invitado";
  console.log(isInvitado, email);



  // Animación de entrada para los elementos
  const translateY = useSharedValue(100);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: withSpring(translateY.value) }],
  }));

  useEffect(() => {
    translateY.value = 0;
  }, [translateY]);

  // Obtener latitud y longitud desde item.geolocation
  const [latitude, longitude] = item.geolocation
    .split(" ")
    .map((coord) => parseFloat(coord));

  const currentDate = new Date();
  const eventDate = new Date(item.date);

  let eventStatus = "";
  let eventColor = "";

  if (item.cancel) {
    eventStatus = "Cancelado";
    eventColor = "red";
  } else if (currentDate < eventDate) {
    eventStatus = "Confirmado";
    eventColor = "green";
  } else if (currentDate.toDateString() === eventDate.toDateString()) {
    eventStatus = "Motores en marcha";
    eventColor = "#FFCC00";
  } else {
    eventStatus = "Terminado";
    eventColor = "grey";
  }

  // Función para mostrar información de verificación
  const showVerificationInfo = () => {
    Alert.alert(
      "Verificado por Live4Speed",
      "Este evento ha sido verificado como legítimo por nuestro equipo. Puedes confiar en la autenticidad de los datos proporcionados ✅"
    );
  };

  // Función para abrir la ubicación en Google Maps
  const openMaps = () => {
    const url = `https://www.google.com/maps?q=${latitude},${longitude}`;
    Linking.openURL(url).catch(() =>
      Alert.alert("Error", "No se pudo abrir el mapa.")
    );
  };

  // Función para agregar el evento al calendario
  const addToCalendar = async () => {
    const url = `https://www.google.com/maps?q=${latitude},${longitude}`;
    try {
      if (!item.date || !item.hour || !item.endHour) {
        Alert.alert(
          "Error",
          "Faltan datos necesarios para agregar el evento al calendario. Revisa la fecha y horas del evento."
        );
        return;
      }

      const { status: calendarStatus } = await Calendar.requestCalendarPermissionsAsync();
      const { status: remindersStatus } = await Calendar.requestRemindersPermissionsAsync();

      if (calendarStatus !== "granted" || remindersStatus !== "granted") {
        Alert.alert(
          "Permiso denegado",
          "Se necesitan permisos de calendario y recordatorios para agregar eventos."
        );
        return;
      }

      const calendars = await Calendar.getCalendarsAsync();
      const defaultCalendar = calendars.find((cal) => cal.allowsModifications);

      if (!defaultCalendar) {
        Alert.alert("Error", "No se encontró un calendario editable.");
        return;
      }
  
      
      if (
        typeof item.hour !== "string" ||
        typeof item.endHour !== "string" ||
        !item.hour.includes(":") ||
        !item.endHour.includes(":")
      ) {
        Alert.alert("Error", "Las horas no están en el formato correcto (HH:MM).");
        return;
      }
      
      const [startHour, startMinute] = item.hour.split(":").map(Number);
      const [endHour, endMinute] = item.endHour.split(":").map(Number);
      

      const startDateObj = new Date(item.date);
      startDateObj.setHours(startHour, startMinute, 0, 0);

      const endDateObj = new Date(item.date);
      endDateObj.setHours(endHour, endMinute, 0, 0);


await Calendar.createEventAsync(defaultCalendar.id, {
  title: item.title,
  startDate: startDateObj,
  endDate: endDateObj,
  location: item.site,
  notes: 
    `🔗 Web: ${item.web}\n\n` +
    `📌 Ubicación: ${url} \n\n` +
    `📝 Descripción: ${item.description}\n\n` +
    `Evento creado con Live4Speed`,
  timeZone: "GMT",
});


      Alert.alert("Éxito", "El evento se agregó al calendario.");
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "No se pudo agregar el evento al calendario.");
    }
  };

  // Animaciones para "Motores en marcha"
  const blinkAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (eventStatus === "Motores en marcha") {
      Animated.loop(
        Animated.parallel([
          Animated.sequence([
            Animated.timing(blinkAnim, {
              toValue: 1,
              duration: 1000,
              useNativeDriver: false,
            }),
            Animated.timing(blinkAnim, {
              toValue: 0,
              duration: 1000,
              useNativeDriver: false,
            }),
          ]),
          Animated.sequence([
            Animated.timing(scaleAnim, {
              toValue: 1.1,
              duration: 1000,
              useNativeDriver: false,
            }),
            Animated.timing(scaleAnim, {
              toValue: 1,
              duration: 1000,
              useNativeDriver: false,
            }),
          ]),
        ])
      ).start();
    }
  }, [eventStatus]);

  const animatedTextStyle = {
    color: blinkAnim.interpolate({
      inputRange: [0, 1],
      outputRange: ["#FFCC00", "#FFFF99"],
    }),
    transform: [{ scale: scaleAnim }],
  };

  // Función para compartir el evento
  const handleShare = async () => {
    try {
      const shareMessage = `¡Mira este evento!\n\nTítulo: ${item.title}\nFecha: ${item.date}\nLugar: ${item.site}\n\nMás detalles en: \n http://192.168.31.11:3000/event/${item.id}`;
      const whatsappUrl = `whatsapp://send?text=${encodeURIComponent(shareMessage)}`;
      const canOpen = await Linking.canOpenURL(whatsappUrl);
      if (canOpen) {

        await Linking.openURL(whatsappUrl);

      } else {
      
        await updateUserAchievements(email, { logro8: true });
        await Share.share({ message: shareMessage });
      }
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

return (
  <BackgroundWrapper>
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        style={[styles.screenContainer, { backgroundColor: "transparent" }]}
        contentContainerStyle={styles.scrollContentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Imagen principal con overlay */}
        <ImageBackground
          source={{ uri: `data:image/jpeg;base64,${item.image}` }}
          style={styles.detailImage}
        >
          <View style={styles.overlayContainer}>
            <Text style={styles.overlayTitle}>{item.title}</Text>
            {item.verificated ? (
              <View style={{ flexDirection: "row", alignItems: "center", marginTop: 10 }}>
                <FontAwesome5
                  name="shield-alt"
                  size={18}
                  color="#1DA1F2"
                  style={{ marginRight: 5 }}
                />
                <Text style={{ fontSize: 14, fontWeight: "bold", color: "white" }}>
                  Verificado por L4S
                </Text>
                <TouchableOpacity onPress={showVerificationInfo} style={{ marginLeft: 10 }}>
                  <FontAwesome5 name="info-circle" size={18} color="#1DA1F2" />
                </TouchableOpacity>
              </View>
            ) : (
              <View style={{ flexDirection: "row", alignItems: "center", marginTop: 10 }}>
                <FontAwesome5
                  name="times-circle"
                  size={18}
                  color="lightgray"
                  style={{ marginRight: 5 }}
                />
                <Text style={{ fontSize: 14, fontWeight: "bold", color: "lightgray" }}>
                  Este evento no está verificado
                </Text>
              </View>
            )}
          </View>
        </ImageBackground>

        {/* Detalles del evento */}
        <Animated.View style={[styles.card, animatedStyle]}>
          {eventStatus === "Motores en marcha" ? (
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <LottieView
                source={require("../assets/animations/wheel.json")}
                autoPlay
                loop
                style={{ width: 80, height: 80, marginRight: 10 }}
              />
              <Animated.Text style={[{ fontSize: 20, fontWeight: "bold" }, animatedTextStyle]}>
                {eventStatus}
              </Animated.Text>
              <LottieView
                source={require("../assets/animations/wheel.json")}
                autoPlay
                loop
                style={{ width: 80, height: 80, marginLeft: 15, transform: [{ scaleX: -1 }] }}
              />
            </View>
          ) : (
            <Text style={{ fontSize: 26, fontWeight: "bold", color: eventColor }}>
              {eventStatus}
            </Text>
          )}
          <Text style={styles.detailDescription}>{item.description}</Text>

          <View style={{ flexDirection: "row", alignItems: "center", marginTop: 10 }}>
            <FontAwesome5
              name="calendar-check"
              size={18}
              color="rgb(48, 177, 44)"
              style={{ marginRight: 8 }}
            />
            <Text style={{ fontSize: 16, color: "#CCCCCC" }}>
              <Text style={{ fontWeight: "bold", color: "#FFD700" }}>Fecha: </Text>
              {item.date}
            </Text>
          </View>

          <View style={{ flexDirection: "row", alignItems: "center", marginTop: 10 }}>
            <FontAwesome5
              name="hourglass-half"
              size={18}
              color="rgb(124, 44, 177)"
              style={{ marginRight: 8 }}
            />
            <Text style={{ fontSize: 16, color: "#CCCCCC" }}>
              <Text style={{ fontWeight: "bold", color: "#FFD700" }}>Apertura: </Text>
              {item.hour} 
            </Text>
          </View>

          <View style={{ flexDirection: "row", alignItems: "center", marginTop: 10 }}>
            <FontAwesome5
              name="hourglass-end"
              size={18}
              color="rgb(124, 44, 177)"
              style={{ marginRight: 8 }}
            />
            <Text style={{ fontSize: 16, color: "#CCCCCC" }}>
              <Text style={{ fontWeight: "bold", color: "#FFD700" }}>Cierre: </Text>
              {item.endHour} 
            </Text>
          </View>

          <View style={{ flexDirection: "row", alignItems: "center", marginTop: 10 }}>
            <FontAwesome5
              name="route"
              size={18}
              color="rgb(65, 172, 190)"
              style={{ marginRight: 8 }}
            />
            <Text style={{ fontSize: 16, color: "#CCCCCC" }}>
              <Text style={{ fontWeight: "bold", color: "#FFD700" }}>Lugar: </Text>
              {item.site}
            </Text>
          </View>

          <View style={{ flexDirection: "row", alignItems: "center", marginTop: 10 }}>
            <FontAwesome5
              name="icons"
              size={18}
              color="rgb(206, 78, 142)"
              style={{ marginRight: 8 }}
            />
            <Text style={{ fontSize: 16, color: "#CCCCCC" }}>
              <Text style={{ fontWeight: "bold", color: "#FFD700" }}>Estilo: </Text>
              {item.style}
            </Text>
          </View>
        </Animated.View>

            {/* Resto del contenido: Cartel, Entradas, Ubicación, Calendario, Redes Sociales, Compartir y Chat */}
            {/* ... */}
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>Cartel</Text>
              <View style={styles.sectionBox}>
                <ZoomableImage
                  source={{ uri: `data:image/jpeg;base64,${item.image}` }}
                  style={styles.sectionImage}
                />
              </View>
            </View>

            <View style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>Entradas</Text>
              <View style={styles.sectionBoxticket}>
                {item.price.toLowerCase() === "gratis" ? (
                  <View>
                    <Text style={styles.detailDescriptionticket}>
                      La entrada es gratuita, sujeta a cambios según el organizador del evento.
                    </Text>
                  </View>
                ) : (
                  <View>
                    <Text style={styles.detailDescriptionticket}>
                      Precio: <Text style={{ fontWeight: "bold", color: "#FFD700" }}>{item.price}</Text>€, sujeto a cambios según el organizador del evento.
                    </Text>
                  </View>
                )}
              <TouchableOpacity
  onPress={() => {
    if (isInvitado) {
      setShowRequiredLogin(true);
    } else {
      Linking.openURL(item.urlPrice);
    }
  }}

                  style={[styles.actionButton, { backgroundColor: "#4CAF50", marginTop: 10 }]}
                >
                  <FontAwesome5 name="external-link-alt" size={18} color="white" style={{ marginRight: 10 }} />
                  {item.price.toLowerCase() === "gratis" ? (
                    <Text style={styles.actionButtonText}>Ver Más</Text>
                  ) : (
                    <Text style={styles.actionButtonText}>Compra tus entradas</Text>
                  )}
                </TouchableOpacity>
              </View>

              <Text style={styles.sectionTitle}>Ubicación</Text>
              <View style={styles.sectionBox}>
                <MapView
                  style={styles.map}
                  initialRegion={{
                    latitude,
                    longitude,
                    latitudeDelta: 0.05,
                    longitudeDelta: 0.05,
                  }}
                >
                  <Marker
                    coordinate={{ latitude, longitude }}
                    title={item.title}
                    description={item.description}
                  />
                </MapView>
              </View>
              <TouchableOpacity
  onPress={() => {
    if (isInvitado) {
      setShowRequiredLogin(true);
    } else {
      openMaps();
    }
  }}
  style={styles.actionButton}
>

                <FontAwesome5 name="map-marker-alt" size={18} color="white" style={{ marginRight: 10 }} />
                <Text style={styles.actionButtonText}>Ir al evento</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>Calendario</Text>
              <TouchableOpacity
  onPress={() => {
    if (isInvitado) {
      setShowRequiredLogin(true);
    } else {
      addToCalendar();
    }
  }}

                style={[styles.actionButton, { backgroundColor: "#FF6347" }]}
              >
                <FontAwesome5 name="calendar-plus" size={18} color="white" style={{ marginRight: 10 }} />
                <Text style={styles.actionButtonText}>Añadir al Calendario</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>Redes Sociales</Text>
              <View style={styles.sectionBox}>
                <TouchableOpacity onPress={() => Linking.openURL(item.web)} style={styles.socialButton}>
                  <FontAwesome5 name="globe" size={40} color="#FFD700" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => Linking.openURL(item.instagram)} style={styles.socialButton}>
                  <FontAwesome5 name="instagram" size={40} color="#E1306C" />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>Compartir</Text>
              <TouchableOpacity
                onPress={handleShare}
                style={[styles.actionButton, { backgroundColor: "#1DA1F2" }]}
              >
                <FontAwesome5 name="share-alt" size={18} color="white" style={{ marginRight: 10 }} />
                <Text style={styles.actionButtonText}>Compartir Evento</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.chatSectionContainer}>
              <ChatsSection chats={item.chats} eventId={item.id} userName={email} />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
        <Modal
  visible={showRequiredLogin}
  transparent={true}
  animationType="slide"
  onRequestClose={() => setShowRequiredLogin(false)}
>
  <RequiredLogin />
</Modal>

        </BackgroundWrapper>
  );
}
