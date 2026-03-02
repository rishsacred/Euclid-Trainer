import { useState, useEffect } from 'react'
import axios from 'axios'

export default function ExamMode() {
  const [problems, setProblems] = useState([])
  const [examMode, setExamMode] = useState(null)
  const [currentIdx, setCurrentIdx] = useState(0)
  const [answers, setAnswers] = useState({})
  const [timeRemaining, setTimeRemaining] = useState(0)
  const [started, setStarted] = useState(false)
  const [loading, setLoading] = useState(false)

  // Timer effect
  useEffect(() => {
    if (!started || loading) return
    if (timeRemaining <= 0) {
      alert('Time is up!')
      setStarted(false)
      return
    }
    const timer = setTimeout(() => setTimeRemaining(t => t - 1), 1000)
    return () => clearTimeout(timer)
  }, [timeRemaining, started, loading])

  const startExam = (mode) => {
    setLoading(true)
    setExamMode(mode)
    
    axios.get('http://localhost:5000/api/problems')
      .then(res => {
        let probs = Array.isArray(res.data) ? res.data : []
        // Shuffle
        probs = probs.sort(() => Math.random() - 0.5)
        // Take first N
        if (mode === 'quick') probs = probs.slice(0, 5)
        if (mode === 'full') probs = probs.slice(0, 10)
        
        setProblems(probs)
        setCurrentIdx(0)
        setAnswers({})
        setTimeRemaining(mode === 'quick' ? 30 * 60 : 150 * 60)
        setStarted(true)
        setLoading(false)
      })
      .catch(err => {
        console.error('Exam load error:', err)
        alert('Failed to load exam. Check console.')
        setLoading(false)
      })
  }

  const formatTime = (sec) => {
    const h = Math.floor(sec / 3600)
    const m = Math.floor((sec % 3600) / 60)
    const s = sec % 60
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  // Loading state
  if (loading && !started) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center' }}>
        <h2>Loading exam...</h2>
        <p>Getting problems from the server...</p>
      </div>
    )
  }

  // Main menu (before starting)
  if (!started) {
    return (
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <h1 style={{ marginBottom: '2rem', textAlign: 'center' }}>📋 Exam Mode</h1>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '3rem' }}>
          {/* Quick Exam Card */}
          <div style={{
            background: 'white',
            padding: '2.5rem',
            borderRadius: '12px',
            boxShadow: '0 2px 12px rgba(0,0,0,0.1)',
            textAlign: 'center',
            border: '2px solid transparent',
            transition: 'all 0.3s'
          }}>
            <h2 style={{ fontSize: '2rem', marginTop: 0 }}>⚡</h2>
            <h3 style={{ marginTop: '0.5rem' }}>Quick Exam</h3>
            <p style={{ color: '#666', marginBottom: '0.5rem' }}>5 random problems</p>
            <p style={{ color: '#999', marginBottom: '2rem' }}>30 minutes</p>
            <button
              onClick={() => startExam('quick')}
              style={{
                width: '100%',
                padding: '1rem',
                background: '#667eea',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '1.1rem',
                fontWeight: 'bold',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => e.target.style.background = '#5568d3'}
              onMouseLeave={(e) => e.target.style.background = '#667eea'}
            >
              Start Quick Exam
            </button>
          </div>

          {/* Full Exam Card */}
          <div style={{
            background: 'white',
            padding: '2.5rem',
            borderRadius: '12px',
            boxShadow: '0 2px 12px rgba(0,0,0,0.1)',
            textAlign: 'center',
            border: '2px solid transparent',
            transition: 'all 0.3s'
          }}>
            <h2 style={{ fontSize: '2rem', marginTop: 0 }}>🏆</h2>
            <h3 style={{ marginTop: '0.5rem' }}>Full Exam</h3>
            <p style={{ color: '#666', marginBottom: '0.5rem' }}>10 random problems</p>
            <p style={{ color: '#999', marginBottom: '2rem' }}>2 hours 30 minutes</p>
            <button
              onClick={() => startExam('full')}
              style={{
                width: '100%',
                padding: '1rem',
                background: '#764ba2',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '1.1rem',
                fontWeight: 'bold',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => e.target.style.background = '#614284'}
              onMouseLeave={(e) => e.target.style.background = '#764ba2'}
            >
              Start Full Exam
            </button>
          </div>
        </div>

        <div style={{
          background: '#f0f4ff',
          padding: '2rem',
          borderRadius: '12px',
          marginTop: '2rem'
        }}>
          <h3 style={{ marginTop: 0 }}>💡 How It Works</h3>
          <ul style={{ color: '#444', lineHeight: '2', margin: 0 }}>
            <li>Pick Quick (5 problems in 30 min) or Full (10 problems in 2.5 hours)</li>
            <li>Problems are loaded randomly from our 214 problem database</li>
            <li>Timer counts down - submit before time runs out</li>
            <li>Use Previous/Next buttons to navigate between problems</li>
            <li>Your answers save automatically as you type</li>
          </ul>
        </div>
      </div>
    )
  }

  // Check if problems loaded
  if (!Array.isArray(problems) || problems.length === 0) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center' }}>
        <h2>No problems loaded</h2>
        <p>Problems array: {JSON.stringify(problems)}</p>
        <button onClick={() => { setStarted(false); setExamMode(null) }}>
          Back to Menu
        </button>
      </div>
    )
  }

  // Exam in progress
  const problem = problems[currentIdx]
  if (!problem) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center' }}>
        <h2>Problem not found at index {currentIdx}</h2>
        <button onClick={() => { setStarted(false); setExamMode(null) }}>
          Back to Menu
        </button>
      </div>
    )
  }

  const DIFFICULTY = { 1: 'Easy', 2: 'Medium', 3: 'Hard', 4: 'Very Hard' }
  const COLOR = { 1: '#10b981', 2: '#f59e0b', 3: '#ef4444', 4: '#8b0000' }
  const topics = Array.isArray(problem.topics) ? problem.topics : []
  const isTimeWarning = timeRemaining < 5 * 60

  return (
    <div style={{
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '2rem'
    }}>
      {/* Header with Timer */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '2rem',
        padding: '1.5rem',
        background: isTimeWarning ? '#fee2e2' : '#f8f9ff',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        borderLeft: `4px solid ${isTimeWarning ? '#dc2626' : '#667eea'}`
      }}>
        <div>
          <h2 style={{ margin: '0 0 0.25rem 0' }}>
            {examMode === 'quick' ? '⚡ Quick Exam' : '🏆 Full Exam'}
          </h2>
          <p style={{ margin: 0, color: '#666', fontSize: '0.95rem' }}>
            Problem {currentIdx + 1} of {problems.length}
          </p>
        </div>
        <div style={{
          fontSize: '1.5rem',
          fontWeight: 'bold',
          color: isTimeWarning ? '#dc2626' : '#667eea',
          textAlign: 'right'
        }}>
          ⏱️<br/>{formatTime(timeRemaining)}
        </div>
      </div>

      {/* Problem Display */}
      <div style={{
        background: 'white',
        padding: '2.5rem',
        borderRadius: '12px',
        marginBottom: '2rem',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        borderLeft: '4px solid #667eea'
      }}>
        <h2 style={{ marginTop: 0, marginBottom: '1rem' }}>
          {problem.year} Problem #{problem.number}
          {problem.part && ` (Part ${problem.part})`}
        </h2>
        
        <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {topics && topics.length > 0 && topics.map(t => (
            <span key={t} style={{
              background: '#f0f4ff',
              color: '#667eea',
              padding: '0.4rem 0.8rem',
              borderRadius: '20px',
              fontSize: '0.9rem',
              fontWeight: '500'
            }}>
              {t.replace(/_/g, ' ')}
            </span>
          ))}
          {problem.difficulty && (
            <span style={{
              background: COLOR[problem.difficulty] || '#999',
              color: 'white',
              padding: '0.4rem 0.8rem',
              borderRadius: '20px',
              fontSize: '0.9rem',
              fontWeight: '500'
            }}>
              {DIFFICULTY[problem.difficulty] || 'Unknown'}
            </span>
          )}
        </div>
        
        <p style={{
          color: '#333',
          lineHeight: '1.8',
          fontSize: '1.05rem',
          marginBottom: 0,
          whiteSpace: 'pre-wrap',
          wordWrap: 'break-word'
        }}>
          {problem.statement || 'No statement available'}
        </p>
      </div>

      {/* Answer Area */}
      <div style={{
        background: 'white',
        padding: '2rem',
        borderRadius: '12px',
        marginBottom: '2rem',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ marginTop: 0 }}>✍️ Your Answer</h3>
        <textarea
          placeholder="Type your solution, reasoning, or answer here..."
          value={answers[currentIdx] || ''}
          onChange={(e) => {
            const newAnswers = {...answers}
            newAnswers[currentIdx] = e.target.value
            setAnswers(newAnswers)
          }}
          style={{
            width: '100%',
            height: '150px',
            padding: '1rem',
            border: '1px solid #ddd',
            borderRadius: '8px',
            fontSize: '1rem',
            fontFamily: 'monospace',
            boxSizing: 'border-box',
            resize: 'vertical'
          }}
        />
      </div>

      {/* Navigation */}
      <div style={{
        display: 'flex',
        gap: '1rem',
        justifyContent: 'space-between'
      }}>
        <button
          onClick={() => {
            if (currentIdx > 0) setCurrentIdx(currentIdx - 1)
          }}
          disabled={currentIdx === 0}
          style={{
            padding: '0.75rem 1.5rem',
            background: currentIdx === 0 ? '#ddd' : '#667eea',
            color: currentIdx === 0 ? '#999' : 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: currentIdx === 0 ? 'default' : 'pointer',
            fontSize: '1rem',
            fontWeight: '600',
            transition: 'all 0.3s'
          }}
        >
          ← Previous
        </button>

        <button
          onClick={() => {
            const msg = `Exam submitted!\n\nYou answered ${Object.keys(answers).filter(k => answers[k]).length} of ${problems.length} questions.`
            alert(msg)
            setStarted(false)
            setExamMode(null)
          }}
          style={{
            padding: '0.75rem 2rem',
            background: '#dc2626',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '1rem',
            fontWeight: '600',
            whiteSpace: 'nowrap',
            transition: 'all 0.3s'
          }}
          onMouseEnter={(e) => e.target.style.background = '#b91c1c'}
          onMouseLeave={(e) => e.target.style.background = '#dc2626'}
        >
          📤 Submit Exam
        </button>

        <button
          onClick={() => {
            if (currentIdx < problems.length - 1) setCurrentIdx(currentIdx + 1)
          }}
          disabled={currentIdx === problems.length - 1}
          style={{
            padding: '0.75rem 1.5rem',
            background: currentIdx === problems.length - 1 ? '#ddd' : '#667eea',
            color: currentIdx === problems.length - 1 ? '#999' : 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: currentIdx === problems.length - 1 ? 'default' : 'pointer',
            fontSize: '1rem',
            fontWeight: '600',
            transition: 'all 0.3s'
          }}
        >
          Next →
        </button>
      </div>
    </div>
  )
}
