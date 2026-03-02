import { useState, useEffect } from 'react'
import axios from 'axios'
import { useAnalytics, useStats, useMistakeLog } from '../hooks/useUserData'
import userDataManager from '../utils/userDataManager'
import 'katex/dist/katex.min.css'

function Analytics() {
  const [problems, setProblems] = useState([])
  const [loading, setLoading] = useState(true)
  const stats = useStats()
  const { mistakes } = useMistakeLog()
  const analytics = useAnalytics(problems)
  const [mostFrequentMistakes, setMostFrequentMistakes] = useState({})

  useEffect(() => {
    fetchProblems()
  }, [])

  const fetchProblems = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/problems')
      setProblems(response.data)
      calculateMistakeFrequency(response.data)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching problems:', error)
      setLoading(false)
    }
  }

  const calculateMistakeFrequency = (problemsData) => {
    const frequency = {}
    Object.values(userDataManager.getData().problems.mistakes).forEach(mistake => {
      mistake.mistakeTags.forEach(tag => {
        frequency[tag] = (frequency[tag] || 0) + 1
      })
    })
    setMostFrequentMistakes(
      Object.entries(frequency)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .reduce((obj, [key, val]) => ({ ...obj, [key]: val }), {})
    )
  }

  const getAccuracyByDiffLabel = (difficulty) => {
    const labels = { 1: 'Easy', 2: 'Medium', 3: 'Hard', 4: 'Very Hard' }
    return labels[difficulty] || 'Unknown'
  }

  const getAccuracyPercentage = (attempted, solved) => {
    return attempted > 0 ? Math.round((solved / attempted) * 100) : 0
  }

  const getTopicColor = (topic) => {
    const colors = {
      algebra: '#667eea',
      geometry: '#f59e0b',
      number_theory: '#10b981',
      trigonometry: '#f472b6',
      combinatorics: '#8b5cf6',
      general: '#6b7280',
      inequalities: '#ec4899',
      functions: '#3b82f6',
      probability: '#59ff00',
      calculus: '#ff006e',
      set_theory: '#14b8a6',
    }
    return colors[topic] || '#667eea'
  }

  if (loading) {
    return <div className="loading">Loading analytics...</div>
  }

  const topicEntries = Object.entries(analytics.byTopic).sort((a, b) => b[1].solved - a[1].solved)
  const difficultyEntries = Object.entries(analytics.byDifficulty).sort((a, b) => parseInt(a[0]) - parseInt(b[0]))

  return (
    <div className="analytics-page">
      <h1>📊 Analytics Dashboard</h1>
      <p className="subtitle">Track your progress and identify improvement areas</p>

      {/* Overall Stats */}
      <section className="analytics-section">
        <h2>Overall Performance</h2>
        <div className="stats-grid">
          <div className="analytics-card">
            <div className="metric-label">Total Attempted</div>
            <div className="metric-value">{stats.totalAttempted}</div>
            <div className="metric-subtext">Problems worked on</div>
          </div>

          <div className="analytics-card">
            <div className="metric-label">Total Solved</div>
            <div className="metric-value">{stats.totalSolved}</div>
            <div className="metric-subtext">Correct solutions</div>
          </div>

          <div className="analytics-card highlight">
            <div className="metric-label">Overall Accuracy</div>
            <div className="metric-value">
              {getAccuracyPercentage(stats.totalAttempted, stats.totalSolved)}%
            </div>
            <div className="metric-subtext">Success rate</div>
          </div>

          <div className="analytics-card">
            <div className="metric-label">Average Confidence</div>
            <div className="metric-value">{stats.averageConfidence.toFixed(1)}/5</div>
            <div className="metric-subtext">Self-assessment average</div>
          </div>
        </div>
      </section>

      {/* Accuracy by Topic */}
      <section className="analytics-section">
        <h2>Accuracy by Topic</h2>
        <div className="topic-accuracy-grid">
          {topicEntries.length === 0 ? (
            <p className="no-data">No data yet. Start solving problems!</p>
          ) : (
            topicEntries.map(([topic, data]) => {
              const accuracy = getAccuracyPercentage(data.attempted, data.solved)
              const displayTopic = topic.replace('_', ' ').charAt(0).toUpperCase() + topic.slice(1).replace('_', ' ')
              
              return (
                <div key={topic} className="topic-accuracy-card">
                  <div className="topic-header">
                    <h3 style={{ color: getTopicColor(topic) }}>{displayTopic}</h3>
                  </div>
                  <div className="progress-bar-container">
                    <div 
                      className="progress-bar"
                      style={{
                        width: `${accuracy}%`,
                        backgroundColor: getTopicColor(topic)
                      }}
                    />
                  </div>
                  <div className="topic-stats">
                    <span className="accuracy-text">{accuracy}%</span>
                    <span className="count-text">
                      {data.solved}/{data.attempted}
                    </span>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </section>

      {/* Accuracy by Difficulty */}
      <section className="analytics-section">
        <h2>Performance by Difficulty</h2>
        <div className="difficulty-grid">
          {difficultyEntries.map(([difficulty, data]) => {
            const accuracy = getAccuracyPercentage(data.attempted, data.solved)
            const diffLabel = getAccuracyByDiffLabel(parseInt(difficulty))
            const colorMap = { 1: '#10b981', 2: '#f59e0b', 3: '#ef4444', 4: '#8b0000' }
            
            return (
              <div key={difficulty} className="difficulty-card">
                <div style={{ color: colorMap[difficulty], fontWeight: 'bold', marginBottom: '0.5rem' }}>
                  {diffLabel}
                </div>
                <div className="difficulty-stat">
                  <span className="label">Accuracy:</span>
                  <span className="value" style={{ color: colorMap[difficulty] }}>
                    {accuracy}%
                  </span>
                </div>
                <div className="difficulty-stat">
                  <span className="label">Solved:</span>
                  <span className="value">{data.solved}/{data.attempted}</span>
                </div>
                <div className="progress-bar-container">
                  <div 
                    className="progress-bar"
                    style={{
                      width: `${accuracy}%`,
                      backgroundColor: colorMap[difficulty]
                    }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Top Mistakes */}
      {Object.keys(mostFrequentMistakes).length > 0 && (
        <section className="analytics-section">
          <h2>Most Common Mistakes</h2>
          <div className="mistakes-list">
            {Object.entries(mostFrequentMistakes).map(([mistake, count], index) => (
              <div key={mistake} className="mistake-item">
                <div className="mistake-rank">#{index + 1}</div>
                <div className="mistake-info">
                  <div className="mistake-name">{mistake}</div>
                  <div className="mistake-subtext">Occurred {count} time{count !== 1 ? 's' : ''}</div>
                </div>
                <div className="mistake-frequency">
                  <div className="frequency-bar">
                    <div 
                      className="frequency-fill"
                      style={{ width: `${(count / Object.values(mostFrequentMistakes)[0]) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Time Analytics */}
      {stats.totalTimeSpent > 0 && (
        <section className="analytics-section">
          <h2>Time Analytics</h2>
          <div className="time-stats-grid">
            <div className="time-card">
              <div className="time-label">Total Time Spent</div>
              <div className="time-value">
                {Math.floor(stats.totalTimeSpent / 3600)}h {Math.floor((stats.totalTimeSpent % 3600) / 60)}m
              </div>
            </div>
            <div className="time-card">
              <div className="time-label">Average Time per Problem</div>
              <div className="time-value">
                {stats.totalSolved > 0 
                  ? Math.round(stats.totalTimeSpent / stats.totalSolved) + 's'
                  : 'N/A'
                }
              </div>
            </div>
            <div className="time-card">
              <div className="time-label">Last Active</div>
              <div className="time-value">
                {stats.lastActive 
                  ? new Date(stats.lastActive).toLocaleDateString()
                  : 'Never'
                }
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Recent Sessions */}
      {stats.totalAttempted > 0 && (
        <section className="analytics-section">
          <h2>Quick Tips</h2>
          <div className="tips-grid">
            <div className="tip-card tip-success">
              <div className="tip-icon">✅</div>
              <div className="tip-text">
                You're doing great! Keep practicing problems you haven't mastered yet.
              </div>
            </div>
            {stats.totalAttempted > 10 && stats.averageConfidence < 3 && (
              <div className="tip-card tip-warning">
                <div className="tip-icon">⚠️</div>
                <div className="tip-text">
                  Your confidence is low. Try reviewing solutions and understanding concepts better.
                </div>
              </div>
            )}
            {Object.keys(analytics.byTopic).length === 1 && (
              <div className="tip-card tip-info">
                <div className="tip-icon">💡</div>
                <div className="tip-text">
                  Diversify your practice! Try problems from other topics to get well-rounded.
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  )
}

export default Analytics
