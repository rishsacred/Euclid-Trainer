import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

const DIFFICULTY = { 1: 'Easy', 2: 'Medium', 3: 'Hard', 4: 'Very Hard' }
const COLOR = { 1: '#10b981', 2: '#f59e0b', 3: '#ef4444', 4: '#8b0000' }

export default function Browse() {
  const [problems, setProblems] = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedDiff, setSelectedDiff] = useState(null)
  const [selectedTopic, setSelectedTopic] = useState(null)
  const [topics, setTopics] = useState([])

  useEffect(() => {
    axios.get('http://localhost:5000/api/problems')
      .then(res => {
        const data = Array.isArray(res.data) ? res.data : []
        setProblems(data)
        setFiltered(data)
        
        const topicSet = new Set()
        data.forEach(p => {
          const pt = Array.isArray(p.topics) ? p.topics : []
          pt.forEach(t => topicSet.add(t))
        })
        setTopics(Array.from(topicSet).sort())
        setLoading(false)
      })
      .catch(err => {
        console.error('Error loading problems:', err)
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    let f = [...problems]
    if (selectedDiff) f = f.filter(p => p.difficulty == selectedDiff)
    if (selectedTopic) f = f.filter(p => Array.isArray(p.topics) ? p.topics.includes(selectedTopic) : false)
    setFiltered(f)
  }, [selectedDiff, selectedTopic, problems])

  return (
    <div className="browse-page">
      <h1>📚 Browse {problems.length} Problems</h1>

      {loading ? (
        <p className="loading-spinner">Loading problems...</p>
      ) : (
        <>
          <div className="filters">
            <div className="filter-group">
              <h3>Difficulty</h3>
              <div className="filter-buttons">
                <button className={`filter-btn ${!selectedDiff ? 'active' : ''}`} onClick={() => setSelectedDiff(null)}>All ({problems.length})</button>
                {[1, 2, 3, 4].map(d => {
                  const count = problems.filter(x => x.difficulty == d).length
                  return (
                    <button key={d} className={`filter-btn ${selectedDiff === d ? 'active' : ''}`} onClick={() => setSelectedDiff(selectedDiff === d ? null : d)}>
                      {DIFFICULTY[d]} ({count})
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="filter-group">
              <h3>Topic</h3>
              <div className="filter-buttons">
                <button className={`filter-btn ${!selectedTopic ? 'active' : ''}`} onClick={() => setSelectedTopic(null)}>All</button>
                {topics.map(t => {
                  const count = problems.filter(p => Array.isArray(p.topics) ? p.topics.includes(t) : false).length
                  return (
                    <button key={t} className={`filter-btn ${selectedTopic === t ? 'active' : ''}`} onClick={() => setSelectedTopic(selectedTopic === t ? null : t)}>
                      {t.replace(/_/g, ' ')} ({count})
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="browse-results">
            <p>Showing {filtered.length} of {problems.length} problems</p>
            {filtered.length === 0 ? (
              <p className="no-results">No problems match your filters</p>
            ) : (
              <div className="problems-grid">
                {filtered.map(p => (
                  <Link key={p.id} to={`/problem/${p.id}`} className="problem-list-item">
                    <div className="problem-list-card">
                      <div className="problem-list-header">
                        <h3>{p.year} #{p.number}{p.part ? `(${p.part})` : ''}</h3>
                        <span className="problem-list-badge" style={{background: COLOR[p.difficulty]}}>{DIFFICULTY[p.difficulty]}</span>
                      </div>
                      <div className="problem-list-topics">
                        {Array.isArray(p.topics) && p.topics.map(t => <span key={t} className="problem-list-tag">{t.replace(/_/g, ' ')}</span>)}
                      </div>
                      <p className="problem-list-text">{p.statement}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
