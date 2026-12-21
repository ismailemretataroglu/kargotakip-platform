import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { Shipment } from '../api/types'
import { LogoMark } from '../components/Logo'
import { EventTimeline } from '../components/EventTimeline'
import { RouteStrip } from '../components/RouteStrip'
import { StatusBadge } from '../components/StatusBadge'
import { formatTrackingNumber, formatWhen, normalizeTrackingNumber, statusSentence } from '../lib/format'

type State =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'found'; shipment: Shipment }
  | { kind: 'error'; message: string }

export function TrackPage() {
  const { trackingNumber } = useParams()
  const navigate = useNavigate()
  const [input, setInput] = useState(trackingNumber ? formatTrackingNumber(trackingNumber) : '')
  const [state, setState] = useState<State>({ kind: 'idle' })

  useEffect(() => {
    if (!trackingNumber) {
      setState({ kind: 'idle' })
      return
    }
    let cancelled = false
    setState({ kind: 'loading' })
    api
      .track(trackingNumber)
      .then((shipment) => !cancelled && setState({ kind: 'found', shipment }))
      .catch((e: unknown) => {
        if (cancelled) return
        const message =
          e instanceof ApiError && e.status === 404
            ? 'Bu numarayla bir gönderi bulamadık. Numarayı kargo fişinizdeki haliyle tekrar kontrol edin.'
            : e instanceof Error
              ? e.message
              : 'Beklenmeyen bir hata oluştu.'
        setState({ kind: 'error', message })
      })
    return () => {
      cancelled = true
    }
  }, [trackingNumber])

  function submit(e: FormEvent) {
    e.preventDefault()
    const tn = normalizeTrackingNumber(input)
    if (tn) navigate(`/takip/${tn}`)
  }

  return (
    <div className="public">
      <header className="public-header">
        <div className="container public-header-inner">
          <Link to="/" className="brand">
            <LogoMark />
            <span className="brand-name">kargotakip</span>
          </Link>
          <Link to="/panel" className="btn btn-outline">
            İşletme girişi
          </Link>
        </div>
      </header>

      <main className="container public-main">
        <form className="track-form" onSubmit={submit} role="search">
          <label className="track-label" htmlFor="tn">
            Takip numarası
            <input
              id="tn"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="KT 0000 0000 00"
              autoComplete="off"
              spellCheck={false}
              autoFocus={!trackingNumber}
            />
          </label>
          <button className="btn btn-primary btn-lg" disabled={!input.trim() || state.kind === 'loading'}>
            {state.kind === 'loading' ? 'Sorgulanıyor' : 'Sorgula'}
          </button>
        </form>

        {state.kind === 'idle' && (
          <section className="track-empty">
            <h1>Gönderiniz nerede?</h1>
            <p>Kargo fişinizdeki KT ile başlayan numarayı yazın. Kabulden teslimata kadar her hareketi burada görürsünüz.</p>
          </section>
        )}

        {state.kind === 'error' && (
          <section className="card notice notice-error" role="alert">
            <b>Gönderi bulunamadı</b>
            <p>{state.message}</p>
          </section>
        )}

        {state.kind === 'found' && <ShipmentView shipment={state.shipment} />}
      </main>
    </div>
  )
}

function ShipmentView({ shipment }: { shipment: Shipment }) {
  const accepted = shipment.events.reduce((a, b) => (a.occurredAt < b.occurredAt ? a : b), shipment.events[0])
  return (
    <>
      <section className="card track-card" aria-label="Gönderi durumu">
        <div className="track-head">
          <div className="track-head-main">
            <StatusBadge status={shipment.status} delayed={shipment.delayed} />
            <h1 className="tracking-number">{formatTrackingNumber(shipment.trackingNumber)}</h1>
            <p className="track-sentence">{statusSentence(shipment.status, shipment.delayed, shipment.destinationCity)}</p>
          </div>
          <dl className="track-meta">
            <div>
              <dt>Güzergah</dt>
              <dd>
                {shipment.originCity} → {shipment.destinationCity}
              </dd>
            </div>
            <div>
              <dt>Alıcı</dt>
              <dd>{shipment.receiverName}</dd>
            </div>
            {accepted && (
              <div>
                <dt>Kabul</dt>
                <dd>{formatWhen(accepted.occurredAt)}</dd>
              </div>
            )}
          </dl>
        </div>
        <div className="track-route">
          <RouteStrip shipment={shipment} />
        </div>
      </section>

      <section className="card pad">
        <h2>Hareket geçmişi</h2>
        <EventTimeline events={shipment.events} />
      </section>
    </>
  )
}
