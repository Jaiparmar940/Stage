import { useState } from 'react'
import './LineSubmission.css'

function LineSubmission({ hasSubmitted, onSubmit }) {
  const [line, setLine] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!line.trim() || hasSubmitted) return

    setSubmitting(true)
    onSubmit(line.trim())
    setLine('')
    setSubmitting(false)
  }

  return (
    <div className="line-submission">
      <div className="line-submission-header">
        <h2>Submit a Line</h2>
        <p className="submission-status">
          {hasSubmitted ? (
            <span className="submitted">✓ Line submitted</span>
          ) : (
            <span className="available">Submit one line that will be added to the next script (regardless of which plot option wins)</span>
          )}
        </p>
      </div>

      {hasSubmitted ? (
        <div className="submission-confirmed">
          <p>Thank you! Your line will be incorporated into the next script based on the winning plot choice.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="line-form">
          <textarea
            value={line}
            onChange={(e) => setLine(e.target.value)}
            placeholder="Enter a line you'd like to see in the play (e.g., 'The door creaks open...', 'I never expected this...', etc.) Your line will be added to the script regardless of which plot option wins."
            rows={4}
            maxLength={200}
            disabled={submitting}
            className="line-input"
          />
          <div className="line-form-footer">
            <span className="char-count">{line.length}/200</span>
            <button
              type="submit"
              disabled={!line.trim() || submitting}
              className="submit-button"
            >
              {submitting ? 'Submitting...' : 'Submit Line'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}

export default LineSubmission

