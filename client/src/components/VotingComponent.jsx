import './VotingComponent.css'

function VotingComponent({ options, votes, hasVoted, onVote }) {
  const totalVotes = Object.values(votes).reduce((a, b) => a + b, 0)

  const getVoteCount = (index) => {
    return votes[index] || 0
  }

  const getPercentage = (index) => {
    if (totalVotes === 0) return 0
    return Math.round((getVoteCount(index) / totalVotes) * 100)
  }

  return (
    <div className="voting-component">
      <div className="voting-header">
        <h2>Choose What Happens Next</h2>
        <p className="vote-count">Total Votes: {totalVotes}</p>
      </div>

      {hasVoted && (
        <div className="vote-confirmation">
          <span className="checkmark">✓</span>
          <span>Your vote has been recorded!</span>
        </div>
      )}

      <div className="options-grid">
        {options.map((option, index) => {
          const voteCount = getVoteCount(index)
          const percentage = getPercentage(index)
          const isSelected = votes[index] > 0

          return (
            <div
              key={index}
              className={`option-card ${isSelected ? 'selected' : ''} ${hasVoted ? 'voted' : ''}`}
              onClick={() => !hasVoted && onVote(index)}
            >
              <div className="option-header">
                <span className="option-number">Option {index + 1}</span>
                {hasVoted && (
                  <span className="vote-badge">{voteCount} votes ({percentage}%)</span>
                )}
              </div>
              <p className="option-text">{option}</p>
              {hasVoted && (
                <div className="vote-bar-container">
                  <div
                    className="vote-bar"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              )}
            </div>
          )
        })}
      </div>

      {!hasVoted && (
        <div className="voting-instructions">
          <p>Click on an option to vote for what happens next!</p>
        </div>
      )}
    </div>
  )
}

export default VotingComponent

