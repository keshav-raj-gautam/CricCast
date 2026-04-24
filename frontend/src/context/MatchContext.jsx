import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { io } from 'socket.io-client'

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000'

const MatchContext = createContext(null)

export function MatchProvider({ children }) {
  const [state, setState] = useState(null)
  const [connected, setConnected] = useState(false)
  const [socket, setSocket] = useState(null)

  useEffect(() => {
    const s = io(BACKEND_URL, { transports: ['websocket', 'polling'] })
    setSocket(s)

    s.on('connect', () => setConnected(true))
    s.on('disconnect', () => setConnected(false))
    s.on('STATE_UPDATE', (newState) => setState(newState))

    return () => s.disconnect()
  }, [])

  const api = useCallback(async (endpoint, body = {}) => {
    const res = await fetch(`${BACKEND_URL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
    return res.json()
  }, [])

  return (
    <MatchContext.Provider value={{ state, connected, api }}>
      {children}
    </MatchContext.Provider>
  )
}

export function useMatch() {
  return useContext(MatchContext)
}
