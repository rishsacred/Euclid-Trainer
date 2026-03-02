import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

function Home() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    axios.get('http://localhost:5000/api/stats')
      .then(res => setStats(res.data))
      .catch(err => console.error('Error loading stats:', err))
  }, [])

  return (
    <div className="home-page">
      {/* Hero Section */}
      <div className="hero-section">
        <div className="hero-content">
          <h1>📐 Euclid Trainer</h1>
          <p className="hero-subtitle">Master competition math with 214 curated problems from Euclid contests (2016-2023)</p>
          <div className="hero-stats">
            <div className="hero-stat">
              <span className="hero-stat-number">{stats?.totalProblems || 214}</span>
              <span className="hero-stat-label">Problems</span>
            </div>
            <div className="hero-stat">
              <span className="hero-stat-number">{stats?.byYear ? Object.keys(stats.byYear).length : 8}</span>
              <span className="hero-stat-label">Years (2016-2023)</span>
            </div>
            <div className="hero-stat">
              <span className="hero-stat-number">{stats?.byTopic ? Object.keys(stats.byTopic).length : 9}</span>
              <span className="hero-stat-label">Topics</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Features Grid */}
      <div className="features-section">
        <h2>Get Started</h2>
        <div className="features-grid">
          <Link to="/browse" className="feature-box">
            <div className="feature-icon">📚</div>
            <h3>Browse All Problems</h3>
            <p>Filter by difficulty and topic, see solutions</p>
          </Link>

          <Link to="/random" className="feature-box">
            <div className="feature-icon">🎲</div>
            <h3>Random Problem</h3>
            <p>Get a random problem to practice</p>
          </Link>

          <Link to="/daily" className="feature-box">
            <div className="feature-icon">🌟</div>
            <h3>Daily Problem</h3>
            <p>Challenge yourself with today's problem</p>
          </Link>

          <Link to="/exam" className="feature-box">
            <div className="feature-icon">📝</div>
            <h3>Timed Exam</h3>
            <p>Take a full contest under time pressure</p>
          </Link>
        </div>
      </div>

      {/* Your Progress Section */}
      {stats.totalAttempted > 0 && (
        <div className="progress-section">
          <h2>Your Progress</h2>
          <div className="progress-grid">
            <div className="progress-card">
              <div className="progress-label">Problems Solved</div>
              <div className="progress-value">{stats.totalSolved}</div>
              <div className="progress-detail">of {stats.totalAttempted} attempted</div>
            </div>
            <div className="progress-card highlight">
              <div className="progress-label">Accuracy</div>
              <div className="progress-value">{accuracy}%</div>
              <div className="progress-detail">overall success rate</div>
            </div>
            <div className="progress-card">
              <div className="progress-label">Average Confidence</div>
              <div className="progress-value">{stats.averageConfidence.toFixed(1)}/5</div>
              <div className="progress-detail">self-assessment score</div>
            </div>
          </div>
          <Link to="/analytics" className="btn btn-primary">View Full Analytics →</Link>
        </div>
      )}

      {/* Info Section */}
      <div className="info-section">
        <h2>About Euclid Trainer</h2>
        <div className="info-grid">
          <div className="info-card">
            <h4>📖 Comprehensive Coverage</h4>
            <p>All 214 problems from Canadian Euclid Mathematical contests spanning 2016-2023, covering all difficulty levels and mathematical topics.</p>
          </div>
          <div className="info-card">
            <h4>💡 Smart Learning</h4>
            <p>Track your mistakes, get hints, view detailed solutions with step-by-step explanations to understand the concepts deeply.</p>
          </div>
          <div className="info-card">
            <h4>⏱️ Realistic Practice</h4>
            <p>Practice under real exam conditions with full-length timed exams, track your performance across topics and difficulty levels.</p>
          </div>
          <div className="info-card">
            <h4>📊 Performance Tracking</h4>
            <p>Monitor your improvement over time, identify weak areas, and get personalized recommendations for focused studying.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home
