import React from 'react';
import { View, StyleSheet, Image } from 'react-native';
import Pinchable from 'react-native-pinchable';

export default function App() {
  return (
    <View style={styles.container}>
      <Pinchable>
        <Image
          source={{
            uri: 'https://via.placeholder.com/300', // Cambia esta URL por la de tu imagen
          }}
          style={styles.image}
        />
      </Pinchable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  image: {
    width: 300, // Cambia el tamaño según necesites
    height: 300,
    borderRadius: 15,
  },
});
