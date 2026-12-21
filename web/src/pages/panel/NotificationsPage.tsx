import { Link } from 'react-router-dom'
import { api } from '../../api/client'
import { formatTrackingNumber, formatWhen } from '../../lib/format'
import { useAsync } from '../../lib/useAsync'
import { NOTIFICATION_STATE } from './ShipmentsPage'

export function NotificationsPage() {
  const { data, error, loading } = useAsync(() => api.notifications(), [], 10000)

  return (
    <div className="stack">
      <div className="page-head">
        <h1>Bildirimler</h1>
        <p className="muted page-head-note">Son 50 bildirim. Kuyruk 10 saniyede bir işlenir; başarısız olanlar 3 kez denenir.</p>
      </div>
      {error && <p className="notice notice-error">{error}</p>}
      <section className="card table-card">
        <div className="table-scroll">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Zaman</th>
                <th scope="col">Gönderi</th>
                <th scope="col">Kanal</th>
                <th scope="col">Alıcı</th>
                <th scope="col">Mesaj</th>
                <th scope="col">Durum</th>
              </tr>
            </thead>
            <tbody>
              {data?.map((n, i) => (
                <tr key={i}>
                  <td className="nowrap muted">{formatWhen(n.createdAt)}</td>
                  <th scope="row" className="nowrap">
                    <Link to={`/panel/gonderi/${n.trackingNumber}`}>{formatTrackingNumber(n.trackingNumber)}</Link>
                  </th>
                  <td>{n.channel === 'SMS' ? 'SMS' : 'E-posta'}</td>
                  <td className="nowrap">{n.recipient}</td>
                  <td className="msg">{n.message}</td>
                  <td>
                    <span className={`state state-${n.status.toLowerCase()}`}>
                      {NOTIFICATION_STATE[n.status]}
                      {n.attempts > 1 ? ` (${n.attempts}. deneme)` : ''}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && data?.length === 0 && (
            <div className="empty">
              <b>Henüz bildirim yok</b>
              <p>Bir gönderi oluşturduğunuzda veya durumunu güncellediğinizde bildirimler burada görünür.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
