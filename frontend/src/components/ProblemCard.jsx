import { Link } from 'react-router-dom'
import { InlineMath } from 'react-katex'

const DIFFICULTY_LABELS = { 1: 'Easy', 2: 'Medium', 3: 'Hard', 4: 'Very Hard' }
const DIFFICULTY_COLORS = { 1: '#10b981', 2: '#f59e0b', 3: '#ef4444', 4: '#8b0000' }

function ProblemCard({ problem }) {
  const topics = Array.isArray(problem.topics) ? problem.topics : [problem.topics]

  return (
    <Link to={`/problem/${problem.id}`} className="problem-card-link">
      <div className="problem-card">
        <div className="problem-header">
          <div>
            <h3>{problem.year} Problem {problem.number}</h3>
            <div className="topic-badges">
              {topics.map(topic => (
                <span key={topic} className="topic-badge">{topic.replace('_', ' ')}</span>
              ))}
            </div>
          </div>
          <span 
            className="difficulty-badge"
            style={{ backgroundColor: DIFFICULTY_COLORS[problem.difficulty] }}
          >
            {DIFFICULTY_LABELS[problem.difficulty]}
          </span>
        </div>
        <p className="problem-statement">{problem.statement}</p>
      </div>
    </Link>
  )
}

export default ProblemCard
