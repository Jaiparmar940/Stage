/**
 * Play State Management
 * Manages the current state of the play: segments, votes, lines, timer
 */

class PlayState {
  constructor() {
    this.reset();
  }

  reset() {
    this.isActive = false;
    this.currentSegment = 0; // 0 = opening, 1+ = subsequent segments
    this.plotOptions = []; // Current plot options for voting
    this.votes = {}; // Map of plot option index to vote count
    this.userVotes = new Set(); // Track which users have voted (by session ID)
    this.userLines = []; // Array of user-submitted lines
    this.userLineSubmitters = new Set(); // Track which users have submitted lines
    this.currentScript = ''; // Current script being performed
    this.plotHistory = []; // History of plot summaries
    this.segmentStartTime = null; // When current segment started
    this.segmentTimer = null; // Timer reference
    this.votingTimer = null; // Timer for voting phase
    this.votingStartTime = null; // When voting phase started
    this.isVotingPhase = false; // Whether we're in voting phase
    this.openingScript = ''; // Pre-determined opening script
  }

  /**
   * Start a new play
   */
  async startPlay(openingScript) {
    this.reset();
    this.isActive = true;
    this.currentSegment = 0;
    this.openingScript = openingScript;
    this.currentScript = openingScript;
    this.plotHistory.push('Opening scene');
    this.segmentStartTime = Date.now();
    
    // Start timer for opening segment (5 minutes)
    this.startSegmentTimer();
  }

  /**
   * Start the timer for the current segment
   */
  startSegmentTimer() {
    if (this.segmentTimer) {
      clearTimeout(this.segmentTimer);
    }

    const SEGMENT_DURATION = 5 * 60 * 1000; // 5 minutes in milliseconds

    this.segmentTimer = setTimeout(() => {
      this.onSegmentEnd();
    }, SEGMENT_DURATION);

    this.segmentStartTime = Date.now();
  }

  /**
   * Get time remaining in current segment (in seconds)
   */
  getTimeRemaining() {
    if (this.isVotingPhase && this.votingStartTime) {
      const elapsed = Date.now() - this.votingStartTime;
      const VOTING_DURATION = 2 * 60 * 1000; // 2 minutes for voting
      const remaining = Math.max(0, VOTING_DURATION - elapsed);
      return Math.floor(remaining / 1000);
    }
    if (!this.segmentStartTime) return 0;
    const elapsed = Date.now() - this.segmentStartTime;
    const SEGMENT_DURATION = 5 * 60 * 1000;
    const remaining = Math.max(0, SEGMENT_DURATION - elapsed);
    return Math.floor(remaining / 1000);
  }

  /**
   * Start the voting phase timer
   */
  startVotingTimer() {
    if (this.votingTimer) {
      clearTimeout(this.votingTimer);
    }

    const VOTING_DURATION = 2 * 60 * 1000; // 2 minutes for voting

    this.votingTimer = setTimeout(() => {
      this.onVotingEnd();
    }, VOTING_DURATION);

    this.votingStartTime = Date.now();
    this.isVotingPhase = true;
  }

  /**
   * Handle voting end - will be overridden by server
   */
  onVotingEnd() {
    // This will be set by the server to handle voting phase end
    console.log('Voting ended, but handler not set');
  }

  /**
   * Set the handler for voting end
   */
  setVotingEndHandler(handler) {
    this.onVotingEnd = handler;
  }

  /**
   * Handle segment end - will be overridden by server
   */
  onSegmentEnd() {
    // This will be set by the server to handle segment transitions
    console.log('Segment ended, but handler not set');
  }

  /**
   * Set the handler for segment end
   */
  setSegmentEndHandler(handler) {
    this.onSegmentEnd = handler;
  }

  /**
   * Submit a vote for a plot option
   * @param {string} sessionId - User session ID
   * @param {number} optionIndex - Index of the plot option
   * @returns {boolean} Success status
   */
  submitVote(sessionId, optionIndex) {
    if (!this.isActive) return false;
    if (optionIndex < 0 || optionIndex >= this.plotOptions.length) return false;
    if (this.userVotes.has(sessionId)) return false; // User already voted

    this.userVotes.add(sessionId);
    this.votes[optionIndex] = (this.votes[optionIndex] || 0) + 1;
    return true;
  }

  /**
   * Submit a line from a user
   * @param {string} sessionId - User session ID
   * @param {string} line - The line to submit
   * @returns {boolean} Success status
   */
  submitLine(sessionId, line) {
    if (!this.isActive) return false;
    if (!line || line.trim().length === 0) return false;
    if (this.userLineSubmitters.has(sessionId)) return false; // User already submitted a line

    this.userLineSubmitters.add(sessionId);
    this.userLines.push(line.trim());
    return true;
  }

  /**
   * Get the winning plot option index
   * @returns {number} Index of winning option, or -1 if no votes
   */
  getWinningOption() {
    let maxVotes = 0;
    let winningIndex = -1;

    for (const [index, count] of Object.entries(this.votes)) {
      if (count > maxVotes) {
        maxVotes = count;
        winningIndex = parseInt(index);
      }
    }

    return winningIndex;
  }

  /**
   * Get current state for broadcasting to clients
   */
  getState() {
    return {
      isActive: this.isActive,
      currentSegment: this.currentSegment,
      plotOptions: this.plotOptions,
      votes: this.votes,
      currentScript: this.currentScript,
      timeRemaining: this.getTimeRemaining(),
      hasVoted: false, // Will be set per user
      hasSubmittedLine: false, // Will be set per user
    };
  }

  /**
   * Get user-specific state
   * @param {string} sessionId - User session ID
   */
  getUserState(sessionId) {
    const baseState = this.getState();
    return {
      ...baseState,
      hasVoted: this.userVotes.has(sessionId),
      hasSubmittedLine: this.userLineSubmitters.has(sessionId),
    };
  }

  /**
   * Prepare for next segment - reset votes and options
   */
  prepareNextSegment() {
    this.currentSegment++;
    this.plotOptions = [];
    this.votes = {};
    this.userVotes.clear();
    this.userLines = [];
    // Note: userLineSubmitters is NOT cleared - users can only submit once per play
  }
}

// Singleton instance
const playState = new PlayState();

export default playState;

