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

// GET all problems with optional filters (level, topic)
app.get('/api/problems', (req, res) => {
  let filtered = problems;
  const { level, topic } = req.query;
  if (level) filtered = filtered.filter(p => p.difficulty == level);
  if (topic) filtered = filtered.filter(p => p.topic.toLowerCase() === topic.toLowerCase());
  res.json(filtered);
});

// GET random problem
app.get('/api/problems/random', (req, res) => {
  const randomIndex = Math.floor(Math.random() * problems.length);
  res.json(problems[randomIndex]);
});

// GET daily problem
app.get('/api/problems/daily', (req, res) => {
  const index = getDailyIndex();
  res.json(problems[index]);
});

// GET problem by ID
app.get('/api/problems/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const problem = problems.find(p => p.id === id);
  if (problem) res.json(problem);
  else res.status(404).json({ error: 'Problem not found' });
});

// POST new problem (simple way to extend without editing JSON manually)
app.post('/api/problems', (req, res) => {
  const newProblem = req.body;
  if (!newProblem.year || !newProblem.number || !newProblem.statement || !newProblem.difficulty || !newProblem.topic) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  newProblem.id = problems.length + 1;
  problems.push(newProblem);
  fs.writeFileSync(problemsPath, JSON.stringify({ problems }, null, 2));
  res.status(201).json(newProblem);
});

app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));