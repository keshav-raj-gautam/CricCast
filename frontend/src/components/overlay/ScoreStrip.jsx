import { motion, AnimatePresence } from 'framer-motion'

function getOversDisplay(overs, balls) {
  return `${overs}.${balls}`
}

function getStrikeRate(runs, balls) {
  if (!balls) return '0.00'
  return ((runs / balls) * 100).toFixed(1)
}

function getEconomy(runs, overs, balls) {
  const total = overs * 6 + balls
  if (!total) return '0.00'
  return ((runs / total) * 6).toFixed(2)
}

export default function ScoreStrip({ state }) {
  const inn = state.innings[state.currentInnings]
  if (!inn) return null

  const battingTeam = state.teams[state.battingTeam]
  const bowlingTeam = state.teams[state.bowlingTeam]

  const striker = inn.batsmen.striker ? inn.players[inn.batsmen.striker] : null
  const nonStriker = inn.batsmen.nonStriker ? inn.players[inn.batsmen.nonStriker] : null
  const bowler = inn.currentBowler ? inn.bowlers[inn.currentBowler] : null

  const oversDisplay = getOversDisplay(inn.overs, inn.balls)
  const totalOvers = state.totalOvers

  return (
    <motion.div
      initial={{ y: 120, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 120, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 35 }}
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '88px',
        display: 'flex',
        fontFamily: "'Barlow', sans-serif",
      }}
    >
      {/* ── TEAM SCORE BLOCK ── */}
      <div style={{
        background: 'linear-gradient(135deg, #0A2F6B 0%, #0d3d8c 100%)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 28px',
        gap: '16px',
        minWidth: '340px',
        position: 'relative',
        clipPath: 'polygon(0 0, calc(100% - 20px) 0, 100% 50%, calc(100% - 20px) 100%, 0 100%)',
        borderTop: '3px solid #F5A623'
      }}>
        {/* Team short name badge */}
        <div style={{
          background: 'linear-gradient(135deg, #F5A623, #f0930a)',
          borderRadius: '4px',
          padding: '4px 10px',
          fontFamily: "'Barlow Condensed', sans-serif",
          fontSize: '28px',
          fontWeight: '900',
          color: '#0A2F6B',
          letterSpacing: '1px',
          lineHeight: 1,
          flexShrink: 0
        }}>
          {battingTeam?.shortName || 'TEAM'}
        </div>

        {/* Score */}
        <div style={{ lineHeight: 1 }}>
          <div style={{
            fontFamily: "'Barlow Condensed', sans-serif",
            fontSize: '46px',
            fontWeight: '800',
            color: '#ffffff',
            letterSpacing: '-1px',
            lineHeight: 1
          }}>
            {inn.runs}/{inn.wickets}
          </div>
          <div style={{
            fontFamily: "'Barlow', sans-serif",
            fontSize: '14px',
            fontWeight: '500',
            color: '#94aed4',
            marginTop: '2px'
          }}>
            {oversDisplay} / {totalOvers} OV
          </div>
        </div>

        {/* Run rate */}
        <div style={{
          marginLeft: '8px',
          borderLeft: '1px solid rgba(255,255,255,0.15)',
          paddingLeft: '14px'
        }}>
          <div style={{ fontSize: '10px', color: '#94aed4', fontWeight: '600', letterSpacing: '1px', textTransform: 'uppercase' }}>CRR</div>
          <div style={{
            fontFamily: "'Barlow Condensed', sans-serif",
            fontSize: '24px',
            fontWeight: '700',
            color: '#F5A623'
          }}>
            {inn.runRate}
          </div>
        </div>
      </div>

      {/* ── BATSMEN BLOCK ── */}
      <div style={{
        background: 'linear-gradient(180deg, rgba(8,18,45,0.97) 0%, rgba(6,14,35,0.98) 100%)',
        borderTop: '3px solid #F5A623',
        display: 'flex',
        alignItems: 'center',
        padding: '0 24px',
        gap: '0',
        flex: 1,
        borderRight: '1px solid rgba(255,255,255,0.06)'
      }}>
        <BatsmanRow player={striker} name={inn.batsmen.striker} isStriker={true} />
        <div style={{ width: '1px', height: '50px', background: 'rgba(255,255,255,0.08)', margin: '0 20px' }} />
        <BatsmanRow player={nonStriker} name={inn.batsmen.nonStriker} isStriker={false} />
      </div>

      {/* ── BOWLER BLOCK ── */}
      <div style={{
        background: 'linear-gradient(180deg, rgba(8,18,45,0.97) 0%, rgba(6,14,35,0.98) 100%)',
        borderTop: '3px solid #00D4FF',
        display: 'flex',
        alignItems: 'center',
        padding: '0 28px',
        minWidth: '280px',
        clipPath: 'polygon(20px 0, 100% 0, 100% 100%, 20px 100%, 0 50%)',
        paddingLeft: '44px'
      }}>
        <BowlerRow player={bowler} name={inn.currentBowler} />
      </div>
    </motion.div>
  )
}

function BatsmanRow({ player, name, isStriker }) {
  if (!name) return <div style={{ width: '160px' }} />

  const runs = player?.runs ?? 0
  const balls = player?.balls ?? 0
  const sr = getStrikeRate(runs, balls)

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: '170px' }}>
      {isStriker && (
        <div style={{
          width: '8px', height: '8px', borderRadius: '50%',
          background: '#F5A623',
          boxShadow: '0 0 8px #F5A623',
          flexShrink: 0
        }} />
      )}
      <div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
          <span style={{
            fontFamily: "'Barlow Condensed', sans-serif",
            fontSize: '17px',
            fontWeight: '700',
            color: isStriker ? '#ffffff' : '#b0c4de',
            letterSpacing: '0.5px',
            textTransform: 'uppercase'
          }}>
            {name.split(' ').pop()}
          </span>
          {isStriker && (
            <span style={{
              fontSize: '10px',
              color: '#F5A623',
              fontWeight: '700',
              letterSpacing: '1px'
            }}>★</span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', marginTop: '1px' }}>
          <span style={{
            fontFamily: "'Barlow Condensed', sans-serif",
            fontSize: '28px',
            fontWeight: '800',
            color: isStriker ? '#ffffff' : '#c8d8ea',
            lineHeight: 1
          }}>{runs}</span>
          <span style={{
            fontSize: '13px',
            color: '#6b8ab5',
            fontWeight: '500'
          }}>({balls})</span>
          <span style={{
            fontSize: '11px',
            color: '#4a6a90',
            marginLeft: '2px'
          }}>SR {sr}</span>
        </div>
      </div>
    </div>
  )
}

function BowlerRow({ player, name }) {
  if (!name) return (
    <div style={{ color: '#4a6a90', fontSize: '13px' }}>No Bowler Selected</div>
  )

  const overs = player?.overs ?? 0
  const balls = player?.balls ?? 0
  const runs = player?.runs ?? 0
  const wickets = player?.wickets ?? 0
  const economy = getEconomy(runs, overs, balls)

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <div style={{
          width: '6px', height: '6px', borderRadius: '50%',
          background: '#00D4FF',
          boxShadow: '0 0 6px #00D4FF',
          flexShrink: 0
        }} />
        <span style={{
          fontFamily: "'Barlow Condensed', sans-serif",
          fontSize: '16px',
          fontWeight: '700',
          color: '#c8e8f0',
          letterSpacing: '0.5px',
          textTransform: 'uppercase'
        }}>
          {name.split(' ').pop()}
        </span>
        <span style={{ fontSize: '10px', color: '#00D4FF', fontWeight: '700', letterSpacing: '1px' }}>
          BOWL
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginTop: '2px' }}>
        <span style={{
          fontFamily: "'Barlow Condensed', sans-serif",
          fontSize: '26px',
          fontWeight: '800',
          color: '#ffffff',
          lineHeight: 1
        }}>{wickets}/{runs}</span>
        <span style={{ fontSize: '13px', color: '#6b8ab5', fontWeight: '500' }}>
          ({overs}.{balls})
        </span>
        <span style={{ fontSize: '11px', color: '#4a6a90', marginLeft: '2px' }}>
          ER {economy}
        </span>
      </div>
    </div>
  )
}
