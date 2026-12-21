import { useState, type FormEvent } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { api, ApiError } from '../../api/client'
import type { Shipment, ShipmentStatus } from '../../api/types'
import { EventTimeline } from '../../components/EventTimeline'
import { RouteStrip } from '../../components/RouteStrip'
import { StatusBadge } from '../../components/StatusBadge'
import { formatTrackingNumber, formatWhen, NEXT_STATUSES, STATUS_LABELS } from '../../lib/format'
import { useAsync } from '../../lib/useAsync'
import { NOTIFICATION_STATE } from './ShipmentsPage'

export function ShipmentDetailPage() {
  const { trackingNumber = '' } = useParams()
  const created = (useLocation().state as { created?: boolean } | null)?.created
  const shipment = useAsync(() => api.shipment(trackingNumber), [trackingNumber])
  const notifications = useAsync(() => api.notifications(trackingNumber), [trackingNumber], 10000)

  if (shipment.loading && !shipment.data) return <div className="page-loading">Gönderi yükleniyor</div>
  if (shipment.error || !shipment.data)
    return (
      <div className="stack">
        <Link to="/panel" className="back">
          ← Gönderiler
        </Link>
        <p className="notice notice-error">{shipment.error ?? 'Gönderi bulunamadı.'}</p>
      </div>
    )

  const s = shipment.data
  return (
    <div className="stack">
      <Link to="/panel" className="back">
        ← Gönderiler
      </Link>

      {created && (
        <p className="notice notice-ok" role="status">
          Gönderi oluşturuldu. Alıcıya kabul bildirimi kuyruğa eklendi. Takip numarasını müşteriyle paylaşabilirsiniz.
        </p>
      )}

      <section className="card track-card">
        <div className="track-head">
          <div className="track-head-main">
            <StatusBadge status={s.status} delayed={s.delayed} />
            <h1 className="tracking-number tracking-number-sm">{formatTrackingNumber(s.trackingNumber)}</h1>
            <p className="muted">
              {s.senderName} → {s.receiverName} · {s.originCity} → {s.destinationCity}
            </p>
          </div>
          <Link className="btn btn-outline" to={`/takip/${s.trackingNumber}`} target="_blank">
            Müşteri sayfasını aç
          </Link>
        </div>
        <div className="track-route">
          <RouteStrip shipment={s} />
        </div>
      </section>

      <div className="panel-grid">
        <section className="card pad">
          <h2>Hareket geçmişi</h2>
          <EventTimeline events={s.events} />
        </section>

        <aside className="stack">
          <StatusForm shipment={s} onUpdated={(next) => {
            shipment.setData(next)
            void notifications.reload(true)
          }} />

          <section className="card pad">
            <h2>Bildirimler</h2>
            {notifications.data?.length === 0 && <p className="muted">Bu gönderi için bildirim yok.</p>}
            <ul className="mini-list">
              {notifications.data?.map((n, i) => (
                <li key={i} className="mini-list-msg">
                  <div>
                    <b>{n.channel === 'SMS' ? 'SMS' : 'E-posta'}</b>
                    <span className="muted">{formatWhen(n.createdAt)}</span>
                    <p>{n.message}</p>
                  </div>
                  <span className={`state state-${n.status.toLowerCase()}`}>{NOTIFICATION_STATE[n.status]}</span>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  )
}

function StatusForm({ shipment, onUpdated }: { shipment: Shipment; onUpdated: (s: Shipment) => void }) {
  const options = NEXT_STATUSES[shipment.status]
  const [status, setStatus] = useState<ShipmentStatus | ''>(options[0] ?? '')
  const [location, setLocation] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (options.length === 0) {
    return (
      <section className="card pad">
        <h2>Durumu güncelle</h2>
        <p className="muted">
          Bu gönderi {STATUS_LABELS[shipment.status].toLocaleLowerCase('tr-TR')}. Kapanmış gönderilerin durumu değiştirilemez.
        </p>
      </section>
    )
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!status) return
    setBusy(true)
    setError(null)
    try {
      const next = await api.updateStatus(shipment.trackingNumber, {
        status,
        location: location.trim(),
        description: description.trim() || null,
      })
      onUpdated(next)
      const nextOptions = NEXT_STATUSES[next.status]
      setStatus(nextOptions[0] ?? '')
      setLocation('')
      setDescription('')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Durum güncellenemedi.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="card pad form" onSubmit={submit}>
      <h2>Durumu güncelle</h2>
      {error && (
        <p className="notice notice-error" role="alert">
          {error}
        </p>
      )}
      <label className="field">
        <span className="field-label">Yeni durum</span>
        <select value={status} onChange={(e) => setStatus(e.target.value as ShipmentStatus)}>
          {options.map((o) => (
            <option key={o} value={o}>
              {o === shipment.status ? `${STATUS_LABELS[o]} (yeni aktarma noktası)` : STATUS_LABELS[o]}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span className="field-label">Konum</span>
        <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Örn. Gebze Aktarma Merkezi" required />
      </label>
      <label className="field">
        <span className="field-label">Açıklama (isteğe bağlı)</span>
        <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Örn. Kurye dağıtıma çıkardı" />
      </label>
      <button className="btn btn-primary" disabled={busy || !location.trim()}>
        {busy ? 'Kaydediliyor' : 'Durumu kaydet'}
      </button>
      <span className="field-hint">Kaydedince alıcıya otomatik bildirim gider.</span>
    </form>
  )
}
