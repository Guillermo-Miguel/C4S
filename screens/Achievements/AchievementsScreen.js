import React, { useEffect, useState, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ActivityIndicator,
  ScrollView,
  TouchableWithoutFeedback,
  Dimensions,
  Modal,
  Pressable,
} from "react-native";
import { UserContext } from "../UserContext";
import { getUserAchievements } from "../../API/API";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Animatable from "react-native-animatable";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

const achievementsData = [
  {
    id: "logro6",
    title: "Organizador Pro",
    rarity: "bronze",
    description: "¡Has realizado más de 10 eventos! Esto ya es una agenda seria.",
    imageColor: require("../../assets/achievements/broken.png"),
    imageBW: require("../../assets/achievements/broken_bw.png"),
  },
  {
    id: "logro3",
    title: "Charla Callejera",
    rarity: "bronze",
    description: "Has dejado más de 10 comentarios en una publicación. ¡Te gusta opinar, eh!",
    imageColor: require("../../assets/achievements/blackflag.png"),
    imageBW: require("../../assets/achievements/blackflag_bw.png"),
  },
  {
    id: "logro2",
    title: "Evento Legendario",
    rarity: "silver",
    description: "¡Tu primer evento ha sido verificado oficialmente! 🔥",
    imageColor: require("../../assets/achievements/race5.png"),
    imageBW: require("../../assets/achievements/race5_bw.png"),
  },
  {
    id: "logro4",
    title: "Comunidad On Fire",
    rarity: "silver",
    description: "Más de 30 comentarios en una sola publicación. ¡Estás rompiendo el muro!",
    imageColor: require("../../assets/achievements/pole.png"),
    imageBW: require("../../assets/achievements/pole_bw.png"),
  },
  {
    id: "logro7",
    title: "Verificador Oficial",
    rarity: "silver",
    description: "Has verificado más de 10 eventos. ¡Confían en tu criterio!",
    imageColor: require("../../assets/achievements/garage.png"),
    imageBW: require("../../assets/achievements/garage_bw.png"),
  },
  {
    id: "logro1",
    title: "Huevo de Pascua",
    rarity: "gold",
    description: "Has encontrado un turbo secreto... 🤫 ¿Cómo lo hiciste?",
    imageColor: require("../../assets/achievements/turbo.png"),
    imageBW: require("../../assets/achievements/turbo_bw.png"),
  },
  {
    id: "logro5",
    title: "¡Tu Primera Carrera!",
    rarity: "gold",
    description: "Publicaste tu primer evento. ¡Bienvenido al asfalto!",
    imageColor: require("../../assets/achievements/drift.png"),
    imageBW: require("../../assets/achievements/drift_bw.png"),
  },
  {
    id: "logro8",
    title: "Al Volante con Estilo",
    rarity: "gold",
    description: "Has compartido un evento con alguien. Compartir siempre queda bien 😎",
    imageColor: require("../../assets/achievements/nitro.png"),
    imageBW: require("../../assets/achievements/nitro_bw.png"),
  },
];


const rarityOrder = { bronze: 1, silver: 2, gold: 3 };

export default function AchievementsScreen() {
  const user = useContext(UserContext);
  const email = user?.email.trim().toLowerCase();
  const [achievements, setAchievements] = useState({});
  const totalAchievements = achievementsData.length;
  const unlockedCount = Object.values(achievements).filter(Boolean).length;
  const [rewardRequested, setRewardRequested] = useState(false);



  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    if (email) {
      getUserAchievements(email)
        .then((res) => setAchievements(res))
        .catch((err) => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [email]);

  const openDetail = (item) => {
    setSelected(item);
    setModalVisible(true);
  };

  const sortedAchievements = achievementsData.sort(
    (a, b) => rarityOrder[a.rarity] - rarityOrder[b.rarity]
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>🏁 Logros del Piloto</Text>
      <Text style={styles.subtitle}>
  Desbloquea todos los logros y recibirás una recompensa única sorpresa. 🚀
</Text>
<Text style={styles.counter}>
  {unlockedCount} / {totalAchievements} logros desbloqueados
</Text>
{unlockedCount === totalAchievements && !rewardRequested && (
  <Pressable
    style={styles.rewardButton}
    onPress={() => {
      // Aquí puedes hacer una llamada a la API o mostrar un modal, etc.
      setRewardRequested(true);
      alert("¡Recompensa solicitada! Nos pondremos en contacto contigo 🚀");
    }}
  >
    <Text style={styles.rewardButtonText}>🎁 Solicitar Recompensa</Text>
  </Pressable>
)}



      {loading ? (
        <ActivityIndicator size="large" color="#ff0033" />
      ) : (
        <ScrollView contentContainerStyle={styles.achievementsContainer}   showsVerticalScrollIndicator={false}>
          {sortedAchievements.map((item) => {
            const unlocked = achievements[item.id];
            return (
              <TouchableWithoutFeedback
                key={item.id}
                onPress={() => unlocked && openDetail(item)}
              >
                <Animatable.View
                  animation="fadeInUp"
                  duration={600}
                  style={[styles.achievementCard,
                    unlocked && styles[`rarity_${item.rarity}`],
                    !unlocked && styles.lockedCard]}
                >
                  <Image
                    source={unlocked ? item.imageColor : item.imageBW}
                    style={styles.achievementImage}
                  />
                  <Text style={styles.achievementText}>
                    {unlocked ? item.title : "?????"}
                  </Text>
                </Animatable.View>
              </TouchableWithoutFeedback>
            );
          })}
        </ScrollView>
      )}

<Modal
  visible={modalVisible}
  transparent
  animationType="fade"
  onRequestClose={() => setModalVisible(false)}
>
  <View style={styles.modalOverlay}>
    <Animatable.View
      animation="fadeInUpBig"
      duration={500}
      style={styles.modalCard}
    >
      <Image
        source={selected?.imageColor}
        style={styles.modalImage}
      />
      <Text style={styles.modalTitle}>{selected?.title}</Text>
      <Text style={styles.modalDescription}>{selected?.description}</Text>

      <Pressable
        onPress={() => setModalVisible(false)}
        style={({ pressed }) => [
          styles.closeButton,
          pressed && { opacity: 0.6 }
        ]}
      >
        <Text style={styles.closeButtonText}>Cerrar</Text>
      </Pressable>
    </Animatable.View>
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
    shadowRadius: 8,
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
    alignItems: "center",
  },
  subtitle: {
    fontSize: 14,
    color: "#bbb",
    textAlign: "center",
    marginBottom: 15,
    paddingHorizontal: 10,
    fontStyle: "italic",
  },
  counter: {
    fontSize: 16,
    color: "#ffcc00",
    textAlign: "center",
    fontWeight: "bold",
    marginBottom: 20,
  },
  rewardButton: {
    backgroundColor: "#00cc66",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 20,
    alignSelf: "center",
    shadowColor: "#00ff99",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 8,
  },
  rewardButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  modalCard: {
    backgroundColor: "#111",
    paddingVertical: 30,
    paddingHorizontal: 20,
    borderRadius: 20,
    alignItems: "center",
    width: "85%",
    shadowColor: "#000",
    shadowOpacity: 0.6,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  modalImage: {
    width: 120,
    height: 120,
    marginBottom: 20,
    resizeMode: "contain",
  },
  modalTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "600",
    marginBottom: 10,
    textAlign: "center",
  },
  modalDescription: {
    color: "#aaa",
    fontSize: 15,
    textAlign: "center",
    paddingHorizontal: 10,
    lineHeight: 22,
  },
  closeButton: {
    marginTop: 30,
    paddingVertical: 10,
    paddingHorizontal: 30,
    backgroundColor: "#ff0033",
    borderRadius: 50,
  },
  closeButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  
  
});
