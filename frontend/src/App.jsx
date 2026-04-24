import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AdminPage from './pages/AdminPage'
import OverlayPage from './pages/OverlayPage'
import { MatchProvider } from './context/MatchContext'

export default function App() {
  return (
    <BrowserRouter>
      <MatchProvider>
        <Routes>
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/overlay" element={<OverlayPage />} />
          <Route path="/" element={<Navigate to="/admin" replace />} />
        </Routes>
      </MatchProvider>
    </BrowserRouter>
  )
}
