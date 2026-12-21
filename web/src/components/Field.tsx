import type { InputHTMLAttributes } from 'react'

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  hint?: string
}

/** Etiket + input + hata mesajı. Hata, ekran okuyucular için input'a bağlanır. */
export function Field({ label, error, hint, id, ...input }: FieldProps) {
  const fieldId = id ?? `f-${input.name}`
  const msgId = `${fieldId}-msg`
  return (
    <label className="field" htmlFor={fieldId}>
      <span className="field-label">{label}</span>
      <input id={fieldId} aria-invalid={error ? true : undefined} aria-describedby={error || hint ? msgId : undefined} {...input} />
      {(error || hint) && (
        <span id={msgId} className={error ? 'field-error' : 'field-hint'}>
          {error ?? hint}
        </span>
      )}
    </label>
  )
}
