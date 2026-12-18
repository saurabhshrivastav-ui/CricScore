import React, { useRef } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Animated,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useMatch } from "../../Components/MatchContext";
import { useResponsive, THEME } from "../styles/theme";

const MatchSetupScreen = ({ navigation }) => {
  const { setMatchData } = useMatch();
  const { isTablet, isDesktop, scale, responsive } = useResponsive();
  const [battingTeam, setBattingTeam] = React.useState("Team 1");
  const [bowlingTeam, setBowlingTeam] = React.useState("Team 2");
  const [overs, setOvers] = React.useState("20");
  const buttonAnim = useRef(new Animated.Value(1)).current;
  const scrollViewRef = useRef(null);
  const oversInputRef = useRef(null);

  const startMatch = () => {
    setMatchData({
      teams: { batFirst: battingTeam, bowlFirst: bowlingTeam },
      totalOvers: parseInt(overs),
      currentInnings: 1,
      isMatchOver: false,
      score: { runs: 0, wickets: 0, overs: 0, balls: 0 },
      innings1Score: { runs: 0, wickets: 0, overs: 0, balls: 0 },
      currentOver: [],
      ballHistory: [],
      bowler: "Opening Bowler",
      isOverComplete: false,
    });
    navigation.navigate("LiveScoring");
  };

  const onPressIn = () => Animated.spring(buttonAnim, { toValue: 0.96, useNativeDriver: true, friction: 8 }).start();
  const onPressOut = () => Animated.spring(buttonAnim, { toValue: 1, useNativeDriver: true, friction: 8 }).start();

  const containerMaxWidth = responsive(520, 600, 680);
  const inputHeight = responsive(52, 56, 60);
  const buttonHeight = responsive(56, 60, 64);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={THEME.colors.bg} />
      
      <KeyboardAvoidingView 
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.container, { maxWidth: containerMaxWidth }]}>
            {/* Header */}
            <View style={styles.header}>
              <View style={[styles.iconContainer, {
                width: responsive(56, 64, 72),
                height: responsive(56, 64, 72),
                borderRadius: responsive(16, 18, 20),
              }]}>
                <Text style={[styles.headerIcon, { fontSize: responsive(24, 28, 32) }]}>⚙️</Text>
              </View>
              <Text style={[styles.heading, { fontSize: responsive(26, 30, 34) * scale }]}>
                Match Setup
              </Text>
              <Text style={[styles.subheading, { fontSize: responsive(14, 15, 16) }]}>
                Configure your match settings
              </Text>
            </View>

            {/* Form Card */}
            <View style={styles.card}>
              {/* Team 1 Input */}
              <View style={styles.inputGroup}>
                <View style={styles.labelRow}>
                  <Text style={styles.labelIcon}>🏏</Text>
                  <Text style={[styles.label, { fontSize: responsive(14, 15, 16) }]}>
                    Batting First (Team 1)
                  </Text>
                </View>
                <TextInput
                  style={[styles.input, { height: inputHeight, fontSize: responsive(15, 16, 17) }]}
                  value={battingTeam}
                  onChangeText={setBattingTeam}
                  placeholder="Enter team name"
                  placeholderTextColor={THEME.colors.textLight}
                  autoCapitalize="words"
                />
              </View>

              {/* VS Divider */}
              <View style={styles.vsDivider}>
                <View style={styles.vsLine} />
                <View style={styles.vsBadge}>
                  <Text style={styles.vsText}>VS</Text>
                </View>
                <View style={styles.vsLine} />
              </View>

              {/* Team 2 Input */}
              <View style={styles.inputGroup}>
                <View style={styles.labelRow}>
                  <Text style={styles.labelIcon}>🎯</Text>
                  <Text style={[styles.label, { fontSize: responsive(14, 15, 16) }]}>
                    Bowling First (Team 2)
                  </Text>
                </View>
                <TextInput
                  style={[styles.input, { height: inputHeight, fontSize: responsive(15, 16, 17) }]}
                  value={bowlingTeam}
                  onChangeText={setBowlingTeam}
                  placeholder="Enter team name"
                  placeholderTextColor={THEME.colors.textLight}
                  autoCapitalize="words"
                />
              </View>

              {/* Overs Input */}
              <View style={[styles.inputGroup, styles.oversGroup]}>
                <View style={styles.labelRow}>
                  <Text style={styles.labelIcon}>⏱️</Text>
                  <Text style={[styles.label, { fontSize: responsive(14, 15, 16) }]}>
                    Total Overs
                  </Text>
                </View>
                <View style={styles.oversInputContainer}>
                  <TextInput
                    ref={oversInputRef}
                    style={[styles.input, styles.oversInput, { 
                      height: inputHeight, 
                      fontSize: responsive(18, 20, 22),
                    }]}
                    value={overs}
                    keyboardType="numeric"
                    onChangeText={setOvers}
                    maxLength={3}
                    textAlign="center"
                    onFocus={() => {
                      // Scroll to make overs input visible above keyboard
                      setTimeout(() => {
                        scrollViewRef.current?.scrollToEnd({ animated: true });
                      }, 100);
                    }}
                  />
                  <View style={styles.quickOversContainer}>
                    {['5', '10', '20'].map((val) => (
                      <Pressable
                        key={val}
                        style={[styles.quickOverBtn, overs === val && styles.quickOverBtnActive]}
                        onPress={() => setOvers(val)}
                      >
                        <Text style={[styles.quickOverText, overs === val && styles.quickOverTextActive]}>
                          {val}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              </View>
            </View>

            {/* Start Button */}
            <Pressable
              onPress={startMatch}
              onPressIn={onPressIn}
              onPressOut={onPressOut}
              style={({ pressed }) => [
                styles.cta,
                { height: buttonHeight },
                pressed && styles.ctaPressed,
              ]}
            >
              <Animated.View style={[styles.ctaContent, { transform: [{ scale: buttonAnim }] }]}>
                <Text style={[styles.ctaIcon, { fontSize: responsive(20, 22, 24) }]}>▶</Text>
                <Text style={[styles.ctaText, { fontSize: responsive(17, 18, 19) }]}>
                  Start Match
                </Text>
              </Animated.View>
            </Pressable>

            {/* Info Card */}
            <View style={styles.infoCard}>
              <Text style={styles.infoIcon}>💡</Text>
              <Text style={[styles.infoText, { fontSize: responsive(12, 13, 14) }]}>
                {battingTeam} will bat first, {bowlingTeam} will bowl first
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { 
    flex: 1, 
    backgroundColor: THEME.colors.bg,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: { 
    flexGrow: 1,
    paddingHorizontal: THEME.space.lg,
    paddingVertical: THEME.space['2xl'],
  },
  container: { 
    width: '100%',
    alignSelf: 'center',
  },
  
  // Header
  header: {
    alignItems: 'center',
    marginBottom: THEME.space['3xl'],
  },
  iconContainer: {
    backgroundColor: THEME.colors.primaryGhost,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: THEME.space.lg,
    ...THEME.shadows.sm,
  },
  headerIcon: {},
  heading: {
    color: THEME.colors.primary,
    fontWeight: THEME.fontWeight.extrabold,
    marginBottom: THEME.space.xs,
    letterSpacing: -0.5,
  },
  subheading: {
    color: THEME.colors.textMuted,
    fontWeight: THEME.fontWeight.medium,
  },
  
  // Card
  card: {
    backgroundColor: THEME.colors.surface,
    padding: THEME.space['2xl'],
    borderRadius: THEME.radius.xl,
    ...THEME.shadows.md,
  },
  
  // Input Groups
  inputGroup: {
    marginBottom: THEME.space.lg,
  },
  oversGroup: {
    marginBottom: 0,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: THEME.space.sm,
  },
  labelIcon: {
    marginRight: THEME.space.sm,
  },
  label: {
    fontWeight: THEME.fontWeight.semibold,
    color: THEME.colors.textSecondary,
  },
  input: {
    borderWidth: 1.5,
    borderColor: THEME.colors.border,
    borderRadius: THEME.radius.md,
    paddingHorizontal: THEME.space.lg,
    backgroundColor: THEME.colors.surfaceAlt,
    color: THEME.colors.text,
    fontWeight: THEME.fontWeight.medium,
  },
  
  // VS Divider
  vsDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: THEME.space.xl,
  },
  vsLine: {
    flex: 1,
    height: 1,
    backgroundColor: THEME.colors.border,
  },
  vsBadge: {
    backgroundColor: THEME.colors.primaryGhost,
    paddingHorizontal: THEME.space.lg,
    paddingVertical: THEME.space.sm,
    borderRadius: THEME.radius.full,
    marginHorizontal: THEME.space.md,
  },
  vsText: {
    color: THEME.colors.primary,
    fontWeight: THEME.fontWeight.bold,
    fontSize: 13,
  },
  
  // Overs
  oversInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: THEME.space.md,
  },
  oversInput: {
    width: 80,
    fontWeight: THEME.fontWeight.bold,
  },
  quickOversContainer: {
    flex: 1,
    flexDirection: 'row',
    gap: THEME.space.sm,
  },
  quickOverBtn: {
    flex: 1,
    height: 44,
    backgroundColor: THEME.colors.surfaceAlt,
    borderRadius: THEME.radius.sm,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: THEME.colors.border,
  },
  quickOverBtnActive: {
    backgroundColor: THEME.colors.primaryGhost,
    borderColor: THEME.colors.primary,
  },
  quickOverText: {
    fontWeight: THEME.fontWeight.semibold,
    color: THEME.colors.textMuted,
  },
  quickOverTextActive: {
    color: THEME.colors.primary,
  },
  
  // CTA Button
  cta: {
    marginTop: THEME.space['2xl'],
    backgroundColor: THEME.colors.success,
    borderRadius: THEME.radius.md,
    overflow: 'hidden',
    ...THEME.shadows.md,
  },
  ctaPressed: {
    opacity: 0.92,
  },
  ctaContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaIcon: {
    color: '#fff',
    marginRight: THEME.space.md,
  },
  ctaText: { 
    color: "#fff", 
    fontWeight: THEME.fontWeight.bold,
  },
  
  // Info Card
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.surfaceAlt,
    padding: THEME.space.lg,
    borderRadius: THEME.radius.md,
    marginTop: THEME.space.xl,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  infoIcon: {
    marginRight: THEME.space.md,
  },
  infoText: {
    flex: 1,
    color: THEME.colors.textMuted,
    fontWeight: THEME.fontWeight.medium,
  },
});

export default MatchSetupScreen;
