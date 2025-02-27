import React from "react";
import { View, TouchableOpacity, Text, ImageBackground, Alert} from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import styles from "../../styles";
import { FontAwesome5 } from "@expo/vector-icons";





export default function EventListItem({
  item,
  navigation,
  toggleFavorite,
  isFavorite,
}) {
  return (
    <View style={styles.listItem}>
      {/* Contenedor del semicírculo si es gratuito */}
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
          source={{ uri: item.image }}
          style={styles.listImage}
          imageStyle={{ borderRadius: 10 }}
        />
      </TouchableOpacity>
      <View style={styles.textContainer}>
        <Text style={styles.listTitle}>{item.title}</Text>
        <Text style={styles.listDescription}>{item.date}</Text>
        {item.verificated ? (
          // Si está verificado
          <View style={{ flexDirection: "row", alignItems: "center", marginVertical: 10 }}>
            <FontAwesome5 name="check-circle" size={18} color="#1DA1F2" style={{ marginRight: 5 }} />
            <Text style={{ fontSize: 14, fontWeight: "bold", color: "white" }}>
              Verificado por L4S
            </Text>
          </View>
        ) : (
          // Si no está verificado
          <View style={{ flexDirection: "row", alignItems: "center", marginVertical: 10 }}>
            <FontAwesome5 name="times-circle" size={18} color="gray" style={{ marginRight: 5 }} />
            <Text style={{ fontSize: 14, fontWeight: "bold", color: "gray" }}>
              Este evento no está verificado
            </Text>
          </View>
        )}
        <Text style={styles.listDescription}>{item.description}</Text>
      </View>
      <TouchableOpacity
        onPress={() => toggleFavorite(item)}
        style={styles.heartContainer}
      >
        <FontAwesome
          name={isFavorite ? "heart" : "heart-o"}
          size={24}
          color="red"
        />
      </TouchableOpacity>
    </View>
  );
}
