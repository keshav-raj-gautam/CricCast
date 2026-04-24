import { useMatch } from '../../context/MatchContext'
import { AdminCard, AdminBtn } from './AdminUI'

export default function OverlayControls() {
  const { state, api } = useMatch()

  const toggleScorecard = () => {
    api('/api/overlay/scorecard', { show: !state?.showScorecard })
  }

  const toggleOverlay = () => {
    api('/api/overlay/toggle', { show: !state?.showOverlay })
  }

  return (
    <AdminCard title="OVERLAY CONTROLS" accent="#00D4FF">
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <AdminBtn
          onClick={toggleScorecard}
          color={state?.showScorecard ? '#0a2a3a' : '#0d1628'}
          style={{
            border: `1px solid ${state?.showScorecard ? '#00D4FF' : '#1e3a5f'}`,
            color: state?.showScorecard ? '#00D4FF' : '#6b8ab5'
          }}
        >
          {state?.showScorecard ? '📋 HIDE SCORECARD' : '📋 SHOW SCORECARD'}
        </AdminBtn>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '6px 12px',
          background: '#0a1220',
          border: '1px solid #1a2d4a',
          borderRadius: '6px',
          fontSize: '11px',
          color: '#4a6a90'
        }}>
          <span>OBS Browser Source: </span>
          <code style={{ color: '#00D4FF', fontSize: '11px' }}>
            {window.location.origin}/overlay
          </code>
        </div>
      </div>
    </AdminCard>
  )
}
