import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { api, ApiError } from '../../api/client'
import type { CreateUserRequest, Role } from '../../api/types'
import { useAuth } from '../../auth/AuthContext'
import { Field } from '../../components/Field'
import { formatWhen } from '../../lib/format'
import { useAsync } from '../../lib/useAsync'

const EMPTY: CreateUserRequest = { username: '', password: '', fullName: '', role: 'OPERATOR' }
const ROLE_LABEL: Record<Role, string> = { ADMIN: 'Yönetici', OPERATOR: 'Operatör' }

export function UsersPage() {
  const { isAdmin } = useAuth()
  const users = useAsync(() => api.users(), [])
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (!isAdmin) return <Navigate to="/panel" replace />

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setErrors({})
    setError(null)
    setDone(null)
    try {
      const created = await api.createUser({ ...form, username: form.username.trim() })
      users.setData([...(users.data ?? []), created])
      setDone(`${created.fullName} hesabı oluşturuldu. Kullanıcı adı ve şifreyi kendisiyle paylaşın.`)
      setForm(EMPTY)
    } catch (err) {
      if (err instanceof ApiError && err.problem.errors) setErrors(err.problem.errors)
      else setError(err instanceof Error ? err.message : 'Hesap oluşturulamadı.')
    } finally {
      setBusy(false)
    }
  }

  const set = (name: keyof CreateUserRequest) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [name]: e.target.value })

  return (
    <div className="stack">
      <div className="page-head">
        <h1>Kullanıcılar</h1>
      </div>
      <div className="panel-grid">
        <section className="card table-card">
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Ad soyad</th>
                  <th scope="col">Kullanıcı adı</th>
                  <th scope="col">Rol</th>
                  <th scope="col">Oluşturulma</th>
                </tr>
              </thead>
              <tbody>
                {users.data?.map((u) => (
                  <tr key={u.id}>
                    <th scope="row">{u.fullName}</th>
                    <td>{u.username}</td>
                    <td>
                      <span className={`role role-${u.role.toLowerCase()}`}>{ROLE_LABEL[u.role]}</span>
                    </td>
                    <td className="muted">{formatWhen(u.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.error && <p className="notice notice-error table-notice">{users.error}</p>}
          </div>
        </section>

        <form className="card pad form" onSubmit={submit} noValidate>
          <h2>Çalışan ekle</h2>
          {error && (
            <p className="notice notice-error" role="alert">
              {error}
            </p>
          )}
          {done && (
            <p className="notice notice-ok" role="status">
              {done}
            </p>
          )}
          <Field label="Ad soyad" name="fullName" value={form.fullName} onChange={set('fullName')} error={errors.fullName} required />
          <Field label="Kullanıcı adı" name="username" value={form.username} onChange={set('username')} error={errors.username} autoComplete="off" required />
          <Field label="Geçici şifre" name="password" type="password" value={form.password} onChange={set('password')} error={errors.password} hint="En az 8 karakter" autoComplete="new-password" required />
          <label className="field">
            <span className="field-label">Rol</span>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })}>
              <option value="OPERATOR">Operatör: gönderi oluşturur ve günceller</option>
              <option value="ADMIN">Yönetici: ayrıca kullanıcı yönetir</option>
            </select>
          </label>
          <button className="btn btn-primary" disabled={busy}>
            {busy ? 'Ekleniyor' : 'Çalışanı ekle'}
          </button>
        </form>
      </div>
    </div>
  )
}
