import React from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Modal,
  StyleSheet,
  Platform,
} from "react-native";
import { Calendar } from "react-native-calendars";
import { FontAwesome } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import MultiSlider from "@ptomasroos/react-native-multi-slider";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { regions, stylesOptions, verificated } from "../listObjets/filterOption";

// Ajusta este valor libremente (0‑100)
const BLUR_INTENSITY = 50;
// RenderScript solo acepta radios <= 25 → calculamos automáticamente un factor seguro
const REDUCTION_FACTOR = Platform.OS === "android" ? Math.ceil(BLUR_INTENSITY / 25) : 1;

export default function FilterModal({ visible, onClose, filters, setFilters }) {
  const insets = useSafeAreaInsets();

  // Función para limpiar filtros
  const clearFilters = () => {
    setFilters({
      selectedDates: {},
      selectedRegion: "Todas",
      selectedStyle: "Todos",
      selectedVerification: "Todos",
      freeOnly: false,
      minPrice: 0,
      maxPrice: 100,
    });
  };

  const handleDayPress = (day) => {
    if (Object.keys(filters.selectedDates).length === 0) {
      setFilters({
        ...filters,
        selectedDates: {
          [day.dateString]: {
            startingDay: true,
            color: "#6200ee",
            textColor: "#fff",
          },
        },
      });
    } else if (!filters.selectedDates[day.dateString]) {
      const startDate = Object.keys(filters.selectedDates)[0];
      const endDate = day.dateString;
      const range = getRangeDates(startDate, endDate);

      const rangeSelection = range.reduce((acc, date) => {
        acc[date] = {
          color: "#6200ee",
          textColor: "#fff",
          ...(date === startDate && { startingDay: true }),
          ...(date === endDate && { endingDay: true }),
        };
        return acc;
      }, {});

      setFilters({ ...filters, selectedDates: rangeSelection });
    } else {
      setFilters({ ...filters, selectedDates: {} });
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

  return (
    <Modal
      transparent={true}
      animationType="slide"
      visible={visible}
      onRequestClose={() => onClose(filters)}
    >
      <View style={styles.modalOverlay}>
        {/* BlurView con blur nativo en Android y protección contra radios > 25 */}
        <BlurView
          intensity={BLUR_INTENSITY}
          tint="default"
          style={StyleSheet.absoluteFill}
          {...(Platform.OS === "android" && {
            experimentalBlurMethod: "dimezisBlurView",
            blurReductionFactor: REDUCTION_FACTOR, // garantiza radius <= 25
          })}
        />

        <View
          style={[
            styles.modalContainer,
            {
              paddingTop: insets.top,
              paddingBottom: insets.bottom,
            },
          ]}
        >
          {/* Header */}
          <View style={styles.headerContainer}>
            <Text style={styles.modalTitle}>Filtrar Eventos</Text>
            <TouchableOpacity onPress={clearFilters}>
              <Text style={styles.clearFiltersText}>Limpiar Filtros</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={styles.modalContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Calendario */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>
                <FontAwesome name="calendar" size={18} /> Rango de Fechas
              </Text>
              <Calendar
                markingType="period"
                markedDates={filters.selectedDates}
                onDayPress={handleDayPress}
                theme={{
                  todayTextColor: "#FFCC00",
                  selectedDayBackgroundColor: "#FFCC00",
                  arrowColor: "#FFCC00",
                }}
              />
            </View>

            <View style={styles.separator} />

            {/* Comunidad */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>
                <FontAwesome name="map-marker" size={18} /> Lugar
              </Text>
              <FlatList
                data={regions}
                horizontal
                showsHorizontalScrollIndicator={false}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.filterOption,
                      filters.selectedRegion === item && styles.filterOptionSelected,
                    ]}
                    onPress={() => setFilters({ ...filters, selectedRegion: item })}
                  >
                    <Text
                      style={[
                        styles.filterOptionText,
                        filters.selectedRegion === item && styles.filterOptionTextSelected,
                      ]}
                    >
                      {item}
                    </Text>
                  </TouchableOpacity>
                )}
                keyExtractor={(item) => item}
                contentContainerStyle={styles.flatListContainer}
              />
            </View>

            <View style={styles.separator} />

            {/* Verificado */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>
                <FontAwesome name="check-circle" size={18} /> Verificado
              </Text>
              <FlatList
                data={verificated}
                horizontal
                showsHorizontalScrollIndicator={false}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.filterOption,
                      filters.selectedVerification === item && styles.filterOptionSelected,
                    ]}
                    onPress={() =>
                      setFilters({ ...filters, selectedVerification: item })
                    }
                  >
                    <Text
                      style={[
                        styles.filterOptionText,
                        filters.selectedVerification === item &&
                          styles.filterOptionTextSelected,
                      ]}
                    >
                      {item}
                    </Text>
                  </TouchableOpacity>
                )}
                keyExtractor={(item) => item}
                contentContainerStyle={styles.flatListContainer}
              />
            </View>

            <View style={styles.separator} />

            {/* Estilos */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>
                <FontAwesome name="car" size={18} /> Estilos
              </Text>
              <FlatList
                data={stylesOptions}
                horizontal
                showsHorizontalScrollIndicator={false}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.filterOption,
                      filters.selectedStyle === item && styles.filterOptionSelected,
                    ]}
                    onPress={() => setFilters({ ...filters, selectedStyle: item })}
                  >
                    <Text
                      style={[
                        styles.filterOptionText,
                        filters.selectedStyle === item && styles.filterOptionTextSelected,
                      ]}
                    >
                      {item}
                    </Text>
                  </TouchableOpacity>
                )}
                keyExtractor={(item) => item}
                contentContainerStyle={styles.flatListContainer}
              />
            </View>

            <View style={styles.separator} />

            {/* Precio */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>
                <FontAwesome name="money" size={18} /> Precio
              </Text>
              <View style={styles.checkboxContainer}>
                <TouchableOpacity
                  style={[
                    styles.checkbox,
                    filters.freeOnly && styles.checkboxSelected,
                  ]}
                  onPress={() => setFilters({ ...filters, freeOnly: !filters.freeOnly })}
                >
                  {filters.freeOnly && <FontAwesome name="check" size={16} color="#333" />}
                </TouchableOpacity>
                <Text style={styles.checkboxLabel}>Gratis</Text>
              </View>
              <Text style={{ color: "#fff", marginBottom: 10 }}>Rango de Precio</Text>
              <MultiSlider
                values={[
                  filters.minPrice !== undefined ? filters.minPrice : 0,
                  filters.maxPrice !== undefined ? filters.maxPrice : 100,
                ]}
                sliderLength={280}
                onValuesChange={(values) =>
                  setFilters({
                    ...filters,
                    minPrice: values[0],
                    maxPrice: values[1],
                  })
                }
                min={0}
                max={100}
                step={1}
                selectedStyle={{ backgroundColor: "#FFCC00" }}
                unselectedStyle={{ backgroundColor: "#e0e0e0" }}
                containerStyle={{ alignSelf: "center" }}
              />
              <View style={styles.priceRangeLabels}>
                <Text style={styles.priceLabel}>€{filters.minPrice || 0}</Text>
                <Text style={styles.priceLabel}>€{filters.maxPrice || 100}</Text>
              </View>
            </View>
          </ScrollView>

          <TouchableOpacity style={styles.applyButton} onPress={() => onClose(filters)}>
            <Text style={styles.applyButtonText}>Aplicar Filtros</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
  },
  modalContainer: {
    flex: 1,
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  headerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
  },
  clearFiltersText: {
    color: "#FFCC00",
    fontSize: 16,
  },
  modalContent: {
    paddingBottom: 20,
  },
  filterSection: {
    marginBottom: 20,
  },
  filterLabel: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
    color: "#fff",
  },
  separator: {
    height: 1,
    backgroundColor: "#ddd",
    marginVertical: 15,
  },


  modalContainer: {
    flex: 1,
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  headerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
  },
  clearFiltersText: {
    color: "#FFCC00",
    fontSize: 16,
  },
  modalContent: {
    paddingBottom: 20,
  },
  filterSection: {
    marginBottom: 20,
  },
  filterLabel: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
    color: "#fff",
  },
  separator: {
    height: 1,
    backgroundColor: "#ddd",
    marginVertical: 15,
  },
  filterOption: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    marginRight: 10,
    backgroundColor: "#e0e0e0",
    borderRadius: 20,
  },
  filterOptionSelected: {
    backgroundColor: "#FFCC00",
  },
  filterOptionText: {
    fontSize: 16,
    color: "#333",
  },
  filterOptionTextSelected: {
    color: "#333",
  },
  flatListContainer: {
    paddingLeft: 10,
  },
  applyButton: {
    backgroundColor: "#FFCC00",
    paddingVertical: 15,
    borderRadius: 25,
    alignItems: "center",
    marginTop: 20,
  },
  applyButtonText: {
    color: "#333",
    fontSize: 18,
    fontWeight: "600",
  },
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 1,
    borderColor: "#FFCC00",
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxSelected: {
    backgroundColor: "#FFCC00",
  },
  checkboxLabel: {
    marginLeft: 10,
    color: "#fff",
  },
  priceRangeLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 5,
  },
  priceLabel: {
    color: "#fff",
  },
});
