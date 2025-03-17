import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Modal,
  StyleSheet,
} from "react-native";
import { Calendar } from "react-native-calendars";
import { FontAwesome } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";

export default function FilterModal({ visible, onClose, filters, setFilters }) {
  const regions = [
    "Todas",
    "Andalucía",
    "Cataluña",
    "Madrid",
    "Galicia",
    "Valencia",
  ];

  const stylesOptions = ["Todos", "Show", "Race", "Draft"];
  const verificated = ["Todos", "Verificado", "No Verificado"];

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
    <Modal visible={visible} animationType="slide" transparent={true}>
      <View style={styles.modalOverlay}>
        <BlurView intensity={80} tint="default" style={StyleSheet.absoluteFill} />
        <SafeAreaView style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Filtrar Eventos</Text>

          <ScrollView contentContainerStyle={styles.modalContent}>
            {/* Calendario */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>
                <FontAwesome name="calendar" size={18} /> Rango de Fechas
              </Text>
              <Calendar
                markingType={"period"}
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
                      filters.selectedRegion === item &&
                        styles.filterOptionSelected,
                    ]}
                    onPress={() =>
                      setFilters({ ...filters, selectedRegion: item })
                    }
                  >
                    <Text
                      style={[
                        styles.filterOptionText,
                        filters.selectedRegion === item &&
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
                      filters.selectedVerification === item &&
                        styles.filterOptionSelected,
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
                      filters.selectedStyle === item &&
                        styles.filterOptionSelected,
                    ]}
                    onPress={() =>
                      setFilters({ ...filters, selectedStyle: item })
                    }
                  >
                    <Text
                      style={[
                        styles.filterOptionText,
                        filters.selectedStyle === item &&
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
          </ScrollView>

          <TouchableOpacity
            style={styles.applyButton}
            onPress={() => onClose(filters)}
          >
            <Text style={styles.applyButtonText}>Aplicar Filtros</Text>
          </TouchableOpacity>
        </SafeAreaView>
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
    paddingTop: 20, // Espacio adicional respecto a la barra de notificaciones
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#fff",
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
});
