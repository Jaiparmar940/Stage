import { useState, useEffect } from 'react'
import { io } from 'socket.io-client'
import VotingComponent from './VotingComponent'
import LineSubmission from './LineSubmission'
import './AudienceView.css'

const socket = io('http://localhost:3001', {
  withCredentials: true,
  transports: ['websocket', 'polling']
})

function AudienceView() {
  const [state, setState] = useState({
    isActive: false,
    currentSegment: 0,
    plotOptions: [],
    votes: {},
    currentScript: '',
    timeRemaining: 0,
    hasVoted: false,
    hasSubmittedLine: false,
  })
  const [connected, setConnected] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    socket.on('connect', () => {
      console.log('Connected to server')
      setConnected(true)
      setError(null)
    })

    socket.on('disconnect', () => {
      console.log('Disconnected from server')
      setConnected(false)
    })

    socket.on('connect_error', (err) => {
      console.error('Connection error:', err)
      setError('Failed to connect to server. Make sure the server is running.')
      setConnected(false)
    })

    socket.on('stateUpdate', (newState) => {
      setState(newState)
    })

    socket.on('playStarted', (data) => {
      setState(prev => ({
        ...prev,
        isActive: true,
        currentScript: data.script,
        currentSegment: data.segment,
        timeRemaining: data.timeRemaining
      }))
    })

    socket.on('plotOptions', (data) => {
      setState(prev => ({
        ...prev,
        plotOptions: data.options,
        votes: {},
        hasVoted: false,
        currentSegment: data.segment,
        timeRemaining: data.timeRemaining
      }))
    })

    socket.on('voteUpdate', (data) => {
      setState(prev => ({
        ...prev,
        votes: data.votes
      }))
    })

    socket.on('timeUpdate', (data) => {
      setState(prev => ({
        ...prev,
        timeRemaining: data.timeRemaining
      }))
    })

    socket.on('newScript', (data) => {
      setState(prev => ({
        ...prev,
        currentScript: data.script,
        plotOptions: [],
        votes: {},
        currentSegment: data.segment,
        timeRemaining: data.timeRemaining
      }))
    })

    socket.on('voteError', (data) => {
      alert(data.message || 'Unable to submit vote')
    })

    socket.on('lineError', (data) => {
      alert(data.message || 'Unable to submit line')
    })

    return () => {
      socket.off('connect')
      socket.off('disconnect')
      socket.off('connect_error')
      socket.off('stateUpdate')
      socket.off('playStarted')
      socket.off('plotOptions')
      socket.off('voteUpdate')
      socket.off('timeUpdate')
      socket.off('newScript')
      socket.off('voteError')
      socket.off('lineError')
    }
  }, [])

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="audience-view">
      <div className="header">
        <h1>Live Interactive Theater</h1>
        <p>Vote on the story and submit lines!</p>
      </div>

      <div className="container">
        {!connected && (
          <div className="connection-status">
            <div className="status-message error">
              {error || 'Connecting to server...'}
            </div>
          </div>
        )}

        {connected && !state.isActive && (
          <div className="waiting-state">
            <div className="status-message">
              <h2>Waiting for the play to start...</h2>
              <p>The director will start the performance shortly.</p>
            </div>
          </div>
        )}

        {connected && state.isActive && (
          <>
            <div className="status-bar">
              <div className="status-item">
                <span className="label">Segment:</span>
                <span className="value">{state.currentSegment === 0 ? 'Opening' : `Segment ${state.currentSegment}`}</span>
              </div>
              <div className="status-item">
                <span className="label">Time Remaining:</span>
                <span className="value time">{formatTime(state.timeRemaining)}</span>
              </div>
            </div>

            <LineSubmission
              hasSubmitted={state.hasSubmittedLine}
              onSubmit={(line) => {
                socket.emit('submitLine', { line })
              }}
            />

            {state.plotOptions.length > 0 ? (
              <VotingComponent
                options={state.plotOptions}
                votes={state.votes}
                hasVoted={state.hasVoted}
                onVote={(index) => {
                  socket.emit('vote', { optionIndex: index })
                }}
              />
            ) : (
              <div className="script-display">
                <h2>Current Scene</h2>
                <div className="script-content">
                  {state.currentScript ? (
                    <pre>{state.currentScript}</pre>
                  ) : (
                    <p>No script available yet.</p>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default AudienceView

