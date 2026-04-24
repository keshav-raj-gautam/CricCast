import { useEffect } from 'react'
import { useMatch } from '../context/MatchContext'
import ScoreStrip from '../components/overlay/ScoreStrip'
import ScorecardOverlay from '../components/overlay/ScorecardOverlay'
import EventFlash from '../components/overlay/EventFlash'

export default function OverlayPage() {
  const { state } = useMatch()

  useEffect(() => {
    document.body.classList.add('overlay-mode')
    document.title = 'Cricket Overlay'
    return () => document.body.classList.remove('overlay-mode')
  }, [])

  if (!state) return null

  const isActive = state.status === 'INNINGS1' || state.status === 'INNINGS2'

  return (
    <div
      style={{
        width: '1920px',
        height: '1080px',
        position: 'relative',
        overflow: 'hidden',
        background: 'transparent',
        fontFamily: "'Barlow', sans-serif"
      }}
    >
      {/* Score Strip - always at bottom when match active */}
      {isActive && !state.showScorecard && <ScoreStrip state={state} />}

      {/* Full Scorecard Overlay */}
      {state.showScorecard && <ScorecardOverlay state={state} />}

      {/* Event flash animations */}
      {isActive && <EventFlash event={state.lastEvent} timestamp={state.lastEventTimestamp} />}
    </div>
  )
}
