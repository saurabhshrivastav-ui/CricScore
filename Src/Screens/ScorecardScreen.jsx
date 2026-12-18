import React, { useState, useMemo, useRef } from "react";
import { View, Text, ScrollView, StyleSheet, Pressable, SafeAreaView, StatusBar, Animated } from "react-native";
import { useMatch } from "../../Components/MatchContext";
import { useResponsive, THEME } from "../styles/theme";

const ScorecardScreen = ({ navigation }) => {
  const { matchData, startSecondInnings } = useMatch();
  const { isTablet, isDesktop, scale, responsive } = useResponsive();
  const [expandedBowler, setExpandedBowler] = useState(null);
  
  // Animation refs for buttons
  const startBtnAnim = useRef(new Animated.Value(1)).current;
  const exitBtnAnim = useRef(new Animated.Value(1)).current;

  const createPressHandlers = (animValue) => ({
    onPressIn: () => Animated.spring(animValue, { toValue: 0.96, useNativeDriver: true, friction: 8 }).start(),
    onPressOut: () => Animated.spring(animValue, { toValue: 1, useNativeDriver: true, friction: 8 }).start(),
  });

  // --- RESULT LOGIC ---
  const getMatchStatus = () => {
    const {
      teams,
      currentInnings,
      score,
      innings1Score,
      totalOvers,
      isMatchOver,
    } = matchData;

    // 1. First Innings in Progress
    if (currentInnings === 1) {
      return `${teams.batFirst} is batting.`;
    }

    const target = innings1Score.runs + 1;

    // 2. Second Innings Logic
    if (currentInnings === 2) {
      // Check for Win by Chasing Team (Batting Second)
      if (score.runs >= target) {
        return `MATCH OVER: ${teams.bowlFirst} WON by ${10 - score.wickets} wickets!`; // Assuming 10 wickets
      }

      // Check for Win by Defending Team (Batting First)
      if (isMatchOver || score.overs >= totalOvers || score.wickets === 10) {
        if (score.runs < target - 1) {
          return `MATCH OVER: ${teams.batFirst} WON by ${innings1Score.runs - score.runs} runs!`;
        } else if (score.runs === target - 1) {
          return "MATCH TIED!";
        }
      }

      // Match still going
      const runsNeeded = target - score.runs;
      return `Target: ${target}. ${teams.bowlFirst} needs ${runsNeeded} runs to win.`;
    }
  };

  const statusMessage = getMatchStatus();

  // --- BOWLER STATS LOGIC (Same as before) ---
  const bowlerStats = useMemo(() => {
    const stats = {};
    matchData.ballHistory.forEach((ball) => {
      const name = ball.bowler || "Unknown";
      if (!stats[name])
        stats[name] = { runs: 0, wickets: 0, legalBalls: 0, ballsLog: [] };

      let runValue = ball.run;
      if (ball.extra === "WD" || ball.extra === "NB") runValue += 1;
      stats[name].runs += runValue;

      if (ball.wicket) stats[name].wickets += 1;
      if (ball.extra !== "WD" && ball.extra !== "NB")
        stats[name].legalBalls += 1;

      let ballLabel = ball.run.toString();
      if (ball.wicket) ballLabel = "W";
      else if (ball.extra === "WD") ballLabel = "WD";
      else if (ball.extra === "NB")
        ballLabel = ball.run > 0 ? `NB+${ball.run}` : "NB";
      stats[name].ballsLog.push(ballLabel);
    });
    return stats;
  }, [matchData.ballHistory]);

  const toggleExpand = (name) =>
    setExpandedBowler(expandedBowler === name ? null : name);

  // Responsive values
  const containerMaxWidth = responsive(540, 640, 720);

  // Get result status details
  const getResultType = () => {
    if (matchData.currentInnings === 1) return 'inProgress';
    if (matchData.isMatchOver || matchData.score.runs >= (matchData.innings1Score.runs + 1)) return 'finished';
    if (matchData.score.overs >= matchData.totalOvers || matchData.score.wickets === 10) return 'finished';
    return 'chasing';
  };
  
  const resultType = getResultType();

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={THEME.colors.primaryDark} />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={[styles.headerContent, { maxWidth: containerMaxWidth }]}>
          <Text style={styles.headerIcon}>📊</Text>
          <Text style={[styles.headerTitle, { fontSize: responsive(22, 26, 30) }]}>Scorecard</Text>
        </View>
      </View>

      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={[styles.content, { maxWidth: containerMaxWidth }]}
        showsVerticalScrollIndicator={false}
      >
        {/* --- RESULT BANNER --- */}
        <View style={[
          styles.resultCard,
          resultType === 'finished' && styles.resultCardFinished,
          resultType === 'chasing' && styles.resultCardChasing,
        ]}>
          <Text style={styles.resultIcon}>
            {resultType === 'finished' ? '🏆' : resultType === 'chasing' ? '🎯' : '🏏'}
          </Text>
          <Text style={[styles.resultText, { fontSize: responsive(14, 15, 16) }]}>
            {statusMessage}
          </Text>
        </View>

        <View style={[styles.grid, (isTablet || isDesktop) && styles.gridWide]}>
          {/* --- SCORE SUMMARY --- */}
          <View style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <View style={styles.teamBadge}>
                <Text style={styles.teamBadgeIcon}>🏏</Text>
                <Text style={[styles.teamName, { fontSize: responsive(13, 14, 15) }]}>
                  {matchData.currentInnings === 1
                    ? matchData.teams.batFirst
                    : matchData.teams.bowlFirst}
                </Text>
              </View>
              <View style={styles.inningsBadge}>
                <Text style={styles.inningsBadgeText}>
                  {matchData.currentInnings === 1 ? '1st Inn' : '2nd Inn'}
                </Text>
              </View>
            </View>

            <View style={styles.scoreRow}>
              <Text style={[styles.score, { fontSize: responsive(40, 48, 56) }]}>
                {matchData.score.runs}
                <Text style={styles.scoreSlash}>/</Text>
                <Text style={styles.wickets}>{matchData.score.wickets}</Text>
              </Text>
              <View style={styles.oversBox}>
                <Text style={styles.oversLabel}>Overs</Text>
                <Text style={[styles.oversValue, { fontSize: responsive(18, 20, 22) }]}>
                  {matchData.score.overs}.{matchData.score.balls}
                </Text>
              </View>
            </View>

            {/* Target info for 2nd innings */}
            {matchData.currentInnings === 2 && (
              <View style={styles.targetInfo}>
                <Text style={styles.targetText}>
                  Target: {matchData.innings1Score.runs + 1}
                </Text>
                <Text style={styles.needText}>
                  Need {Math.max(0, matchData.innings1Score.runs + 1 - matchData.score.runs)} runs
                </Text>
              </View>
            )}

            {/* If In Innings 1 and Overs are complete, Show button to Start Innings 2 */}
            {matchData.currentInnings === 1 && matchData.score.overs >= matchData.totalOvers && (
              <Pressable
                style={({ pressed }) => [styles.startInningsBtn, pressed && styles.btnPressed]}
                {...createPressHandlers(startBtnAnim)}
                onPress={() => {
                  startSecondInnings();
                  navigation.navigate("LiveScoring");
                }}
              >
                <Animated.View style={[styles.btnContent, { transform: [{ scale: startBtnAnim }] }]}>
                  <Text style={styles.startInningsBtnIcon}>▶</Text>
                  <View>
                    <Text style={[styles.startInningsBtnText, { fontSize: responsive(14, 15, 16) }]}>
                      Start 2nd Innings
                    </Text>
                    <Text style={styles.startInningsBtnSub}>
                      {matchData.teams.bowlFirst} to bat
                    </Text>
                  </View>
                </Animated.View>
              </Pressable>
            )}
          </View>

          {/* --- BOWLING TABLE --- */}
          <View style={styles.tableCard}>
            <View style={styles.tableHeader}>
              <Text style={styles.tableTitle}>🎯 Bowling Analysis</Text>
            </View>
            
            <View style={[styles.row, styles.headerRow]}>
              <Text style={[styles.cell, styles.nameCell, styles.headerCell]}>Bowler</Text>
              <Text style={[styles.cell, styles.headerCell]}>O</Text>
              <Text style={[styles.cell, styles.headerCell]}>R</Text>
              <Text style={[styles.cell, styles.headerCell]}>W</Text>
              <Text style={[styles.cell, styles.headerCell]}>Eco</Text>
            </View>

            {Object.keys(bowlerStats).length === 0 ? (
              <View style={styles.noDataContainer}>
                <Text style={styles.noDataIcon}>📭</Text>
                <Text style={styles.noDataText}>No bowling data yet</Text>
              </View>
            ) : (
              Object.keys(bowlerStats).map((name, index) => {
                const stat = bowlerStats[name];
                const completedOvers = Math.floor(stat.legalBalls / 6);
                const extraBalls = stat.legalBalls % 6;
                const displayOvers = `${completedOvers}.${extraBalls}`;
                const totalOversFloat = stat.legalBalls / 6;
                const economy =
                  totalOversFloat > 0
                    ? (stat.runs / totalOversFloat).toFixed(1)
                    : "-";
                const isExpanded = expandedBowler === name;

                return (
                  <View key={index}>
                    <Pressable
                      style={[styles.row, index % 2 === 0 && styles.rowAlt]}
                      onPress={() => toggleExpand(name)}
                    >
                      <Text style={[styles.cell, styles.nameCell, styles.clickableName]}>
                        {name} <Text style={styles.expandIcon}>{isExpanded ? "▲" : "▼"}</Text>
                      </Text>
                      <Text style={styles.cell}>{displayOvers}</Text>
                      <Text style={styles.cell}>{stat.runs}</Text>
                      <Text style={[styles.cell, stat.wickets > 0 && styles.wicketHighlight]}>
                        {stat.wickets}
                      </Text>
                      <Text style={[styles.cell, parseFloat(economy) < 6 && styles.goodEconomy]}>
                        {economy}
                      </Text>
                    </Pressable>
                    {isExpanded && (
                      <View style={styles.detailBox}>
                        <Text style={styles.detailLabel}>Ball-by-ball:</Text>
                        <View style={styles.ballContainer}>
                          {stat.ballsLog.map((log, i) => (
                            <View
                              key={i}
                              style={[
                                styles.ballBadge,
                                log === "W" && styles.ballWicket,
                                (log === "4" || log === "6") && styles.ballBoundary,
                                (log.includes("WD") || log.includes("NB")) && styles.ballExtra,
                                log === "0" && styles.ballDot,
                              ]}
                            >
                              <Text style={[
                                styles.ballText,
                                (log === "W" || log === "4" || log === "6" || log.includes("WD") || log.includes("NB")) && styles.ballTextWhite
                              ]}>{log}</Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    )}
                  </View>
                );
              })
            )}
          </View>
        </View>

        {/* Exit Button */}
        <Pressable
          style={({ pressed }) => [styles.exitBtn, pressed && styles.btnPressed]}
          {...createPressHandlers(exitBtnAnim)}
          onPress={() => navigation.navigate("Home")}
        >
          <Animated.View style={[styles.btnContent, { transform: [{ scale: exitBtnAnim }] }]}>
            <Text style={styles.exitBtnIcon}>🏠</Text>
            <Text style={[styles.exitBtnText, { fontSize: responsive(15, 16, 17) }]}>
              Exit / New Match
            </Text>
          </Animated.View>
        </Pressable>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  // Main Container
  safe: { 
    flex: 1, 
    backgroundColor: THEME.colors.primaryDark,
  },
  
  // Header
  header: {
    backgroundColor: THEME.colors.primaryDark,
    paddingVertical: THEME.space.lg,
    paddingHorizontal: THEME.space.lg,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    alignSelf: 'center',
  },
  headerIcon: {
    fontSize: 24,
    marginRight: THEME.space.sm,
  },
  headerTitle: {
    color: '#fff',
    fontWeight: THEME.fontWeight.bold,
  },

  // Scroll & Content
  scrollView: {
    flex: 1,
    backgroundColor: THEME.colors.bg,
  },
  content: { 
    padding: THEME.space.lg,
    width: '100%',
    alignSelf: 'center',
  },

  // Result Card
  resultCard: {
    backgroundColor: THEME.colors.primary,
    borderRadius: THEME.radius.lg,
    padding: THEME.space.lg,
    marginBottom: THEME.space.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    ...THEME.shadows.md,
  },
  resultCardFinished: {
    backgroundColor: THEME.colors.success,
  },
  resultCardChasing: {
    backgroundColor: THEME.colors.warn,
  },
  resultIcon: {
    fontSize: 20,
    marginRight: THEME.space.sm,
  },
  resultText: {
    color: '#fff',
    fontWeight: THEME.fontWeight.bold,
    textAlign: 'center',
    flex: 1,
  },

  // Grid Layout
  grid: { 
    flexDirection: 'column',
  },
  gridWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: THEME.space.lg,
  },

  // Summary Card
  summaryCard: {
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.radius.lg,
    padding: THEME.space.xl,
    marginBottom: THEME.space.lg,
    ...THEME.shadows.md,
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: THEME.space.lg,
  },
  teamBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  teamBadgeIcon: {
    fontSize: 18,
    marginRight: THEME.space.sm,
  },
  teamName: { 
    color: THEME.colors.primary, 
    fontWeight: THEME.fontWeight.bold,
  },
  inningsBadge: {
    backgroundColor: THEME.colors.primaryGhost,
    paddingHorizontal: THEME.space.md,
    paddingVertical: THEME.space.xs,
    borderRadius: THEME.radius.full,
  },
  inningsBadgeText: {
    color: THEME.colors.primary,
    fontSize: THEME.fontSize.sm,
    fontWeight: THEME.fontWeight.semibold,
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  score: { 
    fontWeight: THEME.fontWeight.extrabold, 
    color: THEME.colors.text,
    letterSpacing: -1,
  },
  scoreSlash: {
    color: THEME.colors.textLight,
    fontWeight: THEME.fontWeight.normal,
  },
  wickets: {
    color: THEME.colors.text,
  },
  oversBox: {
    backgroundColor: THEME.colors.bgAlt,
    padding: THEME.space.md,
    borderRadius: THEME.radius.md,
    alignItems: 'center',
  },
  oversLabel: {
    color: THEME.colors.textMuted,
    fontSize: THEME.fontSize.xs,
    marginBottom: 2,
  },
  oversValue: {
    color: THEME.colors.text,
    fontWeight: THEME.fontWeight.bold,
  },
  
  // Target Info
  targetInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: THEME.space.lg,
    paddingTop: THEME.space.lg,
    borderTopWidth: 1,
    borderTopColor: THEME.colors.border,
  },
  targetText: {
    color: THEME.colors.warn,
    fontSize: THEME.fontSize.base,
    fontWeight: THEME.fontWeight.bold,
  },
  needText: {
    color: THEME.colors.textMuted,
    fontSize: THEME.fontSize.base,
  },

  // Start Innings Button
  startInningsBtn: {
    marginTop: THEME.space.xl,
    backgroundColor: THEME.colors.warn,
    padding: THEME.space.lg,
    borderRadius: THEME.radius.lg,
    ...THEME.shadows.sm,
  },
  btnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnPressed: {
    opacity: 0.9,
  },
  startInningsBtnIcon: {
    color: '#fff',
    fontSize: 18,
    marginRight: THEME.space.md,
  },
  startInningsBtnText: {
    color: '#fff',
    fontWeight: THEME.fontWeight.bold,
  },
  startInningsBtnSub: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: THEME.fontSize.xs,
  },

  // Table Card
  tableCard: { 
    flex: 1,
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.radius.lg,
    overflow: 'hidden',
    marginBottom: THEME.space.lg,
    ...THEME.shadows.md,
  },
  tableHeader: {
    padding: THEME.space.lg,
    borderBottomWidth: 1,
    borderBottomColor: THEME.colors.border,
  },
  tableTitle: {
    fontSize: THEME.fontSize.md,
    fontWeight: THEME.fontWeight.bold,
    color: THEME.colors.text,
  },

  // Table Rows
  row: {
    flexDirection: 'row',
    paddingVertical: THEME.space.md,
    paddingHorizontal: THEME.space.lg,
    borderBottomWidth: 1,
    borderColor: THEME.colors.borderLight,
    alignItems: 'center',
  },
  rowAlt: { 
    backgroundColor: THEME.colors.bgAlt,
  },
  headerRow: { 
    backgroundColor: THEME.colors.primaryGhost,
  },
  cell: {
    flex: 1,
    textAlign: 'center',
    fontSize: THEME.fontSize.base,
    color: THEME.colors.text,
  },
  headerCell: {
    fontWeight: THEME.fontWeight.semibold,
    color: THEME.colors.primary,
    fontSize: THEME.fontSize.sm,
  },
  nameCell: { 
    flex: 2.5, 
    textAlign: 'left',
  },
  clickableName: { 
    fontWeight: THEME.fontWeight.bold, 
    color: THEME.colors.primary,
  },
  expandIcon: {
    color: THEME.colors.textLight,
    fontSize: THEME.fontSize.xs,
  },
  wicketHighlight: {
    color: THEME.colors.danger,
    fontWeight: THEME.fontWeight.bold,
  },
  goodEconomy: {
    color: THEME.colors.success,
    fontWeight: THEME.fontWeight.semibold,
  },

  // No Data
  noDataContainer: {
    padding: THEME.space['2xl'],
    alignItems: 'center',
  },
  noDataIcon: {
    fontSize: 32,
    marginBottom: THEME.space.sm,
  },
  noDataText: {
    color: THEME.colors.textMuted,
    fontSize: THEME.fontSize.base,
  },

  // Detail Box (Expanded)
  detailBox: {
    backgroundColor: THEME.colors.bgAlt,
    padding: THEME.space.lg,
    borderBottomWidth: 1,
    borderColor: THEME.colors.border,
  },
  detailLabel: {
    color: THEME.colors.textMuted,
    fontSize: THEME.fontSize.sm,
    marginBottom: THEME.space.sm,
  },
  ballContainer: { 
    flexDirection: 'row', 
    flexWrap: 'wrap',
    gap: THEME.space.xs,
  },
  ballBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: THEME.colors.surfaceAlt,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  ballWicket: {
    backgroundColor: THEME.colors.danger,
    borderColor: THEME.colors.danger,
  },
  ballBoundary: {
    backgroundColor: THEME.colors.success,
    borderColor: THEME.colors.success,
  },
  ballExtra: {
    backgroundColor: THEME.colors.warn,
    borderColor: THEME.colors.warn,
    minWidth: 44,
    paddingHorizontal: 4,
  },
  ballDot: {
    backgroundColor: THEME.colors.bgAlt,
  },
  ballText: { 
    fontSize: THEME.fontSize.sm, 
    fontWeight: THEME.fontWeight.bold, 
    color: THEME.colors.text,
  },
  ballTextWhite: {
    color: '#fff',
  },

  // Exit Button
  exitBtn: {
    backgroundColor: THEME.colors.textMuted,
    padding: THEME.space.lg,
    borderRadius: THEME.radius.lg,
    ...THEME.shadows.sm,
  },
  exitBtnIcon: {
    fontSize: 18,
    marginRight: THEME.space.sm,
  },
  exitBtnText: {
    color: '#fff',
    fontWeight: THEME.fontWeight.bold,
  },
});

export default ScorecardScreen;
