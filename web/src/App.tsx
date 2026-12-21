import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { LoginPage } from './pages/LoginPage'
import { TrackPage } from './pages/TrackPage'
import { CreateShipmentPage } from './pages/panel/CreateShipmentPage'
import { NotificationsPage } from './pages/panel/NotificationsPage'
import { PanelLayout } from './pages/panel/PanelLayout'
import { ShipmentDetailPage } from './pages/panel/ShipmentDetailPage'
import { ShipmentsPage } from './pages/panel/ShipmentsPage'
import { UsersPage } from './pages/panel/UsersPage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<TrackPage />} />
          <Route path="/takip/:trackingNumber" element={<TrackPage />} />
          <Route path="/giris" element={<LoginPage />} />
          <Route path="/panel" element={<PanelLayout />}>
            <Route index element={<ShipmentsPage />} />
            <Route path="gonderi/yeni" element={<CreateShipmentPage />} />
            <Route path="gonderi/:trackingNumber" element={<ShipmentDetailPage />} />
            <Route path="bildirimler" element={<NotificationsPage />} />
            <Route path="kullanicilar" element={<UsersPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
