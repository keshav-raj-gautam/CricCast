export default function ConnectionStatus({ connected }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
      <div style={{
        width: '8px', height: '8px', borderRadius: '50%',
        background: connected ? '#00C853' : '#E8192C',
        boxShadow: connected ? '0 0 8px #00C853' : '0 0 8px #E8192C',
        animation: connected ? 'none' : 'pulse 1s infinite'
      }} />
      <span style={{ fontSize: '12px', color: connected ? '#00C853' : '#E8192C', fontWeight: '600' }}>
        {connected ? 'LIVE' : 'DISCONNECTED'}
      </span>
    </div>
  )
}
