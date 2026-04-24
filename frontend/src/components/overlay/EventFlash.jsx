import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect, useRef } from 'react'

const EVENT_CONFIG = {
  FOUR: {
    label: '4',
    sublabel: 'FOUR!',
    bg: 'linear-gradient(135deg, #0A2F6B 0%, #1a4fa8 50%, #0A2F6B 100%)',
    accent: '#F5A623',
    glow: '0 0 60px rgba(245,166,35,0.8)',
    border: '#F5A623',
  },
  SIX: {
    label: '6',
    sublabel: 'SIX!',
    bg: 'linear-gradient(135deg, #1a0a3b 0%, #3d1f80 50%, #1a0a3b 100%)',
    accent: '#9f7aea',
    glow: '0 0 80px rgba(159,122,234,0.9)',
    border: '#9f7aea',
  },
  WICKET: {
    label: '🏏',
    sublabel: 'WICKET!',
    bg: 'linear-gradient(135deg, #3b0a0a 0%, #8b1a1a 50%, #3b0a0a 100%)',
    accent: '#E8192C',
    glow: '0 0 60px rgba(232,25,44,0.8)',
    border: '#E8192C',
  }
}

export default function EventFlash({ event, timestamp }) {
  const [visible, setVisible] = useState(false)
  const [currentEvent, setCurrentEvent] = useState(null)
  const lastTimestamp = useRef(null)

  useEffect(() => {
    if (!event || !timestamp) return
    if (timestamp === lastTimestamp.current) return

    lastTimestamp.current = timestamp
    setCurrentEvent(event)
    setVisible(true)

    const timer = setTimeout(() => setVisible(false), 2800)
    return () => clearTimeout(timer)
  }, [event, timestamp])

  const config = currentEvent ? EVENT_CONFIG[currentEvent] : null

  return (
    <AnimatePresence>
      {visible && config && (
        <motion.div
          key={timestamp}
          initial={{ scale: 0.4, opacity: 0, y: -40 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 1.2, opacity: 0, y: -30 }}
          transition={{ type: 'spring', stiffness: 400, damping: 28 }}
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            textAlign: 'center',
            zIndex: 100,
            pointerEvents: 'none'
          }}
        >
          {/* Outer glow ring */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: [1, 1.3, 1], opacity: [0.8, 0.3, 0] }}
            transition={{ duration: 1.5, repeat: 1 }}
            style={{
              position: 'absolute',
              inset: '-30px',
              borderRadius: '50%',
              background: 'transparent',
              border: `3px solid ${config.accent}`,
              boxShadow: config.glow,
            }}
          />

          {/* Main card */}
          <div style={{
            background: config.bg,
            border: `3px solid ${config.border}`,
            borderRadius: '16px',
            padding: '20px 48px',
            boxShadow: config.glow,
            minWidth: '220px'
          }}>
            <motion.div
              initial={{ scale: 0.5 }}
              animate={{ scale: [1.3, 1] }}
              transition={{ type: 'spring', stiffness: 500 }}
              style={{
                fontFamily: "'Barlow Condensed', sans-serif",
                fontSize: currentEvent === 'WICKET' ? '64px' : '100px',
                fontWeight: '900',
                color: '#ffffff',
                lineHeight: 1,
                textShadow: `0 0 30px ${config.accent}`,
                letterSpacing: currentEvent === 'WICKET' ? '2px' : '-4px'
              }}
            >
              {config.label}
            </motion.div>
            <div style={{
              fontFamily: "'Barlow Condensed', sans-serif",
              fontSize: '32px',
              fontWeight: '800',
              color: config.accent,
              letterSpacing: '6px',
              marginTop: '4px'
            }}>
              {config.sublabel}
            </div>
          </div>

          {/* Particle streaks */}
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ scale: 0, opacity: 1, x: 0, y: 0 }}
              animate={{
                scale: 1,
                opacity: 0,
                x: Math.cos((i / 6) * Math.PI * 2) * 120,
                y: Math.sin((i / 6) * Math.PI * 2) * 120
              }}
              transition={{ duration: 0.8, delay: 0.1 }}
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: config.accent,
                marginLeft: '-4px',
                marginTop: '-4px',
                boxShadow: `0 0 8px ${config.accent}`
              }}
            />
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
