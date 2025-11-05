import { useState, useEffect } from 'react'
import { io } from 'socket.io-client'
import './PerformerView.css'

const socket = io('http://localhost:3001', {
  withCredentials: true,
  transports: ['websocket', 'polling']
})

function PerformerView() {
  const [script, setScript] = useState('')
  const [segment, setSegment] = useState(0)
  const [timeRemaining, setTimeRemaining] = useState(0)
  const [connected, setConnected] = useState(false)
  const [isActive, setIsActive] = useState(false)

  useEffect(() => {
    socket.on('connect', () => {
      console.log('Performer view connected')
      setConnected(true)
    })

    socket.on('disconnect', () => {
      console.log('Performer view disconnected')
      setConnected(false)
    })

    socket.on('playStarted', (data) => {
      setScript(data.script)
      setSegment(data.segment)
      setTimeRemaining(data.timeRemaining)
      setIsActive(true)
    })

    socket.on('newScript', (data) => {
      setScript(data.script)
      setSegment(data.segment)
      setTimeRemaining(data.timeRemaining)
    })

    socket.on('timeUpdate', (data) => {
      setTimeRemaining(data.timeRemaining)
    })

    socket.on('stateUpdate', (state) => {
      if (state.currentScript) {
        setScript(state.currentScript)
      }
      setSegment(state.currentSegment)
      setTimeRemaining(state.timeRemaining)
      setIsActive(state.isActive)
    })

    return () => {
      socket.off('connect')
      socket.off('disconnect')
      socket.off('playStarted')
      socket.off('newScript')
      socket.off('timeUpdate')
      socket.off('stateUpdate')
    }
  }, [])

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="performer-view">
      <div className="performer-header">
        <h1>Performer View</h1>
        <div className="performer-status">
          <span className={`status-indicator ${connected ? 'connected' : 'disconnected'}`}>
            {connected ? '●' : '○'}
          </span>
          <span>{connected ? 'Connected' : 'Disconnected'}</span>
        </div>
      </div>

      <div className="performer-container">
        {!isActive ? (
          <div className="waiting-message">
            <h2>Waiting for play to start...</h2>
            <p>The script will appear here when the performance begins.</p>
          </div>
        ) : (
          <>
            <div className="performer-info-bar">
              <div className="info-item">
                <span className="info-label">Segment:</span>
                <span className="info-value">
                  {segment === 0 ? 'Opening' : `Segment ${segment}`}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">Time Remaining:</span>
                <span className="info-value time">{formatTime(timeRemaining)}</span>
              </div>
            </div>

            <div className="script-display-performer">
              <div className="script-header">
                <h2>Current Script</h2>
              </div>
              <div className="script-content-performer">
                <pre>{script || 'No script available yet.'}</pre>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default PerformerView

