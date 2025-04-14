import React, { useEffect, useState, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ActivityIndicator,
  ScrollView,
  Modal,
  TouchableOpacity,
} from "react-native";
import { UserContext } from "../UserContext";
import { getUserAchievements } from "../../API/API";
import { SafeAreaView } from "react-native-safe-area-context";

const achievementsData = [
  {
    id: "logro6",
    title: "Coche Roto",
    rarity: "bronze",
    description: "Tu coche no aguantó la carrera... ¡gajes del oficio!",
    imageColor: require("../../assets/achievements/broken.png"),
    imageBW: require("../../assets/achievements/broken_bw.png"),
  },
  {
    id: "logro3",
    title: "Bandera Negra",
    rarity: "bronze",
    description: "Has cancelado una carrera. Penalización activada.",
    imageColor: require("../../assets/achievements/blackflag.png"),
    imageBW: require("../../assets/achievements/blackflag_bw.png"),
  },
  {
    id: "logro2",
    title: "5 Carreras",
    rarity: "silver",
    description: "¡Cinco carreras completadas sin perder el control!",
    imageColor: require("../../assets/achievements/race5.png"),
    imageBW: require("../../assets/achievements/race5_bw.png"),
  },
  {
    id: "logro4",
    title: "Pole Position",
    rarity: "silver",
    description: "Primera posición en la parrilla. ¡Arrancas al frente!",
    imageColor: require("../../assets/achievements/pole.png"),
    imageBW: require("../../assets/achievements/pole_bw.png"),
  },
  {
    id: "logro7",
    title: "El Garaje Lleno",
    rarity: "silver",
    description: "Has creado muchos eventos. ¡Tu garaje está a tope!",
    imageColor: require("../../assets/achievements/garage.png"),
    imageBW: require("../../assets/achievements/garage_bw.png"),
  },
  {
    id: "logro1",
    title: "Turbo Master",
    rarity: "gold",
    description: "Has encontrado el secreto oculto del turbo. 🔥",
    imageColor: require("../../assets/achievements/turbo.png"),
    imageBW: require("../../assets/achievements/turbo_bw.png"),
  },
  {
    id: "logro5",
    title: "Drift King",
    rarity: "gold",
    description: "¡Maestro del derrape! Nadie te supera en estilo.",
    imageColor: require("../../assets/achievements/drift.png"),
    imageBW: require("../../assets/achievements/drift_bw.png"),
  },
  {
    id: "logro8",
    title: "¡Nitrooo!",
    rarity: "gold",
    description: "Has usado el nitro como un verdadero campeón.",
    imageColor: require("../../assets/achievements/nitro.png"),
    imageBW: require("../../assets/achievements/nitro_bw.png"),
  },
];

export default function AchievementsScreen() {
  const user = useContext(UserContext);
  const email = user?.email.trim().toLowerCase();

  const [achievements, setAchievements] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedAchievement, setSelectedAchievement] = useState(null);

  useEffect(() => {
    if (email) {
      getUserAchievements(email)
        .then((res) => setAchievements(res))
        .catch((err) => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [email]);

  const rarityOrder = { bronze: 1, silver: 2, gold: 3 };
  const sortedAchievements = achievementsData.sort(
    (a, b) => rarityOrder[a.rarity] - rarityOrder[b.rarity]
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>🏁 Logros del Piloto</Text>
      {loading ? (
        <ActivityIndicator size="large" color="#ff0033" />
      ) : (
        <ScrollView contentContainerStyle={styles.achievementsContainer}>
          {sortedAchievements.map((item) => {
            const unlocked = achievements[item.id];
            return (
              <TouchableOpacity
                key={item.id}
                onPress={() =>
                  unlocked && setSelectedAchievement(item)
                }
                style={[
                  styles.achievementCard,
                  unlocked && styles[`rarity_${item.rarity}`],
                  !unlocked && styles.lockedCard,
                ]}
              >
                <Image
                  source={unlocked ? item.imageColor : item.imageBW}
                  style={styles.achievementImage}
                />
                <Text style={styles.achievementText}>
                  {unlocked ? item.title : "?????"}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}

      <Modal
        visible={!!selectedAchievement}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedAchievement(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{selectedAchievement?.title}</Text>
            <Text style={styles.modalDescription}>
              {selectedAchievement?.description}
            </Text>
            <Text
              style={styles.modalClose}
              onPress={() => setSelectedAchievement(null)}
            >
              Cerrar
            </Text>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0a0a",
    padding: 20,
  },
  title: {
    fontSize: 26,
    color: "#ff0033",
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
    textShadowColor: "#ff3333",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 8,
  },
  achievementsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingBottom: 30,
  },
  achievementCard: {
    width: "48%",
    padding: 12,
    marginBottom: 20,
    borderRadius: 12,
    alignItems: "center",
    backgroundColor: "#1a1a1a",
    shadowColor: "#000",
    shadowOpacity: 0.7,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 6,
  },
  achievementImage: {
    width: 100,
    height: 100,
    marginBottom: 10,
    resizeMode: "contain",
  },
  achievementText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
    textAlign: "center",
    textShadowColor: "#000",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  lockedCard: {
    opacity: 0.4,
    borderWidth: 1,
    borderColor: "#555",
  },
  rarity_bronze: {
    borderColor: "#cd7f32",
    borderWidth: 2,
    shadowColor: "#cd7f32",
  },
  rarity_silver: {
    borderColor: "#c0c0c0",
    borderWidth: 2,
    shadowColor: "#c0c0c0",
  },
  rarity_gold: {
    borderColor: "#ffd700",
    borderWidth: 2,
    shadowColor: "#ffd700",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#1c1c1c",
    padding: 20,
    borderRadius: 15,
    borderColor: "#ff0033",
    borderWidth: 1,
    width: "80%",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 10,
    textAlign: "center",
  },
  modalDescription: {
    fontSize: 16,
    color: "#ccc",
    textAlign: "center",
    marginBottom: 20,
  },
  modalClose: {
    color: "#ff0033",
    fontWeight: "bold",
    textAlign: "center",
    fontSize: 16,
  },
});
