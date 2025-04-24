import React, { useState, useEffect } from "react";
import {
  SafeAreaView,
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  TextInput,
  Switch,
  Modal
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import * as ImagePicker from "expo-image-picker";
import { Calendar } from "react-native-calendars";
import { createEvent } from "../../API/API"; // Importa la función de la API
import AsyncStorage from "@react-native-async-storage/async-storage";
import RequiredLogin from "../../components/RequiredLogin";
import EventCreatedSuccess from "../../components/EventCreatedSuccess";
import { BlurView } from "expo-blur";
import MapView, { Marker } from "react-native-maps";
import { FontAwesome } from "@expo/vector-icons"; // Ya lo tienes importado
import { simulateInstagramSuggestions } from "../../components/instagram"
import DateTimePickerModal from "react-native-modal-datetime-picker";
import {regionsCreated, stylesOptionsCreated} from "../listObjets/filterOption";
import RNPickerSelect from "react-native-picker-select";
import { Ionicons } from "@expo/vector-icons"; // opcional, para el iconito

const pickerStyleItems = [
  { label: "Selecciona un estilo", value: "" },
  ...stylesOptionsCreated.map((option) => ({
    label: option,
    value: option,
  })),
];

const pickerProvinceItems = [
  { label: "Selecciona una provincia", value: "" },
  ...regionsCreated.map((region) => ({
    label: region,
    value: region,
  })),
];




const initialFormData = {
  title: "",
  description: "",
  image: null,
  website: "",
  instagram: "",
  eventDate: new Date(),
  province: "",
  style: "",
  coordinates: "",
  startTime: "",
  endTime: "",
  price: "",
  priceUrl: "",
  user: "",
};



export default function CreatedEvent({ navigation }) {
  const [showSuccess, setShowSuccess] = useState(false);
  const [formData, setFormData] = useState(initialFormData);
  const [isMapPickerVisible, setMapPickerVisible] = useState(false);
const [selectedCoordinates, setSelectedCoordinates] = useState({
  latitude: 37.1472041,
  longitude: -3.6762022,
});
const [isStartTimePickerVisible, setStartTimePickerVisible] = useState(false);
const [isEndTimePickerVisible, setEndTimePickerVisible] = useState(false);
const [timeError, setTimeError] = useState("");
const [suggestions, setSuggestions] = useState([]);



  // Cargar el correo electrónico del usuario desde AsyncStorage
  useEffect(() => {
    const loadUserData = async () => {
      try {
        const userData = await AsyncStorage.getItem("userData");
        if (userData) {
          const parsedData = JSON.parse(userData);
          console.log("Datos del usuario recuperados:", parsedData);
          if (parsedData.email) {
            setFormData((prev) => ({ ...prev, user: parsedData.email }));
          }
        }
      } catch (error) {
        console.error("Error al recuperar los datos del usuario:", error);
      }
    };

    loadUserData();
  }, []);

  const handleGoHome = () => {
    if (navigation) {
      navigation.navigate("Login"); // Ajusta la ruta según tu navegación
    }
  };

  const handleSubmit = async () => {
    const isFreeEvent = formData.price === "gratis";
  
    if (
      !formData.title ||
      !formData.description ||
      !formData.startTime ||
      !formData.endTime ||
      !formData.user ||
      (!isFreeEvent && (!formData.price || !formData.priceUrl))
    ) {
      Alert.alert("Error", "Por favor completa todos los campos obligatorios.");
      return;
    }

    if (!formData.province || formData.province === "" || !formData.style || formData.style === "") {
      Alert.alert("Campos requeridos", "Por favor selecciona una provincia y un estilo.");
      return;
    }
    
    
  
    // 💡 Si es gratis, la URL de entradas será la misma que la web
    const finalPriceUrl = isFreeEvent ? formData.website : formData.priceUrl;
  
    // Formatear fechas
    let formattedDate = null;
    if (startDate) {
      formattedDate = new Date(startDate).toISOString().split("T")[0];
    }
    let formattedStartDate = null;
    let formattedEndDate = null;
    if (isRange && startDate && endDate) {
      formattedStartDate = new Date(startDate).toISOString().split("T")[0];
      formattedEndDate = new Date(endDate).toISOString().split("T")[0];
    }
  
    try {
      const payload = {
        ...formData,
        priceUrl: finalPriceUrl, // ✅ Sobrescribimos aquí
        date: isRange
          ? `${formattedStartDate} to ${formattedEndDate}`
          : formattedDate,
        startDate: formattedStartDate,
        endDate: formattedEndDate,
      };
  
      await createEvent(payload);
  
      // Mostrar éxito y limpiar
      setShowSuccess(true);
      setFormData((prev) => ({
        ...initialFormData,
        user: prev.user,
      }));
      setStartDate(null);
      setEndDate(null);
      setSelectedDates({});
      setIsRange(false);
  
      setTimeout(() => {
        setShowSuccess(false);
      }, 3000);
    } catch (error) {
      console.error("Error al enviar los datos:", error);
      if (error.response) {
        Alert.alert(
          "Error del servidor",
          error.response.data?.message || "No se pudo crear el evento."
        );
      } else if (error.request) {
        Alert.alert("Error de red", "No se pudo conectar al servidor.");
      } else {
        Alert.alert("Error", error.message || "Algo salió mal.");
      }
    }
  };
  

  // Estados para la selección de fecha
  const [isRange, setIsRange] = useState(false);
  const [selectedDates, setSelectedDates] = useState({});
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [instagramInput, setInstagramInput] = useState('');



  const handleDayPress = (day) => {
    if (isRange) {
      if (!startDate || (startDate && endDate)) {
        setStartDate(day.dateString);
        setEndDate(null);
        setSelectedDates({
          [day.dateString]: {
            startingDay: true,
            color: "#6200ee",
            textColor: "white",
          },
        });
      } else {
        const rangeDates = getRangeDates(startDate, day.dateString);
        const markedRange = {};
        rangeDates.forEach((date, index) => {
          markedRange[date] = {
            color: "#6200ee",
            textColor: "white",
            startingDay: index === 0,
            endingDay: index === rangeDates.length - 1,
          };
        });
        setEndDate(day.dateString);
        setSelectedDates(markedRange);
      }
    } else {
      setSelectedDates({
        [day.dateString]: { selected: true, selectedColor: "#6200ee" },
      });
      setStartDate(day.dateString);
    }
  };

  const getRangeDates = (start, end) => {
    const dates = [];
    let currentDate = new Date(start);
    while (currentDate <= new Date(end)) {
      dates.push(currentDate.toISOString().split("T")[0]);
      currentDate.setDate(currentDate.getDate() + 1);
    }
    return dates;
  };

 


  

  const confirmMapPicker = () => {
    const formattedCoords =
      selectedCoordinates.latitude.toFixed(7) +
      ", " +
      selectedCoordinates.longitude.toFixed(7);
    setFormData({ ...formData, coordinates: formattedCoords });
    setMapPickerVisible(false);
  };
  

  const handleImageUpload = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 1,
    });

    if (!result.canceled) {
      setFormData({ ...formData, image: result.assets[0].uri });
    }
  };

 




const handleConfirmStartTime = (date) => {
  const formattedTime =
    date.getHours().toString().padStart(2, "0") +
    ":" +
    date.getMinutes().toString().padStart(2, "0");
  setFormData({ ...formData, startTime: formattedTime });
  setStartTimePickerVisible(false);
};

const handleConfirmEndTime = (date) => {
  const formattedTime =
    date.getHours().toString().padStart(2, "0") +
    ":" +
    date.getMinutes().toString().padStart(2, "0");

  if (formData.startTime) {
    const [startH, startM] = formData.startTime.split(":").map(Number);
    const totalStart = startH * 60 + startM;
    const endH = date.getHours();
    const endM = date.getMinutes();
    const totalEnd = endH * 60 + endM;
    if (totalEnd < totalStart) {
      setTimeError("La hora de fin no puede ser antes que la de inicio");
      setTimeout(() => setTimeError(""), 2000);
      setEndTimePickerVisible(false);
      return;
    }
  }

  setFormData({ ...formData, endTime: formattedTime });
  setEndTimePickerVisible(false);
};




  return (
    <SafeAreaView style={styles.safeContainer}>
      {/* Banner de la aplicación */}
      <View style={styles.bannerContainer}>
        <Image
          source={require("../../assets/l4s.png")}
          style={styles.bannerImage}
        />
      </View>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Crear Evento</Text>
        <Text style={styles.Sublabel}>
          Sube a la L4S tu evento especificando a los usuarios varias
          especificaciones como imagen de cartel, descripción, fechas e incluso
          redes. Todos los anuncios serán verificados por nuestro equipo para
          verificar la integridad de estos. No se permitirá contenido explícito.
        </Text>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Título del evento*</Text>
          <TextInput
            style={styles.input}
            placeholder="Introduce el título"
            value={formData.title}
            onChangeText={(text) =>
              setFormData({ ...formData, title: text })
            }
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Descripción*</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Describe el evento"
            value={formData.description}
            onChangeText={(text) =>
              setFormData({ ...formData, description: text })
            }
            multiline
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Cartel del evento</Text>
          <Text style={styles.Sublabel}>
            Sube el cartel de tu evento para que los usuarios sepan que pueden
            verlo.
          </Text>
          <TouchableOpacity
            onPress={handleImageUpload}
            style={styles.uploadButton}
          >
            <Text style={styles.uploadButtonText}>Subir Imagen</Text>
          </TouchableOpacity>
          {formData.image && (
            <Image
              source={{ uri: formData.image }}
              style={styles.previewImage}
            />
          )}
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>URL Web</Text>
          <Text style={styles.Sublabel}>
            Podrás introducir un enlace a tu página web para que los usuarios
            puedan acceder.
          </Text>
          <TextInput
            style={styles.input}
            placeholder="https://ejemplo.com"
            value={formData.website}
            onChangeText={(text) =>
              setFormData({ ...formData, website: text })
            }
          />
        </View>

        <View style={styles.inputContainer}>
  <Text style={styles.label}>Instagram</Text>
  <Text style={styles.Sublabel}>
    Podrás introducir tu Instagram para que interactúen con tus redes sociales.
  </Text>

  <View style={styles.instagramRow}>
    <FontAwesome name="instagram" size={20} color="#000" style={{ marginRight: 10 }} />
    <TextInput
      style={styles.instagramInput}
      placeholder="@ejemplo"
      placeholderTextColor="#999"
      value={instagramInput}
      onChangeText={(text) => {
        const cleanText = text.startsWith("@") ? text.slice(1) : text;
        setInstagramInput(text);
        setSuggestions(simulateInstagramSuggestions(cleanText));
        setFormData({
          ...formData,
          instagram: `https://www.instagram.com/${cleanText}`
        });
      }}
    />
  </View>

  {suggestions.length > 0 && (
    <View style={styles.suggestionsContainer}>
      {suggestions.map((suggestion, index) => (
        <TouchableOpacity
          key={index}
          style={styles.suggestionItem}
          onPress={() => {
            setInstagramInput(`@${suggestion}`);
            setSuggestions([]);
            setFormData({
              ...formData,
              instagram: `https://www.instagram.com/${suggestion}`
            });
          }}
        >
          <Text style={styles.suggestionText}>@{suggestion}</Text>
        </TouchableOpacity>
      ))}
    </View>
  )}
</View>



        {/* Selector de Fecha */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Fecha del Evento*</Text>
          <Text style={styles.Sublabel}>
            Selecciona si el evento es de un día específico o un rango.
          </Text>

          <View style={styles.toggleContainer}>
            <TouchableOpacity
              style={[
                styles.toggleButton,
                !isRange && styles.toggleButtonActive,
              ]}
              onPress={() => setIsRange(false)}
            >
              <Text style={styles.toggleButtonText}>Fecha Única</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.toggleButton,
                isRange && styles.toggleButtonActive,
              ]}
              onPress={() => setIsRange(true)}
            >
              <Text style={styles.toggleButtonText}>Rango</Text>
            </TouchableOpacity>
          </View>

          <Calendar
            markingType={isRange ? "period" : "simple"}
            markedDates={selectedDates}
            onDayPress={handleDayPress}
            theme={{
              todayTextColor: "#6200ee",
              selectedDayBackgroundColor: "#6200ee",
              arrowColor: "#6200ee",
            }}
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Provincia</Text>
          <Text style={styles.Sublabel}>
            Indica en qué provincia se realizará el evento. Actualmente solo
            disponible en la Península Española.
          </Text>
          <View style={styles.pickerContainer}>
          <RNPickerSelect
  onValueChange={(value) =>
    setFormData({ ...formData, province: value })
  }
  items={pickerProvinceItems}
  value={formData.province}
  useNativeAndroidPickerStyle={false}
  placeholder={{}}
  Icon={() => <Ionicons name="chevron-down" size={18} color="#999" />}
  style={{
    inputIOS: styles.pickerInput,
    inputAndroid: styles.pickerInput,
    iconContainer: { top: 14, right: 12 },
  }}
  doneText="Elegir"
/>


</View>

        </View>

        <View style={styles.inputContainer}>
  <Text style={styles.label}>Estilo</Text>
  <Text style={styles.Sublabel}>
    Cada evento se caracteriza por un estilo principal. Selecciona el
    más notable.
  </Text>
  <View style={styles.pickerContainer} >
  <RNPickerSelect
  onValueChange={(value) =>
    setFormData({ ...formData, style: value })
  }
  items={pickerStyleItems}
  value={formData.style}
  useNativeAndroidPickerStyle={false}
  placeholder={{}} // dejarlo vacío para que coja el primero
  Icon={() => <Ionicons name="chevron-down" size={18} color="#999" />}
  style={{
    inputIOS: styles.pickerInput,
    inputAndroid: styles.pickerInput,
    iconContainer: { top: 14, right: 12 },
  }}
  doneText="Elegir"
/>



  </View>
</View>



      


  <View style={styles.inputContainer}>
  <Text style={styles.label}>Ubicación del evento</Text>

  {formData.coordinates !== "" && (
    <MapView
      style={styles.miniMap}
      region={{
        latitude: parseFloat(formData.coordinates.split(",")[0]),
        longitude: parseFloat(formData.coordinates.split(",")[1]),
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }}
      pointerEvents="none" // Para que no sea interactivo
    >
      <Marker
        coordinate={{
          latitude: parseFloat(formData.coordinates.split(",")[0]),
          longitude: parseFloat(formData.coordinates.split(",")[1]),
        }}
      />
    </MapView>
  )}

  <TouchableOpacity
    style={styles.input}
    onPress={() => setMapPickerVisible(true)}
  >
    <Text style={{ textAlign: "center"}}>
      {formData.coordinates ? formData.coordinates : "Seleccionar en mapa 🗺️"}
    </Text>
  </TouchableOpacity>
</View>




<View style={styles.inputContainer}>
  <Text style={styles.label}>Hora de Inicio*</Text>
  <TouchableOpacity style={styles.input} onPress={() => setStartTimePickerVisible(true)}>
  <Text style={{ textAlign: "center", color: "#000",  }}>
    {formData.startTime || "Seleccionar hora de inicio"}
  </Text>
</TouchableOpacity>

</View>

<View style={styles.inputContainer}>
  <Text style={styles.label}>Hora de Fin*</Text>
  <TouchableOpacity style={styles.input} onPress={() => setEndTimePickerVisible(true)}>
  <Text style={{ textAlign: "center", color: "#000" }}>
    {formData.endTime || "Seleccionar hora de fin"}
  </Text>
</TouchableOpacity>

  {timeError !== "" && (
    <Text style={{ color: "red", marginTop: 5 }}>{timeError}</Text>
  )}
</View>


        <View style={styles.inputContainer}>
          <View style={styles.switchRow}>
            <Text style={styles.label}>¿El evento es gratuito?</Text>
            <Switch
              value={formData.price === "gratis"}
              onValueChange={(isFree) => {
                if (isFree) {
                  setFormData({ ...formData, price: "gratis" });
                } else {
                  setFormData({ ...formData, price: "" });
                }
              }}
            />
          </View>
          <Text style={styles.dynamicText}>
            {formData.price === "gratis"
              ? "Sí, es gratuito, no debe completar nada más."
              : "No, tiene precio, por lo que debes indicar la cantidad y la dirección de donde adquirirlas."}
          </Text>
          {formData.price !== "gratis" && (
            <View style={{ marginTop: 10 }}>
              <Text style={styles.label}>Introduce el precio (€):</Text>
              <TextInput
                style={styles.input}
                placeholder="Introduce el precio en euros"
                value={formData.price}
                keyboardType="numeric"
                onChangeText={(text) =>
                  setFormData({ ...formData, price: text })
                }
              />
            </View>
          )}
        </View>

        {formData.price !== "gratis" && (
          <View style={styles.inputContainer}>
            <Text style={styles.label}>URL de la entrada*</Text>
            <TextInput
              style={styles.input}
              placeholder="https://ejemplo.com"
              value={formData.priceUrl}
              onChangeText={(text) =>
                setFormData({ ...formData, priceUrl: text })
              }
            />
          </View>
        )}

        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
          <Text style={styles.submitButtonText}>Enviar</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Bloqueador para usuarios invitados */}
      {formData.user === "invitado" && (
  <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFill}>
    <RequiredLogin onGoHome={handleGoHome} />
  </BlurView>
)}
{showSuccess && <EventCreatedSuccess />}

<DateTimePickerModal
  isVisible={isStartTimePickerVisible}
  mode="time"
  onConfirm={handleConfirmStartTime}
  onCancel={() => setStartTimePickerVisible(false)}
  is24Hour={true}
  locale="es-ES"
  textColor="black"
  cancelTextIOS="Cancelar"
  confirmTextIOS="Confirmar"
  pickerContainerStyleIOS={{ justifyContent: 'center', alignItems: 'center' }}
/>

<DateTimePickerModal
  isVisible={isEndTimePickerVisible}
  mode="time"
  onConfirm={handleConfirmEndTime}
  onCancel={() => setEndTimePickerVisible(false)}
  is24Hour={true}
  locale="es-ES"
  textColor="black"
  cancelTextIOS="Cancelar"
  confirmTextIOS="Confirmar"
  pickerContainerStyleIOS={{ justifyContent: 'center', alignItems: 'center' }}
/>

<Modal
  visible={isMapPickerVisible}
  transparent
  animationType="slide"
  onRequestClose={() => setMapPickerVisible(false)}
>
  <View style={{
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.8)",
  }}>
    <View style={{
      width: "90%",
      height: 400,
      backgroundColor: "#fff",
      borderRadius: 10,
      overflow: "hidden"
    }}>
      <MapView
        style={{ flex: 1 }}
        initialRegion={{
          latitude: selectedCoordinates.latitude,
          longitude: selectedCoordinates.longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }}
        onPress={(e) => setSelectedCoordinates(e.nativeEvent.coordinate)}
      >
        <Marker coordinate={selectedCoordinates} />
      </MapView>
      <View style={{ flexDirection: "row", justifyContent: "space-around", padding: 10 }}>
        <TouchableOpacity onPress={() => setMapPickerVisible(false)}>
          <Text style={{ color: "#007bff", fontSize: 16 }}>Cancelar</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={confirmMapPicker}>
          <Text style={{ color: "#007bff", fontSize: 16 }}>Confirmar</Text>
        </TouchableOpacity>
      </View>
    </View>
  </View>
</Modal>


    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "black",
  },
  safeContainer: {
    flex: 1,
    backgroundColor: "black",
  },
  bannerContainer: {
    backgroundColor: "black",
    alignItems: "center",
    paddingVertical: 20,
  },
  bannerImage: {
    width: 200,
    height: 50,
    resizeMode: "contain",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "white",
    textAlign: "center",
    marginBottom: 20,
  },
  Sublabel: {
    fontSize: 14,
    color: "grey",
    marginBottom: 10,
    textAlign: "center",
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    color: "white",
    marginBottom: 10,
  },
  input: {
    backgroundColor: "white",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  uploadButton: {
    backgroundColor: "grey",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginVertical: 10,
  },
  uploadButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  previewImage: {
    width: "100%",
    height: 200,
    marginTop: 10,
    borderRadius: 8,
  },
  pickerContainer: {
    backgroundColor: "#fff",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#ccc",
    marginTop: 10,
    padding: 5,
  },
  submitButton: {
    backgroundColor: "#28a745",
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: "center",
    marginVertical: 10,
    marginBottom: 40,
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  toggleContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 20,
  },
  toggleButton: {
    padding: 10,
    borderRadius: 5,
    borderWidth: 0.5,
    borderColor: "black",
    marginHorizontal: 5,
    backgroundColor: "black",
  },
  toggleButtonActive: {
    backgroundColor: "#007bff",
  },
  toggleButtonText: {
    color: "#fff",
    fontSize: 16,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 5,
  },
  dynamicText: {
    fontSize: 14,
    color: "grey",
    marginBottom: 10,
  },
  // Estilos para el bloqueador (overlay)
  overlayContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  overlayMessage: {
    color: "#ff453a",
    fontSize: 20,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 30,
  },
  overlayButton: {
    backgroundColor: "#007aff",
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  overlayButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
  },
  miniMap: {
    width: "100%",
    height: 150,
    borderRadius: 8,
    marginBottom: 10,
  },

  instagramRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ccc",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  
  instagramInput: {
    flex: 1,
    fontSize: 16,
    color: "#000",
  },
  
  
  suggestionsContainer: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 8,
    marginTop: 4,
    marginBottom: 8, // <-- Esto
    borderWidth: 1,
    borderColor: "#ccc",
  },
  
  
  suggestionItem: {
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  
  suggestionText: {
    color: "#333",
    fontSize: 16,
  },
  
  pickerContainer: {
    backgroundColor: "#1e1e1e",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginTop: 10,
  },
  
  pickerInput: {
    fontSize: 16,
    color: "#fff",
    paddingVertical: 12,
    paddingHorizontal: 10,
    backgroundColor: "#1e1e1e",
    borderRadius: 8,
  },
  
  

  
});
