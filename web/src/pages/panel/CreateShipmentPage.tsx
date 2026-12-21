import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, ApiError } from '../../api/client'
import type { CreateShipmentRequest } from '../../api/types'
import { Field } from '../../components/Field'

const EMPTY: CreateShipmentRequest = {
  senderName: '',
  receiverName: '',
  receiverPhone: '',
  receiverEmail: '',
  originCity: '',
  destinationCity: '',
}

export function CreateShipmentPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const bind = (name: keyof CreateShipmentRequest) => ({
    name,
    value: form[name] ?? '',
    error: errors[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [name]: e.target.value }),
  })

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setErrors({})
    setError(null)
    try {
      const created = await api.createShipment({
        ...form,
        receiverPhone: form.receiverPhone.replace(/\s+/g, ''),
        receiverEmail: form.receiverEmail?.trim() || null,
      })
      navigate(`/panel/gonderi/${created.trackingNumber}`, { state: { created: true } })
    } catch (err) {
      if (err instanceof ApiError && err.problem.errors) setErrors(err.problem.errors)
      else setError(err instanceof Error ? err.message : 'Gönderi oluşturulamadı.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="stack narrow">
      <Link to="/panel" className="back">
        ← Gönderiler
      </Link>
      <form className="card pad form" onSubmit={submit} noValidate>
        <div>
          <h1>Gönderi oluştur</h1>
          <p className="muted">Kaydettiğinizde takip numarası üretilir ve alıcıya kabul bildirimi gönderilir.</p>
        </div>
        {error && (
          <p className="notice notice-error" role="alert">
            {error}
          </p>
        )}
        <fieldset>
          <legend>Gönderici</legend>
          <div className="form-row">
            <Field label="Gönderici adı" {...bind('senderName')} required />
            <Field label="Çıkış şehri" {...bind('originCity')} placeholder="İstanbul" required />
          </div>
        </fieldset>
        <fieldset>
          <legend>Alıcı</legend>
          <div className="form-row">
            <Field label="Alıcı adı" {...bind('receiverName')} required />
            <Field label="Varış şehri" {...bind('destinationCity')} placeholder="Konya" required />
          </div>
          <div className="form-row">
            <Field label="Telefon" {...bind('receiverPhone')} placeholder="05XX XXX XX XX" inputMode="tel" hint="SMS bildirimleri bu numaraya gider" required />
            <Field label="E-posta (isteğe bağlı)" {...bind('receiverEmail')} type="email" placeholder="ornek@eposta.com" />
          </div>
        </fieldset>
        <div className="form-actions">
          <Link to="/panel" className="btn btn-outline">
            Vazgeç
          </Link>
          <button className="btn btn-primary" disabled={busy}>
            {busy ? 'Oluşturuluyor' : 'Gönderiyi oluştur'}
          </button>
        </div>
      </form>
    </div>
  )
}
