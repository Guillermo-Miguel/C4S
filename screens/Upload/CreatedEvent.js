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
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import * as ImagePicker from "expo-image-picker";
import { Calendar } from "react-native-calendars";
import { FontAwesome } from "@expo/vector-icons";
import { createEvent } from "../../API/API"; // Importa la función de la API
import AsyncStorage from "@react-native-async-storage/async-storage";
import RequiredLogin from "../../components/RequiredLogin";
import EventCreatedSuccess from "../../components/EventCreatedSuccess";
import { BlurView } from "expo-blur";

const initialFormData = {
  title: "",
  description: "",
  image: null,
  website: "",
  instagram: "",
  eventDate: new Date(),
  province: "Andalucía",
  style: "Race",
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
    if (
      !formData.title ||
      !formData.description ||
      !formData.startTime ||
      !formData.endTime ||
      !formData.price ||
      !formData.priceUrl ||
      !formData.user
    ) {
      Alert.alert("Error", "Por favor completa todos los campos obligatorios.");
      return;
    }

    // Formatear las fechas al formato YYYY-MM-DD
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
        date: isRange
          ? `${formattedStartDate} to ${formattedEndDate}`
          : formattedDate,
        startDate: formattedStartDate,
        endDate: formattedEndDate,
      };

      await createEvent(payload);

// Muestra la animación de éxito
setShowSuccess(true);

// Limpiar el formulario y estados relacionados
setFormData((prev) => ({
  ...initialFormData,
  user: prev.user, // Conservamos el correo del usuario
}));
setStartDate(null);
setEndDate(null);
setSelectedDates({});
setIsRange(false);

// Oculta la animación después de 3s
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

  const handleInstagramChange = (text) => {
    const cleanText = text.startsWith("@") ? text.slice(1) : text;
    setFormData({
      ...formData,
      instagram: `https://www.instagram.com/${cleanText}`,
    });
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
            Podrás introducir tu Instagram para que interactúen con tus redes
            sociales.
          </Text>
          <TextInput
            style={styles.input}
            placeholder="@ejemplo"
            value={`@${formData.instagram.replace(
              "https://www.instagram.com/",
              ""
            )}`}
            onChangeText={handleInstagramChange}
          />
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
            <Picker
              selectedValue={formData.province}
              onValueChange={(itemValue) =>
                setFormData({ ...formData, province: itemValue })
              }
            >
              {[
                "Andalucía",
                "Madrid",
                "Barcelona",
                "Valencia",
                "Sevilla",
                "Zaragoza",
              ].map((province) => (
                <Picker.Item
                  label={province}
                  value={province}
                  key={province}
                />
              ))}
            </Picker>
          </View>
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Estilo</Text>
          <Text style={styles.Sublabel}>
            Cada evento se caracteriza por un estilo principal. Selecciona el
            más notable.
          </Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={formData.style}
              onValueChange={(itemValue) =>
                setFormData({ ...formData, style: itemValue })
              }
            >
              {[
                { label: "Race", value: "Race" },
                { label: "Show", value: "Show" },
                { label: "Drift", value: "Drift" },
              ].map((option) => (
                <Picker.Item
                  label={option.label}
                  value={option.value}
                  key={option.value}
                />
              ))}
            </Picker>
          </View>
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Coordenadas</Text>
          <Text style={styles.Sublabel}>
            Introduce las coordenadas exactas para que los drivers puedan llegar.
          </Text>
          <TextInput
            style={styles.input}
            placeholder="Latitud, Longitud"
            value={formData.coordinates}
            onChangeText={(text) =>
              setFormData({ ...formData, coordinates: text })
            }
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Hora de Inicio*</Text>
          <TextInput
            style={styles.input}
            placeholder="HH:MM"
            value={formData.startTime}
            onChangeText={(text) =>
              setFormData({ ...formData, startTime: text })
            }
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Hora de Fin*</Text>
          <TextInput
            style={styles.input}
            placeholder="HH:MM"
            value={formData.endTime}
            onChangeText={(text) =>
              setFormData({ ...formData, endTime: text })
            }
          />
        </View>

        <View style={styles.inputContainer}>
          <View style={styles.switchRow}>
            <Text style={styles.label}>¿El evento es gratuito?</Text>
            <Switch
              value={formData.price === "free"}
              onValueChange={(isFree) => {
                if (isFree) {
                  setFormData({ ...formData, price: "free" });
                } else {
                  setFormData({ ...formData, price: "" });
                }
              }}
            />
          </View>
          <Text style={styles.dynamicText}>
            {formData.price === "free"
              ? "Sí, es gratuito, no debe completar nada más."
              : "No, tiene precio, por lo que debes indicar la cantidad y la dirección de donde adquirirlas."}
          </Text>
          {formData.price !== "free" && (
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

        {formData.price !== "free" && (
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
});
