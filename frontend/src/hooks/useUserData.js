/**
 * Custom React hooks for user data management
 */
import { useState, useEffect, useCallback } from 'react';
import userDataManager from '../utils/userDataManager';

/**
 * Hook: useUserData
 * Get and update user data structure
 */
export function useUserData() {
  const [userData, setUserData] = useState(() => userDataManager.getData());

  const refreshData = useCallback(() => {
    setUserData(userDataManager.getData());
  }, []);

  return { userData, refreshData };
}

/**
 * Hook: useStats
 * Get user statistics with auto-update
 */
export function useStats() {
  const [stats, setStats] = useState(() => userDataManager.getStats());

  useEffect(() => {
    const timer = setInterval(() => {
      setStats(userDataManager.getStats());
    }, 5000); // Refresh every 5 seconds

    return () => clearInterval(timer);
  }, []);

  return stats;
}

/**
 * Hook: useProblemProgress(problemId)
 * Track if a specific problem is solved, viewed, or attempted
 */
export function useProblemProgress(problemId) {
  const [progress, setProgress] = useState(() => {
    const data = userDataManager.getData();
    return {
      isSolved: Boolean(data.problems.solved[problemId]),
      isViewed: Boolean(data.problems.viewed[problemId]),
      isAttempted: Boolean(data.problems.attempted[problemId]),
      solveData: data.problems.solved[problemId] || null,
      mistakeData: data.problems.mistakes[problemId] || null,
    };
  });

  const markSolved = useCallback(
    (options = {}) => {
      userDataManager.markSolved(problemId, options);
      setProgress(prev => ({
        ...prev,
        isSolved: true,
        isAttempted: true,
        solveData: userDataManager.getData().problems.solved[problemId],
      }));
    },
    [problemId]
  );

  const markViewed = useCallback(() => {
    userDataManager.markViewed(problemId);
    setProgress(prev => ({
      ...prev,
      isViewed: true,
    }));
  }, [problemId]);

  const markAttempted = useCallback(() => {
    userDataManager.markAttempted(problemId);
    setProgress(prev => ({
      ...prev,
      isAttempted: true,
    }));
  }, [problemId]);

  const recordMistake = useCallback((options = {}) => {
    userDataManager.recordMistake(problemId, options);
    setProgress(prev => ({
      ...prev,
      mistakeData: userDataManager.getData().problems.mistakes[problemId],
    }));
  }, [problemId]);

  return {
    ...progress,
    markSolved,
    markViewed,
    markAttempted,
    recordMistake,
  };
}

/**
 * Hook: useSession(type)
 * Manage a problem-solving session
 */
export function useSession(type = 'practice') {
  const [sessionId, setSessionId] = useState(null);
  const [session, setSession] = useState(null);

  const startSession = useCallback(() => {
    const id = userDataManager.createSession(type);
    setSessionId(id);
    const data = userDataManager.getData();
    const activeSession = data.sessions.find(s => s.id === id);
    setSession(activeSession);
  }, [type]);

  const addProblem = useCallback(
    (problemId) => {
      if (sessionId) {
        userDataManager.addProblemToSession(sessionId, problemId);
        const data = userDataManager.getData();
        const activeSession = data.sessions.find(s => s.id === sessionId);
        setSession(activeSession);
      }
    },
    [sessionId]
  );

  const completeProblem = useCallback(
    (problemId, correct) => {
      if (sessionId) {
        userDataManager.completeProblemInSession(sessionId, problemId, correct);
        const data = userDataManager.getData();
        const activeSession = data.sessions.find(s => s.id === sessionId);
        setSession(activeSession);
      }
    },
    [sessionId]
  );

  const endSession = useCallback(() => {
    if (sessionId) {
      userDataManager.endSession(sessionId);
      const data = userDataManager.getData();
      const activeSession = data.sessions.find(s => s.id === sessionId);
      setSession(activeSession);
    }
  }, [sessionId]);

  return {
    sessionId,
    session,
    startSession,
    addProblem,
    completeProblem,
    endSession,
  };
}

/**
 * Hook: useMistakeLog()
 * Get and manage mistake log entries
 */
export function useMistakeLog() {
  const [mistakes, setMistakes] = useState(() =>
    userDataManager.getMistakeLog()
  );

  const recordMistake = useCallback((problemId, options = {}) => {
    userDataManager.recordMistake(problemId, options);
    setMistakes(userDataManager.getMistakeLog());
  }, []);

  return {
    mistakes,
    recordMistake,
  };
}

/**
 * Hook: useAnalytics(problemsData)
 * Get analytics for accuracy by topic/difficulty
 */
export function useAnalytics(problemsData = []) {
  const [analytics, setAnalytics] = useState(() => ({
    byTopic: userDataManager.getAccuracyByTopic(problemsData),
    byDifficulty: userDataManager.getAccuracyByDifficulty(problemsData),
  }));

  useEffect(() => {
    setAnalytics({
      byTopic: userDataManager.getAccuracyByTopic(problemsData),
      byDifficulty: userDataManager.getAccuracyByDifficulty(problemsData),
    });
  }, [problemsData]);

  return analytics;
}

/**
 * Hook: useCustomSets()
 * Manage custom problem sets
 */
export function useCustomSets() {
  const [sets, setSets] = useState(() => {
    const data = userDataManager.getData();
    return data.customSets;
  });

  const createSet = useCallback((name, problemIds = []) => {
    const newSet = userDataManager.createCustomSet(name, problemIds);
    setSets(prev => [...prev, newSet]);
    return newSet;
  }, []);

  return {
    sets,
    createSet,
  };
}
