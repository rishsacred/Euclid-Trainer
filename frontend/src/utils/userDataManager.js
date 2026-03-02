/**
 * User Data Manager - Handles all localStorage operations for user tracking
 * Unified structure for: problems, sessions, mistakes, custom sets, etc.
 */

const DEFAULT_USER_DATA = {
  // Problem-specific tracking
  problems: {
    solved: {},           // {problemId: {timestamp, timeSpent, solveDifficulty, confidence, hintsUsed}}
    attempted: {},        // {problemId: {timestamp, lastAttempt, attempts}}
    viewed: {},           // {problemId: {timestamp, viewCount}}
    mistakes: {},         // {problemId: {timestamp, mistakeTags, notes}}
  },
  
  // Session tracking
  sessions: [],          // [{id, type, startTime, endTime, problems, score, timeSpent}]
  
  // Custom sets
  customSets: [],        // [{id, name, problemIds, createdAt, modifiedAt}]
  
  // User statistics
  stats: {
    totalAttempted: 0,
    totalSolved: 0,
    totalTimeSpent: 0,   // in seconds
    averageConfidence: 0,
    lastActive: null,
    streaks: {
      current: 0,
      maxCurrent: 0,
      lastSolveDate: null,
    },
  },
  
  // Topic-level stats
  topicStats: {},        // {topicName: {attempted, solved, avgTime, avgConfidence}}
  
  // Difficulty-level stats (1-4)
  difficultyStats: {},   // {1: {attempted, solved}, 2: {...}, etc}
  
  // Settings
  settings: {
    darkMode: false,
    notificationsEnabled: true,
    defaultDifficulty: 2,
    timeoutMinutes: 30,
  },
};

class UserDataManager {
  constructor() {
    this.storageKey = 'euclid-trainer-user-data';
    this.ensureDataStructure();
  }

  // Initialize or migrate data structure
  ensureDataStructure() {
    try {
      const existing = JSON.parse(localStorage.getItem(this.storageKey));
      if (!existing) {
        this.saveData(DEFAULT_USER_DATA);
      } else {
        // Migrate old format
        const migrated = this.migrateData(existing);
        this.saveData(migrated);
      }
    } catch (e) {
      console.error('Data corruption - resetting:', e);
      this.saveData(DEFAULT_USER_DATA);
    }
  }

  migrateData(oldData) {
    const newData = { ...DEFAULT_USER_DATA };
    
    // Migrate old localStorage format to new unified structure
    if (oldData.solved_problems) {
      oldData.solved_problems.forEach(id => {
        newData.problems.solved[id] = {
          timestamp: Date.now(),
          timeSpent: 0,
          solveDifficulty: 0,
          confidence: 0,
          hintsUsed: 0,
        };
      });
    }
    
    if (oldData.viewed_problems) {
      oldData.viewed_problems.forEach(id => {
        newData.problems.viewed[id] = {
          timestamp: Date.now(),
          viewCount: 1,
        };
      });
    }
    
    return newData;
  }

  saveData(data) {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(data));
    } catch (e) {
      console.error('Failed to save user data:', e);
    }
  }

  getData() {
    try {
      return JSON.parse(localStorage.getItem(this.storageKey)) || DEFAULT_USER_DATA;
    } catch (e) {
      console.error('Failed to load user data:', e);
      return DEFAULT_USER_DATA;
    }
  }

  // ===== Problem Tracking =====
  
  markSolved(problemId, { timeSpent = 0, confidence = 5, hintsUsed = 0 } = {}) {
    const data = this.getData();
    data.problems.solved[problemId] = {
      timestamp: Date.now(),
      timeSpent,        // in seconds
      solveDifficulty: 0, // Can be adjusted later
      confidence,       // 1-5 scale
      hintsUsed,
    };
    
    // Mark as attempted and viewed too
    if (!data.problems.attempted[problemId]) {
      data.problems.attempted[problemId] = {
        timestamp: Date.now(),
        lastAttempt: Date.now(),
        attempts: 1,
      };
    }
    data.problems.viewed[problemId] = data.problems.viewed[problemId] || {
      timestamp: Date.now(),
      viewCount: 1,
    };
    
    this.updateStats(data);
    this.saveData(data);
    return data.problems.solved[problemId];
  }

  markAttempted(problemId, { attempts = 1 } = {}) {
    const data = this.getData();
    if (!data.problems.attempted[problemId]) {
      data.problems.attempted[problemId] = {
        timestamp: Date.now(),
        lastAttempt: Date.now(),
        attempts: 1,
      };
    } else {
      data.problems.attempted[problemId].lastAttempt = Date.now();
      data.problems.attempted[problemId].attempts += attempts;
    }
    this.saveData(data);
    return data.problems.attempted[problemId];
  }

  markViewed(problemId) {
    const data = this.getData();
    if (!data.problems.viewed[problemId]) {
      data.problems.viewed[problemId] = {
        timestamp: Date.now(),
        viewCount: 1,
      };
    } else {
      data.problems.viewed[problemId].viewCount++;
    }
    this.saveData(data);
    return data.problems.viewed[problemId];
  }

  recordMistake(problemId, { tags = [], notes = '' } = {}) {
    const data = this.getData();
    data.problems.mistakes[problemId] = {
      timestamp: Date.now(),
      mistakeTags: tags,  // e.g., ['algebra', 'careless', 'forgot_formula']
      notes,
    };
    this.saveData(data);
    return data.problems.mistakes[problemId];
  }

  // ===== Session Tracking =====
  
  createSession(type = 'practice') {
    const data = this.getData();
    const session = {
      id: 'session-' + Date.now(),
      type,                // 'practice', 'exam', 'topic-study', 'time-attack'
      startTime: Date.now(),
      endTime: null,
      problems: [],        // [{id, startTime, endTime, correct}]
      score: 0,
      timeSpent: 0,
    };
    data.sessions.push(session);
    this.saveData(data);
    return session.id;
  }

  addProblemToSession(sessionId, problemId) {
    const data = this.getData();
    const session = data.sessions.find(s => s.id === sessionId);
    if (session) {
      session.problems.push({
        id: problemId,
        startTime: Date.now(),
        endTime: null,
        correct: null,  // Set to true/false later
      });
      this.saveData(data);
    }
  }

  completeProblemInSession(sessionId, problemId, correct) {
    const data = this.getData();
    const session = data.sessions.find(s => s.id === sessionId);
    if (session) {
      const problem = session.problems.find(p => p.id === problemId);
      if (problem) {
        problem.endTime = Date.now();
        problem.correct = correct;
        if (correct) session.score++;
      }
      this.saveData(data);
    }
  }

  endSession(sessionId) {
    const data = this.getData();
    const session = data.sessions.find(s => s.id === sessionId);
    if (session) {
      session.endTime = Date.now();
      session.timeSpent = session.problems.reduce((sum, p) => {
        return sum + ((p.endTime || Date.now()) - p.startTime);
      }, 0);
      this.saveData(data);
    }
  }

  // ===== Analytics =====
  
  updateStats(data = this.getData()) {
    const solved = Object.keys(data.problems.solved).length;
    const attempted = Object.keys(data.problems.attempted).length;
    const totalTime = Object.values(data.problems.solved).reduce(
      (sum, p) => sum + (p.timeSpent || 0),
      0
    );
    const avgConfidence = solved > 0
      ? Object.values(data.problems.solved).reduce((sum, p) => sum + (p.confidence || 0), 0) / solved
      : 0;

    data.stats.totalSolved = solved;
    data.stats.totalAttempted = attempted;
    data.stats.totalTimeSpent = totalTime;
    data.stats.averageConfidence = Math.round(avgConfidence * 10) / 10;
    data.stats.lastActive = Date.now();

    this.saveData(data);
  }

  getAccuracyByTopic(problemsData = []) {
    const data = this.getData();
    const stats = {};

    problemsData.forEach(problem => {
      const topics = problem.topics || [];
      const isSolved = data.problems.solved[problem.id];
      
      topics.forEach(topic => {
        if (!stats[topic]) {
          stats[topic] = { attempted: 0, solved: 0 };
        }
        if (data.problems.attempted[problem.id]) {
          stats[topic].attempted++;
        }
        if (isSolved) {
          stats[topic].solved++;
        }
      });
    });

    return stats;
  }

  getAccuracyByDifficulty(problemsData = []) {
    const data = this.getData();
    const stats = {};

    [1, 2, 3, 4].forEach(d => {
      stats[d] = { attempted: 0, solved: 0 };
    });

    problemsData.forEach(problem => {
      const difficulty = problem.difficulty;
      if (data.problems.attempted[problem.id]) {
        stats[difficulty].attempted++;
      }
      if (data.problems.solved[problem.id]) {
        stats[difficulty].solved++;
      }
    });

    return stats;
  }

  // ===== Custom Sets =====
  
  createCustomSet(name, problemIds = []) {
    const data = this.getData();
    const set = {
      id: 'set-' + Date.now(),
      name,
      problemIds,
      createdAt: Date.now(),
      modifiedAt: Date.now(),
    };
    data.customSets.push(set);
    this.saveData(data);
    return set;
  }

  // ===== Utilities =====
  
  getSolvedProblems() {
    const data = this.getData();
    return Object.keys(data.problems.solved);
  }

  getViewedProblems() {
    const data = this.getData();
    return Object.keys(data.problems.viewed);
  }

  getMistakeLog() {
    const data = this.getData();
    return Object.entries(data.problems.mistakes).map(([id, mistake]) => ({
      problemId: id,
      ...mistake,
    }));
  }

  getRecentSessions(limit = 10) {
    const data = this.getData();
    return data.sessions.slice(-limit).reverse();
  }

  getStats() {
    const data = this.getData();
    this.updateStats(data);
    return data.stats;
  }

  exportData() {
    return JSON.stringify(this.getData(), null, 2);
  }

  importData(jsonString) {
    try {
      const imported = JSON.parse(jsonString);
      this.saveData(imported);
      return true;
    } catch (e) {
      console.error('Failed to import data:', e);
      return false;
    }
  }

  resetData() {
    this.saveData(DEFAULT_USER_DATA);
  }
}

export default new UserDataManager();
