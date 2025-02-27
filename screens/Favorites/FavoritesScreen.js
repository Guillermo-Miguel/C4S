import React, { useEffect, useState } from "react";
import { View, FlatList, ImageBackground, Text } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import LottieView from "lottie-react-native"; // Importar Lottie
import styles from "../../styles";

export default function FavoritesScreen() {
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    const fetchFavorites = async () => {
      const storedFavorites = await AsyncStorage.getItem("favorites");
      if (storedFavorites) {
        setFavorites(JSON.parse(storedFavorites));
      }
    };
    fetchFavorites();
  }, []);

  const renderItem = ({ item }) => (
    <View style={styles.listItem}>
      <ImageBackground
        source={{ uri: item.image }}
        style={styles.listImage}
        imageStyle={{ borderRadius: 10 }}
      />
      <View style={styles.textContainer}>
        <Text style={styles.listTitle}>{item.title}</Text>
        <Text style={styles.listDescription}>{item.description}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.screenContainerInicio}>
      {favorites.length === 0 ? (
        <View style={styles.emptyContainer}>
          {/* Animación de Lottie */}
          <LottieView
            source={require("../../assets/animations/no-favorites.json")} // Ruta de tu animación Lottie
            autoPlay
            loop
            style={styles.lottieAnimationSearch}
          />
          {/* Texto explicativo */}
          <Text style={styles.emptyText}>No tienes eventos favoritos aún.</Text>
        </View>
      ) : (
        <FlatList
          data={favorites}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
        />
      )}
    </View>
  );
}
