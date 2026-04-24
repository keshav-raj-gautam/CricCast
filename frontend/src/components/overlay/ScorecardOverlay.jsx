import { motion } from 'framer-motion'

function getStrikeRate(runs, balls) {
  if (!balls) return '-'
  return ((runs / balls) * 100).toFixed(1)
}

function getEconomy(runs, overs, balls) {
  const total = overs * 6 + balls
  if (!total) return '-'
  return ((runs / total) * 6).toFixed(2)
}

function getBowlerOvers(overs, balls) {
  return `${overs}.${balls}`
}

export default function ScorecardOverlay({ state }) {
  const inn = state.innings[state.currentInnings]
  const battingTeam = state.teams[state.battingTeam]

  const batsmen = Object.values(inn.players || {})
  const bowlers = Object.values(inn.bowlers || {})

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3 }}
      style={{
        position: 'absolute',
        top: '60px',
        left: '80px',
        width: '820px',
        background: 'linear-gradient(180deg, rgba(6,14,40,0.97) 0%, rgba(4,10,28,0.99) 100%)',
        border: '1px solid rgba(245,166,35,0.3)',
        borderTop: '3px solid #F5A623',
        borderRadius: '8px',
        overflow: 'hidden',
        boxShadow: '0 20px 60px rgba(0,0,0,0.8)'
      }}
    >
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #0A2F6B, #0d3d8c)',
        padding: '12px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            background: '#F5A623',
            borderRadius: '4px',
            padding: '3px 10px',
            fontFamily: "'Barlow Condensed', sans-serif",
            fontSize: '20px',
            fontWeight: '900',
            color: '#0A2F6B',
          }}>
            {battingTeam?.shortName}
          </div>
          <span style={{
            fontFamily: "'Barlow Condensed', sans-serif",
            fontSize: '26px',
            fontWeight: '700',
            color: '#fff'
          }}>
            {inn.runs}/{inn.wickets}
          </span>
          <span style={{ color: '#94aed4', fontSize: '14px' }}>
            ({inn.overs}.{inn.balls} ov)
          </span>
        </div>
        <div style={{
          fontFamily: "'Barlow Condensed', sans-serif",
          fontSize: '18px',
          fontWeight: '700',
          color: '#F5A623'
        }}>
          INNINGS {state.currentInnings} — SCORECARD
        </div>
      </div>

      {/* Batting section */}
      <div style={{ padding: '12px 20px 0' }}>
        <TableHeader cols={['BATTER', 'R', 'B', '4s', '6s', 'SR']} widths={['auto', '50px', '50px', '40px', '40px', '70px']} />
        {batsmen.map((b) => (
          <BatsmanRow key={b.name} b={b} isStriker={inn.batsmen.striker === b.name} />
        ))}
      </div>

      {/* Extras + Total */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        padding: '8px 20px',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        marginTop: '6px'
      }}>
        <span style={{ fontSize: '12px', color: '#6b8ab5' }}>
          Extras: {inn.extras.total}
          {' '}(W {inn.extras.wide}, NB {inn.extras.noBall}, B {inn.extras.bye}, LB {inn.extras.legBye})
        </span>
        <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '16px', fontWeight: '700', color: '#F5A623' }}>
          TOTAL {inn.runs}/{inn.wickets}
        </span>
      </div>

      {/* Divider */}
      <div style={{ height: '1px', background: 'rgba(0,212,255,0.2)', margin: '4px 0' }} />

      {/* Bowling section */}
      <div style={{ padding: '0 20px 12px' }}>
        <TableHeader cols={['BOWLER', 'O', 'R', 'W', 'ECON']} widths={['auto', '50px', '50px', '40px', '70px']} color="#00D4FF" />
        {bowlers.map((bw) => (
          <BowlerRow key={bw.name} bw={bw} isCurrent={inn.currentBowler === bw.name} />
        ))}
      </div>
    </motion.div>
  )
}

function TableHeader({ cols, widths, color = '#F5A623' }) {
  return (
    <div style={{
      display: 'flex',
      padding: '6px 0',
      borderBottom: `1px solid rgba(255,255,255,0.08)`
    }}>
      {cols.map((c, i) => (
        <div key={c} style={{
          flex: widths[i] === 'auto' ? 1 : 'none',
          width: widths[i] !== 'auto' ? widths[i] : undefined,
          textAlign: i === 0 ? 'left' : 'right',
          fontSize: '10px',
          fontWeight: '700',
          color: color,
          letterSpacing: '1px',
          textTransform: 'uppercase'
        }}>{c}</div>
      ))}
    </div>
  )
}

function BatsmanRow({ b, isStriker }) {
  return (
    <div style={{
      display: 'flex',
      padding: '5px 0',
      borderBottom: '1px solid rgba(255,255,255,0.04)',
      alignItems: 'center'
    }}>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '6px' }}>
        {isStriker && <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#F5A623', flexShrink: 0 }} />}
        <span style={{
          fontFamily: "'Barlow', sans-serif",
          fontSize: '13px',
          fontWeight: isStriker ? '700' : '400',
          color: isStriker ? '#fff' : b.isOut ? '#6b8ab5' : '#c8d8ea'
        }}>
          {b.name}
          {b.isOut && <span style={{ fontSize: '10px', color: '#6b8ab5', marginLeft: '4px' }}>({b.howOut})</span>}
          {!b.isOut && !isStriker && <span style={{ fontSize: '10px', color: '#4a6a90', marginLeft: '4px' }}>not out</span>}
        </span>
      </div>
      {[
        b.runs, b.balls, b.fours, b.sixes,
        getStrikeRate(b.runs, b.balls)
      ].map((v, i) => (
        <div key={i} style={{
          width: ['50px', '50px', '40px', '40px', '70px'][i],
          textAlign: 'right',
          fontFamily: "'Barlow Condensed', sans-serif",
          fontSize: i === 0 ? '16px' : '13px',
          fontWeight: i === 0 ? '700' : '500',
          color: i === 0 ? '#fff' : '#8aadce'
        }}>{v}</div>
      ))}
    </div>
  )
}

function BowlerRow({ bw, isCurrent }) {
  return (
    <div style={{
      display: 'flex',
      padding: '5px 0',
      borderBottom: '1px solid rgba(255,255,255,0.04)',
      alignItems: 'center'
    }}>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '6px' }}>
        {isCurrent && <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#00D4FF', flexShrink: 0 }} />}
        <span style={{
          fontFamily: "'Barlow', sans-serif",
          fontSize: '13px',
          fontWeight: isCurrent ? '700' : '400',
          color: isCurrent ? '#fff' : '#c8d8ea'
        }}>
          {bw.name}
        </span>
      </div>
      {[
        getBowlerOvers(bw.overs, bw.balls),
        bw.runs,
        bw.wickets,
        getEconomy(bw.runs, bw.overs, bw.balls)
      ].map((v, i) => (
        <div key={i} style={{
          width: ['50px', '50px', '40px', '70px'][i],
          textAlign: 'right',
          fontFamily: "'Barlow Condensed', sans-serif",
          fontSize: i === 2 ? '16px' : '13px',
          fontWeight: i === 2 ? '700' : '500',
          color: i === 2 ? '#00D4FF' : '#8aadce'
        }}>{v}</div>
      ))}
    </div>
  )
}
