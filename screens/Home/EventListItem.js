import React, { useEffect, useState, useContext } from "react";
import { View, TouchableOpacity, Text, ImageBackground, Alert } from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import { FontAwesome5 } from "@expo/vector-icons";
import styles from "../../styles";
import { UserContext } from "../../screens/UserContext";
import { API_URL } from "../../API/API";

export default function EventListItem({ item, navigation }) {
  const { email } = useContext(UserContext); // Obtenemos el email desde el contexto

  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    if (!email) return; // Evita la petición si no hay email
    fetch(`${API_URL}/evento/getFavByEmail/${email}`)
      .then((response) => response.json())
      .then((data) => {
        if (data.includes(item.id)) {
          setIsFavorite(true);
        } else {
          setIsFavorite(false);
        }
      })
      .catch((error) => {
        console.error("Error al obtener favoritos:", error);
      });
  }, [item.id, email]);

  const toggleFavorite = () => {
    if (!email) return Alert.alert("Email no definido");
    if (!isFavorite) {
      // Si no es favorito, se añade el evento a favoritos
      fetch(`${API_URL}/evento/addFav/${email}/${item.id}`, {
        method: "POST",
      })
        .then((response) => response.text())
        .then((data) => {
          setIsFavorite(true);
          Alert.alert("Favorito añadido");
        })
        .catch((error) => {
          console.error("Error al añadir favorito:", error);
        });
    } else {
      // Si ya es favorito, se elimina de la lista de favoritos
      fetch(`${API_URL}/evento/deletedFav/${email}/${item.id}`, {
        method: "DELETE",
      })
        .then((response) => response.text())
        .then((data) => {
          setIsFavorite(false);
          Alert.alert("Favorito eliminado");
        })
        .catch((error) => {
          console.error("Error al eliminar favorito:", error);
        });
    }
  };

  return (
    <View style={styles.listItem}>
      {item.price.toLowerCase() === "free" && (
        <View style={styles.ribbon}>
          <Text style={styles.ribbonText}>¡ENTRADA GRATUITA!</Text>
        </View>
      )}
      <TouchableOpacity
        onPress={() => navigation.navigate("Detail", { item })}
        style={styles.imageContainer}
      >
        <ImageBackground
          source={{ uri: `data:image/jpeg;base64,${item.image}` }}
          style={styles.listImage}
          imageStyle={{ borderRadius: 10 }}
        />
      </TouchableOpacity>
      <View style={styles.textContainer}>
        <Text style={styles.listTitle}>{item.title}</Text>
        <Text style={styles.listDescription}>{item.date}</Text>
        {item.verificated ? (
          <View style={{ flexDirection: "row", alignItems: "center", marginVertical: 10 }}>
            <FontAwesome5 name="check-circle" size={18} color="#1DA1F2" style={{ marginRight: 5 }} />
            <Text style={{ fontSize: 14, fontWeight: "bold", color: "white" }}>
              Verificado por L4S
            </Text>
          </View>
        ) : (
          <View style={{ flexDirection: "row", alignItems: "center", marginVertical: 10 }}>
            <FontAwesome5 name="times-circle" size={18} color="gray" style={{ marginRight: 5 }} />
            <Text style={{ fontSize: 14, fontWeight: "bold", color: "gray" }}>
              Este evento no está verificado
            </Text>
          </View>
        )}
        <Text style={styles.listDescription}>{item.description}</Text>
      </View>
      <TouchableOpacity onPress={toggleFavorite} style={styles.heartContainer}>
        <FontAwesome name={isFavorite ? "heart" : "heart-o"} size={24} color="red" />
      </TouchableOpacity>
    </View>
  );
}
