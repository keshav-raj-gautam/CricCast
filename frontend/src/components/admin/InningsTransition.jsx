import { useState } from 'react'
import { useMatch } from '../../context/MatchContext'
import { AdminCard, AdminInput, AdminBtn, SectionLabel } from './AdminUI'

export default function InningsTransition() {
  const { state, api } = useMatch()
  const [striker, setStriker] = useState('')
  const [nonStriker, setNonStriker] = useState('')
  const [bowler, setBowler] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const inn1 = state?.innings?.[1]
  const chasingTeam = state?.teams?.[state?.bowlingTeam]
  const target = (inn1?.runs ?? 0) + 1

  const handleStart = async () => {
    if (!striker.trim() || !nonStriker.trim() || !bowler.trim()) {
      setError('All three fields are required')
      return
    }
    setError('')
    setLoading(true)
    try {
      const res = await api('/api/innings/next', {
        striker: striker.trim(),
        nonStriker: nonStriker.trim(),
        bowler: bowler.trim()
      })
      if (!res.success) setError(res.error)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <AdminCard title="INNINGS BREAK" accent="#00D4FF">
        <div style={{ textAlign: 'center', padding: '8px 0 16px' }}>
          <div style={{ fontSize: '13px', color: '#4a6a90', marginBottom: '6px' }}>
            {chasingTeam?.name} need
          </div>
          <div style={{
            fontFamily: "'Barlow Condensed', sans-serif",
            fontSize: '56px',
            fontWeight: '900',
            color: '#00D4FF',
            lineHeight: 1
          }}>
            {target}
          </div>
          <div style={{ fontSize: '13px', color: '#4a6a90', marginTop: '4px' }}>
            runs to win from {state?.totalOvers} overs
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div>
              <SectionLabel color="#F5A623">Opening Striker</SectionLabel>
              <AdminInput
                value={striker}
                onChange={e => setStriker(e.target.value)}
                placeholder="Striker name"
              />
            </div>
            <div>
              <SectionLabel>Opening Non-Striker</SectionLabel>
              <AdminInput
                value={nonStriker}
                onChange={e => setNonStriker(e.target.value)}
                placeholder="Non-striker name"
              />
            </div>
          </div>
          <div>
            <SectionLabel color="#00D4FF">Opening Bowler</SectionLabel>
            <AdminInput
              value={bowler}
              onChange={e => setBowler(e.target.value)}
              placeholder="Bowler name"
            />
          </div>

          {error && (
            <div style={{ background: 'rgba(232,25,44,0.1)', border: '1px solid #E8192C', borderRadius: '6px', padding: '8px 12px', color: '#ff6b7a', fontSize: '13px' }}>
              {error}
            </div>
          )}

          <AdminBtn
            onClick={handleStart}
            disabled={loading}
            color="#00D4FF"
            textColor="#000"
            style={{ width: '100%', padding: '12px', fontSize: '16px', fontWeight: '800', letterSpacing: '2px' }}
          >
            {loading ? 'STARTING...' : '▶  START 2ND INNINGS'}
          </AdminBtn>
        </div>
      </AdminCard>
    </div>
  )
}
