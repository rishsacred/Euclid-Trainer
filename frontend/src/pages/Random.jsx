import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

function Random() {
  const [problem, setProblem] = useState(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const getRandomProblem = () => {
    setLoading(true)
    axios.get('http://localhost:5000/api/problems/random')
      .then(res => {
        setProblem(res.data)
        setLoading(false)
      })
      .catch(err => {
        console.error('Error loading random problem:', err)
        setLoading(false)
      })
  }

  const DIFFICULTY = { 1: 'Easy', 2: 'Medium', 3: 'Hard', 4: 'Very Hard' }
  const COLOR = { 1: '#10b981', 2: '#f59e0b', 3: '#ef4444', 4: '#8b0000' }

  return (
    <div className="random-page">
      <h1>🎲 Random Problem</h1>
      
      {!problem ? (
        <div style={{
          textAlign: 'center',
          padding: '3rem',
          background: 'white',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
          <p style={{fontSize: '1.1rem', marginBottom: '1.5rem', color: '#666'}}>Click the button to get a random problem</p>
          <button 
            onClick={getRandomProblem}
            disabled={loading}
            style={{
              padding: '0.75rem 1.5rem',
              fontSize: '1rem',
              background: '#667eea',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.6 : 1,
              transition: 'all 0.3s'
            }}
          >
            {loading ? 'Loading...' : '🎲 Get Random Problem'}
          </button>
        </div>
      ) : (
        <div style={{
          background: 'white',
          padding: '2rem',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          borderLeft: '4px solid #667eea'
        }}>
          <h2 style={{marginBottom: '1rem'}}>{problem.year} Problem {problem.number}{problem.part ? ` (${problem.part})` : ''}</h2>
          
          <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {Array.isArray(problem.topics) && problem.topics.map(t => (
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
          
          <p style={{ color: '#555', lineHeight: '1.8', marginBottom: '2rem' }}>{problem.statement}</p>
          
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button 
              onClick={() => navigate(`/problem/${problem.id}`)}
              style={{
                padding: '0.75rem 1.5rem',
                background: '#667eea',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                flex: 1,
                fontSize: '1rem'
              }}
            >
              View Problem
            </button>
            <button 
              onClick={getRandomProblem}
              disabled={loading}
              style={{
                padding: '0.75rem 1.5rem',
                background: '#764ba2',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.6 : 1,
                flex: 1,
                fontSize: '1rem'
              }}
            >
              {loading ? 'Loading...' : 'Another Problem'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default Random
