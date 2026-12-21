import type { Shipment } from '../api/types'
import { cityCode, formatWhen } from '../lib/format'

interface Stop {
  code: string
  name: string
  note: string
}

/** Hareket geçmişindeki farklı konumları sırayla çıkarır: IST → GBZ → KYA → teslimat adresi */
function stopsOf(shipment: Shipment): Stop[] {
  const chronological = [...shipment.events].sort((a, b) => a.occurredAt.localeCompare(b.occurredAt))
  const stops: Stop[] = []
  for (const e of chronological) {
    const last = stops[stops.length - 1]
    if (last && last.name === e.location) {
      last.note = formatWhen(e.occurredAt)
      continue
    }
    stops.push({ code: cityCode(e.location), name: e.location, note: formatWhen(e.occurredAt) })
  }
  return stops
}

export function RouteStrip({ shipment }: { shipment: Shipment }) {
  const stops = stopsOf(shipment)
  const finished = shipment.status === 'DELIVERED' || shipment.status === 'RETURNED'
  const late = shipment.delayed && !finished
  const columns = stops.length + (finished ? 0 : 1)

  return (
    <ol className="route" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }} aria-label="Güzergah">
      {stops.map((s, i) => (
        <li key={`${s.name}-${i}`} className="route-stop done">
          {i > 0 && <span className="route-line solid" aria-hidden="true" />}
          <span className="route-node">{s.code}</span>
          <span className="route-name">{s.name}</span>
          <span className="route-note">{s.note}</span>
        </li>
      ))}
      {!finished && (
        <li className={`route-stop next${late ? ' late' : ''}`}>
          <span className="route-line dashed" aria-hidden="true" />
          <span className="route-node">
            <svg width="24" height="24" viewBox="0 0 26 26" aria-hidden="true">
              <path d="M4 11.5L13 4l9 7.5V22H4z" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
              <path d="M10.5 22v-6h5v6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="route-name">{shipment.destinationCity}</span>
          <span className="route-note">{late ? 'Gecikmeli' : 'Teslimat adresi'}</span>
        </li>
      )}
    </ol>
  )
}
