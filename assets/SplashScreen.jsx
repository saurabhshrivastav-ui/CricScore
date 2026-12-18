import React, { useEffect } from 'react';
import { View, StyleSheet, StatusBar } from 'react-native';
import LottieView from 'lottie-react-native';

const SplashScreen = ({ navigation }) => {

  // Optional: Logic to navigate to Home after 3 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      // Replace 'Home' with the name of your main screen
      navigation.replace('Home'); 
    }, 3000);

    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View style={styles.container}>
      {/* StatusBar configuration for a clean look */}
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

      {/* The Lottie Animation */}
      <LottieView
        // We use 'require' with a relative path. 
        // Ensure the file name matches exactly (including spaces).
        source={require('./Bouncing Cricket Ball.json')}
        autoPlay
        loop={true}
        style={styles.lottie}
        resizeMode="contain"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff', // White background
    alignItems: 'center',       // Horizontal Center
    justifyContent: 'center',   // Vertical Center
  },
  lottie: {
    width: 250, // Adjust size as needed
    height: 250,
  },
});

export default SplashScreen;