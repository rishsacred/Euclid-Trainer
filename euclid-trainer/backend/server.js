const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const problemsPath = path.join(__dirname, 'data', 'problems.json');
let problems = JSON.parse(fs.readFileSync(problemsPath, 'utf8')).problems;

// Helper: get today's seed for daily problem
function getDailyIndex() {
  const start = new Date('2023-01-01').getTime();
  const today = new Date().setHours(0,0,0,0);
  const diffDays = Math.floor((today - start) / (1000 * 60 * 60 * 24));
  return diffDays % problems.length;
}

// Helper: convert topic field to array if needed
function normalizeProblem(problem) {
  return {
    ...problem,
    topics: Array.isArray(problem.topics) ? problem.topics : [problem.topics]
  };
}

// GET all problems with optional filters (difficulty, topics)
app.get('/api/problems', (req, res) => {
  let filtered = problems.map(normalizeProblem);
  const { difficulty, topic, year } = req.query;
  
  if (difficulty) {
    filtered = filtered.filter(p => p.difficulty == parseInt(difficulty));
  }
  
  if (topic) {
    filtered = filtered.filter(p => 
      p.topics.some(t => t.toLowerCase() === topic.toLowerCase())
    );
  }
  
  if (year) {
    filtered = filtered.filter(p => p.year == parseInt(year));
  }
  
  res.json(filtered);
});

// GET random problem
app.get('/api/problems/random', (req, res) => {
  const randomIndex = Math.floor(Math.random() * problems.length);
  res.json(normalizeProblem(problems[randomIndex]));
});

// GET daily problem
app.get('/api/problems/daily', (req, res) => {
  const index = getDailyIndex();
  res.json(normalizeProblem(problems[index]));
});

// GET problem by ID
app.get('/api/problems/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const problem = problems.find(p => p.id == id);
  if (problem) {
    res.json(normalizeProblem(problem));
  } else {
    res.status(404).json({ error: 'Problem not found' });
  }
});

// GET hints for a specific problem
app.get('/api/problems/:id/hints', (req, res) => {
  const id = parseInt(req.params.id);
  const problem = problems.find(p => p.id == id);
  if (problem && problem.hints) {
    res.json(problem.hints);
  } else {
    res.status(404).json({ error: 'Hints not found' });
  }
});

// GET all topics
app.get('/api/topics', (req, res) => {
  const topics = new Set();
  problems.forEach(p => {
    const t = Array.isArray(p.topics) ? p.topics : [p.topics];
    t.forEach(topic => topics.add(topic));
  });
  res.json(Array.from(topics).sort());
});

// GET all years
app.get('/api/years', (req, res) => {
  const years = new Set(problems.map(p => p.year));
  res.json(Array.from(years).sort((a, b) => b - a));
});

// GET statistics about problems
app.get('/api/stats', (req, res) => {
  const stats = {
    totalProblems: problems.length,
    byYear: {},
    byDifficulty: { 1: 0, 2: 0, 3: 0, 4: 0 },
    byTopic: {},
  };
  
  problems.forEach(p => {
    // By year
    stats.byYear[p.year] = (stats.byYear[p.year] || 0) + 1;
    
    // By difficulty
    stats.byDifficulty[p.difficulty] = (stats.byDifficulty[p.difficulty] || 0) + 1;
    
    // By topic
    const topics = Array.isArray(p.topics) ? p.topics : [p.topics];
    topics.forEach(topic => {
      stats.byTopic[topic] = (stats.byTopic[topic] || 0) + 1;
    });
  });
  
  res.json(stats);
});

// POST new problem
app.post('/api/problems', (req, res) => {
  const newProblem = req.body;
  if (!newProblem.year || !newProblem.number || !newProblem.statement || !newProblem.difficulty) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  // Auto-assign next ID
  const nextId = Math.max(...problems.map(p => p.id), 0) + 1;
  newProblem.id = nextId;
  newProblem.topics = Array.isArray(newProblem.topics) ? newProblem.topics : [newProblem.topics];
  
  problems.push(newProblem);
  fs.writeFileSync(problemsPath, JSON.stringify({ problems }, null, 2));
  res.status(201).json(normalizeProblem(newProblem));
});

// PUT update problem hints
app.put('/api/problems/:id/hints', (req, res) => {
  const id = parseInt(req.params.id);
  const problem = problems.find(p => p.id == id);
  
  if (!problem) {
    return res.status(404).json({ error: 'Problem not found' });
  }
  
  problem.hints = req.body.hints;
  fs.writeFileSync(problemsPath, JSON.stringify({ problems }, null, 2));
  res.json({ success: true, hints: problem.hints });
});

app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
