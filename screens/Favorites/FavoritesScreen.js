import React, { useEffect, useState, useContext } from "react";
import { View, FlatList, Text } from "react-native";
import axios from "axios";
import LottieView from "lottie-react-native";
import styles from "../../styles";
import { API_URL } from "../../API/API";
import { UserContext } from "../../screens/UserContext";
import EventListItem from "../Home/EventListItem"; // Ajusta la ruta según tu estructura

export default function FavoritesScreen({ navigation }) {
  const { email } = useContext(UserContext);
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    if (!email || email === "invitado") return;
    const fetchFavorites = async () => {
      try {
        const normalizatedEmail = email.trim().toLowerCase();
        const response = await axios.get(`${API_URL}/evento/getFavEvents/${normalizatedEmail}`);
        setFavorites(response.data);
      } catch (error) {
        console.error("Error al obtener los eventos favoritos:", error);
      }
    };

    fetchFavorites();
  }, [email]);

  return (
    <View style={styles.screenContainerInicio}>
      {favorites.length === 0 ? (
        <View style={styles.emptyContainer}>
          <LottieView
            source={require("../../assets/animations/no-favorites.json")}
            autoPlay
            loop
            style={styles.lottieAnimationSearch}
          />
          <Text style={styles.emptyText}>No tienes eventos favoritos aún.</Text>
        </View>
      ) : (
        <FlatList
          data={favorites}
          renderItem={({ item }) => (
            <EventListItem
              item={item}
              navigation={navigation}
              userEmail={email}
            />
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
        />
      )}
    </View>
  );
}
