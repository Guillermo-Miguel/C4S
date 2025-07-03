import React, { useState, useRef, useEffect, useContext } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Animated,
  Modal,
  Image,
} from "react-native";
import { FontAwesome5 } from "@expo/vector-icons";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { Picker } from "@react-native-picker/picker";
import Icon from "react-native-vector-icons/Ionicons";
import MapView, { Marker } from "react-native-maps";
import * as ImagePicker from "expo-image-picker";
import { updateEvent } from "../../API/API";
import { provinces } from "../listObjets/provinces"; // Provinces externalizadas
import { styleOptions } from "../listObjets/filterOption"; 
import { priceOptions } from "../listObjets/prices"; 
import { UserContext } from "../UserContext";
import ChatsEdit from "../../components/ChatsEdit";
import styles from "../../";


export default function EditEvent({ route, navigation }) {
  

  const { event } = route.params;
  const chatsArray = Array.isArray(event.chats) ? event.chats : [];

  const user = useContext(UserContext);
  const email = user?.email;
  // Se carga el estado inicial, incluyendo el valor booleano para "cancel"
  const [eventData, setEventData] = useState({ ...event, cancel: event.cancel || false });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  // Estado para el resultado de la actualización: null, "success" o "error"
  const [updateStatus, setUpdateStatus] = useState(null);
  const progress = useRef(new Animated.Value(0)).current;

  // Estados para el modal de edición de campos de texto
  const [modalVisible, setModalVisible] = useState(false);
  const [currentField, setCurrentField] = useState(null);
  const [tempValue, setTempValue] = useState("");

  // Estados para los DateTimePicker (fecha y horas)
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const [isStartTimePickerVisible, setStartTimePickerVisible] = useState(false);
  const [isEndTimePickerVisible, setEndTimePickerVisible] = useState(false);
  // Para mostrar error si la hora de fin es anterior a la de inicio
  const [timeError, setTimeError] = useState("");

  // Estado para el Picker de provincias (Ubicación)
  const [isProvincePickerVisible, setProvincePickerVisible] = useState(false);
  const [selectedProvince, setSelectedProvince] = useState(
    eventData.site || provinces[0]
  );

  // Estado para el Picker de Estilo (Race, Show, Drift)
  const [isStylePickerVisible, setStylePickerVisible] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState(
    eventData.style || styleOptions[0]
  );

  // Estado para el modal de Precio
  const [isPricePickerVisible, setPricePickerVisible] = useState(false);
  // Se almacena el precio como string (predefinidos o introducido manualmente)
  const [customPrice, setCustomPrice] = useState(
    eventData.price ? eventData.price.toString() : ""
  );
  // Estado para controlar si el evento será gratuito (check button)
  const [freeEvent, setFreeEvent] = useState(false);

  // Estado para el modal del mapa (Coordenadas)
  const [isMapPickerVisible, setMapPickerVisible] = useState(false);
  // Estado para las coordenadas seleccionadas
  const [selectedCoordinates, setSelectedCoordinates] = useState({
    latitude: eventData.geolocation
      ? parseFloat(eventData.geolocation.split(",")[0])
      : 37.1472041,
    longitude: eventData.geolocation
      ? parseFloat(eventData.geolocation.split(",")[1])
      : -3.6762022,
  });

  // Estado para el modal de confirmación de cancelar el evento
  const [isCancelConfirmationVisible, setCancelConfirmationVisible] = useState(false);

  // Solicitar permisos para la galería
  useEffect(() => {
    (async () => {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        console.log("Permiso denegado para acceder a la galería.");
      }
    })();
  }, []);

  const handleChange = (field, value) => {
    setEventData({ ...eventData, [field]: value });
  };

  const handleSave = async () => {
    setLoading(true);
    setUpdateStatus(null);
    setError(null);
    progress.setValue(0);
  
    // Simula el progreso hasta el 80%
    Animated.timing(progress, {
      toValue: 80,
      duration: 3000,
      useNativeDriver: false,
    }).start();
  
    try {
      // Copia segura de los datos del evento
      const dataToUpdate = { ...eventData };
  
      // No enviar imagen si no se ha cambiado
      if (eventData.image === event.image) {
        delete dataToUpdate.image;
      }
  
      // Adicionalmente, eliminar si no es una URI válida
      if (
        dataToUpdate.image &&
        !dataToUpdate.image.startsWith("file://") &&
        !dataToUpdate.image.startsWith("http") &&
        !dataToUpdate.image.startsWith("data:image")
      ) {
        delete dataToUpdate.image;
      }
  
      const success = await updateEvent(event.id, dataToUpdate);
      if (success) {
        Animated.timing(progress, {
          toValue: 100,
          duration: 500,
          useNativeDriver: false,
        }).start(() => {
          setUpdateStatus("success");
          setTimeout(() => {
            setLoading(false);
            setUpdateStatus(null);
            navigation.goBack();
          }, 1000);
        });
      } else {
        throw new Error("Error en el servidor");
      }
    } catch (err) {
      setError("No se pudo actualizar el evento.");
      setUpdateStatus("error");
      Animated.timing(progress, {
        toValue: 100,
        duration: 500,
        useNativeDriver: false,
      }).start(() => {
        setTimeout(() => {
          setLoading(false);
          setUpdateStatus(null);
        }, 2000);
      });
    }
  };
  

  const openModal = (field) => {
    setCurrentField(field);
    setTempValue(eventData[field.key]);
    setModalVisible(true);
  };

  const saveModalValue = () => {
    if (currentField) {
      handleChange(currentField.key, tempValue);
      setModalVisible(false);
      setCurrentField(null);
      setTempValue("");
    }
  };

  // Función para seleccionar imagen desde la galería
  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      handleChange("image", result.assets[0].uri);
    }
  };

  // Funciones para el DateTimePicker de fecha
  const showDatePicker = () => setDatePickerVisibility(true);
  const hideDatePicker = () => setDatePickerVisibility(false);
  const handleConfirmDate = (date) => {
    const formattedDate = date.toISOString().split("T")[0];
    handleChange("date", formattedDate);
    hideDatePicker();
  };

  // Funciones para el TimePicker de hora de inicio
  const showStartTimePicker = () => setStartTimePickerVisible(true);
  const hideStartTimePicker = () => setStartTimePickerVisible(false);
  const handleConfirmStartTime = (date) => {
    const formattedTime =
      date.getHours().toString().padStart(2, "0") +
      ":" +
      date.getMinutes().toString().padStart(2, "0");
    handleChange("hour", formattedTime);
    hideStartTimePicker();
  };

  // Funciones para el TimePicker de hora de fin
  const showEndTimePicker = () => setEndTimePickerVisible(true);
  const hideEndTimePicker = () => setEndTimePickerVisible(false);
  const handleConfirmEndTime = (date) => {
    const formattedTime =
      date.getHours().toString().padStart(2, "0") +
      ":" +
      date.getMinutes().toString().padStart(2, "0");
    if (eventData.hour) {
      const [startH, startM] = eventData.hour.split(":").map(Number);
      const totalStart = startH * 60 + startM;
      const endH = date.getHours();
      const endM = date.getMinutes();
      const totalEnd = endH * 60 + endM;
      if (totalEnd < totalStart) {
        setTimeError("La hora de fin no puede ser antes que la de inicio");
        hideEndTimePicker();
        setTimeout(() => setTimeError(""), 2000);
        return;
      }
    }
    handleChange("endHour", formattedTime);
    hideEndTimePicker();
  };

  // Funciones para el Picker de provincias
  const showProvincePicker = () => setProvincePickerVisible(true);
  const hideProvincePicker = () => setProvincePickerVisible(false);
  const confirmProvince = () => {
    handleChange("site", selectedProvince);
    hideProvincePicker();
  };

  // Funciones para el Picker de Estilo
  const showStylePicker = () => setStylePickerVisible(true);
  const hideStylePicker = () => setStylePickerVisible(false);
  const confirmStyle = () => {
    handleChange("style", selectedStyle);
    hideStylePicker();
  };

  // Funciones para el Picker de Precio
  const showPricePicker = () => setPricePickerVisible(true);
  const hidePricePicker = () => setPricePickerVisible(false);
  const confirmPrice = () => {
    if (freeEvent) {
      handleChange("price", "gratis");
    } else if (customPrice !== "") {
      handleChange("price", customPrice);
    }
    hidePricePicker();
  };

  // Funciones para el Picker de Mapa (Coordenadas)
  const showMapPicker = () => {
    if (eventData.geolocation) {
      const coords = eventData.geolocation.split(",");
      setSelectedCoordinates({
        latitude: parseFloat(coords[0]),
        longitude: parseFloat(coords[1]),
      });
    }
    setMapPickerVisible(true);
  };
  const hideMapPicker = () => setMapPickerVisible(false);
  const confirmMapPicker = () => {
    const formattedCoords =
      selectedCoordinates.latitude.toFixed(7) +
      ", " +
      selectedCoordinates.longitude.toFixed(7);
    handleChange("geolocation", formattedCoords);
    hideMapPicker();
  };

  // Funciones para el modal de confirmación de cancelar el evento
  const showCancelConfirmation = () => setCancelConfirmationVisible(true);
  const hideCancelConfirmation = () => setCancelConfirmationVisible(false);
  const confirmCancelEvent = () => {
    handleChange("cancel", true);
    hideCancelConfirmation();
  };

  // Lista de campos a editar (excluyendo la imagen)
  const fieldList = [
    { label: "Título", key: "title" },
    { label: "Descripción", key: "description" },
    { label: "Web", key: "web" },
    { label: "Instagram", key: "instagram" },
    { label: "Fecha", key: "date" },
    { label: "Ubicación", key: "site" },
    { label: "Estilo", key: "style" },
    { label: "Coordenadas", key: "geolocation" },
    { label: "Hora de Inicio", key: "hour" },
    { label: "Hora de Fin", key: "endHour" },
    { label: "Precio", key: "price" },
    { label: "URL de la entrada", key: "urlPrice" },
  ];

  // Mapeo de iconos para cada campo
  const icons = {
    title: "text-outline",
    description: "document-text-outline",
    web: "globe-outline",
    instagram: "logo-instagram",
    date: "calendar-outline",
    site: "location-outline",
    style: "color-palette-outline",
    geolocation: "navigate-outline",
    hour: "time-outline",
    endHour: "time-outline",
    price: "cash-outline",
    urlPrice: "link-outline",
  };

  const currentDate = new Date();
  const eventDate = new Date(event.date);
  

  let eventStatus = "";
  let eventColor = "";
  
  if (event.cancel) {
    eventStatus = "Cancelado";
    eventColor = "red";
  } else if (currentDate < eventDate) {
    eventStatus = "Confirmado";
    eventColor = "green";
  } else if (currentDate.toDateString() === eventDate.toDateString()) {
    eventStatus = "En curso";
    eventColor = "#FFCC00";
  } else {
    eventStatus = "Terminado";
    eventColor = "grey";
  }
  

  return (
  <SafeAreaView style={style.safeArea}>
    <View style={style.mainContainer}>
      {/* App Bar */}
      <View style={style.appBar}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color="#FFCC00" />
        </TouchableOpacity>
        <Text style={style.appBarTitle}>Editar Evento</Text>
        {/* Espacio para balancear */}
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        style={style.container}
        contentContainerStyle={{ paddingBottom: 80 }}
      >
        <View style={style.overlayContainer}>
          
          <Text style={{ fontSize: 26, fontWeight: "bold", color: eventColor}}>
            {eventStatus}
          </Text>
          {event.verificated ? (
            // Si está verificado
            <View style={{ flexDirection: "row", alignItems: "center", marginTop: 10 }}>
              {/* Icono de verificado en azul */}
              <FontAwesome5 name="check-circle" size={18} color="#1DA1F2" style={{ marginRight: 5 }} />
              {/* Texto indicando que está verificado */}
              <Text style={{ fontSize: 14, fontWeight: "bold", color: "white" }}>
                Verificado por L4S
              </Text>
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

        {/* Vista previa de imagen */}
        <TouchableOpacity style={style.imageContainer} onPress={pickImage}>
  {eventData.image ? (
    <Image
      source={{
        uri:
          eventData.image.startsWith("http") || eventData.image.startsWith("file://")
            ? eventData.image
            : `data:image/jpeg;base64,${eventData.image}`,
      }}
      style={style.imagePreview}
    />
  ) : (
    <View style={style.imagePlaceholder}>
      <Icon name="image-outline" size={50} color="#ccc" />
      <Text style={style.imagePlaceholderText}>Selecciona una imagen</Text>
    </View>
  )}
</TouchableOpacity>


        {/* Campo de Título */}
        <TouchableOpacity
          style={style.fieldContainer}
          onPress={() => openModal(fieldList[0])}
        >
          <View style={style.fieldIcon}>
            <Icon name={icons["title"]} size={24} color="#fff" />
          </View>
          <View style={style.fieldInfo}>
            <Text style={style.fieldLabel}>Título</Text>
            <Text style={style.fieldValue}>
              {eventData["title"] ? eventData["title"] : "Vacío"}
            </Text>
          </View>
          <View style={style.fieldArrow}>
            <Icon name="chevron-forward-outline" size={24} color="#fff" />
          </View>
        </TouchableOpacity>

        {/* Resto de campos */}
        {fieldList.slice(1).map((field, index) => (
          <View key={index}>
            <TouchableOpacity
              style={style.fieldContainer}
              onPress={() => {
                if (field.key === "date") {
                  showDatePicker();
                } else if (field.key === "site") {
                  showProvincePicker();
                } else if (field.key === "style") {
                  showStylePicker();
                } else if (field.key === "geolocation") {
                  showMapPicker();
                } else if (field.key === "hour") {
                  showStartTimePicker();
                } else if (field.key === "endHour") {
                  showEndTimePicker();
                } else if (field.key === "price") {
                  showPricePicker();
                } else {
                  openModal(field);
                }
              }}
            >
              <View style={style.fieldIcon}>
                <Icon name={icons[field.key]} size={24} color="#fff" />
              </View>
              <View style={style.fieldInfo}>
                <Text style={style.fieldLabel}>{field.label}</Text>
                <Text style={style.fieldValue}>
                  {eventData[field.key] ? eventData[field.key] : "Vacío"}
                </Text>
              </View>
              <View style={style.fieldArrow}>
                <Icon name="chevron-forward-outline" size={24} color="#fff" />
              </View>
            </TouchableOpacity>
            {field.key === "endHour" && timeError !== "" && (
              <Text style={style.errorText}>{timeError}</Text>
            )}
          </View>
        ))}
                  {/* Sección de Chats */}
  <View style={styles.chatEditSectionContainer}>
         <ChatsEdit
           // uso el array “seguro”
           chats={chatsArray}
           eventId={event.id}
           userName={email}
         />
       </View>

    
        {/* Botón de Cancelar Evento (solo se muestra si el evento no está cancelado) */}
        {!eventData.cancel && (
          <TouchableOpacity onPress={showCancelConfirmation} style={style.cancelEventButton}>
            <Text style={style.cancelEventText}>Cancelar Evento</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {/* Botón fijo de Guardar Cambios */}
      <TouchableOpacity
        style={[style.fixedSaveButton, loading && style.disabledButton]}
        onPress={handleSave}
        disabled={loading}
      >
        <Text style={style.saveButtonText}>
          {loading ? "Guardando..." : "Guardar Cambios"}
        </Text>
      </TouchableOpacity>
      

      {/* Modal para editar campos de texto */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={style.modalContainer}>
          <View style={style.modalContent}>
            {currentField && (
              <>
                <Text style={style.modalTitle}>
                  Editar {currentField.label}
                </Text>
                <TextInput
                  style={style.modalInput}
                  multiline={currentField.key === "description"}
                  value={tempValue}
                  onChangeText={setTempValue}
                  autoFocus
                />
                <View style={style.modalButtons}>
                  <TouchableOpacity
                    style={style.modalButton}
                    onPress={() => setModalVisible(false)}
                  >
                    <Text style={style.modalButtonText}>Cancelar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={style.modalButton}
                    onPress={saveModalValue}
                  >
                    <Text style={style.modalButtonText}>Guardar</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* DateTimePicker Modal para fecha */}
      <DateTimePickerModal
        isVisible={isDatePickerVisible}
        mode="date"
        onConfirm={handleConfirmDate}
        onCancel={hideDatePicker}
        textColor="#000"
        customPickerStyle={{
          backgroundColor: "#fff",
          alignItems: "center",
          justifyContent: "center",
          marginHorizontal: 0,
          width: "100%",
        }}
        locale="es"
        cancelTextIOS="Cancelar"
        confirmTextIOS="Confirmar"
        
      />

      {/* TimePicker Modal para hora de inicio */}
      <DateTimePickerModal
        isVisible={isStartTimePickerVisible}
        mode="time"
        onConfirm={handleConfirmStartTime}
        onCancel={hideStartTimePicker}
        textColor="#000"
        customPickerStyle={{
          backgroundColor: "#fff",
          alignItems: "center",
          justifyContent: "center",
          marginHorizontal: 0,
          width: "100%",
        }}
        locale="es"
        cancelTextIOS="Cancelar"
        confirmTextIOS="Confirmar"
        pickerContainerStyleIOS={{ justifyContent: 'center', alignItems: 'center' }}
      />

      {/* TimePicker Modal para hora de fin */}
      <DateTimePickerModal
        isVisible={isEndTimePickerVisible}
        mode="time"
        onConfirm={handleConfirmEndTime}
        onCancel={hideEndTimePicker}
        textColor="#000"
        customPickerStyle={{
          backgroundColor: "#fff",
          alignItems: "center",
          justifyContent: "center",
          marginHorizontal: 0,
          width: "100%",
        }}
        locale="es"
        cancelTextIOS="Cancelar"
        confirmTextIOS="Confirmar"
        pickerContainerStyleIOS={{ justifyContent: 'center', alignItems: 'center' }}
      />

      {/* Modal para el Picker de provincias */}
      <Modal
        visible={isProvincePickerVisible}
        transparent
        animationType="slide"
        onRequestClose={hideProvincePicker}
      >
        <View style={style.pickerModalContainer}>
          <View style={style.pickerModalContent}>
            <Picker
              selectedValue={selectedProvince}
              onValueChange={(itemValue) => setSelectedProvince(itemValue)}
              style={style.picker}
            >
              {(provinces || []).map((prov, idx) => (
                <Picker.Item key={idx} label={prov} value={prov} />
              ))}
            </Picker>
            <View style={style.pickerModalButtons}>
              <TouchableOpacity
                style={style.pickerModalButton}
                onPress={hideProvincePicker}
              >
                <Text style={style.pickerModalButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={style.pickerModalButton}
                onPress={confirmProvince}
              >
                <Text style={style.pickerModalButtonText}>Confirmar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal para el Picker de Estilo */}
      <Modal
        visible={isStylePickerVisible}
        transparent
        animationType="slide"
        onRequestClose={hideStylePicker}
      >
        <View style={style.pickerModalContainer}>
          <View style={style.pickerModalContent}>
            <Picker
              selectedValue={selectedStyle}
              onValueChange={(itemValue) => setSelectedStyle(itemValue)}
              style={style.picker}
            >
              {(styleOptions || []).map((opt, idx) => (
                <Picker.Item key={idx} label={opt} value={opt} />
              ))}
            </Picker>
            <View style={style.pickerModalButtons}>
              <TouchableOpacity
                style={style.pickerModalButton}
                onPress={hideStylePicker}
              >
                <Text style={style.pickerModalButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={style.pickerModalButton}
                onPress={confirmStyle}
              >
                <Text style={style.pickerModalButtonText}>Confirmar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal para el Picker de Precio con Check Button */}
      <Modal
        visible={isPricePickerVisible}
        transparent
        animationType="slide"
        onRequestClose={hidePricePicker}
      >
        <View style={style.pickerModalContainer}>
          <View style={style.pickerModalContent}>
            <Text style={[style.modalTitle, { marginBottom: 10 }]}>
              Seleccionar Precio
            </Text>
            {/* Check Button para marcar como Gratis */}
            <TouchableOpacity
              style={style.checkContainer}
              onPress={() => setFreeEvent(!freeEvent)}
            >
              <Icon
                name={freeEvent ? "checkbox-outline" : "square-outline"}
                size={24}
                color="#fff"
              />
              <Text style={style.checkText}>Evento Gratis</Text>
            </TouchableOpacity>
            {/* Si no se marca como Gratis se muestran las opciones e input */}
            {!freeEvent && (
              <>
                <View style={style.priceOptionsContainer}>
                 {(priceOptions || []).map((opt, idx) => (
                    <TouchableOpacity
                      key={idx}
                      style={[
                        style.priceOptionButton,
                        customPrice === opt && style.priceOptionButtonSelected,
                      ]}
                      onPress={() => setCustomPrice(opt)}
                    >
                      <Text
                        style={[
                          style.priceOptionText,
                          customPrice === opt && style.priceOptionTextSelected,
                        ]}
                      >
                        {opt}€
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <TextInput
                  style={style.priceInput}
                  placeholder="Otro precio"
                  placeholderTextColor="#888"
                  keyboardType="numeric"
                  value={customPrice}
                  onChangeText={setCustomPrice}
                />
              </>
            )}
            <View style={style.pickerModalButtons}>
              <TouchableOpacity
                style={style.pickerModalButton}
                onPress={hidePricePicker}
              >
                <Text style={style.pickerModalButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={style.pickerModalButton}
                onPress={confirmPrice}
              >
                <Text style={style.pickerModalButtonText}>Confirmar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal para el Picker de Mapa (Coordenadas) */}
      <Modal
        visible={isMapPickerVisible}
        transparent
        animationType="slide"
        onRequestClose={hideMapPicker}
      >
        <View style={style.pickerModalContainer}>
          <View style={[style.pickerModalContent, { height: 400 }]}>
            <MapView
              style={{ flex: 1, borderRadius: 10 }}
              initialRegion={{
                latitude: selectedCoordinates.latitude,
                longitude: selectedCoordinates.longitude,
                latitudeDelta: 0.0922,
                longitudeDelta: 0.0421,
              }}
              onPress={(e) =>
                setSelectedCoordinates(e.nativeEvent.coordinate)
              }
            >
              <Marker coordinate={selectedCoordinates} />
            </MapView>
            <View style={style.pickerModalButtons}>
              <TouchableOpacity
                style={style.pickerModalButton}
                onPress={hideMapPicker}
              >
                <Text style={style.pickerModalButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={style.pickerModalButton}
                onPress={confirmMapPicker}
              >
                <Text style={style.pickerModalButtonText}>Confirmar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal para confirmar la cancelación del evento */}
      <Modal
        visible={isCancelConfirmationVisible}
        transparent
        animationType="fade"
        onRequestClose={hideCancelConfirmation}
      >
        <View style={style.pickerModalContainer}>
          <View style={[style.pickerModalContent, { padding: 20 }]}>
            <Text style={[style.modalTitle, { marginBottom: 10 }]}>
              ¿Estás seguro de cancelar el evento?
            </Text>
            <View style={style.pickerModalButtons}>
              <TouchableOpacity
                style={style.pickerModalButton}
                onPress={hideCancelConfirmation}
              >
                <Text style={style.pickerModalButtonText}>No</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={style.pickerModalButton}
                onPress={confirmCancelEvent}
              >
                <Text style={style.pickerModalButtonText}>Sí</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de progreso centrado */}
      {loading && (
        <Modal visible={loading} transparent animationType="fade">
          <View style={style.progressModalContainer}>
            <View style={style.progressModalContent}>
              {updateStatus === null ? (
                <>
                  <ActivityIndicator size="large" color="#007bff" />
                  <Text style={style.loadingText}>Actualizando...</Text>
                </>
              ) : updateStatus === "success" ? (
                <>
                  <Icon name="checkmark-circle-outline" size={50} color="green" />
                  <Text style={style.loadingText}>Subido con éxito</Text>
                </>
              ) : (
                <>
                  <Icon name="close-circle-outline" size={50} color="red" />
                  <Text style={style.loadingText}>Error al subir</Text>
                </>
              )}
              <View style={style.progressBar}>
                <Animated.View
                  style={[
                    style.progressFill,
                    {
                      width: progress.interpolate({
                        inputRange: [0, 100],
                        outputRange: ["0%", "100%"],
                      }),
                      backgroundColor:
                        updateStatus === "success"
                          ? "green"
                          : updateStatus === "error"
                          ? "red"
                          : "#007bff",
                    },
                  ]}
                />
              </View>
            </View>
          </View>
        </Modal>
      )}
    </View>
    </SafeAreaView>
  );
}

const style = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#000",
  },
  mainContainer: {
    flex: 1,
    position: "relative",
    backgroundColor: "#000",
  },
  container: {
    flex: 1,
    marginTop: 70, // Se ajusta para dejar espacio al App Bar
    backgroundColor: "#000",
  },
  appBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 60,
    backgroundColor: "#000",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    zIndex: 1000,
  },
  appBarTitle: {
    flex: 1,
    textAlign: "center",
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    color: "#fff",
    marginBottom: 20,
  },
  fieldContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#121212",
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#444",
  },
  fieldIcon: {
    marginRight: 10,
  },
  fieldInfo: {
    flex: 1,
  },
  fieldLabel: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
  },
  fieldValue: {
    fontSize: 14,
    color: "#ccc",
    marginTop: 4,
  },
  fieldArrow: {
    marginLeft: 10,
  },
  errorText: {
    color: "red",
    fontSize: 14,
    textAlign: "center",
    marginVertical: 5,
  },
  imageContainer: {
    marginVertical: 10,
    alignItems: "center",
  },
  imagePreview: {
    width: "100%",
    height: 200,
    borderRadius: 8,
    padding: 10,
  },
  imagePlaceholder: {
    width: "100%",
    height: 200,
    borderRadius: 8,
    backgroundColor: "#222",
    justifyContent: "center",
    alignItems: "center",
  },
  imagePlaceholderText: {
    color: "#ccc",
    fontSize: 16,
    marginTop: 8,
  },
  fixedSaveButton: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: "#FFCC00",
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  saveButtonText: {
    color: "black",
    fontSize: 18,
    fontWeight: "bold",
  },
  disabledButton: {
    backgroundColor: "#555",
  },
  loadingText: {
    fontSize: 16,
    color: "#fff",
    marginTop: 5,
    textAlign: "center",
  },
  progressBar: {
    width: "100%",
    height: 10,
    backgroundColor: "#444",
    borderRadius: 5,
    marginTop: 10,
  },
  progressFill: {
    height: 10,
    borderRadius: 5,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "90%",
    backgroundColor: "#121212",
    padding: 20,
    borderRadius: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#fff",
  },
  modalInput: {
    backgroundColor: "#222",
    padding: 10,
    borderRadius: 8,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#444",
    minHeight: 40,
    textAlignVertical: "top",
    color: "#fff",
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    backgroundColor: "#007bff",
    paddingVertical: 12,
    borderRadius: 8,
    marginHorizontal: 5,
    alignItems: "center",
  },
  modalButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  progressModalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.8)",
  },
  progressModalContent: {
    width: "80%",
    backgroundColor: "#121212",
    borderRadius: 10,
    padding: 20,
    alignItems: "center",
  },
  pickerModalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.8)",
  },
  pickerModalContent: {
    width: "80%",
    backgroundColor: "#121212",
    borderRadius: 10,
    padding: 20,
  },
  picker: {
    color: "#fff",
  },
  pickerModalButtons: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 20,
  },
  pickerModalButton: {
    backgroundColor: "#007bff",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  pickerModalButtonText: {
    color: "#fff",
    fontSize: 16,
  },
  // Estilos para el modal de precio
  priceOptionsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 10,
  },
  priceOptionButton: {
    borderWidth: 1,
    borderColor: "#007bff",
    borderRadius: 5,
    paddingVertical: 5,
    paddingHorizontal: 10,
    marginHorizontal: 5,
  },
  priceOptionButtonSelected: {
    backgroundColor: "#007bff",
  },
  priceOptionText: {
    color: "#007bff",
    fontWeight: "bold",
  },
  priceOptionTextSelected: {
    color: "#fff",
  },
  priceInput: {
    backgroundColor: "#222",
    color: "#fff",
    borderWidth: 1,
    borderColor: "#444",
    borderRadius: 5,
    padding: 10,
    marginBottom: 10,
  },
  // Estilos para el check button en precio
  checkContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  checkText: {
    color: "#fff",
    fontSize: 16,
    marginLeft: 10,
  },
  // Estilos para el botón de cancelar evento
  cancelEventButton: {
    marginVertical: 20,
    alignItems: "center",
  },
  cancelEventText: {
    color: "red",
    fontSize: 16,
  },
  overlayContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
});
