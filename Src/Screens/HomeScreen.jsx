import React, { useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Pressable,
  SafeAreaView,
  StatusBar,
} from "react-native";
import { useResponsive, THEME } from "../styles/theme";

const HomeScreen = ({ navigation }) => {
  const { scale, isTablet, isDesktop, responsive } = useResponsive();
  const primaryAnim = useRef(new Animated.Value(1)).current;
  const secondaryAnim = useRef(new Animated.Value(1)).current;
  const tossAnim = useRef(new Animated.Value(1)).current;

  const createPressHandlers = (animValue) => ({
    onPressIn: () => Animated.spring(animValue, { toValue: 0.96, useNativeDriver: true, friction: 8 }).start(),
    onPressOut: () => Animated.spring(animValue, { toValue: 1, useNativeDriver: true, friction: 8 }).start(),
  });

  const containerMaxWidth = responsive(480, 520, 560);
  const titleSize = responsive(32, 36, 40) * scale;
  const subtitleSize = responsive(14, 15, 16) * scale;
  const buttonHeight = responsive(56, 60, 64);
  const buttonFontSize = responsive(16, 17, 18) * scale;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={THEME.colors.bg} />
      
      <View style={styles.page}>
        {/* Hero Section */}
        <View style={[styles.heroSection, { maxWidth: containerMaxWidth }]}>
          {/* Logo/Icon Area */}
          <View style={[styles.logoContainer, { 
            width: responsive(80, 90, 100), 
            height: responsive(80, 90, 100),
            borderRadius: responsive(24, 28, 32),
          }]}>
            <Text style={[styles.logoText, { fontSize: responsive(36, 40, 44) }]}>🏏</Text>
          </View>

          {/* Title */}
          <Text style={[styles.title, { fontSize: titleSize }]}>CricScorer Pro</Text>
          <Text style={[styles.subtitle, { fontSize: subtitleSize }]}>
            Professional cricket scoring made simple
          </Text>
        </View>

        {/* Card */}
        <View style={[styles.card, { maxWidth: containerMaxWidth }]}>
          {/* Primary CTA */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Start a new cricket match"
            onPress={() => navigation.navigate("MatchSetup")}
            {...createPressHandlers(primaryAnim)}
            style={({ pressed }) => [
              styles.primaryBtn,
              { height: buttonHeight },
              pressed && styles.btnPressed,
            ]}
          >
            <Animated.View style={[styles.btnContent, { transform: [{ scale: primaryAnim }] }]}>
              <Text style={[styles.btnIcon, { fontSize: responsive(20, 22, 24) }]}>▶</Text>
              <View style={styles.btnTextContainer}>
                <Text style={[styles.btnText, { fontSize: buttonFontSize }]}>Start New Match</Text>
                <Text style={[styles.btnSubtext, { fontSize: responsive(11, 12, 13) }]}>
                  Set up teams & begin scoring
                </Text>
              </View>
            </Animated.View>
          </Pressable>

          {/* Secondary CTA */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="View match history"
            onPress={() => console.log("History")}
            {...createPressHandlers(secondaryAnim)}
            style={({ pressed }) => [
              styles.secondaryBtn,
              { height: buttonHeight },
              pressed && styles.btnPressed,
            ]}
          >
            <Animated.View style={[styles.btnContent, { transform: [{ scale: secondaryAnim }] }]}>
              <Text style={[styles.btnIconSecondary, { fontSize: responsive(18, 20, 22) }]}>📊</Text>
              <View style={styles.btnTextContainer}>
                <Text style={[styles.btnTextSecondary, { fontSize: buttonFontSize }]}>Match History</Text>
                <Text style={[styles.btnSubtextSecondary, { fontSize: responsive(11, 12, 13) }]}>
                  View past matches & stats
                </Text>
              </View>
            </Animated.View>
          </Pressable>

          {/* Toss Button */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Flip coin for toss"
            onPress={() => navigation.navigate("Toss")}
            {...createPressHandlers(tossAnim)}
            style={({ pressed }) => [
              styles.tossBtn,
              { height: buttonHeight, marginTop: THEME.space.md },
              pressed && styles.btnPressed,
            ]}
          >
            <Animated.View style={[styles.btnContent, { transform: [{ scale: tossAnim }] }]}>
              <Text style={[styles.btnIconToss, { fontSize: responsive(18, 20, 22) }]}>🪙</Text>
              <View style={styles.btnTextContainer}>
                <Text style={[styles.btnTextToss, { fontSize: buttonFontSize }]}>Toss</Text>
                <Text style={[styles.btnSubtextToss, { fontSize: responsive(11, 12, 13) }]}>
                  Flip the coin to decide
                </Text>
              </View>
            </Animated.View>
          </Pressable>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { fontSize: responsive(12, 13, 14) }]}>
            Fast • Simple • Professional ⚡
          </Text>
          <Text style={[styles.versionText, { fontSize: responsive(10, 11, 12) }]}>
            Version 1.0.0
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { 
    flex: 1, 
    backgroundColor: THEME.colors.bg,
  },
  page: { 
    flex: 1, 
    alignItems: "center", 
    justifyContent: "center", 
    paddingHorizontal: THEME.space.lg,
    paddingVertical: THEME.space['2xl'],
  },
  
  // Hero Section
  heroSection: {
    width: '100%',
    alignItems: "center",
    marginBottom: THEME.space['3xl'],
  },
  logoContainer: {
    backgroundColor: THEME.colors.primaryGhost,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: THEME.space.xl,
    ...THEME.shadows.md,
  },
  logoText: {
    textAlign: 'center',
  },
  title: { 
    color: THEME.colors.primary, 
    fontWeight: THEME.fontWeight.extrabold, 
    marginBottom: THEME.space.sm,
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  subtitle: {
    color: THEME.colors.textMuted,
    fontWeight: THEME.fontWeight.medium,
    textAlign: 'center',
  },
  
  // Card
  card: {
    width: "100%",
    backgroundColor: THEME.colors.surface,
    padding: THEME.space['2xl'],
    borderRadius: THEME.radius.xl,
    ...THEME.shadows.lg,
  },
  
  // Primary Button
  primaryBtn: {
    backgroundColor: THEME.colors.cta,
    borderRadius: THEME.radius.md,
    marginBottom: THEME.space.md,
    overflow: 'hidden',
  },
  btnContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: THEME.space.xl,
  },
  btnIcon: {
    color: '#fff',
    marginRight: THEME.space.lg,
  },
  btnTextContainer: {
    flex: 1,
  },
  btnText: { 
    color: "#fff", 
    fontWeight: THEME.fontWeight.bold,
  },
  btnSubtext: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: THEME.fontWeight.medium,
    marginTop: 2,
  },
  btnPressed: { 
    opacity: 0.92,
  },
  
  // Secondary Button
  secondaryBtn: {
    backgroundColor: THEME.colors.surfaceAlt,
    borderRadius: THEME.radius.md,
    borderWidth: 1.5,
    borderColor: THEME.colors.border,
  },
  btnIconSecondary: {
    marginRight: THEME.space.lg,
  },
  btnTextSecondary: { 
    color: THEME.colors.text, 
    fontWeight: THEME.fontWeight.bold,
  },
  btnSubtextSecondary: {
    color: THEME.colors.textMuted,
    fontWeight: THEME.fontWeight.medium,
    marginTop: 2,
  },
  
  // Toss Button
  tossBtn: {
    backgroundColor: '#f59e0b',
    borderRadius: THEME.radius.md,
  },
  btnIconToss: {
    marginRight: THEME.space.lg,
  },
  btnTextToss: { 
    color: '#fff', 
    fontWeight: THEME.fontWeight.bold,
  },
  btnSubtextToss: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontWeight: THEME.fontWeight.medium,
    marginTop: 2,
  },
  
  // Footer
  footer: {
    marginTop: THEME.space['4xl'],
    alignItems: 'center',
  },
  footerText: { 
    color: THEME.colors.textMuted, 
    fontWeight: THEME.fontWeight.medium,
  },
  versionText: {
    color: THEME.colors.textLight,
    marginTop: THEME.space.xs,
  },
});

export default HomeScreen;
