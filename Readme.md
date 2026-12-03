# C4S

C4S es una aplicación móvil para descubrir y compartir eventos de la comunidad del motor. El catálogo de eventos se obtiene de un servicio remoto; desde la aplicación puedes explorar encuentros, consultar sus detalles y, con una cuenta, guardar favoritos o publicar y gestionar tus propios eventos.

## Funcionalidades

- **Explorar eventos:** lista de eventos con búsqueda por título, filtros por fechas, provincia, estilo, verificación y precio, y orden por fecha o precio.
- **Consultar detalles:** cartel, descripción, fecha y horario, provincia, estilo, precio, enlaces del organizador y mapa de ubicación. Los eventos muestran su estado y si están verificados por Live4Speed.
- **Participar:** abrir la ubicación en mapas, acceder a la web o Instagram del organizador, abrir el enlace de entradas, compartir el evento, añadirlo al calendario del dispositivo y comentar en el evento.
- **Cuenta:** registro con verificación por correo, inicio y cierre de sesión y recuperación de contraseña. También se puede entrar como invitado; este modo limita acciones como publicar o editar eventos y enviar comentarios.
- **Favoritos:** consultar eventos favoritos asociados a la cuenta.
- **Publicación y gestión:** crear eventos con cartel, descripción, fechas, horario, provincia, estilo, ubicación, precio y enlaces; consultar, editar o eliminar los eventos propios.
- **Moderación y logros:** las cuentas con rol de moderador tienen acceso a la verificación de eventos pendientes. El perfil también incluye una pantalla de logros.
- **Experiencia de uso:** tutorial inicial, notificaciones, animaciones y una interfaz adaptada a pantallas móviles.

Algunas acciones dependen de permisos del dispositivo o de los servicios externos correspondientes. La aplicación solicita permiso para notificaciones al iniciarse y solicita permisos de calendario y recordatorios al añadir un evento al calendario.

## Tecnologías y arquitectura

- **Aplicación:** React Native 0.76 y Expo SDK 52, con JavaScript.
- **Navegación:** React Navigation; una navegación de pestañas para Inicio, Favoritos, Subir Evento, Perfil y Ajustes, junto con pantallas apiladas para autenticación, detalle, edición, verificación y logros.
- **Datos locales:** AsyncStorage conserva información de sesión, preferencias y otros datos del dispositivo. `screens/UserContext.js` comparte el correo de la sesión entre pantallas.
- **Servicios remotos:** `API/API.js` centraliza las peticiones HTTP con Axios y `fetch`, incluidas autenticación, eventos y logros.
- **Servicios del dispositivo:** Expo Calendar, Notifications, Image Picker e Image Manipulator, además de mapas, animaciones Lottie y almacenamiento local.

Este repositorio contiene el cliente móvil y el proyecto nativo de Android. **No incluye el código del servidor de la API.** El cliente apunta actualmente a una API remota configurada como `API_URL` en `API/API.js`; el proyecto no define esa dirección mediante una variable de entorno.

## Requisitos

- Node.js y npm.
- Android Studio y Android SDK para ejecutar o compilar en Android.
- macOS y Xcode para ejecutar en un simulador o dispositivo iOS.
- Un navegador compatible para iniciar la versión web. Algunas funciones que requieren APIs nativas del dispositivo pueden no estar disponibles en web.

## Instalación y ejecución

Desde la raíz del repositorio:

```bash
npm ci
npm run start
```

El servidor de desarrollo de Expo mostrará las opciones para abrir la aplicación. Los comandos definidos por el proyecto para cada plataforma son:

```bash
npm run android
npm run ios
npm run web
```

Los comandos de Android e iOS usan Expo CLI para ejecutar la aplicación en el entorno nativo correspondiente; requieren las herramientas de plataforma instaladas. Para iOS es necesario macOS con Xcode.

## Configuración

La URL del backend se establece en `API/API.js`:

```js
export const API_URL = "https://c4s-aaddea3f7769.herokuapp.com";
```

Para conectar el cliente a otra instalación, cambia ese valor por la URL de la API compatible. No se configura mediante `.env` en este repositorio. La aplicación necesita conexión al backend para iniciar sesión, cargar o publicar eventos y utilizar las funciones remotas.

## Estructura del proyecto

```text
.
├── API/                 # Cliente HTTP y operaciones de la API
├── android/             # Proyecto nativo de Android
├── assets/              # Imágenes, animaciones y recursos multimedia
├── components/          # Componentes reutilizables de interfaz
├── screens/             # Pantallas y modelos de filtros
├── App.js               # Navegación y punto de entrada de la interfaz
├── app.json             # Configuración de Expo
├── eas.json             # Perfiles de compilación de EAS
└── package.json         # Dependencias y comandos npm
```

## Compilación y pruebas

`package.json` define los comandos `start`, `android`, `ios` y `web`. También hay perfiles de Android `development` y `production` en `eas.json` para usar con EAS Build. El proyecto no define comandos npm de `test`, `build` ni `lint`.

## Permisos

- **Notificaciones:** se solicitan al iniciar la aplicación.
- **Calendario y recordatorios:** se solicitan al añadir un evento al calendario.
- **Fotos:** se necesita acceso a la biblioteca de imágenes para seleccionar el cartel al crear un evento.

La disponibilidad y el flujo de permisos pueden variar según la plataforma y la versión del sistema operativo.
