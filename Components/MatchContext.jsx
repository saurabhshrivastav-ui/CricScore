import React, { createContext, useState, useContext } from "react";

const MatchContext = createContext();

export const MatchProvider = ({ children }) => {
  // Global State
  const [matchData, setMatchData] = useState({
    // Teams Config
    teams: { batFirst: "", bowlFirst: "" }, // Changed from home/away to be specific
    totalOvers: 0,

    // Game Status
    currentInnings: 1,
    isMatchOver: false, // Tracks if game is finished

    // Scores
    score: { runs: 0, wickets: 0, overs: 0, balls: 0 }, // Active Score
    innings1Score: { runs: 0, wickets: 0, overs: 0, balls: 0 }, // Saved Score

    // Current Play Data
    currentOver: [],
    bowler: "Bowler X",
    ballHistory: [], // History for the CURRENT innings only

    // Flag to trigger the popup
    isOverComplete: false,
  });

  // --- HELPER: Recalculate State from History ---
  const recalculateState = (history) => {
    let runs = 0;
    let wickets = 0;
    let legalBalls = 0;
    let currentOverLog = [];

    history.forEach((ball) => {
      // 1. Calculate Runs
      let ballRuns = ball.run;
      if (ball.extra === "WD" || ball.extra === "NB") ballRuns += 1;
      runs += ballRuns;

      // 2. Calculate Wickets
      if (ball.wicket) wickets += 1;

      // 3. Calculate Legal Balls
      const isLegal = ball.extra !== "WD" && ball.extra !== "NB";
      if (isLegal) {
        legalBalls += 1;
      }

      // 4. Build the Visual Log (Bubbles)
      let label = ball.run.toString();
      if (ball.wicket) label = "W";
      else if (ball.extra === "WD") label = "WD";
      else if (ball.extra === "NB")
        label = ball.run > 0 ? `NB+${ball.run}` : "NB";

      currentOverLog.push(label);

      // Reset log if over complete (every 6 legal balls)
      if (isLegal && legalBalls % 6 === 0) {
        currentOverLog = [];
      }
    });

    const overs = Math.floor(legalBalls / 6);
    const balls = legalBalls % 6;

    return {
      runs,
      wickets,
      overs,
      balls,
      currentOver: currentOverLog,
      isOverComplete:
        balls === 0 && legalBalls > 0 && currentOverLog.length === 0,
    };
  };

  // --- ACTIONS ---

  // 1. Add Ball (Now with Winning Logic)
  const addBall = (run, extraType = null, isWicket = false) => {
    setMatchData((prev) => {
      // If match is already over, don't allow adding more balls
      if (prev.isMatchOver) return prev;

      const ballEvent = {
        run,
        extra: extraType,
        wicket: isWicket,
        bowler: prev.bowler,
        timestamp: Date.now(),
      };

      const newHistory = [...prev.ballHistory, ballEvent];
      const stats = recalculateState(newHistory);

      // --- NEW: CHECK FOR WINNER (2nd Innings) ---
      let matchFinished = false;
      if (prev.currentInnings === 2) {
        const target = prev.innings1Score.runs + 1;

        // Condition A: Chasing team crossed target
        if (stats.runs >= target) {
          matchFinished = true;
        }
        // Condition B: All Out (assuming 10 wickets)
        if (stats.wickets === 10) {
          matchFinished = true;
        }
        // Condition C: Overs Finished
        if (stats.overs >= prev.totalOvers) {
          matchFinished = true;
        }
      }

      return {
        ...prev,
        score: {
          ...prev.score,
          runs: stats.runs,
          wickets: stats.wickets,
          overs: stats.overs,
          balls: stats.balls,
        },
        currentOver: stats.currentOver,
        ballHistory: newHistory,
        isOverComplete: stats.isOverComplete,
        isMatchOver: matchFinished, // Update match status
      };
    });
  };

  // 2. Delete Last Ball (Undo)
  const deleteLastBall = () => {
    setMatchData((prev) => {
      if (prev.ballHistory.length === 0) return prev;

      const newHistory = prev.ballHistory.slice(0, -1);
      const stats = recalculateState(newHistory);

      // If we undo, the match might not be over anymore
      return {
        ...prev,
        score: {
          ...prev.score,
          runs: stats.runs,
          wickets: stats.wickets,
          overs: stats.overs,
          balls: stats.balls,
        },
        currentOver: stats.currentOver,
        ballHistory: newHistory,
        isOverComplete: stats.isOverComplete,
        isMatchOver: false, // Resurrect match if it was over
      };
    });
  };

  // 3. Start New Over
  const startNewOver = (newBowlerName) => {
    setMatchData((prev) => ({
      ...prev,
      bowler: newBowlerName,
      currentOver: [],
      isOverComplete: false,
    }));
  };

  // 4. Start Second Innings (Teams swap roles - batting team bowls, bowling team bats)
  const startSecondInnings = () => {
    setMatchData((prev) => ({
      ...prev,
      currentInnings: 2,
      innings1Score: prev.score, // Save first innings score

      // Reset for 2nd innings
      score: { runs: 0, wickets: 0, overs: 0, balls: 0 },
      currentOver: [],
      ballHistory: [], // Clear history for new innings
      bowler: "", // Reset bowler - will be set when game starts
      isOverComplete: true, // This will trigger the bowler selection modal
    }));
  };

  return (
    <MatchContext.Provider
      value={{
        matchData,
        setMatchData,
        addBall,
        startNewOver,
        deleteLastBall,
        startSecondInnings, // Exported new function
      }}
    >
      {children}
    </MatchContext.Provider>
  );
};

export const useMatch = () => useContext(MatchContext);
