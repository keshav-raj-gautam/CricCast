import { useState } from 'react'
import { useMatch } from '../../context/MatchContext'
import { AdminCard, AdminInput, AdminBtn, SectionLabel } from './AdminUI'
import OverlayControls from './OverlayControls'
import InningsTransition from './InningsTransition'

const RUN_BUTTONS = [
  { label: '0', runs: 0, color: '#1a2d4a' },
  { label: '1', runs: 1, color: '#1a2d4a' },
  { label: '2', runs: 2, color: '#1a2d4a' },
  { label: '3', runs: 3, color: '#1a2d4a' },
  { label: '4', runs: 4, color: '#0A2F6B', accent: '#F5A623' },
  { label: '6', runs: 6, color: '#2d1a4a', accent: '#9f7aea' },
]

const WICKET_TYPES = [
  { label: 'Bowled', value: 'BOWLED' },
  { label: 'Caught', value: 'CAUGHT' },
  { label: 'LBW', value: 'LBW' },
  { label: 'Run Out', value: 'RUN_OUT' },
  { label: 'Stumped', value: 'STUMPED' },
  { label: 'Hit Wicket', value: 'HIT_WICKET' },
]

export default function ScoringPanel() {
  const { state, api } = useMatch()
  const [wicketMode, setWicketMode] = useState(false)
  const [wicketType, setWicketType] = useState('BOWLED')
  const [newBatsmanName, setNewBatsmanName] = useState('')
  const [outBatsmanName, setOutBatsmanName] = useState('')
  const [bowlerName, setBowlerName] = useState('')
  const [strikerName, setStrikerName] = useState('')
  const [nonStrikerName, setNonStrikerName] = useState('')
  const [openerMode, setOpenerMode] = useState(false)
  const [error, setError] = useState('')

  const inn = state?.innings?.[state.currentInnings]
  const needsOpeners = !inn?.batsmen?.striker && !inn?.batsmen?.nonStriker
  const needsBowler = !inn?.currentBowler

  const doApi = async (endpoint, body) => {
    setError('')
    try {
      const res = await api(endpoint, body)
      if (!res.success) setError(res.error || 'Error')
    } catch (e) {
      setError(e.message)
    }
  }

  const handleRun = (runs) => {
    if (wicketMode) return
    doApi('/api/ball', { type: 'NORMAL', runs })
  }

  const handleExtra = (type, runs = 0) => {
    doApi('/api/ball', { type, runs })
  }

  const handleWicket = async () => {
    if (!wicketMode) { setWicketMode(true); return }
    if (!newBatsmanName.trim()) { setError('Enter incoming batsman name'); return }
    await doApi('/api/ball', {
      type: 'WICKET',
      runs: 0,
      wicketType,
      outBatsmanName: outBatsmanName || inn?.batsmen?.striker,
      newBatsmanName: newBatsmanName.trim()
    })
    setWicketMode(false)
    setNewBatsmanName('')
    setOutBatsmanName('')
  }

  const handleSetOpeners = async () => {
    if (!strikerName.trim() || !nonStrikerName.trim()) { setError('Both names required'); return }
    await doApi('/api/openers', { striker: strikerName.trim(), nonStriker: nonStrikerName.trim() })
    setStrikerName('')
    setNonStrikerName('')
    setOpenerMode(false)
  }

  const handleSetBowler = async () => {
    if (!bowlerName.trim()) { setError('Bowler name required'); return }
    await doApi('/api/bowler', { name: bowlerName.trim() })
    setBowlerName('')
  }

  if (state?.status === 'INNINGS2' && state?.currentInnings === 1) {
    return <InningsTransition />
  }

  return (
    <div>
      {/* Setup prompts */}
      {(needsOpeners || openerMode) && (
        <AdminCard title="SET OPENERS" accent="#F5A623">
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: '140px' }}>
              <SectionLabel color="#F5A623">Striker (facing)</SectionLabel>
              <AdminInput
                value={strikerName}
                onChange={e => setStrikerName(e.target.value)}
                placeholder="Striker name"
              />
            </div>
            <div style={{ flex: 1, minWidth: '140px' }}>
              <SectionLabel>Non-Striker</SectionLabel>
              <AdminInput
                value={nonStrikerName}
                onChange={e => setNonStrikerName(e.target.value)}
                placeholder="Non-striker name"
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <AdminBtn onClick={handleSetOpeners} color="#F5A623" textColor="#0A2F6B">
                CONFIRM
              </AdminBtn>
            </div>
          </div>
        </AdminCard>
      )}

      {needsBowler && !needsOpeners && (
        <AdminCard title="SELECT BOWLER" accent="#00D4FF">
          <div style={{ display: 'flex', gap: '10px' }}>
            <div style={{ flex: 1 }}>
              <AdminInput
                value={bowlerName}
                onChange={e => setBowlerName(e.target.value)}
                placeholder="Bowler name"
                onKeyDown={e => e.key === 'Enter' && handleSetBowler()}
              />
            </div>
            <AdminBtn onClick={handleSetBowler} color="#00D4FF" textColor="#000">
              SET BOWLER
            </AdminBtn>
          </div>
        </AdminCard>
      )}

      {/* Ball Input */}
      {!needsOpeners && !needsBowler && (
        <>
          {/* Runs */}
          <AdminCard title="BALL INPUT — RUNS">
            <div style={{ display: 'flex', gap: '10px', marginBottom: '10px', flexWrap: 'wrap' }}>
              {RUN_BUTTONS.map(btn => (
                <button
                  key={btn.label}
                  onClick={() => handleRun(btn.runs)}
                  disabled={wicketMode}
                  style={{
                    background: btn.accent
                      ? `linear-gradient(135deg, ${btn.color}, ${btn.color}dd)`
                      : btn.color,
                    border: btn.accent ? `2px solid ${btn.accent}` : '2px solid #2a3d5a',
                    borderRadius: '8px',
                    color: btn.accent || '#fff',
                    fontFamily: "'Barlow Condensed', sans-serif",
                    fontSize: '36px',
                    fontWeight: '900',
                    width: '80px',
                    height: '80px',
                    cursor: wicketMode ? 'not-allowed' : 'pointer',
                    opacity: wicketMode ? 0.4 : 1,
                    transition: 'all 0.1s',
                    textShadow: btn.accent ? `0 0 20px ${btn.accent}` : 'none',
                    boxShadow: btn.accent ? `0 0 10px ${btn.accent}33` : 'none',
                  }}
                  onMouseEnter={e => { if (!wicketMode) e.currentTarget.style.transform = 'scale(1.08)' }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)' }}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </AdminCard>

          {/* Extras */}
          <AdminCard title="EXTRAS">
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {[
                { label: 'WIDE', type: 'WIDE', color: '#1a3a2a', border: '#00C853' },
                { label: 'NO BALL', type: 'NO_BALL', color: '#3a2a1a', border: '#F5A623' },
                { label: 'BYE', type: 'BYE', color: '#1a2a3a', border: '#00D4FF' },
                { label: 'LEG BYE', type: 'LEG_BYE', color: '#1a2a3a', border: '#00D4FF' },
              ].map(ex => (
                <button
                  key={ex.type}
                  onClick={() => handleExtra(ex.type)}
                  disabled={wicketMode}
                  style={{
                    background: ex.color,
                    border: `2px solid ${ex.border}`,
                    borderRadius: '6px',
                    color: ex.border,
                    fontFamily: "'Barlow Condensed', sans-serif",
                    fontSize: '15px',
                    fontWeight: '800',
                    padding: '10px 18px',
                    cursor: wicketMode ? 'not-allowed' : 'pointer',
                    opacity: wicketMode ? 0.4 : 1,
                    letterSpacing: '1px',
                    transition: 'all 0.1s'
                  }}
                  onMouseEnter={e => { if (!wicketMode) e.currentTarget.style.filter = 'brightness(1.2)' }}
                  onMouseLeave={e => { e.currentTarget.style.filter = 'brightness(1)' }}
                >
                  {ex.label}
                </button>
              ))}
            </div>
          </AdminCard>

          {/* Wicket */}
          <AdminCard title="WICKET" accent="#E8192C">
            {!wicketMode ? (
              <AdminBtn
                onClick={() => setWicketMode(true)}
                color="#3b0a0a"
                style={{ border: '2px solid #E8192C', color: '#E8192C', width: '100%', padding: '12px', fontSize: '18px', letterSpacing: '3px' }}
              >
                🏏  WICKET
              </AdminBtn>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {WICKET_TYPES.map(wt => (
                    <button
                      key={wt.value}
                      onClick={() => setWicketType(wt.value)}
                      style={{
                        background: wicketType === wt.value ? '#E8192C' : '#2a1a1a',
                        border: `1px solid ${wicketType === wt.value ? '#E8192C' : '#4a2a2a'}`,
                        borderRadius: '5px',
                        color: '#fff',
                        fontFamily: "'Barlow Condensed', sans-serif",
                        fontSize: '13px',
                        fontWeight: '700',
                        padding: '6px 12px',
                        cursor: 'pointer',
                        letterSpacing: '0.5px'
                      }}
                    >
                      {wt.label}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <div>
                    <SectionLabel color="#E8192C">Out Batsman (leave blank for striker)</SectionLabel>
                    <AdminInput
                      value={outBatsmanName}
                      onChange={e => setOutBatsmanName(e.target.value)}
                      placeholder={`${inn?.batsmen?.striker || 'Striker'} (striker)`}
                    />
                  </div>
                  <div>
                    <SectionLabel color="#E8192C">Incoming Batsman *</SectionLabel>
                    <AdminInput
                      value={newBatsmanName}
                      onChange={e => setNewBatsmanName(e.target.value)}
                      placeholder="New batsman name"
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <AdminBtn
                    onClick={handleWicket}
                    color="#E8192C"
                    style={{ flex: 1, padding: '10px', fontSize: '15px', letterSpacing: '2px' }}
                  >
                    CONFIRM WICKET
                  </AdminBtn>
                  <AdminBtn
                    onClick={() => { setWicketMode(false); setNewBatsmanName(''); setOutBatsmanName('') }}
                    color="#1a2a3a"
                  >
                    CANCEL
                  </AdminBtn>
                </div>
              </div>
            )}
          </AdminCard>
        </>
      )}

      {/* Match Controls */}
      <AdminCard title="MATCH CONTROLS" accent="#4a6a90">
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <AdminBtn onClick={() => doApi('/api/strike/swap')} color="#1a2d4a" style={{ border: '1px solid #2a4d7a' }}>
            ⇄ SWAP STRIKE
          </AdminBtn>
          <AdminBtn onClick={() => doApi('/api/ball/undo')} color="#2a1a0a" style={{ border: '1px solid #5a3a1a', color: '#F5A623' }}>
            ↩ UNDO BALL
          </AdminBtn>
          <AdminBtn
            onClick={() => {
              setBowlerName('')
              doApi('/api/bowler', { name: '' })
            }}
            color="#1a2d4a"
            style={{ border: '1px solid #2a4d7a' }}
          >
            CHANGE BOWLER
          </AdminBtn>
          <AdminBtn onClick={() => setOpenerMode(true)} color="#1a2d4a" style={{ border: '1px solid #2a4d7a' }}>
            EDIT BATSMEN
          </AdminBtn>
        </div>
      </AdminCard>

      {/* Innings & Match Controls */}
      <AdminCard title="INNINGS / MATCH" accent="#4a6a90">
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {state?.status === 'INNINGS1' && (
            <AdminBtn
              onClick={() => {
                if (window.confirm('Start 2nd Innings? This cannot be undone.')) {
                  setStrikerName('')
                  setNonStrikerName('')
                  setBowlerName('')
                  // Force innings transition UI
                  doApi('/api/innings/next', {
                    striker: 'Opener 1',
                    nonStriker: 'Opener 2',
                    bowler: 'Bowler 1'
                  })
                }
              }}
              color="#0a2a3a"
              style={{ border: '1px solid #00D4FF', color: '#00D4FF' }}
            >
              START 2ND INNINGS
            </AdminBtn>
          )}
          <AdminBtn
            onClick={() => { if (window.confirm('End match?')) doApi('/api/match/end') }}
            color="#1a2a1a"
            style={{ border: '1px solid #00C853', color: '#00C853' }}
          >
            END MATCH
          </AdminBtn>
          <AdminBtn
            onClick={() => { if (window.confirm('Reset entire match? All data will be lost.')) doApi('/api/match/reset') }}
            color="#2a1a1a"
            style={{ border: '1px solid #E8192C', color: '#E8192C' }}
          >
            RESET MATCH
          </AdminBtn>
        </div>
      </AdminCard>

      <OverlayControls />

      {error && (
        <div style={{
          background: 'rgba(232,25,44,0.1)',
          border: '1px solid #E8192C',
          borderRadius: '6px',
          padding: '8px 12px',
          color: '#ff6b7a',
          fontSize: '13px',
          marginBottom: '12px'
        }}>
          ⚠ {error}
        </div>
      )}
    </div>
  )
}
