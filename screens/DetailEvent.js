import React, { useRef, useEffect } from "react";
import {
  View,
  ImageBackground,
  Text,
  TouchableOpacity,
  Linking,
  ScrollView,
  Animated,
  Alert
  
} from "react-native";
import { FontAwesome5 } from "@expo/vector-icons";
import MapView, { Marker } from "react-native-maps";
import {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import styles from "../styles";
import ZoomableImage from "../components/ZoomableImage"; // Ajusta la ruta según dónde lo guardes
import * as Calendar from "expo-calendar";
import LottieView from "lottie-react-native"; // Importa LottieView



export default function DetailEvent({ route }) {
  const { item } = route.params;


  // Animación de entrada para los elementos
  const translateY = useSharedValue(100);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: withSpring(translateY.value) }],
  }));

  React.useEffect(() => {
    translateY.value = 0;
  });

  const [latitude, longitude] = item.geolocation
  .split(" ") // Divide la cadena en dos partes: latitud y longitud
  .map((coord) => parseFloat(coord)); // Convierte cada parte a número flotante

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
  
  // Función para mostrar la descripción del verificado
  const showVerificationInfo = () => {
    Alert.alert(
      "Verificado por Live4Speed",
      "Este evento ha sido verificado como legítimo por nuestro equipo. Puedes confiar en la autenticidad de los datos proporcionados."
    );
  };


    // Función para abrir el mapa con las coordenadas
    const openMaps = () => {
      const url = `https://www.google.com/maps?q=${latitude},${longitude}`;
      Linking.openURL(url).catch(() =>
        Alert.alert("Error", "No se pudo abrir el mapa.")
      );
    };

    const addToCalendar = async () => {
      try {
        // Validar que existan las propiedades necesarias
        if (!item.date || !item.hour || !item.EndHour) {
          Alert.alert(
            "Error",
            "Faltan datos necesarios para agregar el evento al calendario. Revisa la fecha y horas del evento."
          );
          return;
        }
    
        // Solicitar permisos para el calendario y los recordatorios
        const { status: calendarStatus } = await Calendar.requestCalendarPermissionsAsync();
        const { status: remindersStatus } = await Calendar.requestRemindersPermissionsAsync();
    
        if (calendarStatus !== "granted" || remindersStatus !== "granted") {
          Alert.alert(
            "Permiso denegado",
            "Se necesitan permisos de calendario y recordatorios para agregar eventos."
          );
          return;
        }
    
        // Obtener los calendarios disponibles
        const calendars = await Calendar.getCalendarsAsync();
        const defaultCalendar = calendars.find((cal) => cal.allowsModifications);
    
        if (!defaultCalendar) {
          Alert.alert("Error", "No se encontró un calendario editable.");
          return;
        }
    
        // Construir las fechas de inicio y fin usando item.date, item.hour y item.EndHour
        const [startHour, startMinute] = item.hour.split(":").map(Number);
        const [endHour, endMinute] = item.EndHour.split(":").map(Number);
    
        const startDate = new Date(item.date);
        startDate.setHours(startHour, startMinute, 0, 0);
    
        const endDate = new Date(item.date);
        endDate.setHours(endHour, endMinute, 0, 0);
    
        // Crear el evento
        await Calendar.createEventAsync(defaultCalendar.id, {
          title: item.title,
          startDate: startDate,
          endDate: endDate,
          location: item.site,
          notes: item.description + "\n\nEvento creado con Live4Speed",
          timeZone: "GMT", // Ajusta si es necesario para tu región
        });
    
        Alert.alert("Éxito", "El evento se agregó al calendario.");
      } catch (error) {
        console.error(error);
        Alert.alert("Error", "No se pudo agregar el evento al calendario.");
      }
    };
    
    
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
                useNativeDriver: false, // Necesario para color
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
                useNativeDriver: false, // Cambiado a false para evitar mezclar drivers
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
    
    
    // Definición del estilo animado, interpolando el color
    const animatedTextStyle = {
      color: blinkAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ["#FFCC00", "#FFFF99"],
      }),
      transform: [{ scale: scaleAnim }],
    };
    

  return (
    <ScrollView
      style={styles.screenContainer}
      contentContainerStyle={styles.scrollContentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Imagen principal con overlay */}
  <ImageBackground
        source={{ uri: `data:image/jpeg;base64,${item.image}`}}
        style={styles.detailImage}
        imageStyle={{ opacity: 0.7 }}
      >
  <View style={styles.overlayContainer}>
    <Text style={styles.overlayTitle}>{item.title}</Text>
    {item.verificated ? (
          // Si está verificado
          <View style={{ flexDirection: "row", alignItems: "center", marginTop: 10 }}>
            {/* Icono de verificado en azul */}
            <FontAwesome5 name="check-circle" size={18} color="#1DA1F2" style={{ marginRight: 5 }} />
            {/* Texto indicando que está verificado */}
            <Text style={{ fontSize: 14, fontWeight: "bold", color: "white" }}>
              Verificado por L4S
            </Text>
            {/* Botón de información */}
            <TouchableOpacity onPress={showVerificationInfo} style={{ marginLeft: 10 }}>
              <FontAwesome5 name="info-circle" size={18} color="#1DA1F2" />
            </TouchableOpacity>
          </View>
        ) : (
          // Si no está verificado
          <View style={{ flexDirection: "row", alignItems: "center", marginTop: 10 }}>
            {/* Icono de no verificado en gris */}
            <FontAwesome5 name="times-circle" size={18} color="lightgray" style={{ marginRight: 5 }} />
            {/* Texto indicando que no está verificado */}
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
              style={{ width: 80, height: 80, marginLeft: 15,  transform: [{ scaleX: -1 }]  }}
            />
          </View>
        ) : (
          <Text style={{ fontSize: 26, fontWeight: "bold", color: eventColor }}>
            {eventStatus}
          </Text>
        )}
      <Text style={styles.detailDescription}>{item.description}</Text>
      <Text style={{ fontSize: 16, color: "#CCCCCC", marginTop: 10 }}>
        <Text style={{ fontWeight: "bold", color: "#FFD700" }}>Fecha: </Text>
        {item.date}
      </Text>
      <Text style={{ fontSize: 16, color: "#CCCCCC", marginTop: 10 }}>
        <Text style={{ fontWeight: "bold", color: "#FFD700" }}>Lugar: </Text>
        {item.site}
      </Text>
      <Text style={{ fontSize: 16, color: "#CCCCCC", marginTop: 10 }}>
        <Text style={{ fontWeight: "bold", color: "#FFD700" }}>Estilo: </Text>
        {item.style}
      </Text>
    </Animated.View>




    <View style={styles.sectionContainer}>
  {/* Cartel */}
  <Text style={styles.sectionTitle}>Cartel</Text>
  <View style={styles.sectionBox}>
    <ZoomableImage
      source={{ uri: `data:image/jpeg;base64,${item.image}` }}
      style={styles.sectionImage}
    />
  </View>
</View>

<View style={styles.sectionContainer}>

  {/* Entradas */}
  <Text style={styles.sectionTitle}>Entradas</Text>
  <View style={styles.sectionBoxticket}>
    {item.price === "free" ? (
      <View>
        <Text style={styles.detailDescriptionticket}>
          La entrada es gratuita, sujeta a cambios según el organizador del evento.
        </Text>
      </View>
    ) : (
      <View>
        <Text style={styles.detailDescriptionticket}>
          Precio: <Text style={{ fontWeight: "bold", color: "#FFD700" }}>{item.price}</Text>, sujeto a cambios según el organizador del evento.
        </Text>
      </View>
    )}
    <TouchableOpacity
      onPress={() => Linking.openURL(item.urlPrice)}
      style={[styles.actionButton, { backgroundColor: "#4CAF50", marginTop: 10 }]}
    >
      <FontAwesome5 name="external-link-alt" size={18} color="white" style={{ marginRight: 10 }} />
      {item.price === "free" ? (
      <Text style={styles.actionButtonText}>Ver Más</Text>
    ) : (
      <Text style={styles.actionButtonText}>Compra tus entradas</Text>
    )}
      
    </TouchableOpacity>
  </View>


  {/* Ubicación */}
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
    onPress={openMaps}
    style={styles.actionButton}
  >
    <FontAwesome5 name="map-marker-alt" size={18} color="white" style={{ marginRight: 10 }} />
    <Text style={styles.actionButtonText}>Ir al evento</Text>
  </TouchableOpacity>
</View>

<View style={styles.sectionContainer}>
  {/* Botón de añadir al calendario */}
  <Text style={styles.sectionTitle}>Calendario</Text>
  <TouchableOpacity
    onPress={addToCalendar}
    style={[styles.actionButton, { backgroundColor: "#FF6347" }]}
  >
    <FontAwesome5 name="calendar-plus" size={18} color="white" style={{ marginRight: 10 }} />
    <Text style={styles.actionButtonText}>Añadir al Calendario</Text>
  </TouchableOpacity>
</View>

<View style={styles.sectionContainer}>
  {/* Redes Sociales */}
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

    </ScrollView>
  );
}
