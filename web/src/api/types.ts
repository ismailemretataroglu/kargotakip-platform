export type ShipmentStatus =
  | 'ACCEPTED'
  | 'IN_TRANSIT'
  | 'AT_DELIVERY_BRANCH'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'RETURNED'

export interface ShipmentEvent {
  status: ShipmentStatus
  statusLabel?: string
  location: string
  description: string | null
  occurredAt: string
}

export interface Shipment {
  trackingNumber: string
  senderName: string
  receiverName: string
  originCity: string
  destinationCity: string
  status: ShipmentStatus
  statusLabel: string
  delayed: boolean
  createdAt: string
  updatedAt: string
  events: ShipmentEvent[]
}

export interface CreateShipmentRequest {
  senderName: string
  receiverName: string
  receiverPhone: string
  receiverEmail: string | null
  originCity: string
  destinationCity: string
}

export interface UpdateStatusRequest {
  status: ShipmentStatus
  location: string
  description: string | null
}

export type Role = 'ADMIN' | 'OPERATOR'

export interface LoginResponse {
  token: string
  expiresAt: string
  fullName: string
  role: Role
}

export interface Me {
  username: string
  fullName: string
  roles: Role[]
}

export interface AppUser {
  id: number
  username: string
  fullName: string
  role: Role
  createdAt: string
}

export interface CreateUserRequest {
  username: string
  password: string
  fullName: string
  role: Role
}

export interface Notification {
  trackingNumber: string
  channel: 'SMS' | 'EMAIL'
  recipient: string
  message: string
  status: 'PENDING' | 'SENT' | 'FAILED'
  attempts: number
  createdAt: string
  sentAt: string | null
}

/** Spring'in döndürdüğü RFC 9457 hata gövdesi */
export interface ProblemDetail {
  title?: string
  detail?: string
  status?: number
  errors?: Record<string, string>
}
