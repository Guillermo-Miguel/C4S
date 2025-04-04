// styles.js
import { StyleSheet } from "react-native";

export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  backgroundImage: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  titleBox: {
    fontSize: 24,
    color: "#fff",
    margin: 20,
    fontWeight: "thin",
     },
  formContainer: {
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    padding: 30,
    borderRadius: 10,
    width: "100%",
    alignItems: "center",
  },
  formContainerLogin: {
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    padding: 20,
    borderRadius: 10,
    width: "80%",
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    color: "#fff",
    marginBottom: 20,
    fontWeight: "bold",
  },
  videoOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0)"
  },
  input: {
    width: "100%",
    height: 50,
    backgroundColor: "#222",
    borderRadius: 5,
    paddingHorizontal: 15,
    color: "#fff",
    marginBottom: 15,
  },
  modernButton: {
    backgroundColor: "#FACC02",
    paddingVertical: 15,
    paddingLeft: 20,
    paddingRight: 20,
    borderRadius: 25,
    width: "100%",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  modernButtonText: {
    color: "black",
    fontSize: 14,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  screenContainerInicio: {
    flex: 1,
    marginTop: 60,
    justifyContent: "center",
    alignItems: "stretch",
    
  },
  bannerContainer: {
    backgroundColor: "grey",
    alignItems: "center",
    padding: 10,
  },
  bannerImage: {
    width: 320,
    height: 60,
    resizeMode: "contain",
  },
  listContainer: {
    padding: 10,
  },
  Sublabel: {
    fontSize: 18,
    color: "#555",
    marginVertical: 10,
    textAlign: "center",
  },
  formContainerCentered: {
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    padding: 20,
    borderRadius: 10,
    width: "80%",
    alignItems: "center",
    marginTop: 20,
  },
  listItem: {
    flexDirection: "column",
    alignItems: "center",
    marginBottom: 20,
    backgroundColor: "#333",
    borderRadius: 10,
    overflow: "hidden",
  },
  imageContainer: {
    width: "100%",
  },
  listImage: {
    width: "100%",
    height: 200,
    borderRadius: 10,
  },
  textContainer: {
    padding: 10,
    alignItems: "center",
  },
  registerImage: {
    width: "80%", // Ajusta el ancho relativo a la pantalla
    height: 150, // Define una altura fija proporcional
    resizeMode: "contain", // Mantiene las proporciones de la imagen
    marginTop: 200,
    marginBottom: 20, // Espaciado debajo de la imagen
    alignSelf: "center", // Centra la imagen horizontalmente
  },
  image: {
    width: "100%",
    height: 300, // Ajusta según lo que necesites
    borderRadius: 15,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 5,
  },
  listDescription: {
    fontSize: 14,
    color: "#ccc",
  },
  icon: {
    marginHorizontal: 10,
  },
  favoriteIcon: {
    position: "absolute",
    bottom: 10,
    right: 10,
    backgroundColor: "rgba(255, 255, 255, 0.7)",
    padding: 5,
    borderRadius: 50,
  },
  heartContainer: {
    position: "absolute",
    top: 10,
    right: 10,
  },

  additionalButtonsContainer: {
    marginTop: 20,
    width: "100%",
    alignItems: "center",
  },
  additionalButton: {
    marginTop: 10,
  },
  additionalButtonText: {
    color: "#1e90ff",
    fontSize: 16,
    textDecorationLine: "underline",
  },
  containerSettings: {
    flex: 1,
    marginTop: 60,
    backgroundColor: "grey",
  },
  centeredContent: {
    alignItems: "center",
    marginTop: 30,
    marginBottom: 20,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    borderColor: "#1e90ff",
    marginBottom: 10,
  },
  userEmail: {
    fontSize: 16,
    color: "#555",
    fontWeight: "bold",
  },
  settingsOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    paddingHorizontal: 20,
    backgroundColor: "#fff",
    marginVertical: 5,
    width: "95%",
    alignSelf: "center", // Centra la opción horizontalmente
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  settingsOptionText: {
    marginLeft: 15,
    fontSize: 16,
    color: "#333",
    fontWeight: "500",
  },
  containerCentered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "black", // Color de fondo opcional
    paddingHorizontal: 20, // Espaciado lateral para que no choque con los bordes
  },
  titleVE: {
    fontSize: 24,
    fontWeight: "bold",
    color: "white",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: "white",
    textAlign: "center", // Asegura que el texto esté centrado
    marginBottom: 20,
  },
  emailHighlight: {
    fontWeight: "bold",
    color: "#a600ff", // Color llamativo para el correo
  },
  inputVE: {
    width: "100%",
    height: 50,
    backgroundColor: "grey",
    borderRadius: 10,
    paddingHorizontal: 15,
    color: "white",
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "grey",
  },
  modernButtonVE: {
    backgroundColor: "#FFCC00",
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 25,
    alignItems: "center",
    marginBottom: 10,
    width: "100%",
  },
  modernButtonTextVE: {
    color: "black",
    fontSize: 16,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  additionalButtonVE: {
    marginTop: 10,
  },
  additionalButtonTextVE: {
    color: "grey",
    fontSize: 16,
    textDecorationLine: "underline",
    textAlign: "center",
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    paddingVertical: 7,
    paddingHorizontal: 15,
    borderRadius: 10,
    margin: 10,
    alignSelf: "center",
  },
  filterButtonText: {
    color: "black",
    marginLeft: 5,
    fontSize: 16,
    fontWeight: "bold",
  },
  searchBar: {
    flex: 1,
    marginLeft: 10,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#fff",
    fontSize: 16,
    color: "#333",
    borderWidth: 1,
    borderColor: "#ddd",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    padding: 20,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  modalContent: {
    paddingBottom: 20,
  },
  filterSection: {
    marginBottom: 20,
    padding: 10,
    backgroundColor: "#fff",
    borderRadius: 10,
    elevation: 2,
  },
  filterLabel: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  filterOption: {
    padding: 10,
    margin: 5,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
  },
  filterOptionSelected: {
    backgroundColor: "#1e90ff",
    color: "#fff",
  },
  applyButton: {
    backgroundColor: "#1e90ff",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 20,
  },
  applyButtonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
  filterSearchContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: "#f7f7f7",
  },

  searchBarContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderWidth: 0.2,
    borderColor: "grey",
    marginRight: 8, // Espaciado entre la barra de búsqueda y el botón de filtros
  },

  searchIcon: {
    marginRight: 8,
  },

  searchBarInput: {
    flex: 1,
    fontSize: 20,
    color: "#333",
    height: 60,
  },

  map: {
    width: "100%",
    height: 300,
    borderRadius: 10,
  },

  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    marginTop: 30,
    width: "90%",
    marginVertical: 40,
  },
  screenContainer: {
    flex: 1,
    backgroundColor: "black",
  },
  scrollContentContainer: {
    alignItems: "center",
    paddingBottom: 20,
  },
  detailImage: {
    width: "100%",
    height: 300,
   
  },
  overlayContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  overlayTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "white",
  },
  card: {
    backgroundColor: "#1E1E1E",
    padding: 20,
    borderRadius: 15,
    width: "90%",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
    marginTop: -50,
  },
  detailTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFD700",
  },
  detailDescription: {
    fontSize: 16,
    color: "#CCCCCC",
    marginTop: 10,
  },
  mapContainer: {
    marginTop: 20,
    marginBottom: 20,
    height: 300,
    width: "90%",
    borderRadius: 15,
    overflow: "hidden",
  },
  sectionContainer: {
    width: "90%",
    marginVertical: 20,
  },

  chatSectionContainer: {
    width: "100%",
    marginVertical: 20,
  },
  chatEditSectionContainer: {
    width: "100%",
    
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFD700",
    marginBottom: 10,
  },
  sectionBox: {
    backgroundColor: "#1E1E1E",
    borderRadius: 10,
    padding: 15,
    borderWidth: 1,
    borderColor: "#333",
  },
  sectionImage: {
    width: "100%",
    height: 400,
    borderRadius: 10,
  },
  actionButton: {
    backgroundColor: "#1DA1F2",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 15,
  },
  actionButtonText: {
    fontSize: 16,
    color: "white",
    fontWeight: "bold",
  },
  socialButton: {
    alignItems: "center",
    marginHorizontal: 20,
  },
  detailDescriptionticket: {
    fontSize: 16,
    color: "#CCCCCC",
    marginVertical: 10,
  },

  sectionBoxticket: {
    backgroundColor: "#1E1E1E",
    borderRadius: 10,
    padding: 15,
    borderWidth: 1,
    borderColor: "#333",
  },

  actionButtonticket: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 15,
    borderRadius: 10,
  },
  ribbon: {
    position: "absolute",
    top: -30,
    left: -30,
    width: 100,
    height: 100,
    backgroundColor: "green",
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    transform: [{ rotate: "-45deg" }], // Inclina el semicírculo
    zIndex: 10, // Asegura que esté sobre la imagen
  },
  ribbonText: {
    top: 20,
    color: "white",
    fontWeight: "bold",
    fontSize: 12,
    transform: [{ rotate: "45deg" }], // Compensa la inclinación del semicírculo
    textAlign: "center",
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
  lottieAnimationSearch: {
    width: 350,
    height: 350,
  },
  emptyText: {
    fontSize: 20,
    padding: 20,
    color: "#888",
    textAlign: "center",
  },
  modalContainerOrder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  sortOption: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 10,
    marginVertical: 5,
    width: "80%",
    alignItems: "center",
  },
  sortClose: {
    marginTop: 20,
    backgroundColor: "#ccc",
    padding: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  searchBarContainerInicio: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 10,
    marginHorizontal: 10,
    marginTop: 10, // Espaciado vertical para separar de otros elementos
    elevation: 2,
    height: 50,
  },
  filterOrderContainer: {
    flexDirection: "row",
    
    marginTop: 10,
    backgroundColor: "lightgrey",


  },
  filterOrderButton: {
    flex: 1,
    paddingVertical: 15,
    alignItems: "center",
  },
  separator: {
    height: "100%",
    width: 1,
    backgroundColor: "grey",
  },
  leftButton: {
    borderTopLeftRadius: 5,
    borderBottomLeftRadius: 5,
  },
  rightButton: {
    borderTopRightRadius: 5,
    borderBottomRightRadius: 5,
  },
  filterButtonTextInicio: {
    fontSize: 14,
    color: "black",
    
  },
});
