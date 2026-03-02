import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

function Daily() {
  const [problem, setProblem] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    axios.get('http://localhost:5000/api/problems/daily')
      .then(res => {
        setProblem(res.data)
        setLoading(false)
      })
      .catch(err => {
        console.error('Error loading daily problem:', err)
        setLoading(false)
      })
  }, [])

  if (loading) return <div className="loading">Loading daily problem...</div>
  if (!problem) return <div className="error">Could not load daily problem</div>

  const DIFFICULTY = { 1: 'Easy', 2: 'Medium', 3: 'Hard', 4: 'Very Hard' }
  const COLOR = { 1: '#10b981', 2: '#f59e0b', 3: '#ef4444', 4: '#8b0000' }
  const topics = Array.isArray(problem.topics) ? problem.topics : []

  return (
    <div className="daily-page">
      <h1>🌟 Today's Challenge</h1>
      
      <div style={{
        background: 'white',
        padding: '2rem',
        borderRadius: '12px',
        marginBottom: '2rem',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        borderLeft: '4px solid #667eea'
      }}>
        <h2 style={{marginBottom: '1rem'}}>{problem.year} Problem {problem.number}{problem.part ? ` (${problem.part})` : ''}</h2>
        
        <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {topics.map(t => (
            <span key={t} style={{
              background: '#f0f4ff',
              color: '#667eea',
              padding: '0.3rem 0.7rem',
              borderRadius: '16px',
              fontSize: '0.85rem',
              fontWeight: '500'
            }}>
              {t.replace(/_/g, ' ')}
            </span>
          ))}
          <span style={{
            background: COLOR[problem.difficulty],
            color: 'white',
            padding: '0.3rem 0.7rem',
            borderRadius: '16px',
            fontSize: '0.85rem',
            fontWeight: '500'
          }}>
            {DIFFICULTY[problem.difficulty]}
          </span>
        </div>
        
        <p style={{ color: '#555', lineHeight: '1.8', fontSize: '1.05rem' }}>{problem.statement}</p>
      </div>

      <button 
        className="btn btn-primary"
        onClick={() => navigate(`/problem/${problem.id}`)}
      >
        Solve This Problem →
      </button>
    </div>
  )
}

export default Daily
