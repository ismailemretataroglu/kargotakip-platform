import type { ShipmentEvent } from '../api/types'
import { formatWhen, STATUS_LABELS } from '../lib/format'

export function EventTimeline({ events }: { events: ShipmentEvent[] }) {
  const newestFirst = [...events].sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))
  return (
    <ol className="timeline">
      {newestFirst.map((e, i) => (
        <li key={`${e.occurredAt}-${i}`} className={i === 0 ? 'current' : undefined}>
          <time dateTime={e.occurredAt}>{formatWhen(e.occurredAt)}</time>
          <span className="dot" aria-hidden="true" />
          <div>
            <b>{e.statusLabel ?? STATUS_LABELS[e.status]}</b>
            <span>
              {e.location}
              {e.description ? `, ${e.description}` : ''}
            </span>
          </div>
        </li>
      ))}
    </ol>
  )
}
