import "react-native-gesture-handler";

import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { StatusBar } from "expo-status-bar";

// Context Provider
import { MatchProvider } from "./Components/MatchContext";

// Screens
import SplashScreen from "./assets/SplashScreen";
import HomeScreen from "./Src/Screens/HomeScreen";
import MatchSetupScreen from "./Src/Screens/MatchSetupScreen";
import LiveScoringScreen from "./Src/Screens/LiveScoringScreen";
import ScorecardScreen from "./Src/Screens/ScorecardScreen";
import TossScreen from "./Src/Screens/TossScreen";

const Stack = createStackNavigator();

export default function App() {
  return (
    <MatchProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Splash"
          screenOptions={{
            headerStyle: { backgroundColor: "#1e3a8a" },
            headerTintColor: "#ffffff",
            headerTitleStyle: { fontWeight: "bold" },
          }}
        >
          {/* Splash Screen */}
          <Stack.Screen
            name="Splash"
            component={SplashScreen}
            options={{ headerShown: false }}
          />

          {/* Home Screen */}
          <Stack.Screen
            name="Home"
            component={HomeScreen}
            options={{ title: "CricScorer Hub" }}
          />

          {/* Match Setup */}
          <Stack.Screen
            name="MatchSetup"
            component={MatchSetupScreen}
            options={{ title: "Match Setup" }}
          />

          {/* Toss */}
          <Stack.Screen
            name="Toss"
            component={TossScreen}
            options={{ title: "Toss Time" }}
          />

          {/* Live Scoring */}
          <Stack.Screen
            name="LiveScoring"
            component={LiveScoringScreen}
            options={{
              title: "Live Match",
              headerLeft: () => null, // disable back button
            }}
          />

          {/* Scorecard */}
          <Stack.Screen
            name="Scorecard"
            component={ScorecardScreen}
            options={{ title: "Full Scorecard" }}
          />
        </Stack.Navigator>

        <StatusBar style="light" />
      </NavigationContainer>
    </MatchProvider>
  );
}
