import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { BlockMath } from 'react-katex'
import axios from 'axios'
import { useProblemProgress } from '../hooks/useUserData'
import userDataManager from '../utils/userDataManager'
import 'katex/dist/katex.min.css'

function ProblemDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [problem, setProblem] = useState(null)
  const [showSolution, setShowSolution] = useState(false)
  const [showHints, setShowHints] = useState([false, false, false])
  const [loading, setLoading] = useState(true)
  const progress = useProblemProgress(id)
  const [confidence, setConfidence] = useState(0)

  useEffect(() => {
    fetchProblem()
  }, [id])

  const fetchProblem = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/problems/${id}`)
      setProblem(response.data)
      progress.markViewed()
      setLoading(false)
    } catch (error) {
      console.error('Error fetching problem:', error)
      setLoading(false)
    }
  }

  const handleMarkSolved = () => {
    progress.markSolved({ confidence, hintsUsed: showHints.filter(Boolean).length })
  }

  const toggleHint = (index) => {
    setShowHints(prev => {
      const newHints = [...prev]
      newHints[index] = !newHints[index]
      return newHints
    })
  }

  if (loading) return <div className="loading">Loading problem...</div>
  if (!problem) return <div className="error">Problem not found</div>

  const DIFFICULTY_LABELS = { 1: 'Easy', 2: 'Medium', 3: 'Hard', 4: 'Very Hard' }
  const DIFFICULTY_COLORS = { 1: '#10b981', 2: '#f59e0b', 3: '#ef4444', 4: '#8b0000' }

  return (
    <div className="problem-detail-page">
      <button className="btn btn-back" onClick={() => navigate(-1)}>← Back</button>

      <div className="problem-header">
        <div>
          <h1>{problem.year} Problem {problem.number}{problem.part && problem.part.toUpperCase() ? ` (${problem.part})` : ''}</h1>
          <div className="meta">
            {Array.isArray(problem.topics) && problem.topics.map(topic => (
              <span key={topic} className="topic-badge">{topic.replace('_', ' ')}</span>
            ))}
            <span 
              className="difficulty-badge"
              style={{ backgroundColor: DIFFICULTY_COLORS[problem.difficulty] }}
            >
              {DIFFICULTY_LABELS[problem.difficulty]}
            </span>
            {progress.isSolved && <span className="solved-badge">✓ Solved</span>}
          </div>
        </div>
      </div>

      <div className="problem-content">
        <section className="statement-section">
          <h2>Problem</h2>
          <div className="statement-box">
            <p>{problem.statement}</p>
          </div>
        </section>

        {/* Hints System */}
        {problem.hints && (
          <section className="hints-section">
            <h3>💡 Hints</h3>
            <div className="hints-container">
              {['hint1', 'hint2', 'keyIdea'].map((hint, idx) => (
                <div key={hint} className="hint-item">
                  <button 
                    className="hint-toggle"
                    onClick={() => toggleHint(idx)}
                  >
                    {showHints[idx] ? '▼' : '▶'} {hint === 'hint1' ? 'Hint 1' : hint === 'hint2' ? 'Hint 2' : 'Key Idea'}
                  </button>
                  {showHints[idx] && (
                    <div className="hint-text">{problem.hints[hint]}</div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="actions">
          {!progress.isSolved && (
            <button className="btn btn-success" onClick={handleMarkSolved}>
              Mark as Solved ✓
            </button>
          )}
          <button 
            className={`btn ${showSolution ? 'btn-hide-solution' : 'btn-show-solution'}`}
            onClick={() => setShowSolution(!showSolution)}
          >
            {showSolution ? 'Hide Solution' : 'Show Solution'}
          </button>
        </div>

        {showSolution && (
          <section className="solution-section">
            <h2>Solution</h2>
            <div className="solution-box">
              <p>{problem.solution}</p>
            </div>
          </section>
        )}

        {/* Confidence Rating */}
        {progress.isSolved && (
          <section className="confidence-section">
            <h3>How confident were you?</h3>
            <div className="confidence-buttons">
              {[1, 2, 3, 4, 5].map(level => (
                <button 
                  key={level}
                  className={`confidence-btn ${confidence === level ? 'active' : ''}`}
                  onClick={() => setConfidence(level)}
                >
                  {level}
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

export default ProblemDetail
