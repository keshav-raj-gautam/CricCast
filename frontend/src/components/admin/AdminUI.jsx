// Shared UI primitives for admin panel

export function AdminCard({ title, children, accent = '#F5A623' }) {
  return (
    <div style={{
      background: '#0d1628',
      border: '1px solid #1a2d4a',
      borderTop: `2px solid ${accent}`,
      borderRadius: '8px',
      overflow: 'hidden',
      marginBottom: '16px'
    }}>
      {title && (
        <div style={{
          background: '#0a1220',
          borderBottom: '1px solid #1a2d4a',
          padding: '8px 16px',
          fontFamily: "'Barlow Condensed', sans-serif",
          fontSize: '12px',
          fontWeight: '700',
          color: accent,
          letterSpacing: '2px'
        }}>
          {title}
        </div>
      )}
      <div style={{ padding: '14px 16px' }}>
        {children}
      </div>
    </div>
  )
}

export function AdminInput({ style = {}, ...props }) {
  return (
    <input
      {...props}
      style={{
        width: '100%',
        background: '#0d1628',
        border: '1px solid #1e3a5f',
        borderRadius: '6px',
        color: '#fff',
        padding: '9px 12px',
        fontSize: '14px',
        fontFamily: "'Barlow', sans-serif",
        outline: 'none',
        transition: 'border-color 0.15s',
        ...style
      }}
      onFocus={e => (e.target.style.borderColor = '#F5A623')}
      onBlur={e => (e.target.style.borderColor = '#1e3a5f')}
    />
  )
}

export function AdminBtn({ children, onClick, disabled, color = '#1e3a5f', textColor = '#fff', style = {}, small = false }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        background: disabled ? '#1a2a3a' : color,
        color: disabled ? '#4a6a90' : textColor,
        border: 'none',
        borderRadius: '6px',
        padding: small ? '6px 12px' : '8px 16px',
        fontSize: small ? '12px' : '13px',
        fontWeight: '700',
        fontFamily: "'Barlow Condensed', sans-serif",
        letterSpacing: '1px',
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'all 0.15s',
        textTransform: 'uppercase',
        whiteSpace: 'nowrap',
        ...style
      }}
      onMouseEnter={e => { if (!disabled) e.target.style.filter = 'brightness(1.15)' }}
      onMouseLeave={e => { e.target.style.filter = 'brightness(1)' }}
    >
      {children}
    </button>
  )
}

export function SectionLabel({ children, color = '#4a6a90' }) {
  return (
    <div style={{
      fontSize: '10px',
      fontWeight: '700',
      color,
      letterSpacing: '1.5px',
      textTransform: 'uppercase',
      marginBottom: '8px'
    }}>
      {children}
    </div>
  )
}
