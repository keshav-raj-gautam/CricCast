import { useMatch } from '../../context/MatchContext'
import { AdminCard } from './AdminUI'

function getStrikeRate(runs, balls) {
  if (!balls) return '0.0'
  return ((runs / balls) * 100).toFixed(1)
}

function getEconomy(runs, overs, balls) {
  const total = overs * 6 + balls
  if (!total) return '0.00'
  return ((runs / total) * 6).toFixed(2)
}

export default function LiveStatus() {
  const { state } = useMatch()
  if (!state || state.status === 'NOT_STARTED') return null

  const inn = state.innings[state.currentInnings]
  const battingTeam = state.teams[state.battingTeam]
  const bowlingTeam = state.teams[state.bowlingTeam]
  const striker = inn?.batsmen?.striker ? inn.players[inn.batsmen.striker] : null
  const nonStriker = inn?.batsmen?.nonStriker ? inn.players[inn.batsmen.nonStriker] : null
  const bowler = inn?.currentBowler ? inn.bowlers[inn.currentBowler] : null

  const statusColor = {
    INNINGS1: '#00C853',
    INNINGS2: '#00D4FF',
    COMPLETE: '#F5A623',
  }[state.status] || '#4a6a90'

  return (
    <div>
      {/* Live score mini */}
      <AdminCard title="LIVE SCORE" accent="#F5A623">
        <div style={{ textAlign: 'center' }}>
          <div style={{
            fontFamily: "'Barlow Condensed', sans-serif",
            fontSize: '48px',
            fontWeight: '900',
            color: '#fff',
            lineHeight: 1
          }}>
            {inn?.runs ?? 0}/{inn?.wickets ?? 0}
          </div>
          <div style={{ color: '#94aed4', fontSize: '14px', marginTop: '4px' }}>
            {inn?.overs ?? 0}.{inn?.balls ?? 0} / {state.totalOvers} OV
          </div>
          <div style={{ color: '#F5A623', fontSize: '14px', fontWeight: '700', marginTop: '4px' }}>
            CRR: {inn?.runRate ?? '0.00'}
          </div>
          <div style={{
            display: 'inline-block',
            marginTop: '8px',
            padding: '2px 10px',
            background: `${statusColor}22`,
            border: `1px solid ${statusColor}`,
            borderRadius: '4px',
            fontSize: '11px',
            fontWeight: '700',
            color: statusColor,
            letterSpacing: '1px'
          }}>
            {state.status.replace('_', ' ')} — {battingTeam?.name || battingTeam?.shortName} BATTING
          </div>
        </div>
      </AdminCard>

      {/* Batsmen */}
      <AdminCard title="AT THE CREASE" accent="#F5A623">
        <BatsmanEntry player={striker} name={inn?.batsmen?.striker} isStriker label="STRIKER" />
        <div style={{ height: '8px' }} />
        <BatsmanEntry player={nonStriker} name={inn?.batsmen?.nonStriker} isStriker={false} label="NON-STRIKER" />
      </AdminCard>

      {/* Bowler */}
      <AdminCard title="BOWLING" accent="#00D4FF">
        {bowler ? (
          <BowlerEntry player={bowler} name={inn?.currentBowler} />
        ) : (
          <div style={{ color: '#4a6a90', fontSize: '13px' }}>Awaiting bowler selection...</div>
        )}
      </AdminCard>

      {/* Extras */}
      <AdminCard title="EXTRAS" accent="#4a6a90">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
          {[
            ['Wide', inn?.extras?.wide ?? 0],
            ['No Ball', inn?.extras?.noBall ?? 0],
            ['Bye', inn?.extras?.bye ?? 0],
            ['Leg Bye', inn?.extras?.legBye ?? 0],
          ].map(([label, val]) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 8px', background: '#0a1220', borderRadius: '4px' }}>
              <span style={{ fontSize: '12px', color: '#4a6a90' }}>{label}</span>
              <span style={{ fontSize: '14px', fontWeight: '700', color: '#94aed4', fontFamily: "'Barlow Condensed', sans-serif" }}>{val}</span>
            </div>
          ))}
          <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'space-between', padding: '4px 8px', background: '#0d1a2a', borderRadius: '4px', borderTop: '1px solid #1a2d4a' }}>
            <span style={{ fontSize: '12px', fontWeight: '700', color: '#94aed4' }}>TOTAL</span>
            <span style={{ fontSize: '16px', fontWeight: '800', color: '#fff', fontFamily: "'Barlow Condensed', sans-serif" }}>{inn?.extras?.total ?? 0}</span>
          </div>
        </div>
      </AdminCard>

      {/* Recent balls */}
      <RecentBalls history={state.ballHistory} innings={state.currentInnings} />

      {/* 2nd innings target if applicable */}
      {state.currentInnings === 2 && (
        <AdminCard title="TARGET" accent="#00C853">
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '12px', color: '#4a6a90', marginBottom: '4px' }}>
              {bowlingTeam?.name} need
            </div>
            <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '40px', fontWeight: '900', color: '#00C853' }}>
              {(state.innings[1]?.runs ?? 0) + 1 - (inn?.runs ?? 0)}
            </div>
            <div style={{ fontSize: '12px', color: '#4a6a90' }}>
              runs from {((state.totalOvers - (inn?.overs ?? 0)) * 6 - (inn?.balls ?? 0))} balls
            </div>
            <div style={{ fontSize: '13px', color: '#F5A623', fontWeight: '600', marginTop: '4px' }}>
              Target: {(state.innings[1]?.runs ?? 0) + 1}
            </div>
          </div>
        </AdminCard>
      )}
    </div>
  )
}

function BatsmanEntry({ player, name, isStriker, label }) {
  if (!name) return (
    <div style={{ color: '#4a6a90', fontSize: '13px' }}>{label}: Not set</div>
  )
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {isStriker && <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#F5A623' }} />}
          <span style={{ fontSize: '11px', color: '#4a6a90', fontWeight: '600', letterSpacing: '1px' }}>{label}</span>
        </div>
        <div style={{ fontFamily: "'Barlow', sans-serif", fontWeight: '700', color: '#fff', fontSize: '14px', marginTop: '2px' }}>{name}</div>
      </div>
      <div style={{ textAlign: 'right' }}>
        <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '24px', fontWeight: '800', color: '#fff', lineHeight: 1 }}>
          {player?.runs ?? 0}
          <span style={{ fontSize: '14px', color: '#6b8ab5', fontWeight: '500', marginLeft: '2px' }}>({player?.balls ?? 0})</span>
        </div>
        <div style={{ fontSize: '11px', color: '#4a6a90' }}>
          SR {getStrikeRate(player?.runs, player?.balls)}
        </div>
      </div>
    </div>
  )
}

function BowlerEntry({ player, name }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div>
        <div style={{ fontSize: '11px', color: '#00D4FF', fontWeight: '600', letterSpacing: '1px' }}>CURRENT BOWLER</div>
        <div style={{ fontFamily: "'Barlow', sans-serif", fontWeight: '700', color: '#fff', fontSize: '14px', marginTop: '2px' }}>{name}</div>
      </div>
      <div style={{ textAlign: 'right' }}>
        <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '20px', fontWeight: '800', color: '#00D4FF', lineHeight: 1 }}>
          {player?.wickets ?? 0}/{player?.runs ?? 0}
        </div>
        <div style={{ fontSize: '11px', color: '#4a6a90' }}>
          {player?.overs ?? 0}.{player?.balls ?? 0} ov | ER {getEconomy(player?.runs, player?.overs, player?.balls)}
        </div>
      </div>
    </div>
  )
}

function RecentBalls({ history, innings }) {
  const recent = history
    .filter(b => b.innings === innings)
    .slice(-10)
    .reverse()

  if (recent.length === 0) return null

  const ballColor = (b) => {
    if (b.type === 'WICKET') return { bg: '#3b0a0a', color: '#E8192C', border: '#E8192C' }
    if (b.runs === 6) return { bg: '#2d1a4a', color: '#9f7aea', border: '#9f7aea' }
    if (b.runs === 4) return { bg: '#0a1a3b', color: '#F5A623', border: '#F5A623' }
    if (b.type === 'WIDE') return { bg: '#1a3a2a', color: '#00C853', border: '#00C853' }
    if (b.type === 'NO_BALL') return { bg: '#3a2a1a', color: '#F5A623', border: '#F5A623' }
    return { bg: '#0d1628', color: '#94aed4', border: '#2a4d7a' }
  }

  const ballLabel = (b) => {
    if (b.type === 'WICKET') return 'W'
    if (b.type === 'WIDE') return 'Wd'
    if (b.type === 'NO_BALL') return 'Nb'
    if (b.type === 'BYE') return `${b.runs}b`
    if (b.type === 'LEG_BYE') return `${b.runs}lb`
    return b.runs
  }

  return (
    <AdminCard title="RECENT BALLS" accent="#4a6a90">
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
        {recent.map((b, i) => {
          const c = ballColor(b)
          return (
            <div key={i} style={{
              width: '36px', height: '36px',
              background: c.bg,
              border: `1px solid ${c.border}`,
              borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: "'Barlow Condensed', sans-serif",
              fontSize: '14px', fontWeight: '800',
              color: c.color
            }}>
              {ballLabel(b)}
            </div>
          )
        })}
      </div>
    </AdminCard>
  )
}
