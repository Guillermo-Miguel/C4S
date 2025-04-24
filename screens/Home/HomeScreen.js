import React, { useState, useEffect } from "react";
import {
  SafeAreaView,
  View,
  FlatList,
  TouchableOpacity,
  Text,
  TextInput,
  StyleSheet,
  Alert,
  Image,
} from "react-native";
import { MaterialIcons, FontAwesome } from "@expo/vector-icons";
import LottieView from "lottie-react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import FilterModal from "../Models/FilterModal";
import OrderModal from "../Models/OrderModal";
import EventListItem from "./EventListItem";
import { fetchAllEvents } from "../../API/API";
import { EasterEggOverlay } from "../../components/easteregg"



export default function HomeScreen({ navigation }) {
  // Estados existentes...
  const [favorites, setFavorites] = useState([]);
  const [showFilter, setShowFilter] = useState(false);
const [isFilterVisible, setIsFilterVisible] = useState(false);

  const [isOrderVisible, setIsOrderVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredData, setFilteredData] = useState([]);
  const [filters, setFilters] = useState({
    selectedDates: {},
    selectedRegion: "Todas",
    selectedStyle: "Todos",
    selectedVerification: "Todos",
    freeOnly: false,
    minPrice: 0,
    maxPrice: 100,
  });
  const [data, setData] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  // Estados para confetti y Easter Egg
  const [bannerTapCount, setBannerTapCount] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showEasterEgg, setShowEasterEgg] = useState(false);

  const handleBannerTap = () => {
    setBannerTapCount((prev) => {
      const newCount = prev + 1;
      if (newCount >= 5) {
        // Mostrar confetti inmediatamente
        setShowConfetti(true);
        // Reiniciar contador
        setBannerTapCount(0);
        // Mostrar Easter Egg después de 2 segundos
        setTimeout(() => {
          setShowEasterEgg(true);
        }, 1000);
      }
      return newCount;
    });
  };

  // Ocultar el confetti automáticamente tras 3 segundos
  useEffect(() => {
    let confettiTimer;
    if (showConfetti) {
      confettiTimer = setTimeout(() => {
        setShowConfetti(false);
      }, 3000);
    }
    return () => clearTimeout(confettiTimer);
  }, [showConfetti]);

  // Resto del código de carga de eventos, filtros, etc.
  const loadEvents = async () => {
    try {
      const events = await fetchAllEvents();
      setData(events);
      setFilteredData(events);
    } catch (error) {
      console.error("Error al cargar eventos:", error);
    }
  };

  const handleRefreshWithConfirmation = () => {
    Alert.alert(
      "Recargar eventos",
      "Esto limpiará todos los filtros activos. ¿Deseas continuar?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Aceptar",
          onPress: async () => {
            setFilters({
              selectedDates: {},
              selectedRegion: "Todas",
              selectedStyle: "Todos",
              selectedVerification: "Todos",
              freeOnly: false,
              minPrice: 0,
              maxPrice: 100,
            });
            await handleRefresh();
          },
        },
      ]
    );
  };

  const countActiveFilters = (filters) => {
    let count = 0;
    if (Object.keys(filters.selectedDates).length > 0) count++;
    if (filters.selectedRegion !== "Todas") count++;
    if (filters.selectedStyle !== "Todos") count++;
    if (filters.selectedVerification !== "Todos") count++;
    if (filters.freeOnly || filters.minPrice !== 0 || filters.maxPrice !== 100)
      count++;
    return count;
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadEvents();
    setRefreshing(false);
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
    const filtered = applyFilters(data, filters).filter((item) =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredData(filtered);
  }, [searchQuery, filters]);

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
    if (Object.keys(filters.selectedDates).length > 0) {
      const dates = Object.keys(filters.selectedDates);
      const startDate = new Date(dates[0]);
      const endDate = new Date(dates[dates.length - 1]);
      filtered = filtered.filter((item) => {
        const eventDate = new Date(item.date);
        return eventDate >= startDate && eventDate <= endDate;
      });
    }
    if (filters.selectedRegion !== "Todas") {
      filtered = filtered.filter((item) => item.site === filters.selectedRegion);
    }
    if (filters.selectedStyle !== "Todos") {
      filtered = filtered.filter((item) => item.style === filters.selectedStyle);
    }
    if (filters.selectedVerification !== "Todos") {
      const isVerified = filters.selectedVerification === "Verificado";
      filtered = filtered.filter((item) => item.verificated === isVerified);
    }
    if (filters.freeOnly) {
      filtered = filtered.filter(
        (item) => item.price.toLowerCase() === "gratis"
      );
    } else if (filters.minPrice !== undefined && filters.maxPrice !== undefined) {
      filtered = filtered.filter((item) => {
        if (item.price.toLowerCase() === "gratis") {
          return 0 >= filters.minPrice && 0 <= filters.maxPrice;
        }
        const priceNum = parseFloat(item.price.replace("€", ""));
        return priceNum >= filters.minPrice && priceNum <= filters.maxPrice;
      });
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
        const priceA =
          a.price.toLowerCase() === "gratis"
            ? 0
            : parseFloat(a.price.replace("€", ""));
        const priceB =
          b.price.toLowerCase() === "gratis"
            ? 0
            : parseFloat(b.price.replace("€", ""));
        return priceA - priceB;
      });
    } else if (criteria === "priceDesc") {
      sorted.sort((a, b) => {
        const priceA =
          a.price.toLowerCase() === "gratis"
            ? 0
            : parseFloat(a.price.replace("€", ""));
        const priceB =
          b.price.toLowerCase() === "gratis"
            ? 0
            : parseFloat(b.price.replace("€", ""));
        return priceB - priceA;
      });
    }
    setFilteredData(sorted);
  };

  useEffect(() => {
    if (showFilter) {
      const timer = setTimeout(() => setIsFilterVisible(true), 0); // próximo ciclo de render
      return () => clearTimeout(timer);
    } else {
      setIsFilterVisible(false);
    }
  }, [showFilter]);
  

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* AppBar con banner */}
      <View style={styles.bannerContainer}>
        <TouchableOpacity onPress={handleBannerTap} style={styles.bannerTouchable}>
          <Image
            source={require("../../assets/l4s.png")}
            style={styles.bannerImage}
          />
        </TouchableOpacity>
      </View>

      {/* Confetti */}
      {showConfetti && (
        <LottieView
          source={require("../../assets/animations/confetti.json")}
          autoPlay
          loop={false}
          style={styles.confetti}
        />
      )}

      {/* Easter Egg Overlay */}
      {showEasterEgg && (
        <EasterEggOverlay onClose={() => setShowEasterEgg(false)} />
      )}

      {/* Resto de la UI */}
      <View style={styles.searchBarContainer}>
        <View style={styles.searchInputContainer}>
          <FontAwesome
            name="search"
            size={16}
            color="#888"
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchBarInput}
            placeholder="Buscar eventos"
            placeholderTextColor="#888"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>
      <View style={styles.optionsContainer}>
        <TouchableOpacity
          style={styles.optionButton}
          onPress={() => setIsFilterVisible(true)}


        >
          <MaterialIcons name="tune" size={20} color="#fff" />
          <Text style={styles.optionText}>Filtros</Text>
          {countActiveFilters(filters) > 0 && (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>
                {countActiveFilters(filters)}
              </Text>
            </View>
          )}
        </TouchableOpacity>
        <View style={styles.separator} />
        <TouchableOpacity
          style={styles.optionButton}
          onPress={() => setIsOrderVisible(true)}
        >
          <MaterialIcons name="sort" size={20} color="#fff" />
          <Text style={styles.optionText}>Ordenar</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.resultsCounterContainer}>
        <Text style={styles.resultsCounterText}>
          {filteredData.length} Resultados
        </Text>
      </View>
      <View style={styles.screenContainer}>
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
            onRefresh={handleRefreshWithConfirmation}
          />
        )}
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#000",
  },
  bannerContainer: {
    alignItems: "center",
    marginVertical: 20,
  },
  bannerTouchable: {
    width: "100%",
    alignItems: "center",
  },
  bannerImage: {
    width: "100%",
    height: 40,
    resizeMode: "contain",
  },
  confetti: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    zIndex: 999,
    pointerEvents: "none",
    transform: [{ scale: 2 }],
  },
  easterEggOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.85)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
    padding: 20,
  },
  easterEggContent: {
    backgroundColor: "#222",
    padding: 20,
    borderRadius: 10,
    alignItems: "center",
  },
  easterEggTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFD700",
    marginBottom: 10,
  },
  easterEggMessage: {
    fontSize: 16,
    color: "#fff",
    textAlign: "center",
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: "#1DA1F2",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
  },
  backButtonText: {
    color: "#fff",
    fontSize: 16,
  },
  searchBarContainer: {
    backgroundColor: "#121212",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#444",
    marginBottom: 10,
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#121212",
    borderRadius: 20,
    paddingHorizontal: 10,
  },
  searchBarInput: {
    flex: 1,
    fontSize: 16,
    color: "#fff",
    height: 40,
  },
  searchIcon: {
    marginRight: 8,
  },
  optionsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#121212",
    borderRadius: 10,
    padding: 5,
    marginBottom: 10,
  },
  optionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 15,
    position: "relative",
  },
  optionText: {
    fontSize: 17,
    color: "#fff",
    marginLeft: 5,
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
    backgroundColor: "#444",
  },
  resultsCounterContainer: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    alignItems: "center",
  },
  resultsCounterText: {
    fontSize: 16,
    color: "#fff",
  },
  screenContainer: {
    flex: 1,
    paddingHorizontal: 20,
    backgroundColor: "#000",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 20,
  },
  lottieAnimation: {
    width: 150,
    height: 150,
  },
  emptyText: {
    fontSize: 18,
    color: "#aaa",
    marginTop: 20,
  },
  listContainer: {
    paddingBottom: 100,
  },
});
