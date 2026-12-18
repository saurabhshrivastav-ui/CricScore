import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
  Alert,
  SafeAreaView,
  StatusBar,
  ScrollView,
} from "react-native";
import { useMatch } from "../../Components/MatchContext";

const THEME = {
  colors: {
    primary: "#1e40af",
    primaryDark: "#1e3a8a",
    cta: "#2563eb",
    success: "#059669",
    text: "#0f172a",
    textMuted: "#64748b",
    bg: "#f8fafc",
    surface: "#ffffff",
    border: "#e2e8f0",
    gold: "#f59e0b",
    goldDark: "#d97706",
  },
  space: { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, "2xl": 24, "3xl": 32 },
  radius: { sm: 8, md: 12, lg: 16, xl: 20, full: 9999 },
};

const TossScreen = ({ route, navigation }) => {
  const {
    teamHome = "Team A",
    teamAway = "Team B",
    overs = 20,
  } = route.params || {};
  const { setMatchData } = useMatch();

  const spinValue = useRef(new Animated.Value(0)).current;
  const scaleValue = useRef(new Animated.Value(1)).current;
  const [result, setResult] = useState(null);
  const [isFlipping, setIsFlipping] = useState(false);
  const [winner, setWinner] = useState(null);
  const [decision, setDecision] = useState(null);

  const flipCoin = () => {
    setIsFlipping(true);
    setResult(null);
    setWinner(null);
    setDecision(null);

    const isHeads = Math.random() > 0.5;
    const endValue = isHeads ? 10 : 10.5;

    Animated.sequence([
      Animated.timing(scaleValue, {
        toValue: 1.15,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(scaleValue, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.timing(spinValue, {
      toValue: endValue,
      duration: 3000,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start(() => {
      setResult(isHeads ? "HEADS" : "TAILS");
      setIsFlipping(false);
    });
  };

  const rotateY = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const confirmMatchStart = () => {
    if (!winner || !decision) {
      Alert.alert("Wait!", "Please select who won and what they chose.");
      return;
    }
    let batFirst, bowlFirst;
    if (decision === "BAT") {
      batFirst = winner;
      bowlFirst = winner === teamHome ? teamAway : teamHome;
    } else {
      bowlFirst = winner;
      batFirst = winner === teamHome ? teamAway : teamHome;
    }
    setMatchData({
      teams: { batFirst, bowlFirst },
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
    navigation.replace("LiveScoring");
  };

  const isStandaloneMode = !route.params;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={THEME.colors.bg} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.headerCard}>
            <Text style={styles.coinEmoji}>??</Text>
            <Text style={styles.title}>Toss Time</Text>
            {!isStandaloneMode && (
              <View style={styles.teamsBadge}>
                <Text style={styles.teamsText}>
                  {teamHome} vs {teamAway}
                </Text>
              </View>
            )}
            {isStandaloneMode && (
              <Text style={styles.standaloneText}>
                Quick Toss - Just for fun!
              </Text>
            )}
          </View>

          <View style={styles.coinSection}>
            <View style={styles.coinContainer}>
              <Animated.View
                style={[
                  styles.coin,
                  { transform: [{ rotateY }, { scale: scaleValue }] },
                ]}
              >
                <View style={styles.coinInner}>
                  <Text
                    style={[
                      styles.coinText,
                      result === "TAILS" && { transform: [{ scaleX: -1 }] },
                    ]}
                  >
                    {result || (isFlipping ? "..." : "?")}
                  </Text>
                </View>
              </Animated.View>
              {!isFlipping && result && (
                <View style={styles.resultBadge}>
                  <Text style={styles.resultText}>{result}</Text>
                </View>
              )}
            </View>

            {!result && (
              <TouchableOpacity
                style={[styles.flipBtn, isFlipping && styles.flipBtnDisabled]}
                onPress={flipCoin}
                disabled={isFlipping}
                activeOpacity={0.8}
              >
                <Text style={styles.flipBtnText}>
                  {isFlipping ? "?? Flipping..." : "?? FLIP COIN"}
                </Text>
              </TouchableOpacity>
            )}

            {result && (
              <TouchableOpacity
                style={styles.resetBtn}
                onPress={() => {
                  spinValue.setValue(0);
                  setResult(null);
                  setWinner(null);
                  setDecision(null);
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.resetBtnText}>?? Flip Again</Text>
              </TouchableOpacity>
            )}
          </View>

          {result && !isStandaloneMode && (
            <View style={styles.decisionCard}>
              <Text style={styles.sectionTitle}>?? Toss Decision</Text>
              <Text style={styles.question}>Who won the toss?</Text>
              <View style={styles.optionRow}>
                <TouchableOpacity
                  style={[
                    styles.optionBtn,
                    winner === teamHome && styles.optionBtnSelected,
                  ]}
                  onPress={() => setWinner(teamHome)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.optionText,
                      winner === teamHome && styles.optionTextSelected,
                    ]}
                  >
                    {teamHome}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.optionBtn,
                    winner === teamAway && styles.optionBtnSelected,
                  ]}
                  onPress={() => setWinner(teamAway)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.optionText,
                      winner === teamAway && styles.optionTextSelected,
                    ]}
                  >
                    {teamAway}
                  </Text>
                </TouchableOpacity>
              </View>

              {winner && (
                <View>
                  <Text style={styles.question}>{winner} elected to?</Text>
                  <View style={styles.optionRow}>
                    <TouchableOpacity
                      style={[
                        styles.optionBtn,
                        decision === "BAT" && styles.optionBtnBat,
                      ]}
                      onPress={() => setDecision("BAT")}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.optionEmoji}>??</Text>
                      <Text
                        style={[
                          styles.optionText,
                          decision === "BAT" && styles.optionTextSelected,
                        ]}
                      >
                        BAT
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.optionBtn,
                        decision === "BOWL" && styles.optionBtnBowl,
                      ]}
                      onPress={() => setDecision("BOWL")}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.optionEmoji}>?</Text>
                      <Text
                        style={[
                          styles.optionText,
                          decision === "BOWL" && styles.optionTextSelected,
                        ]}
                      >
                        BOWL
                      </Text>
                    </TouchableOpacity>
                  </View>
                  {decision && (
                    <View style={styles.summaryBox}>
                      <Text style={styles.summaryText}>
                        {winner} won the toss and elected to{" "}
                        {decision.toLowerCase()} first
                      </Text>
                    </View>
                  )}
                  <TouchableOpacity
                    style={[
                      styles.startBtn,
                      (!winner || !decision) && styles.startBtnDisabled,
                    ]}
                    onPress={confirmMatchStart}
                    disabled={!winner || !decision}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.startBtnText}>?? Let's Play!</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}

          {result && isStandaloneMode && (
            <View style={styles.standaloneCard}>
              <Text style={styles.standaloneResultTitle}>Result</Text>
              <Text style={styles.standaloneResult}>{result} wins! ??</Text>
              <TouchableOpacity
                style={styles.homeBtn}
                onPress={() => navigation.goBack()}
                activeOpacity={0.8}
              >
                <Text style={styles.homeBtnText}>? Back to Home</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: THEME.colors.bg },
  scrollContent: { flexGrow: 1 },
  container: { flex: 1, alignItems: "center", padding: 20 },
  headerCard: {
    width: "100%",
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.radius.xl,
    padding: THEME.space["2xl"],
    alignItems: "center",
    marginBottom: THEME.space.xl,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  coinEmoji: { fontSize: 48, marginBottom: THEME.space.md },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: THEME.colors.primary,
    marginBottom: THEME.space.sm,
  },
  teamsBadge: {
    backgroundColor: THEME.colors.primaryDark,
    paddingHorizontal: THEME.space.lg,
    paddingVertical: THEME.space.sm,
    borderRadius: THEME.radius.full,
  },
  teamsText: { color: "#fff", fontWeight: "600", fontSize: 14 },
  standaloneText: {
    color: THEME.colors.textMuted,
    fontSize: 14,
    fontWeight: "500",
  },
  coinSection: { alignItems: "center", marginBottom: THEME.space.xl },
  coinContainer: {
    height: 180,
    width: 180,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: THEME.space.xl,
  },
  coin: {
    height: 150,
    width: 150,
    borderRadius: 75,
    backgroundColor: THEME.colors.gold,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: THEME.colors.goldDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  coinInner: {
    height: 130,
    width: 130,
    borderRadius: 65,
    backgroundColor: "#fcd34d",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: THEME.colors.goldDark,
  },
  coinText: {
    fontSize: 20,
    fontWeight: "800",
    color: THEME.colors.goldDark,
    textAlign: "center",
  },
  resultBadge: {
    position: "absolute",
    bottom: 0,
    backgroundColor: THEME.colors.success,
    paddingHorizontal: THEME.space.lg,
    paddingVertical: THEME.space.sm,
    borderRadius: THEME.radius.full,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  resultText: { fontWeight: "700", fontSize: 16, color: "#fff" },
  flipBtn: {
    backgroundColor: THEME.colors.gold,
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: THEME.radius.full,
    shadowColor: THEME.colors.goldDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  flipBtnDisabled: { opacity: 0.7 },
  flipBtnText: { fontSize: 18, fontWeight: "700", color: "#fff" },
  resetBtn: {
    backgroundColor: THEME.colors.surface,
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: THEME.radius.full,
    borderWidth: 2,
    borderColor: THEME.colors.border,
  },
  resetBtnText: { fontSize: 16, fontWeight: "600", color: THEME.colors.text },
  decisionCard: {
    width: "100%",
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.radius.xl,
    padding: THEME.space["2xl"],
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: THEME.colors.text,
    textAlign: "center",
    marginBottom: THEME.space.lg,
  },
  question: {
    fontSize: 15,
    color: THEME.colors.textMuted,
    marginBottom: THEME.space.md,
    marginTop: THEME.space.md,
    fontWeight: "500",
  },
  optionRow: { flexDirection: "row", gap: 12 },
  optionBtn: {
    flex: 1,
    padding: THEME.space.lg,
    borderWidth: 2,
    borderColor: THEME.colors.border,
    borderRadius: THEME.radius.md,
    alignItems: "center",
    backgroundColor: THEME.colors.bg,
  },
  optionBtnSelected: {
    backgroundColor: THEME.colors.primary,
    borderColor: THEME.colors.primary,
  },
  optionBtnBat: {
    backgroundColor: THEME.colors.success,
    borderColor: THEME.colors.success,
  },
  optionBtnBowl: {
    backgroundColor: THEME.colors.cta,
    borderColor: THEME.colors.cta,
  },
  optionEmoji: { fontSize: 24, marginBottom: THEME.space.xs },
  optionText: { fontWeight: "700", color: THEME.colors.text, fontSize: 15 },
  optionTextSelected: { color: "#fff" },
  summaryBox: {
    backgroundColor: "#dbeafe",
    padding: THEME.space.lg,
    borderRadius: THEME.radius.md,
    marginTop: THEME.space.lg,
  },
  summaryText: {
    color: THEME.colors.primary,
    fontWeight: "600",
    textAlign: "center",
    fontSize: 14,
  },
  startBtn: {
    marginTop: THEME.space.xl,
    backgroundColor: THEME.colors.success,
    padding: THEME.space.lg,
    borderRadius: THEME.radius.md,
    alignItems: "center",
  },
  startBtnDisabled: { opacity: 0.5 },
  startBtnText: { color: "#fff", fontSize: 18, fontWeight: "700" },
  standaloneCard: {
    width: "100%",
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.radius.xl,
    padding: THEME.space["2xl"],
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  standaloneResultTitle: {
    fontSize: 16,
    color: THEME.colors.textMuted,
    fontWeight: "500",
  },
  standaloneResult: {
    fontSize: 24,
    fontWeight: "800",
    color: THEME.colors.success,
    marginTop: THEME.space.sm,
    marginBottom: THEME.space.xl,
  },
  homeBtn: {
    backgroundColor: THEME.colors.primary,
    paddingHorizontal: THEME.space["2xl"],
    paddingVertical: THEME.space.md,
    borderRadius: THEME.radius.md,
  },
  homeBtnText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});

export default TossScreen;
