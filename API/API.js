import axios from "axios";
import mime from "mime";
const API_URL = "http://192.168.31.11:9191"; // Cambia por tu URL base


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
      // Separamos la extensión para determinar el tipo de imagen
      const uriParts = eventData.image.split('.');
      const fileType = uriParts[uriParts.length - 1];

      formData.append("image", {
        uri: eventData.image,
        name: `photo.${fileType}`,
        type: `image/${fileType}`,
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
    formData.append("price", eventData.price + "€");
    formData.append("urlPrice", eventData.priceUrl);
    formData.append("user", eventData.user);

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
    // Si la imagen es una URI local, se adjunta como archivo
    if (eventData.image) {
      if (!eventData.image.startsWith("http")) {
        // Usa mime para obtener el MIME type a partir de la URI
        const mimeType = mime.getType(eventData.image);
        // En algunos casos "jpg" se debe convertir a "jpeg"
        const extension = mimeType.split("/")[1] === "jpg" ? "jpeg" : mimeType.split("/")[1];
        
        formData.append("image", {
          uri: eventData.image,
          name: `photo.${extension}`,
          type: mimeType,
        });
      } else {
        // Si ya es una URL, lo enviamos como cadena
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
    const response = await axios.put(
      `${API_URL}/evento/updateEvent`,
      formData
    );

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

