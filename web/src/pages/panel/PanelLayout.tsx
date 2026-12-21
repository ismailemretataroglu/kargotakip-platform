import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { LogoMark } from '../../components/Logo'

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toLocaleUpperCase('tr-TR'))
    .join('')
}

export function PanelLayout() {
  const { user, loading, isAdmin, logout } = useAuth()
  const location = useLocation()

  if (loading) return <div className="page-loading">Oturum kontrol ediliyor</div>
  if (!user) return <Navigate to="/giris" replace state={{ from: location.pathname }} />

  return (
    <div className="panel">
      <header className="panel-header">
        <div className="panel-header-inner">
          <Link to="/panel" className="brand brand-dark">
            <LogoMark size={28} />
            <span className="brand-name">kargotakip</span>
            <span className="brand-sub">İşletme</span>
          </Link>
          <nav className="panel-nav" aria-label="Panel menüsü">
            <NavLink to="/panel" end>
              Gönderiler
            </NavLink>
            <NavLink to="/panel/bildirimler">Bildirimler</NavLink>
            {isAdmin && <NavLink to="/panel/kullanicilar">Kullanıcılar</NavLink>}
          </nav>
          <div className="panel-user">
            <span className="panel-user-name">
              {user.fullName}
              <small>{isAdmin ? 'Yönetici' : 'Operatör'}</small>
            </span>
            <span className="avatar" aria-hidden="true">
              {initials(user.fullName)}
            </span>
            <button className="btn btn-ghost-dark" onClick={logout}>
              Çıkış
            </button>
          </div>
        </div>
      </header>
      <main className="panel-main">
        <Outlet />
      </main>
    </div>
  )
}
