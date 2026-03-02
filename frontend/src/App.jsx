import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import './App.css'
import Home from './pages/Home'
import Browse from './pages/Browse'
import Daily from './pages/Daily'
import Random from './pages/Random'
import ProblemDetail from './pages/ProblemDetail'
import ExamMode from './pages/ExamMode'
import Analytics from './pages/Analytics'
import MistakeLog from './pages/MistakeLog'

function App() {
  return (
    <Router>
      <div className="app-container">
        <nav className="navbar">
          <Link to="/" className="nav-brand">📐 Euclid Trainer</Link>
          <div className="nav-links">
            <Link to="/browse">Browse</Link>
            <Link to="/daily">Daily Problem</Link>
            <Link to="/random">Random Problem</Link>
            <Link to="/exam">Exam Mode</Link>
            <Link to="/analytics">Analytics</Link>
            <Link to="/mistakes">Mistakes</Link>
          </div>
        </nav>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/browse" element={<Browse />} />
            <Route path="/daily" element={<Daily />} />
            <Route path="/random" element={<Random />} />
            <Route path="/exam" element={<ExamMode />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/mistakes" element={<MistakeLog />} />
            <Route path="/problem/:id" element={<ProblemDetail />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App
