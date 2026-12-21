import type { ShipmentStatus } from '../api/types'
import { STATUS_LABELS } from '../lib/format'

export function StatusBadge({ status, delayed = false }: { status: ShipmentStatus; delayed?: boolean }) {
  const late = delayed && status !== 'DELIVERED' && status !== 'RETURNED'
  return (
    <span className={`badge badge-${late ? 'late' : status.toLowerCase()}`}>
      {late ? 'Gecikmede' : STATUS_LABELS[status]}
    </span>
  )
}
