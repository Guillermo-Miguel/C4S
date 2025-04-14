## Recuperar datos del usuario en otras pantallas:
Cuando necesites acceder a los datos del usuario, simplemente obtén los valores de AsyncStorage:

- import AsyncStorage from "@react-native-async-storage/async-storage";

const loadUserData = async () => {
  const userData = await AsyncStorage.getItem("userData");
  if (userData) {
    const parsedData = JSON.parse(userData);
    console.log("Datos del usuario recuperados:", parsedData);
  }
};

Color Amarillo #FFCC00
Color Morado  #a600ff
Sombra Morado #7600b5


Para actualizar logros:

🧪 Ejemplo de uso en frontend

await updateUserAchievements("juanito@gmail.com", { logro1: true });

O múltiples:

await updateUserAchievements("juanito@gmail.com", {
  logro1: true,
  logro3: true
});
