import React, { useState, useEffect } from "react";
import {
  View,
  FlatList,
  TouchableOpacity,
  Text,
  TextInput,
  StyleSheet,
  Animated,
  Alert,
} from "react-native";
import { MaterialIcons, FontAwesome } from "@expo/vector-icons";
import LottieView from "lottie-react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import FilterModal from "../Models/FilterModal";
import OrderModal from "../Models/OrderModal";
import EventListItem from "./EventListItem";
import { fetchAllEvents } from "../../API/API"; // Importa la función externalizada

export default function HomeScreen({ navigation }) {
  const [favorites, setFavorites] = useState([]);
  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const [isOrderVisible, setIsOrderVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredData, setFilteredData] = useState([]);
  const [filters, setFilters] = useState({
    selectedDates: {},
    selectedRegion: "Todas",
    selectedStyle: "Todos",
    selectedVerification: "Todos",
  });
  const [data, setData] = useState([]); // Estado para almacenar los datos de eventos
  const [refreshing, setRefreshing] = useState(false); // Estado para "Pull to Refresh"
  const [showSearchBar, setShowSearchBar] = useState(true); // Estado para controlar la visibilidad del buscador
  const [searchBarOpacity] = useState(new Animated.Value(1)); // Estado de animación para opacidad

  // Obtener datos del backend
  const loadEvents = async () => {
    try {
      const events = await fetchAllEvents(); // Llama a la función externalizada
      setData(events);
      setFilteredData(events); // Inicializa el estado filtrado con todos los datos
    } catch (error) {
      console.error("Error al cargar eventos:", error);
    }
  };


  // Función para manejar la recarga con confirmación
  const handleRefreshWithConfirmation = () => {
    Alert.alert(
      "Recargar eventos",
      "Esto limpiará todos los filtros activos. ¿Deseas continuar?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Aceptar",
          onPress: async () => {
            // Limpiar filtros y recargar eventos
            setFilters({
              selectedDates: {},
              selectedRegion: "Todas",
              selectedStyle: "Todos",
              selectedVerification: "Todos",
            });
            await handleRefresh(); // Llamar a la función original de recarga
          },
        },
      ]
    );
  };



  const countActiveFilters = (filters) => {
    let count = 0;
  
    // Comprobar cada filtro
    if (Object.keys(filters.selectedDates).length > 0) count++; // Fechas
    if (filters.selectedRegion !== "Todas") count++; // Región
    if (filters.selectedStyle !== "Todos") count++; // Estilo
    if (filters.selectedVerification !== "Todos") count++; // Verificación
  
    return count;
  };

  // Función para manejar la recarga
  const handleRefresh = async () => {
    setRefreshing(true); // Inicia el estado de refresco
    await loadEvents(); // Vuelve a cargar los eventos
    setRefreshing(false); // Finaliza el estado de refresco
  };

  useEffect(() => {
    loadEvents();
  }, []);

  useEffect(() => {
    const fetchFavorites = async () => {
      const storedFavorites = await AsyncStorage.getItem("favorites");
      if (storedFavorites) {
        setFavorites(JSON.parse(storedFavorites));
      }
    };
    fetchFavorites();
  }, []);

  useEffect(() => {
    // Filtrar datos por el término de búsqueda
    const filtered = applyFilters(data, filters).filter((item) =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredData(filtered);
  }, [searchQuery, filters]); // Actualiza cada vez que cambie el término de búsqueda o los filtros

  const toggleFavorite = async (item) => {
    let updatedFavorites;
    if (favorites.some((fav) => fav.id === item.id)) {
      updatedFavorites = favorites.filter((fav) => fav.id !== item.id);
    } else {
      updatedFavorites = [...favorites, item];
    }
    setFavorites(updatedFavorites);
    await AsyncStorage.setItem("favorites", JSON.stringify(updatedFavorites));
  };

  const applyFilters = (events, filters) => {
    let filtered = [...events];
    // Filtrar por fechas
    if (Object.keys(filters.selectedDates).length > 0) {
      const dates = Object.keys(filters.selectedDates);
      const startDate = new Date(dates[0]);
      const endDate = new Date(dates[dates.length - 1]);

      filtered = filtered.filter((item) => {
        const eventDate = new Date(item.date);
        return eventDate >= startDate && eventDate <= endDate;
      });
    }

    // Filtrar por región
    if (filters.selectedRegion !== "Todas") {
      filtered = filtered.filter((item) => item.site === filters.selectedRegion);
    }

    // Filtrar por estilo
    if (filters.selectedStyle !== "Todos") {
      filtered = filtered.filter((item) => item.style === filters.selectedStyle);
    }

    // Filtrar por verificación
    if (filters.selectedVerification !== "Todos") {
      const isVerified = filters.selectedVerification === "Verificado";
      filtered = filtered.filter((item) => item.verificated === isVerified);
    }

    return filtered;
  };

  const sortData = (criteria) => {
    const sorted = [...filteredData];
    if (criteria === "dateAsc") {
      sorted.sort((a, b) => new Date(a.date) - new Date(b.date));
    } else if (criteria === "dateDesc") {
      sorted.sort((a, b) => new Date(b.date) - new Date(a.date));
    } else if (criteria === "priceAsc") {
      sorted.sort((a, b) => {
        const priceA = a.price === "free" ? 0 : parseFloat(a.price.replace("€", ""));
        const priceB = b.price === "free" ? 0 : parseFloat(b.price.replace("€", ""));
        return priceA - priceB;
      });
    } else if (criteria === "priceDesc") {
      sorted.sort((a, b) => {
        const priceA = a.price === "free" ? 0 : parseFloat(a.price.replace("€", ""));
        const priceB = b.price === "free" ? 0 : parseFloat(b.price.replace("€", ""));
        return priceB - priceA;
      });
    }
    setFilteredData(sorted);
  };

  // Detectar el desplazamiento en la lista
  const handleScroll = (event) => {
    const contentOffsetY = event.nativeEvent.contentOffset.y;
    // Si el desplazamiento es mayor a 100, comenzamos a ocultar el buscador
    if (contentOffsetY > 100 && showSearchBar) {
      setShowSearchBar(false);
      // Animar la opacidad para que se desvanezca
      Animated.timing(searchBarOpacity, {
        toValue: 0, // Opacidad cero
        duration: 300, // Duración de la animación (300ms)
        useNativeDriver: true,
      }).start();
    } else if (contentOffsetY <= 100 && !showSearchBar) {
      setShowSearchBar(true);
      // Animar la opacidad para que se muestre
      Animated.timing(searchBarOpacity, {
        toValue: 1, // Opacidad completa
        duration: 300, // Duración de la animación (300ms)
        useNativeDriver: true,
      }).start();
    }
  };

  return (
    <View style={styles.screenContainerInicio}>
      {/* Barra de búsqueda */}
      <Animated.View style={[styles.searchBarContainer, { opacity: searchBarOpacity }]}>
        {showSearchBar && (
          <View style={styles.searchInputContainer}>
            <FontAwesome name="search" size={16} color="#888" style={styles.searchIcon} />
            <TextInput
              style={styles.searchBarInput}
              placeholder="Buscar eventos"
              placeholderTextColor="#888"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        )}
      </Animated.View>
  
      {/* Botones de filtros y relevancia */}
      <View style={styles.optionsContainer}>
        <TouchableOpacity style={styles.optionButton} onPress={() => setIsFilterVisible(true)}>
          <MaterialIcons name="tune" size={20} color="#333" />
          <Text style={styles.optionText}>Filtros</Text>
          {countActiveFilters(filters) > 0 && (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{countActiveFilters(filters)}</Text>
            </View>
          )}
        </TouchableOpacity>
        <View style={styles.separator} />
        <TouchableOpacity style={styles.optionButton} onPress={() => setIsOrderVisible(true)}>
          <MaterialIcons name="sort" size={20} color="#333" />
          <Text style={styles.optionText}>Relevancia</Text>
        </TouchableOpacity>
      </View>

     {/* Lista de eventos */}
     {filteredData.length === 0 ? (
        <View style={styles.emptyContainer}>
          <LottieView
            source={require("../../assets/animations/empty.json")}
            autoPlay
            loop
            style={styles.lottieAnimation}
          />
          <Text style={styles.emptyText}>
            No se encontraron resultados para tu búsqueda.
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredData}
          renderItem={({ item }) => (
            <EventListItem
              item={item}
              navigation={navigation}
              toggleFavorite={toggleFavorite}
              isFavorite={favorites.some((fav) => fav.id === item.id)}
            />
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          refreshing={refreshing}
          onRefresh={handleRefreshWithConfirmation} // Usar la nueva función
          onScroll={handleScroll}
        />
      )}

      {/* Modales */}
      <OrderModal
        visible={isOrderVisible}
        onClose={() => setIsOrderVisible(false)}
        onSort={(criteria) => sortData(criteria)}
      />
      <FilterModal
        visible={isFilterVisible}
        onClose={(appliedFilters) => {
          setIsFilterVisible(false);
          setFilters(appliedFilters);
        }}
        filters={filters}
        setFilters={setFilters}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  // Mantén los estilos como están
  screenContainerInicio: {
    flex: 1,
    marginTop: 60,
    justifyContent: "center",
    alignItems: "stretch",
  },
  searchBarContainer: {
    flexDirection: "column",
    backgroundColor: "#f9f9f9",
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  optionsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 5,
  },
  optionText: {
    fontSize: 17,
    color: "#333",
    marginLeft: 5,
  },
  optionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 15,
    position: "relative",
  },
  filterBadge: {
    position: "absolute",
    right: -20,
    top: 10,
    backgroundColor: "orange",
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  filterBadgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  separator: {
    width: 1,
    height: "60%",
    backgroundColor: "#ddd",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  lottieAnimation: {
    width: 250,
    height: 250,
  },
  emptyText: {
    fontSize: 18,
    color: "#777",
    marginTop: 20,
  },
  listContainer: {
    paddingBottom: 100,
    paddingHorizontal: 10,
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  searchBarInput: {
    flex: 1,
    fontSize: 16,
    color: "#333",
    height: 40,
  },
  searchIcon: {
    marginRight: 8,
  },
});
