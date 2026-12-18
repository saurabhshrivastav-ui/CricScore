import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  SafeAreaView,
  StatusBar,
  Animated,
  ScrollView,
} from "react-native";
import { useMatch } from "../../Components/MatchContext";
import { useResponsive, THEME } from "../styles/theme";

const LiveScoringScreen = ({ navigation }) => {
  const { matchData, addBall, startNewOver, deleteLastBall } = useMatch();
  const { scale, responsive, isTablet, isDesktop } = useResponsive();

  // Destructure all necessary data from context
  const {
    score,
    totalOvers: totalOversLimit,
    teams,
    currentInnings,
    innings1Score,
    isMatchOver,
    isOverComplete,
  } = matchData;

  // --- LOCAL STATE ---
  const [newBowlerName, setNewBowlerName] = useState("");
  const [isGameStarted, setIsGameStarted] = useState(false);
  const [isBowlerSetForOver, setIsBowlerSetForOver] = useState(false);

  // Modals
  const [showNoBallModal, setShowNoBallModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  // Reset bowler flag when over completes (so modal shows for next over)
  useEffect(() => {
    if (isOverComplete) {
      setIsBowlerSetForOver(false);
    }
  }, [isOverComplete]);

  // Reset game started state when innings changes (for 2nd innings)
  useEffect(() => {
    if (currentInnings === 2 && matchData.ballHistory.length === 0) {
      setIsGameStarted(false);
      setIsBowlerSetForOver(false);
    }
  }, [currentInnings, matchData.ballHistory.length]);

  // --- LOGIC CHECKS ---

  // Check if current innings is finished (Overs limit reached)
  const isInningsFinished = score.overs >= totalOversLimit;

  // Show Main Modal conditions
  // Only show modal for over complete if bowler hasn't been set yet
  const showMainModal =
    isMatchOver ||
    isInningsFinished ||
    (isOverComplete && !isBowlerSetForOver) ||
    (!isGameStarted && matchData.ballHistory.length === 0);

  // Determine Names based on Innings
  const battingTeamName =
    currentInnings === 1 ? teams.batFirst : teams.bowlFirst;
  const bowlingTeamName =
    currentInnings === 1 ? teams.bowlFirst : teams.batFirst;

  // Calculate Target (Only for 2nd Innings)
  const targetScore = innings1Score ? innings1Score.runs + 1 : 0;
  const runsNeeded = currentInnings === 2 ? targetScore - score.runs : 0;

  // --- HANDLERS ---

  const handleInput = (runs, extra = null, wicket = false) => {
    if (showMainModal) return;
    if (extra === "NB") {
      setShowNoBallModal(true);
      return;
    }
    addBall(runs, extra, wicket);
  };

  const handleNoBallRuns = (runsScored) => {
    addBall(runsScored, "NB");
    setShowNoBallModal(false);
  };

  const handleMainModalAction = () => {
    // 1. If Match is Over OR Innings is Finished -> Go to Scorecard
    if (isMatchOver || isInningsFinished) {
      navigation.navigate("Scorecard");
      return;
    }

    // 2. Otherwise (Start Game / New Over) -> Set Bowler
    if (newBowlerName.trim() === "") return;
    startNewOver(newBowlerName);
    setIsGameStarted(true);
    setIsBowlerSetForOver(true); // Mark bowler as set for this over
    setNewBowlerName("");
  };

  const handleUndo = () => {
    if (matchData.ballHistory.length === 0) return;
    Alert.alert("Undo Last Ball", "Delete the last ball?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteLastBall() },
    ]);
  };

  // --- HELPER TEXTS ---
  const getModalTitle = () => {
    if (isMatchOver) return "🏆 Match Ended";
    if (isInningsFinished) return "📊 Innings Complete";
    if (!isGameStarted && matchData.ballHistory.length === 0)
      return "🏏 Start Match";
    return "🔄 End of Over";
  };

  const getModalButtonText = () => {
    if (isMatchOver || isInningsFinished) return "View Scorecard";
    if (!isGameStarted && matchData.ballHistory.length === 0)
      return "Start Match";
    return "Start Next Over";
  };

  // Responsive values
  const containerMaxWidth = responsive(600, 700, 800);
  const scoreFontSize = responsive(52, 60, 72);
  const buttonHeight = responsive(58, 64, 70);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={THEME.colors.primaryDark} />
      
      <View style={styles.container}>
        {/* --- MODALS --- */}
        
        {/* Edit Modal */}
        <Modal
          animationType="fade"
          transparent={true}
          visible={showEditModal}
          onRequestClose={() => setShowEditModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { maxWidth: responsive(340, 400, 440) }]}>
              <View style={[styles.modalIconContainer, { backgroundColor: THEME.colors.dangerLight }]}>
                <Text style={styles.modalIcon}>✏️</Text>
              </View>
              <Text style={[styles.modalTitle, { color: THEME.colors.danger }]}>
                Edit Last Ball
              </Text>
              <Text style={styles.modalSubText}>
                Delete the last ball to re-enter correctly.
              </Text>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalBtnDanger]}
                activeOpacity={0.8}
                onPress={() => {
                  deleteLastBall();
                  setShowEditModal(false);
                }}
              >
                <Text style={styles.modalBtnText}>Delete & Re-enter</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setShowEditModal(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* No Ball Modal */}
        <Modal
          animationType="fade"
          transparent={true}
          visible={showNoBallModal}
          onRequestClose={() => setShowNoBallModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { maxWidth: responsive(340, 400, 440) }]}>
              <View style={[styles.modalIconContainer, { backgroundColor: THEME.colors.warnLight }]}>
                <Text style={styles.modalIcon}>🚫</Text>
              </View>
              <Text style={styles.modalTitle}>Runs on No Ball?</Text>
              <View style={styles.nbGrid}>
                <ScoreBtn label="0" subLabel="(NB)" onPress={() => handleNoBallRuns(0)} color={THEME.colors.warn} />
                <ScoreBtn label="+1" subLabel="NB" onPress={() => handleNoBallRuns(1)} color={THEME.colors.warn} />
              </View>
              <View style={styles.nbGrid}>
                <ScoreBtn label="+2" subLabel="NB" onPress={() => handleNoBallRuns(2)} color={THEME.colors.warn} />
                <ScoreBtn label="+4" subLabel="NB" onPress={() => handleNoBallRuns(4)} color={THEME.colors.success} />
              </View>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setShowNoBallModal(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Main Game Modal */}
        <Modal
          animationType="fade"
          transparent={true}
          visible={showMainModal}
          onRequestClose={() => {}}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { maxWidth: responsive(360, 420, 480) }]}>
              <View style={[styles.modalIconContainer, { backgroundColor: THEME.colors.primaryGhost }]}>
                <Text style={styles.modalIcon}>
                  {isMatchOver ? '🏆' : isInningsFinished ? '📊' : '🏏'}
                </Text>
              </View>
              <Text style={styles.modalTitle}>{getModalTitle()}</Text>

              {!isMatchOver && !isInningsFinished && (
                <>
                  <Text style={styles.modalSubText}>
                    Select next bowler from {bowlingTeamName}
                  </Text>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="Enter bowler name"
                    placeholderTextColor={THEME.colors.textLight}
                    value={newBowlerName}
                    onChangeText={setNewBowlerName}
                    autoFocus={true}
                  />
                </>
              )}

              {(isMatchOver || isInningsFinished) && (
                <View style={styles.summaryBox}>
                  <Text style={styles.summaryScore}>
                    {score.runs}/{score.wickets}
                  </Text>
                  <Text style={styles.summaryOvers}>
                    ({score.overs}.{score.balls} overs)
                  </Text>
                  {isMatchOver && (
                    <Text style={styles.summaryHint}>Check scorecard for full result</Text>
                  )}
                </View>
              )}

              <TouchableOpacity
                style={[styles.modalBtn, styles.modalBtnPrimary]}
                activeOpacity={0.8}
                onPress={handleMainModalAction}
              >
                <Text style={styles.modalBtnText}>{getModalButtonText()}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* --- HEADER SECTION --- */}
        <View style={styles.header}>
          <View style={[styles.headerContent, { maxWidth: containerMaxWidth }]}>
            {/* Innings Badge */}
            <View style={styles.inningsBadge}>
              <Text style={styles.inningsBadgeText}>
                {currentInnings === 1 ? '1st Innings' : '2nd Innings'}
              </Text>
            </View>

            {/* Teams */}
            <Text style={styles.teamsText}>
              <Text style={styles.battingTeam}>{battingTeamName}</Text>
              <Text style={styles.vsText}> vs </Text>
              <Text style={styles.bowlingTeam}>{bowlingTeamName}</Text>
            </Text>

            {/* Main Score */}
            <View style={styles.scoreContainer}>
              <Text style={[styles.scoreBig, { fontSize: scoreFontSize }]}>
                {score.runs}
                <Text style={styles.scoreSlash}>/</Text>
                <Text style={styles.wicketsText}>{score.wickets}</Text>
              </Text>
            </View>

            {/* Overs */}
            <View style={styles.oversContainer}>
              <Text style={styles.oversLabel}>Overs</Text>
              <Text style={styles.oversValue}>
                {score.overs}.{score.balls} / {totalOversLimit}
              </Text>
            </View>

            {/* Target (2nd Innings) */}
            {currentInnings === 2 && (
              <View style={styles.targetContainer}>
                <View style={styles.targetBadge}>
                  <Text style={styles.targetLabel}>Target</Text>
                  <Text style={styles.targetValue}>{targetScore}</Text>
                </View>
                <Text style={styles.needText}>
                  Need <Text style={styles.needHighlight}>{runsNeeded > 0 ? runsNeeded : 0}</Text> runs to win
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* --- MIDDLE SECTION --- */}
        <ScrollView 
          style={styles.middleSection}
          contentContainerStyle={[styles.middleContent, { maxWidth: containerMaxWidth }]}
          showsVerticalScrollIndicator={false}
        >
          {/* Bowler Card */}
          <View style={styles.bowlerCard}>
            <View style={styles.bowlerIcon}>
              <Text>🎯</Text>
            </View>
            <View style={styles.bowlerInfo}>
              <Text style={styles.bowlerLabel}>Current Bowler</Text>
              <Text style={styles.bowlerName}>{matchData.bowler || 'Not Selected'}</Text>
            </View>
          </View>

          {/* Over Strip */}
          <View style={styles.overCard}>
            <Text style={styles.overLabel}>This Over</Text>
            <View style={styles.overBallsContainer}>
              {matchData.currentOver.length === 0 ? (
                <Text style={styles.waitingText}>Waiting for first ball...</Text>
              ) : (
                matchData.currentOver.map((ball, i) => {
                  const isWicket = ball === 'W';
                  const isBoundary = ball === '4' || ball === '6';
                  const isExtra = ball.includes('WD') || ball.includes('NB');
                  const isDot = ball === '0';
                  const needsWhiteText = isWicket || isBoundary || isExtra;
                  
                  return (
                    <TouchableOpacity
                      key={i}
                      style={[
                        styles.ballBubble, 
                        isWicket && styles.ballWicket,
                        isBoundary && styles.ballBoundary,
                        isExtra && styles.ballExtra,
                        isDot && styles.ballDot,
                      ]}
                      activeOpacity={0.7}
                      onPress={() => {
                        if (i === matchData.currentOver.length - 1) {
                          setShowEditModal(true);
                        } else {
                          Alert.alert("Edit Limit", "You can only edit the last ball. Please undo sequentially.");
                        }
                      }}
                    >
                      <Text style={[styles.ballText, needsWhiteText && styles.ballTextWhite]}>
                        {ball}
                      </Text>
                    </TouchableOpacity>
                  );
                })
              )}
            </View>
          </View>
        </ScrollView>

        {/* --- CONTROLS SECTION --- */}
        <View style={[styles.controlsSection, showMainModal && styles.controlsDisabled]}>
          <View style={[styles.controlsContainer, { maxWidth: containerMaxWidth }]}>
            {/* Run Buttons Row */}
            <View style={styles.controlsRow}>
              <ScoreBtn label="0" onPress={() => handleInput(0)} height={buttonHeight} />
              <ScoreBtn label="1" onPress={() => handleInput(1)} height={buttonHeight} />
              <ScoreBtn label="2" onPress={() => handleInput(2)} height={buttonHeight} />
              <ScoreBtn label="3" onPress={() => handleInput(3)} height={buttonHeight} />
            </View>

            {/* Boundary & Extras Row */}
            <View style={styles.controlsRow}>
              <ScoreBtn label="4" onPress={() => handleInput(4)} color={THEME.colors.success} height={buttonHeight} />
              <ScoreBtn label="6" onPress={() => handleInput(6)} color={THEME.colors.success} height={buttonHeight} />
              <ScoreBtn label="WD" onPress={() => handleInput(0, "WD")} color={THEME.colors.warn} height={buttonHeight} />
              <ScoreBtn label="NB" onPress={() => handleInput(0, "NB")} color={THEME.colors.warn} height={buttonHeight} />
            </View>

            {/* Wicket & Undo Row */}
            <View style={styles.controlsRow}>
              <ScoreBtn 
                label="OUT" 
                icon="🚨" 
                onPress={() => handleInput(0, null, true)} 
                color={THEME.colors.danger} 
                height={buttonHeight}
                flex={1.5}
              />
              <ScoreBtn 
                label="UNDO" 
                icon="↩️" 
                onPress={handleUndo} 
                color={THEME.colors.textMuted} 
                height={buttonHeight}
                flex={1}
              />
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

// Reusable Score Button Component
const ScoreBtn = ({ label, subLabel, icon, onPress, color = THEME.colors.cta, height = 58, flex = 1 }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  
  const onPressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.94, useNativeDriver: true, friction: 8 }).start();
  };
  
  const onPressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, friction: 8 }).start();
  };

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      style={[styles.scoreBtn, { backgroundColor: color, height, flex }]}
    >
      <Animated.View style={[styles.scoreBtnContent, { transform: [{ scale: scaleAnim }] }]}>
        {icon && <Text style={styles.scoreBtnIcon}>{icon}</Text>}
        <Text style={styles.scoreBtnLabel}>{label}</Text>
        {subLabel && <Text style={styles.scoreBtnSubLabel}>{subLabel}</Text>}
      </Animated.View>
    </TouchableOpacity>
  );
};

// --- STYLES ---
const styles = StyleSheet.create({
  // Main Container
  safe: {
    flex: 1,
    backgroundColor: THEME.colors.primaryDark,
  },
  container: { 
    flex: 1, 
    backgroundColor: THEME.colors.bg,
  },

  // Header Section
  header: { 
    backgroundColor: THEME.colors.primaryDark, 
    paddingTop: THEME.space.lg,
    paddingBottom: THEME.space['2xl'],
    paddingHorizontal: THEME.space.lg,
  },
  headerContent: {
    width: '100%',
    alignSelf: 'center',
    alignItems: 'center',
  },
  inningsBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: THEME.space.md,
    paddingVertical: THEME.space.xs,
    borderRadius: THEME.radius.full,
    marginBottom: THEME.space.sm,
  },
  inningsBadgeText: {
    color: THEME.colors.primaryLight,
    fontSize: THEME.fontSize.sm,
    fontWeight: THEME.fontWeight.semibold,
  },
  teamsText: {
    marginBottom: THEME.space.md,
  },
  battingTeam: {
    color: '#fff',
    fontSize: THEME.fontSize.lg,
    fontWeight: THEME.fontWeight.bold,
  },
  vsText: {
    color: THEME.colors.primaryLight,
    fontSize: THEME.fontSize.base,
  },
  bowlingTeam: {
    color: THEME.colors.primaryLight,
    fontSize: THEME.fontSize.lg,
    fontWeight: THEME.fontWeight.medium,
  },
  scoreContainer: {
    marginVertical: THEME.space.sm,
  },
  scoreBig: { 
    color: '#fff', 
    fontWeight: THEME.fontWeight.extrabold,
    letterSpacing: -2,
  },
  scoreSlash: {
    color: THEME.colors.primaryLight,
    fontWeight: THEME.fontWeight.normal,
  },
  wicketsText: {
    color: '#fff',
    fontWeight: THEME.fontWeight.bold,
  },
  oversContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: THEME.space.lg,
    paddingVertical: THEME.space.sm,
    borderRadius: THEME.radius.full,
  },
  oversLabel: {
    color: THEME.colors.primaryLight,
    fontSize: THEME.fontSize.sm,
    marginRight: THEME.space.sm,
  },
  oversValue: { 
    color: '#fff', 
    fontSize: THEME.fontSize.md,
    fontWeight: THEME.fontWeight.bold,
  },

  // Target Section
  targetContainer: {
    marginTop: THEME.space.lg,
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    padding: THEME.space.md,
    borderRadius: THEME.radius.md,
    width: '100%',
  },
  targetBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: THEME.space.xs,
  },
  targetLabel: {
    color: THEME.colors.primaryLight,
    fontSize: THEME.fontSize.sm,
    marginRight: THEME.space.sm,
  },
  targetValue: { 
    color: '#fbbf24', 
    fontSize: THEME.fontSize['2xl'],
    fontWeight: THEME.fontWeight.extrabold,
  },
  needText: { 
    color: '#fff', 
    fontSize: THEME.fontSize.base,
  },
  needHighlight: {
    color: '#fbbf24',
    fontWeight: THEME.fontWeight.bold,
  },

  // Middle Section
  middleSection: {
    flex: 1,
  },
  middleContent: {
    width: '100%',
    alignSelf: 'center',
    padding: THEME.space.lg,
  },

  // Bowler Card
  bowlerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.surface,
    padding: THEME.space.lg,
    borderRadius: THEME.radius.lg,
    marginBottom: THEME.space.md,
    ...THEME.shadows.md,
  },
  bowlerIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: THEME.colors.primaryGhost,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: THEME.space.md,
  },
  bowlerInfo: {
    flex: 1,
  },
  bowlerLabel: {
    color: THEME.colors.textMuted,
    fontSize: THEME.fontSize.sm,
    marginBottom: 2,
  },
  bowlerName: {
    color: THEME.colors.text,
    fontSize: THEME.fontSize.lg,
    fontWeight: THEME.fontWeight.bold,
  },

  // Over Card
  overCard: {
    backgroundColor: THEME.colors.surface,
    padding: THEME.space.lg,
    borderRadius: THEME.radius.lg,
    ...THEME.shadows.md,
  },
  overLabel: {
    color: THEME.colors.textMuted,
    fontSize: THEME.fontSize.sm,
    fontWeight: THEME.fontWeight.semibold,
    marginBottom: THEME.space.md,
  },
  overBallsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: THEME.space.sm,
  },
  waitingText: {
    color: THEME.colors.textLight,
    fontStyle: 'italic',
  },
  ballBubble: {
    width: 44,
    height: 44,
    backgroundColor: '#e2e8f0',
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#cbd5e1',
  },
  ballText: { 
    fontSize: 14, 
    fontWeight: '800', 
    color: '#1e293b',
  },
  ballTextWhite: {
    color: '#fff',
  },
  ballWicket: {
    backgroundColor: '#dc2626',
    borderColor: '#b91c1c',
  },
  ballBoundary: {
    backgroundColor: '#059669',
    borderColor: '#047857',
  },
  ballExtra: {
    backgroundColor: '#d97706',
    borderColor: '#b45309',
    minWidth: 50,
    paddingHorizontal: 6,
  },
  ballDot: {
    backgroundColor: '#cbd5e1',
    borderColor: '#94a3b8',
  },

  // Controls Section
  controlsSection: {
    backgroundColor: THEME.colors.surface,
    borderTopLeftRadius: THEME.radius.xl,
    borderTopRightRadius: THEME.radius.xl,
    paddingTop: THEME.space.xl,
    paddingBottom: THEME.space['2xl'],
    paddingHorizontal: THEME.space.lg,
    ...THEME.shadows.lg,
  },
  controlsDisabled: {
    opacity: 0.5,
  },
  controlsContainer: {
    width: '100%',
    alignSelf: 'center',
  },
  controlsRow: {
    flexDirection: 'row',
    marginBottom: THEME.space.sm,
    gap: THEME.space.sm,
  },

  // Score Button
  scoreBtn: {
    borderRadius: THEME.radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    ...THEME.shadows.sm,
  },
  scoreBtnContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreBtnIcon: {
    fontSize: 14,
    marginBottom: 2,
  },
  scoreBtnLabel: {
    color: '#fff',
    fontSize: THEME.fontSize.lg,
    fontWeight: THEME.fontWeight.bold,
  },
  scoreBtnSubLabel: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: THEME.fontSize.xs,
    fontWeight: THEME.fontWeight.medium,
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: THEME.colors.overlay,
    padding: THEME.space.lg,
  },
  modalContent: {
    width: '100%',
    backgroundColor: THEME.colors.surface,
    borderRadius: THEME.radius.xl,
    padding: THEME.space['2xl'],
    alignItems: 'center',
    ...THEME.shadows.xl,
  },
  modalIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: THEME.space.lg,
  },
  modalIcon: {
    fontSize: 28,
  },
  modalTitle: {
    fontSize: THEME.fontSize['2xl'],
    fontWeight: THEME.fontWeight.bold,
    color: THEME.colors.primary,
    marginBottom: THEME.space.sm,
    textAlign: 'center',
  },
  modalSubText: {
    fontSize: THEME.fontSize.base,
    color: THEME.colors.textMuted,
    textAlign: 'center',
    marginBottom: THEME.space.xl,
  },
  modalInput: {
    width: '100%',
    borderWidth: 1.5,
    borderColor: THEME.colors.border,
    borderRadius: THEME.radius.md,
    padding: THEME.space.lg,
    marginBottom: THEME.space.xl,
    fontSize: THEME.fontSize.md,
    backgroundColor: THEME.colors.surfaceAlt,
    color: THEME.colors.text,
  },
  modalBtn: {
    width: '100%',
    paddingVertical: THEME.space.lg,
    borderRadius: THEME.radius.md,
    alignItems: 'center',
  },
  modalBtnPrimary: {
    backgroundColor: THEME.colors.primary,
  },
  modalBtnDanger: {
    backgroundColor: THEME.colors.danger,
  },
  modalBtnText: { 
    color: '#fff', 
    fontSize: THEME.fontSize.md, 
    fontWeight: THEME.fontWeight.bold,
  },
  cancelBtn: { 
    marginTop: THEME.space.md, 
    padding: THEME.space.md,
  },
  cancelBtnText: {
    color: THEME.colors.textMuted,
    fontSize: THEME.fontSize.base,
    fontWeight: THEME.fontWeight.medium,
  },

  // Summary Box in Modal
  summaryBox: {
    alignItems: 'center',
    marginBottom: THEME.space.xl,
    padding: THEME.space.lg,
    backgroundColor: THEME.colors.successLight,
    borderRadius: THEME.radius.md,
    width: '100%',
  },
  summaryScore: {
    fontSize: THEME.fontSize['4xl'],
    fontWeight: THEME.fontWeight.extrabold,
    color: THEME.colors.success,
  },
  summaryOvers: {
    fontSize: THEME.fontSize.base,
    color: THEME.colors.textMuted,
    marginTop: THEME.space.xs,
  },
  summaryHint: {
    fontSize: THEME.fontSize.sm,
    color: THEME.colors.textMuted,
    marginTop: THEME.space.sm,
    fontStyle: 'italic',
  },

  // No Ball Grid
  nbGrid: { 
    flexDirection: 'row', 
    width: '100%', 
    marginBottom: THEME.space.sm,
    gap: THEME.space.sm,
  },
});

export default LiveScoringScreen;
