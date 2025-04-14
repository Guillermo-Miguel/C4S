import React, { useState, useEffect } from "react";
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Platform,
  ActivityIndicator,
  Modal,
  Text
} from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createStackNavigator, TransitionPresets } from "@react-navigation/stack";
import { FontAwesome, AntDesign } from "@expo/vector-icons";
import { ToastProvider } from "react-native-toast-notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { UserProvider } from "./screens/UserContext";
import "react-native-gesture-handler";
import "react-native-reanimated";

// Importación de pantallas
import LoginScreen from "./screens/Login/LoginScreen";
import RegisterScreen from "./screens/Login/Register/RegisterScreen";
import HomeScreen from "./screens/Home/HomeScreen";
import FavoritesScreen from "./screens/Favorites/FavoritesScreen";
import SettingsScreen from "./screens/Settings/SettingsScreen";
import DetailEvent from "./screens/DetailEvent";
import VerifyEmailScreen from "./screens/Login/Register/VerifyEmail";
import CreatedEvent from "./screens/Upload/CreatedEvent";
import VerificarL4S from "./screens/Upload/VerificarL4S";
import ProfileScreen from "./screens/Profile/Profile";
import EditEvent from "./screens/Profile/EditEvent";
import * as Notifications from 'expo-notifications';
import TutorialModal from "./components/TutorialModal";
import { API_URL } from "./API/API";
import {ForgotPasswordScreen} from "./screens/Login/UpdatePassword";
import AchievementsScreen from "./screens/Achievements/AchievementsScreen";

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Configuración de deep linking
const linking = {
  prefixes: ["C4S://", "http://192.168.31.1:9191"],
  config: {
    screens: {
      Login: "login",
      Register: "register",
      Main: {
        screens: {
          Inicio: "home",
          Favoritos: "favorites",
          "Subir Evento": "upload-event",
          Perfil: "profile",
          Ajustes: "settings",
        },
      },
      Detail: "evento/getEvent/:id",
      VerifyEmail: "verify-email",
      SuperSu: "created-event",
      VerificarL4S: "verify-l4s",
      Profile: "profile",
      EditEvent: "edit-event",
    },
  },
};

function CustomTabBarButton({ onPress }) {
  return (
    <TouchableOpacity
      style={styles.customButton}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.innerButton}>
        <AntDesign name="plus" size={24} color="white" />
      </View>
    </TouchableOpacity>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false, // Oculta el banner superior en todas las pantallas del Tab.Navigator
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === "Inicio") {
            iconName = "home";
          } else if (route.name === "Ajustes") {
            iconName = "cog";
          } else if (route.name === "Favoritos") {
            iconName = "heart";
          } else if (route.name === "Perfil") {
            iconName = "user";
          }

          return <FontAwesome name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: "white",
        tabBarInactiveTintColor: "gray",
        tabBarStyle: {
          backgroundColor: "black",
          borderTopWidth: 0,
          elevation: 5,
        },
      })}
    >
      <Tab.Screen name="Inicio" component={HomeScreen} />
      <Tab.Screen name="Favoritos" component={FavoritesScreen} />
      <Tab.Screen
        name="Subir Evento"
        component={CreatedEvent}
        options={{
          tabBarButton: (props) => <CustomTabBarButton {...props} />,
        }}
      />
      <Tab.Screen name="Perfil" component={ProfileScreen} />
      <Tab.Screen name="Ajustes" component={SettingsScreen} />
    </Tab.Navigator>
  );
}



const tutorialStyles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  title: {
    fontSize: 24,
    marginBottom: 20,
    fontWeight: "bold",
  },
  instructions: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 30,
  },
  button: {
    backgroundColor: "#1e90ff",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});

export default function App() {
  const [initialRoute, setInitialRoute] = useState(null); // Ruta inicial según 'rememberUser'
  const [showTutorial, setShowTutorial] = useState(false);

  useEffect(() => {
    const checkPermissionsAndUser = async () => {
      // Solicitar permisos de notificaciones
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== "granted") {
        alert("Se requieren permisos para las notificaciones");
      }
      // Verificar si se debe recordar al usuario
      const rememberUser = await AsyncStorage.getItem("rememberUser");
      if (rememberUser === "true") {
        setInitialRoute("Main");
      } else {
        setInitialRoute("Login");
      }
    };
    checkPermissionsAndUser();
  }, []);

  useEffect(() => {
    const checkTutorial = async () => {
      const hasSeenTutorial = await AsyncStorage.getItem("hasSeenTutorial");
      if (!hasSeenTutorial) {
        setShowTutorial(true);
      }
    };
    checkTutorial();
  }, []);

  const completeTutorial = async () => {
    await AsyncStorage.setItem("hasSeenTutorial", "true");
    setShowTutorial(false);
  };

  if (initialRoute === null) {
    // Mostrar un indicador de carga mientras se verifica la ruta inicial
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="orange" />
      </View>
    );
  }

  return (
    <UserProvider>
      <ToastProvider placement="top" duration={3000} animationType="slide-in">
        <NavigationContainer linking={linking}>
          <Stack.Navigator
            initialRouteName={initialRoute} // Ruta inicial según 'rememberUser'
            screenOptions={{
              headerShown: false,
              ...TransitionPresets.SlideFromRightIOS,
            }}
          >
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen name="Detail" component={DetailEvent} />
            <Stack.Screen name="VerifyEmail" component={VerifyEmailScreen} />
            <Stack.Screen name="SuperSu" component={CreatedEvent} />
            <Stack.Screen name="VerificarL4S" component={VerificarL4S} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="EditEvent" component={EditEvent} />
            <Stack.Screen name="Tutorial" component={TutorialModal}/>
            <Stack.Screen name="UpdatePassword" component={ForgotPasswordScreen}/>
            <Stack.Screen name="Achievements" component={AchievementsScreen}/>


          </Stack.Navigator>
        </NavigationContainer>
        {/* Mostrar el tutorial si es la primera vez que se abre la app */}
        <TutorialModal visible={showTutorial} onClose={completeTutorial} />
      </ToastProvider>
    </UserProvider>
  );
}

const styles = StyleSheet.create({
  customButton: {
    top: -20, // Elevar el botón para que sobresalga
    justifyContent: "center",
    alignItems: "center",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.25,
        shadowRadius: 3.5,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  innerButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "orange",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
});
