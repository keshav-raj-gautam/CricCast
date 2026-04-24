import { useState } from 'react'
import { useMatch } from '../../context/MatchContext'
import { AdminCard, AdminInput, AdminBtn } from './AdminUI'

export default function MatchSetup() {
  const { api } = useMatch()
  const [form, setForm] = useState({
    team1Name: '',
    team2Name: '',
    totalOvers: '20',
    battingTeam: 'team1'
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleStart = async () => {
    if (!form.team1Name.trim() || !form.team2Name.trim()) {
      setError('Both team names are required')
      return
    }
    setError('')
    setLoading(true)
    try {
      await api('/api/match/start', form)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AdminCard title="NEW MATCH SETUP" accent="#F5A623">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <Label>Team 1 Name</Label>
            <AdminInput
              value={form.team1Name}
              onChange={e => set('team1Name', e.target.value)}
              placeholder="e.g. Mumbai Indians"
            />
          </div>
          <div>
            <Label>Team 2 Name</Label>
            <AdminInput
              value={form.team2Name}
              onChange={e => set('team2Name', e.target.value)}
              placeholder="e.g. Chennai Super Kings"
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <Label>Total Overs</Label>
            <AdminInput
              type="number"
              value={form.totalOvers}
              onChange={e => set('totalOvers', e.target.value)}
              min="1" max="50"
            />
          </div>
          <div>
            <Label>Batting First</Label>
            <select
              value={form.battingTeam}
              onChange={e => set('battingTeam', e.target.value)}
              style={{
                width: '100%',
                background: '#0d1628',
                border: '1px solid #1e3a5f',
                borderRadius: '6px',
                color: '#fff',
                padding: '9px 12px',
                fontSize: '14px',
                fontFamily: "'Barlow', sans-serif",
                outline: 'none'
              }}
            >
              <option value="team1">{form.team1Name || 'Team 1'}</option>
              <option value="team2">{form.team2Name || 'Team 2'}</option>
            </select>
          </div>
        </div>

        {error && (
          <div style={{ background: 'rgba(232,25,44,0.1)', border: '1px solid #E8192C', borderRadius: '6px', padding: '8px 12px', color: '#ff6b7a', fontSize: '13px' }}>
            {error}
          </div>
        )}

        <AdminBtn
          onClick={handleStart}
          disabled={loading}
          color="#F5A623"
          textColor="#0A2F6B"
          style={{ width: '100%', padding: '12px', fontSize: '16px', fontWeight: '800', letterSpacing: '2px' }}
        >
          {loading ? 'STARTING...' : '▶  START MATCH'}
        </AdminBtn>
      </div>
    </AdminCard>
  )
}

function Label({ children }) {
  return (
    <div style={{ fontSize: '11px', fontWeight: '700', color: '#4a6a90', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '6px' }}>
      {children}
    </div>
  )
}
