import { useMatch } from '../context/MatchContext'
import MatchSetup from '../components/admin/MatchSetup'
import ScoringPanel from '../components/admin/ScoringPanel'
import LiveStatus from '../components/admin/LiveStatus'
import ConnectionStatus from '../components/admin/ConnectionStatus'

export default function AdminPage() {
  const { state, connected } = useMatch()

  const isNotStarted = !state || state.status === 'NOT_STARTED'

  return (
    <div style={{
      minHeight: '100vh',
      background: '#080e1c',
      color: '#fff',
      fontFamily: "'Barlow', sans-serif"
    }}>
      {/* Top bar */}
      <div style={{
        background: 'linear-gradient(135deg, #0A2F6B 0%, #0d3d8c 100%)',
        borderBottom: '2px solid #F5A623',
        padding: '0 24px',
        height: '52px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            background: '#F5A623',
            borderRadius: '4px',
            padding: '2px 10px',
            fontFamily: "'Barlow Condensed', sans-serif",
            fontSize: '18px',
            fontWeight: '900',
            color: '#0A2F6B',
            letterSpacing: '1px'
          }}>CRICKET</div>
          <span style={{
            fontFamily: "'Barlow Condensed', sans-serif",
            fontSize: '20px',
            fontWeight: '700',
            color: '#fff',
            letterSpacing: '2px'
          }}>BROADCAST SYSTEM — ADMIN CONSOLE</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <a
            href="/overlay"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              background: 'rgba(0,212,255,0.15)',
              border: '1px solid #00D4FF',
              color: '#00D4FF',
              padding: '5px 14px',
              borderRadius: '4px',
              textDecoration: 'none',
              fontSize: '12px',
              fontWeight: '700',
              letterSpacing: '1px',
              textTransform: 'uppercase'
            }}
          >
            Open Overlay ↗
          </a>
          <ConnectionStatus connected={connected} />
        </div>
      </div>

      <div style={{ padding: '20px 24px', display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
        {isNotStarted ? (
          <div style={{ width: '100%', maxWidth: '600px', margin: '0 auto' }}>
            <MatchSetup />
          </div>
        ) : (
          <>
            <div style={{ flex: 1, minWidth: 0 }}>
              <ScoringPanel />
            </div>
            <div style={{ width: '320px', flexShrink: 0 }}>
              <LiveStatus />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
