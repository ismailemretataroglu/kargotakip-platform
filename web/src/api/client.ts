import type {
  AppUser,
  CreateShipmentRequest,
  CreateUserRequest,
  LoginResponse,
  Me,
  Notification,
  ProblemDetail,
  Shipment,
  UpdateStatusRequest,
} from './types'

const TOKEN_KEY = 'kargotakip.token'

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

export class ApiError extends Error {
  readonly status: number
  readonly problem: ProblemDetail

  constructor(status: number, problem: ProblemDetail) {
    super(problem.detail ?? problem.title ?? `İstek başarısız (${status})`)
    this.status = status
    this.problem = problem
  }
}

/** Oturum düşerse (401) dinleyiciler haberdar edilir; AuthProvider bunu kullanır. */
const unauthorizedListeners = new Set<() => void>()
export function onUnauthorized(listener: () => void) {
  unauthorizedListeners.add(listener)
  return () => unauthorizedListeners.delete(listener)
}

async function request<T>(path: string, init: RequestInit = {}, auth = true): Promise<T> {
  const headers = new Headers(init.headers)
  if (init.body) headers.set('Content-Type', 'application/json')
  const token = getToken()
  if (auth && token) headers.set('Authorization', `Bearer ${token}`)

  let response: Response
  try {
    response = await fetch(path, { ...init, headers })
  } catch {
    throw new ApiError(0, { title: 'Sunucuya ulaşılamadı', detail: 'Bağlantınızı kontrol edip tekrar deneyin.' })
  }

  if (!response.ok) {
    let problem: ProblemDetail = { status: response.status }
    try {
      problem = await response.json()
    } catch {
      /* gövde boş olabilir (ör. 401/403) */
    }
    if (response.status === 401 && auth && token) unauthorizedListeners.forEach((l) => l())
    if (response.status === 403 && !problem.detail) problem.detail = 'Bu işlem için yetkiniz yok.'
    throw new ApiError(response.status, problem)
  }

  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

const json = (body: unknown) => JSON.stringify(body)

export const api = {
  login: (username: string, password: string) =>
    request<LoginResponse>('/api/auth/login', { method: 'POST', body: json({ username, password }) }, false),
  me: () => request<Me>('/api/auth/me'),

  track: (trackingNumber: string) =>
    request<Shipment>(`/api/shipments/${encodeURIComponent(trackingNumber)}`, {}, false),
  shipments: (onlyDelayed = false) => request<Shipment[]>(`/api/shipments?delayed=${onlyDelayed}`),
  shipment: (trackingNumber: string) => request<Shipment>(`/api/shipments/${encodeURIComponent(trackingNumber)}`),
  createShipment: (body: CreateShipmentRequest) =>
    request<Shipment>('/api/shipments', { method: 'POST', body: json(body) }),
  updateStatus: (trackingNumber: string, body: UpdateStatusRequest) =>
    request<Shipment>(`/api/shipments/${encodeURIComponent(trackingNumber)}/status`, {
      method: 'PATCH',
      body: json(body),
    }),

  notifications: (trackingNumber?: string) =>
    request<Notification[]>(
      trackingNumber ? `/api/notifications?trackingNumber=${encodeURIComponent(trackingNumber)}` : '/api/notifications',
    ),

  users: () => request<AppUser[]>('/api/users'),
  createUser: (body: CreateUserRequest) => request<AppUser>('/api/users', { method: 'POST', body: json(body) }),
}
