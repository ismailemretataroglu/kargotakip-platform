import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../../api/client'
import type { Shipment, ShipmentStatus } from '../../api/types'
import { StatusBadge } from '../../components/StatusBadge'
import { cityCode, formatTrackingNumber, formatWhen } from '../../lib/format'
import { useAsync } from '../../lib/useAsync'

type Filter = 'all' | 'moving' | 'out' | 'late' | 'delivered' | 'returned'

const isOpen = (s: Shipment) => s.status !== 'DELIVERED' && s.status !== 'RETURNED'
const isLate = (s: Shipment) => s.delayed && isOpen(s)
const MOVING: ShipmentStatus[] = ['IN_TRANSIT', 'AT_DELIVERY_BRANCH']

const FILTERS: { key: Filter; label: string; test: (s: Shipment) => boolean }[] = [
  { key: 'all', label: 'Tümü', test: () => true },
  { key: 'moving', label: 'Yolda', test: (s) => MOVING.includes(s.status) },
  { key: 'out', label: 'Dağıtımda', test: (s) => s.status === 'OUT_FOR_DELIVERY' },
  { key: 'late', label: 'Gecikmede', test: isLate },
  { key: 'delivered', label: 'Teslim edildi', test: (s) => s.status === 'DELIVERED' },
  { key: 'returned', label: 'İade', test: (s) => s.status === 'RETURNED' },
]

function lastEvent(s: Shipment) {
  return s.events.reduce((a, b) => (a.occurredAt > b.occurredAt ? a : b), s.events[0])
}

export function ShipmentsPage() {
  const navigate = useNavigate()
  const shipments = useAsync(() => api.shipments(), [], 15000)
  const notifications = useAsync(() => api.notifications(), [], 15000)
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')

  const all = useMemo(() => shipments.data ?? [], [shipments.data])
  const counts = useMemo(
    () => ({
      accepted: all.filter((s) => s.status === 'ACCEPTED').length,
      moving: all.filter((s) => MOVING.includes(s.status)).length,
      out: all.filter((s) => s.status === 'OUT_FOR_DELIVERY').length,
      late: all.filter(isLate).length,
    }),
    [all],
  )

  const visible = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR').replace(/\s+/g, '')
    const test = FILTERS.find((f) => f.key === filter)!.test
    return all.filter(
      (s) =>
        test(s) &&
        (!q ||
          s.trackingNumber.toLocaleLowerCase('tr-TR').includes(q) ||
          s.receiverName.toLocaleLowerCase('tr-TR').replace(/\s+/g, '').includes(q)),
    )
  }, [all, filter, query])

  return (
    <div className="stack">
      <div className="page-head">
        <h1>Gönderiler</h1>
        <label className="search">
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M11 11l3.5 3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Takip no veya alıcı ara" aria-label="Gönderi ara" />
        </label>
        <button className="btn btn-primary" onClick={() => navigate('/panel/gonderi/yeni')}>
          Gönderi oluştur
        </button>
      </div>

      <div className="card stats">
        <div>
          <span>Kabul edildi</span>
          <b>{counts.accepted}</b>
        </div>
        <div>
          <span>Yolda</span>
          <b>{counts.moving}</b>
        </div>
        <div>
          <span>Dağıtımda</span>
          <b className="accent">{counts.out}</b>
        </div>
        <div className="stat-late">
          <span>Gecikmede</span>
          <b>{counts.late}</b>
        </div>
      </div>

      <div className="panel-grid">
        <section className="card table-card">
          <div className="chips" role="group" aria-label="Duruma göre filtrele">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                className={`chip${filter === f.key ? ' active' : ''}${f.key === 'late' ? ' chip-late' : ''}`}
                aria-pressed={filter === f.key}
                onClick={() => setFilter(f.key)}
              >
                {f.label}
                {f.key === 'late' && counts.late > 0 ? ` ${counts.late}` : ''}
              </button>
            ))}
          </div>

          {shipments.error && <p className="notice notice-error table-notice">{shipments.error}</p>}

          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Takip no</th>
                  <th scope="col">Alıcı</th>
                  <th scope="col">Güzergah</th>
                  <th scope="col">Durum</th>
                  <th scope="col">Son hareket</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((s) => {
                  const last = lastEvent(s)
                  return (
                    <tr key={s.trackingNumber} className={isLate(s) ? 'row-late' : undefined}>
                      <th scope="row">
                        <Link to={`/panel/gonderi/${s.trackingNumber}`}>{formatTrackingNumber(s.trackingNumber)}</Link>
                      </th>
                      <td>{s.receiverName}</td>
                      <td>
                        {cityCode(s.originCity)} → {cityCode(s.destinationCity)}
                      </td>
                      <td>
                        <StatusBadge status={s.status} delayed={s.delayed} />
                      </td>
                      <td className="muted">{last ? `${formatWhen(last.occurredAt)}, ${last.location}` : '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {!shipments.loading && visible.length === 0 && (
              <div className="empty">
                {all.length === 0 ? (
                  <>
                    <b>Henüz gönderi yok</b>
                    <p>İlk gönderiyi oluşturduğunuzda burada listelenir.</p>
                  </>
                ) : (
                  <p>Bu filtreye uyan gönderi yok.</p>
                )}
              </div>
            )}
            {shipments.loading && !shipments.data && <div className="empty">Gönderiler yükleniyor</div>}
          </div>
        </section>

        <aside className="stack">
          <section className="card pad">
            <h2>Otomasyon</h2>
            <ul className="rules">
              <li>
                <b>Her durum değişikliğinde</b>
                <span>Alıcıya SMS ve e-posta kuyruğa eklenir</span>
              </li>
              <li>
                <b>24 saattir hareket yoksa</b>
                <span>Gecikmede olarak işaretlenir, alıcıya bilgi verilir</span>
              </li>
              <li>
                <b>Bildirim kuyruğu</b>
                <span>10 saniyede bir işlenir, hata olursa 3 kez denenir</span>
              </li>
            </ul>
          </section>
          <section className="card pad">
            <div className="card-head">
              <h2>Son bildirimler</h2>
              <Link to="/panel/bildirimler">Tümü</Link>
            </div>
            {notifications.data && notifications.data.length === 0 && <p className="muted">Henüz bildirim yok.</p>}
            <ul className="mini-list">
              {notifications.data?.slice(0, 5).map((n, i) => (
                <li key={i}>
                  <div>
                    <span>
                      <b>{n.channel === 'SMS' ? 'SMS' : 'E-posta'}</b> · {formatTrackingNumber(n.trackingNumber)}
                    </span>
                    <span className="muted">{formatWhen(n.createdAt)}</span>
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

// eslint-disable-next-line react-refresh/only-export-components
export const NOTIFICATION_STATE = { PENDING: 'Sırada', SENT: 'Gönderildi', FAILED: 'Başarısız' } as const
