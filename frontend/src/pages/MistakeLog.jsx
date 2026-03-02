import { useState, useEffect } from 'react'
import axios from 'axios'
import { useMistakeLog } from '../hooks/useUserData'
import userDataManager from '../utils/userDataManager'
import 'katex/dist/katex.min.css'

function MistakeLog() {
  const { mistakes, recordMistake } = useMistakeLog()
  const [problemsMap, setProblemsMap] = useState({})
  const [loading, setLoading] = useState(true)
  const [filterTag, setFilterTag] = useState(null)
  const [sortBy, setSortBy] = useState('recent') // 'recent', 'frequency', 'topic'
  const [selectedMistake, setSelectedMistake] = useState(null)

  useEffect(() => {
    fetchProblems()
  }, [])

  const fetchProblems = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/problems')
      const map = {}
      response.data.forEach(p => {
        map[p.id] = p
      })
      setProblemsMap(map)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching problems:', error)
      setLoading(false)
    }
  }

  const allTags = [
    'careless',
    'forgot_formula',
    'calculation_error',
    'logic_error',
    'misunderstood',
    'conceptual',
    'time_management',
    'rounding_error',
    'sign_error',
    'algebraic_manipulation',
    'geometric_insight',
    'pattern_recognition',
    'edge_case',
  ]

  const commonTagEmoji = {
    careless: '😅',
    forgot_formula: '📝',
    calculation_error: '🔢',
    logic_error: '🤔',
    misunderstood: '❓',
    conceptual: '💡',
    time_management: '⏱️',
    rounding_error: '📊',
    sign_error: '±',
    algebraic_manipulation: '🔤',
    geometric_insight: '📐',
    pattern_recognition: '🔍',
    edge_case: '⚠️',
  }

  const getMistakesWithProblemInfo = () => {
    return mistakes
      .map(m => ({
        ...m,
        problem: problemsMap[m.problemId],
        timestamp: m.timestamp,
      }))
      .filter(m => m.problem)
      .filter(m => !filterTag || m.mistakeTags.includes(filterTag))
  }

  const sortMistakes = (mistakeList) => {
    if (sortBy === 'recent') {
      return mistakeList.sort((a, b) => b.timestamp - a.timestamp)
    } else if (sortBy === 'frequency') {
      return mistakeList.sort((a, b) => {
        const aTagCount = a.mistakeTags.length
        const bTagCount = b.mistakeTags.length
        return bTagCount - aTagCount
      })
    } else if (sortBy === 'topic') {
      return mistakeList.sort((a, b) => {
        const aTopics = Array.isArray(a.problem.topics) ? a.problem.topics[0] : a.problem.topics
        const bTopics = Array.isArray(b.problem.topics) ? b.problem.topics[0] : b.problem.topics
        return (aTopics || '').localeCompare(bTopics || '')
      })
    }
    return mistakeList
  }

  if (loading) {
    return <div className="loading">Loading mistake log...</div>
  }

  const mistakesWithInfo = getMistakesWithProblemInfo()
  const sortedMistakes = sortMistakes(mistakesWithInfo)
  
  // Calculate statistics
  const mistakeStats = {}
  mistakesWithInfo.forEach(m => {
    m.mistakeTags.forEach(tag => {
      mistakeStats[tag] = (mistakeStats[tag] || 0) + 1
    })
  })

  const topMistakes = Object.entries(mistakeStats)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)

  return (
    <div className="mistake-log-page">
      <h1>📋 Mistake Log</h1>
      <p className="subtitle">Track and learn from your errors</p>

      {/* Statistics Section */}
      <section className="mistake-stats-section">
        <h2>Overview</h2>
        <div className="stats-overview">
          <div className="stat-card">
            <div className="stat-label">Total Mistakes</div>
            <div className="stat-value">{mistakesWithInfo.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Unique Tags</div>
            <div className="stat-value">{Object.keys(mistakeStats).length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Most Common</div>
            <div className="stat-value">
              {topMistakes.length > 0 ? topMistakes[0][0].replace('_', ' ') : 'None'}
            </div>
          </div>
        </div>
      </section>

      {/* Top Mistakes */}
      {topMistakes.length > 0 && (
        <section className="top-mistakes-section">
          <h2>Top Mistake Types</h2>
          <div className="mistake-types-list">
            {topMistakes.map(([tag, count]) => (
              <div 
                key={tag}
                className={`mistake-type-card ${filterTag === tag ? 'active' : ''}`}
                onClick={() => setFilterTag(filterTag === tag ? null : tag)}
              >
                <span className="tag-emoji">{commonTagEmoji[tag] || '●'}</span>
                <div className="type-info">
                  <div className="type-name">{tag.replace('_', ' ')}</div>
                  <div className="type-count">{count} occurrences</div>
                </div>
                <div className="type-bar">
                  <div 
                    className="type-bar-fill"
                    style={{ width: `${(count / topMistakes[0][1]) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Controls */}
      <section className="mistake-controls">
        <div className="control-group">
          <label>Sort By:</label>
          <div className="sort-buttons">
            <button 
              className={`sort-btn ${sortBy === 'recent' ? 'active' : ''}`}
              onClick={() => setSortBy('recent')}
            >
              📅 Recent
            </button>
            <button 
              className={`sort-btn ${sortBy === 'frequency' ? 'active' : ''}`}
              onClick={() => setSortBy('frequency')}
            >
              📊 Frequency
            </button>
            <button 
              className={`sort-btn ${sortBy === 'topic' ? 'active' : ''}`}
              onClick={() => setSortBy('topic')}
            >
              🏷️ Topic
            </button>
          </div>
        </div>

        {filterTag && (
          <div className="active-filter">
            <span className="filter-badge">
              Filtered: {filterTag.replace('_', ' ')}
              <button onClick={() => setFilterTag(null)}>✕</button>
            </span>
          </div>
        )}
      </section>

      {/* Mistake List */}
      <section className="mistake-list-section">
        <h2>Logged Mistakes ({sortedMistakes.length})</h2>
        
        {sortedMistakes.length === 0 ? (
          <div className="no-mistakes">
            <div className="empty-icon">✓</div>
            <div className="empty-text">No mistakes recorded yet. Keep practicing!</div>
          </div>
        ) : (
          <div className="mistakes-timeline">
            {sortedMistakes.map((mistake, index) => (
              <div 
                key={index}
                className={`mistake-card ${selectedMistake === index ? 'expanded' : ''}`}
                onClick={() => setSelectedMistake(selectedMistake === index ? null : index)}
              >
                <div className="mistake-header">
                  <div className="problem-info">
                    <h3>{mistake.problem.year} Problem {mistake.problem.number}</h3>
                    <p className="problem-statement">{mistake.problem.statement.substring(0, 100)}...</p>
                  </div>
                  <div className="mistake-date">
                    {new Date(mistake.timestamp).toLocaleDateString()}
                  </div>
                </div>

                {selectedMistake === index && (
                  <div className="mistake-details">
                    <div className="detail-section">
                      <h4>Mistake Type</h4>
                      <div className="tags-container">
                        {mistake.mistakeTags.map(tag => (
                          <span key={tag} className="tag-badge">
                            {commonTagEmoji[tag] || '●'} {tag.replace('_', ' ')}
                          </span>
                        ))}
                      </div>
                    </div>

                    {mistake.notes && (
                      <div className="detail-section">
                        <h4>Your Notes</h4>
                        <p className="notes-text">{mistake.notes}</p>
                      </div>
                    )}

                    <div className="detail-section">
                      <h4>Problem Details</h4>
                      <div className="problem-details-box">
                        <p><strong>Year:</strong> {mistake.problem.year}</p>
                        <p><strong>Question:</strong> {mistake.problem.number}</p>
                        <p><strong>Topics:</strong> {Array.isArray(mistake.problem.topics) ? mistake.problem.topics.join(', ') : mistake.problem.topics}</p>
                        <p><strong>Difficulty:</strong> {mistake.problem.difficulty}</p>
                      </div>
                    </div>

                    <div className="detail-section">
                      <h4>Solution</h4>
                      <div className="solution-box">
                        {mistake.problem.solution}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Learning Tips */}
      {mistakesWithInfo.length > 0 && (
        <section className="learning-tips-section">
          <h2>💡 Learning Tips</h2>
          <div className="tips-container">
            {topMistakes[0] && (
              <div className="tip-box">
                <strong>Most Common Issue:</strong> {topMistakes[0][0].replace('_', ' ')}
                <p>Focus on this area to improve faster!</p>
              </div>
            )}
            {mistakesWithInfo.filter(m => m.mistakeTags.includes('careless')).length > 3 && (
              <div className="tip-box warning">
                <strong>⚠️ Careless Mistakes:</strong> You're making a lot of careless errors.
                <p>Try solving problems more slowly and double-checking your work.</p>
              </div>
            )}
            {mistakesWithInfo.length > 10 && (
              <div className="tip-box">
                <strong>✓ Logging Progress:</strong> You've recorded {mistakesWithInfo.length} mistakes.
                <p>This detailed tracking will help you improve significantly!</p>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  )
}

export default MistakeLog
