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

export default function FilterModal({ visible, onClose, filters, setFilters }) {
  const regions = [
    "Todas",
    "Andalucía",
    "Cataluña",
    "Madrid",
    "Galicia",
    "Valencia",
  ]; // Definir regiones

  const stylesOptions = ["Todos", "Show", "Race", "Draft"]; // Definir estilos

  const verificated = ["Todos", "Verificado", "No Verificado"]; // Definir verificado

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
    <Modal visible={visible} animationType="slide" transparent={false}>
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
                todayTextColor: "#6200ee",
                selectedDayBackgroundColor: "#6200ee",
                arrowColor: "#6200ee",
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
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: "#f7f7f7",
    padding: 20,
    paddingBottom: 10,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#333",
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
    color: "#444",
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
    backgroundColor: "#6200ee",
  },
  filterOptionText: {
    fontSize: 16,
    color: "#333",
  },
  filterOptionTextSelected: {
    color: "#fff",
  },
  applyButton: {
    backgroundColor: "#6200ee",
    paddingVertical: 15,
    borderRadius: 25,
    alignItems: "center",
    marginTop: 20,
  },
  applyButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
});
