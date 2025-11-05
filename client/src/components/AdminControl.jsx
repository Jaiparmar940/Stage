import { useState, useEffect } from 'react'
import { io } from 'socket.io-client'
import { QRCodeSVG } from 'qrcode.react'
import './AdminControl.css'

function AdminControl() {
  const [socket, setSocket] = useState(null)
  const [connected, setConnected] = useState(false)
  const [playActive, setPlayActive] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [audienceUrl, setAudienceUrl] = useState(window.location.origin + '/')

  useEffect(() => {
    const sock = io('http://localhost:3001', {
      withCredentials: true,
      transports: ['websocket', 'polling']
    })

    sock.on('connect', () => {
      console.log('Admin connected')
      setConnected(true)
    })

    sock.on('disconnect', () => {
      console.log('Admin disconnected')
      setConnected(false)
    })

    sock.on('playStarted', () => {
      setPlayActive(true)
      setIsLoading(false)
    })

    sock.on('error', (data) => {
      console.error('Error starting play:', data)
      setIsLoading(false)
      alert(data.message || 'Failed to start play')
    })

    setSocket(sock)

    // Fetch the server URL for the QR code
    fetch('http://localhost:3001/api/server-url')
      .then(res => res.json())
      .then(data => {
        if (data.url) {
          setAudienceUrl(data.url + '/')
        }
      })
      .catch(err => {
        console.error('Error fetching server URL:', err)
        // Keep the default URL
      })

    return () => {
      sock.disconnect()
    }
  }, [])

  const handleStartPlay = () => {
    if (socket && connected && !isLoading) {
      setIsLoading(true)
      socket.emit('startPlay')
    }
  }

  const handleEndVoting = () => {
    if (socket && connected) {
      socket.emit('endVoting')
    }
  }

  return (
    <div className="admin-control">
      <div className="admin-header">
        <h1>Admin Control Panel</h1>
        <div className="admin-status">
          <span className={`status-indicator ${connected ? 'connected' : 'disconnected'}`}>
            {connected ? '●' : '○'}
          </span>
          <span>{connected ? 'Connected' : 'Disconnected'}</span>
        </div>
      </div>

      <div className="admin-container">
        <div className="admin-panel">
          <h2>Play Controls</h2>
          
          <div className="admin-actions">
            <button
              onClick={handleStartPlay}
              disabled={!connected || playActive || isLoading}
              className="admin-button start-button"
            >
              {isLoading ? (
                <>
                  <span className="loading-spinner"></span>
                  Loading...
                </>
              ) : playActive ? (
                'Play Already Active'
              ) : (
                'Start New Play'
              )}
            </button>

            <button
              onClick={handleEndVoting}
              disabled={!connected || !playActive}
              className="admin-button end-voting-button"
            >
              End Voting Phase (Generate Script)
            </button>
          </div>

          <div className="qr-code-section">
            <h3>Audience QR Code</h3>
            <p className="qr-description">Scan this QR code to access the audience view</p>
            <div className="qr-code-container">
              <QRCodeSVG 
                value={audienceUrl}
                size={256}
                level="H"
                includeMargin={true}
              />
            </div>
            <div className="qr-url">
              <label>Audience URL:</label>
              <input 
                type="text" 
                value={audienceUrl} 
                readOnly 
                className="url-input"
                onClick={(e) => e.target.select()}
              />
              <button 
                className="copy-button"
                onClick={() => {
                  navigator.clipboard.writeText(audienceUrl)
                  alert('URL copied to clipboard!')
                }}
              >
                Copy URL
              </button>
            </div>
          </div>

          <div className="admin-info">
            <h3>Instructions:</h3>
            <ul>
              <li>Click "Start New Play" to begin the performance</li>
              <li>The opening scene (5 minutes) will play automatically</li>
              <li>After 5 minutes, plot options will appear for voting</li>
              <li>Use "End Voting Phase" to manually end voting and generate the script (or wait for automatic transition)</li>
              <li>The play will continue automatically every 5 minutes</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminControl

