import React, { useState, useRef, useEffect } from "react";
import {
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
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { Picker } from "@react-native-picker/picker";
import Icon from "react-native-vector-icons/Ionicons";
import * as ImagePicker from "expo-image-picker";
import { updateEvent } from "../../API/API";
import { provinces } from "../listObjets/provinces"; // Provinces externalizadas
import { styleOptions } from "../listObjets/styles"; // Provinces externalizadas
export default function EditEvent({ route, navigation }) {
  const { event } = route.params;
  const [eventData, setEventData] = useState({ ...event });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  // Estado para el resultado de la actualización: null, "success" o "error"
  const [updateStatus, setUpdateStatus] = useState(null);
  const progress = useRef(new Animated.Value(0)).current;

  // Estados para el modal de edición de campos
  const [modalVisible, setModalVisible] = useState(false);
  const [currentField, setCurrentField] = useState(null);
  const [tempValue, setTempValue] = useState("");

  // Estados para el DateTimePicker (fecha y horas)
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const [isStartTimePickerVisible, setStartTimePickerVisible] = useState(false);
  const [isEndTimePickerVisible, setEndTimePickerVisible] = useState(false);
  // Para mostrar un error si la hora de fin es anterior a la de inicio
  const [timeError, setTimeError] = useState("");

  // Estado para el Picker de provincias (Ubicación)
  const [isProvincePickerVisible, setProvincePickerVisible] = useState(false);
  const [selectedProvince, setSelectedProvince] = useState(
    eventData.site || provinces[0]
  );

  
  const [isStylePickerVisible, setStylePickerVisible] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState(
    eventData.style || styleOptions[0]
  );

  // Solicitar permisos para acceder a la galería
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
      const success = await updateEvent(event.id, eventData);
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
    if (!result.cancelled) {
      handleChange("image", result.uri);
    }
  };

  // Funciones para el DateTimePicker de fecha
  const showDatePicker = () => {
    setDatePickerVisibility(true);
  };
  const hideDatePicker = () => {
    setDatePickerVisibility(false);
  };
  const handleConfirmDate = (date) => {
    const formattedDate = date.toISOString().split("T")[0];
    handleChange("date", formattedDate);
    hideDatePicker();
  };

  // Funciones para el TimePicker de hora de inicio
  const showStartTimePicker = () => {
    setStartTimePickerVisible(true);
  };
  const hideStartTimePicker = () => {
    setStartTimePickerVisible(false);
  };
  const handleConfirmStartTime = (date) => {
    const formattedTime =
      date.getHours().toString().padStart(2, "0") +
      ":" +
      date.getMinutes().toString().padStart(2, "0");
    handleChange("hour", formattedTime);
    hideStartTimePicker();
  };

  // Funciones para el TimePicker de hora de fin
  const showEndTimePicker = () => {
    setEndTimePickerVisible(true);
  };
  const hideEndTimePicker = () => {
    setEndTimePickerVisible(false);
  };
  const handleConfirmEndTime = (date) => {
    const formattedTime =
      date.getHours().toString().padStart(2, "0") +
      ":" +
      date.getMinutes().toString().padStart(2, "0");
    // Validar que la hora de fin no sea antes que la hora de inicio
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
  const showProvincePicker = () => {
    setProvincePickerVisible(true);
  };
  const hideProvincePicker = () => {
    setProvincePickerVisible(false);
  };
  const confirmProvince = () => {
    handleChange("site", selectedProvince);
    hideProvincePicker();
  };

  // Funciones para el Picker de Estilo
  const showStylePicker = () => {
    setStylePickerVisible(true);
  };
  const hideStylePicker = () => {
    setStylePickerVisible(false);
  };
  const confirmStyle = () => {
    handleChange("style", selectedStyle);
    hideStylePicker();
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

  return (
    <View style={styles.mainContainer}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        <Text style={styles.title}>Editar Evento</Text>

        {/* Vista previa de imagen */}
        <TouchableOpacity style={styles.imageContainer} onPress={pickImage}>
          {eventData.image ? (
            <Image
              source={{ uri: eventData.image }}
              style={styles.imagePreview}
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Icon name="image-outline" size={50} color="#ccc" />
              <Text style={styles.imagePlaceholderText}>
                Selecciona una imagen
              </Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Campo de Título */}
        <TouchableOpacity
          style={styles.fieldContainer}
          onPress={() => openModal(fieldList[0])}
        >
          <View style={styles.fieldIcon}>
            <Icon name={icons["title"]} size={24} color="#fff" />
          </View>
          <View style={styles.fieldInfo}>
            <Text style={styles.fieldLabel}>Título</Text>
            <Text style={styles.fieldValue}>
              {eventData["title"] ? eventData["title"] : "Vacío"}
            </Text>
          </View>
          <View style={styles.fieldArrow}>
            <Icon name="chevron-forward-outline" size={24} color="#fff" />
          </View>
        </TouchableOpacity>

        {/* Resto de campos */}
        {fieldList.slice(1).map((field, index) => (
          <View key={index}>
            <TouchableOpacity
              style={styles.fieldContainer}
              onPress={() => {
                if (field.key === "date") {
                  showDatePicker();
                } else if (field.key === "site") {
                  showProvincePicker();
                } else if (field.key === "style") {
                  showStylePicker();
                } else if (field.key === "hour") {
                  showStartTimePicker();
                } else if (field.key === "endHour") {
                  showEndTimePicker();
                } else {
                  openModal(field);
                }
              }}
            >
              <View style={styles.fieldIcon}>
                <Icon name={icons[field.key]} size={24} color="#fff" />
              </View>
              <View style={styles.fieldInfo}>
                <Text style={styles.fieldLabel}>{field.label}</Text>
                <Text style={styles.fieldValue}>
                  {eventData[field.key] ? eventData[field.key] : "Vacío"}
                </Text>
              </View>
              <View style={styles.fieldArrow}>
                <Icon name="chevron-forward-outline" size={24} color="#fff" />
              </View>
            </TouchableOpacity>
            {field.key === "endHour" && timeError !== "" && (
              <Text style={styles.errorText}>{timeError}</Text>
            )}
          </View>
        ))}
      </ScrollView>

      {/* Botón fijo de Guardar Cambios */}
      <TouchableOpacity
        style={[styles.fixedSaveButton, loading && styles.disabledButton]}
        onPress={handleSave}
        disabled={loading}
      >
        <Text style={styles.saveButtonText}>
          {loading ? "Guardando..." : "Guardar Cambios"}
        </Text>
      </TouchableOpacity>

      {/* Modal para editar campos de texto */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            {currentField && (
              <>
                <Text style={styles.modalTitle}>
                  Editar {currentField.label}
                </Text>
                <TextInput
                  style={styles.modalInput}
                  multiline={currentField.key === "description"}
                  value={tempValue}
                  onChangeText={setTempValue}
                  autoFocus={true}
                />
                <View style={styles.modalButtons}>
                  <TouchableOpacity
                    style={styles.modalButton}
                    onPress={() => setModalVisible(false)}
                  >
                    <Text style={styles.modalButtonText}>Cancelar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.modalButton}
                    onPress={saveModalValue}
                  >
                    <Text style={styles.modalButtonText}>Guardar</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* DateTimePicker Modal para seleccionar fecha */}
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

      {/* TimePicker Modal para seleccionar hora de inicio */}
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
      />

      {/* TimePicker Modal para seleccionar hora de fin */}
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
      />

      {/* Modal para el Picker de provincias */}
      <Modal
        visible={isProvincePickerVisible}
        transparent
        animationType="slide"
        onRequestClose={hideProvincePicker}
      >
        <View style={styles.pickerModalContainer}>
          <View style={styles.pickerModalContent}>
            <Picker
              selectedValue={selectedProvince}
              onValueChange={(itemValue) => setSelectedProvince(itemValue)}
              style={styles.picker}
            >
              {provinces.map((prov, idx) => (
                <Picker.Item key={idx} label={prov} value={prov} />
              ))}
            </Picker>
            <View style={styles.pickerModalButtons}>
              <TouchableOpacity
                style={styles.pickerModalButton}
                onPress={hideProvincePicker}
              >
                <Text style={styles.pickerModalButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.pickerModalButton}
                onPress={confirmProvince}
              >
                <Text style={styles.pickerModalButtonText}>Confirmar</Text>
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
        <View style={styles.pickerModalContainer}>
          <View style={styles.pickerModalContent}>
            <Picker
              selectedValue={selectedStyle}
              onValueChange={(itemValue) => setSelectedStyle(itemValue)}
              style={styles.picker}
            >
              {styleOptions.map((opt, idx) => (
                <Picker.Item key={idx} label={opt} value={opt} />
              ))}
            </Picker>
            <View style={styles.pickerModalButtons}>
              <TouchableOpacity
                style={styles.pickerModalButton}
                onPress={hideStylePicker}
              >
                <Text style={styles.pickerModalButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.pickerModalButton}
                onPress={confirmStyle}
              >
                <Text style={styles.pickerModalButtonText}>Confirmar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de progreso centrado */}
      {loading && (
        <Modal visible={loading} transparent animationType="fade">
          <View style={styles.progressModalContainer}>
            <View style={styles.progressModalContent}>
              {updateStatus === null ? (
                <>
                  <ActivityIndicator size="large" color="#007bff" />
                  <Text style={styles.loadingText}>Actualizando...</Text>
                </>
              ) : updateStatus === "success" ? (
                <>
                  <Icon
                    name="checkmark-circle-outline"
                    size={50}
                    color="green"
                  />
                  <Text style={styles.loadingText}>Subido con éxito</Text>
                </>
              ) : (
                <>
                  <Icon name="close-circle-outline" size={50} color="red" />
                  <Text style={styles.loadingText}>Error al subir</Text>
                </>
              )}
              <View style={styles.progressBar}>
                <Animated.View
                  style={[
                    styles.progressFill,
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
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    position: "relative",
    backgroundColor: "#000",
  },
  container: {
    flex: 1,
    marginTop: 90,
    backgroundColor: "#000",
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
    backgroundColor: "#007bff",
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  saveButtonText: {
    color: "#fff",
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
});
