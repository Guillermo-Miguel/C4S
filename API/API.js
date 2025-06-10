import axios from "axios";
import * as ImageManipulator from 'expo-image-manipulator';
import DeviceInfo from 'react-native-device-info';


export const API_URL = "https://c4s-aaddea3f7769.herokuapp.com"; // Cambia por tu URL base
export const version = DeviceInfo.getVersion();  
const compressImage = async (uri) => {
  // Se comprime y se convierte la imagen a JPEG con una calidad del 70%
  const manipResult = await ImageManipulator.manipulateAsync(
    uri,
    [], // sin acciones de recorte o rotación, solo compresión
    { compress: 0.2, format: ImageManipulator.SaveFormat.JPEG }
  );
  return manipResult.uri;
};

/**
 * Función para registrar un nuevo usuario
 * @param {Object} userData - Datos del usuario { username, email, password, roles }
 * @returns {Promise} - Respuesta del servidor
 */
export const registerUser = async (userData) => {
  try {
    const response = await axios.post(`${API_URL}/auth/register-user`, userData);
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || "Error al registrar el usuario";
  }
};

/**
 * Función para iniciar sesión
 * @param {Object} credentials - Credenciales del usuario { email, password }
 * @returns {Promise} - Respuesta del servidor con token y datos del usuario
 */
export const loginUser = async (credentials) => {
  try {
    const response = await axios.post(`${API_URL}/auth/login`, credentials);
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || "Error al iniciar sesión";
  }
};

/**
 * Función para obtener todos los eventos
 * @returns {Promise} - Lista de eventos desde el servidor
 */
export const fetchAllEvents = async () => {
  try {
    const response = await axios.get(`${API_URL}/evento/getAllEvents`);
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || "Error al obtener los eventos";
  }
};



/**
 * Función para obtener todos los eventos de un usuario
 * @returns {Promise} - Lista de eventos desde el servidor
 */
export const fetchAllEventsByUser = async (user) => {
  try {
    //user = "superusuario"
    console.log("URL completa:", `${API_URL}/evento/userEvents/${user}`);

    const response = await axios.get(`${API_URL}/evento/userEvents/${user}`);
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || "Error al obtener los eventos";
  }
};



/**
 * Función para borrar los eventos de un usuario
 * @returns {Promise} - Lista de eventos desde el servidor
 */
export const deleteEvent = async (id) => {
  try {
    console.log(id)
    const response = await axios.delete(`${API_URL}/evento/eliminated/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data?.message || "Error al borrar el evento";
  }
};



/**
 * Función para crear un nuevo evento
 * @param {Object} eventData - Datos del evento
 * @returns {Promise} - Respuesta del servidor
 */
export const createEvent = async (eventData) => {
  try {
    const formData = new FormData();

    formData.append("title", eventData.title);
    formData.append("description", eventData.description);

    // Validamos y preparamos el archivo de imagen
    if (eventData.image) {
      // Comprimir la imagen para que pese menos de 1MB
      const compressedUri = await compressImage(eventData.image);

      // Separamos la extensión para determinar el tipo de imagen
      const uriParts = compressedUri.split('.');
      let fileType = uriParts[uriParts.length - 1].toLowerCase();

      // Si es heic/heif, lo forzamos a jpg (aunque al comprimir forzamos el formato a JPEG)
      if (fileType === 'heic' || fileType === 'heif') {
        fileType = 'jpg';
      }

      // Debido a la compresión forzamos el formato JPEG, por lo que se utiliza image/jpeg
      formData.append("image", {
        uri: compressedUri,
        name: `photo.${fileType}`,
        type: 'image/jpeg',
      });
    }

    formData.append("web", eventData.website);
    formData.append("instagram", eventData.instagram);
    formData.append("date", eventData.startDate || eventData.date); // Fecha o rango
    formData.append("site", eventData.province);
    formData.append("style", eventData.style);
    formData.append("geolocation", eventData.coordinates);
    formData.append("cancel", false); // Valor predeterminado
    formData.append("verificated", false); // Valor predeterminado
    formData.append("hour", eventData.startTime);
    formData.append("endHour", eventData.endTime);
    formData.append("price", eventData.price);
    formData.append("urlPrice", eventData.priceUrl);
    formData.append("user", eventData.user);
    console.log(formData);

    const response = await axios.post(`${API_URL}/evento/createEvent`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  } catch (error) {
    throw error.response?.data?.message || "Error al crear el evento";
  }
};





// Función para actualizar el estado de verificated
export const updateEventoVerificado = async (id) => {
  try {
    const response = await axios.put(`${API_URL}/evento/updateVerificated/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error al actualizar evento:", error);
    throw error;
  }
};


// Función para editar el evento en la API
export const updateEvent = async (eventId, eventData) => {
  try {
    const formData = new FormData();

    // Agrega la id y otros campos de texto
    formData.append("id", eventId);
    formData.append("title", eventData.title);
    formData.append("description", eventData.description);

    // Manejo de la imagen:
    // Si la imagen es una URI local, se comprime y se adjunta como archivo
    if (eventData.image) {
      if (!eventData.image.startsWith("http")) {
        // Comprime la imagen para reducir su tamaño y cumplir con el límite de 1MB
        const compressedUri = await compressImage(eventData.image);

        // Determinamos la extensión a partir de la URI original
        const uriParts = eventData.image.split('.');
        let fileType = uriParts[uriParts.length - 1].toLowerCase();

        // Si la imagen es HEIC/HEIF, forzamos la extensión a JPEG
        if (fileType === 'heic' || fileType === 'heif') {
          fileType = 'jpeg';
        } else {
          // Aunque la imagen no sea HEIC, ya se comprimió y se convirtió a JPEG
          fileType = 'jpeg';
        }

        formData.append("image", {
          uri: compressedUri,
          name: `photo.${fileType}`,
          type: 'image/jpeg',
        });
      } else {
        // Si la imagen ya es una URL, se envía como cadena
        formData.append("image", eventData.image);
      }
    }

    // Agregar los demás campos
    formData.append("web", eventData.web);
    formData.append("instagram", eventData.instagram);
    formData.append("date", eventData.date);
    formData.append("site", eventData.site);
    formData.append("style", eventData.style);
    formData.append("geolocation", eventData.geolocation);
    // Convertir booleanos a cadenas ("true" o "false")
    formData.append("cancel", eventData.cancel ? "true" : "false");
    formData.append("verificated", eventData.verificated ? "true" : "false");
    formData.append("hour", eventData.hour);
    formData.append("endHour", eventData.endHour);
    formData.append("price", eventData.price);
    formData.append("urlPrice", eventData.urlPrice);
    formData.append("user", eventData.user);

    // Realiza la petición PUT sin fijar manualmente el Content-Type
    const response = await axios.put(`${API_URL}/evento/updateEvent`, formData);

    console.log("Respuesta del servidor:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error en la petición:", error.response?.data || error.message);
    throw error;
  }
};



// Función para actualizar el estado de verificated
export const updateEventoEliminado = async (id) => {
  try {
    const response = await axios.delete(`${API_URL}/evento/eliminated/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error al eliminar evento:", error);
    throw error;
  }
};



// Función para obtener eventos no verificados
export const fetchUnverifiedEvents = async () => {
  try {
    const response = await axios.get(`${API_URL}/evento/getFalseEvents`);
    return response.data;
  } catch (error) {
    console.error("Error al obtener eventos no verificados:", error);
    throw error;
  }
};


// Obtener Logros del usuario

export const getUserAchievements = async (email) => {
  const response = await fetch(`${API_URL}/user/logros?email=${email}`);
  if (!response.ok) throw new Error("No se pudieron cargar los logros");
  return await response.json(); // Debería devolver un objeto tipo { logro1: true, logro2: false, ... }
};

// Actualizar logro

export const updateUserAchievements = async (email, updates) => {
  
  try {
    const payload = {
      email,
      ...updates, // Ej: { logro1: true }
    };

    const response = await axios.post(`${API_URL}/user/update-logros`, payload, {
      headers: {
        'Content-Type': 'application/json',
      },
    });

    return response.data;
  } catch (error) {
    console.error("Error actualizando logros:", error.response?.data || error.message);
    throw error;
  }
};

// Inicio de sesion

    export const enviarCorreoSesion = async (email) => {
      try {
        const response = await fetch(`${API_URL}/email/send-session`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email }),
        });
    
        const data = await response.text();
        console.log('Respuesta del servidor:', data);
      } catch (error) {
        console.error('Error al enviar el correo de sesión:', error);
      }
    };
    
    
