'use client'

import { useState, type FormEvent } from 'react'
import { authClient } from '@/lib/auth-client'

export default function ChangePassword() {
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState(false)

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const form = event.currentTarget
    const values = new FormData(form)
    const currentPassword = String(values.get('currentPassword') || '')
    const newPassword = String(values.get('newPassword') || '')
    const confirmPassword = String(values.get('confirmPassword') || '')
    setMessage('')
    setSuccess(false)
    if (newPassword.length < 12) { setMessage('Use a new password with at least 12 characters.'); return }
    if (newPassword !== confirmPassword) { setMessage('The new passwords do not match.'); return }
    if (newPassword === currentPassword) { setMessage('Choose a different password.'); return }
    setPending(true)
    try {
      const result = await authClient.changePassword({ currentPassword, newPassword, revokeOtherSessions: true })
      if (result.error) { setMessage('Could not change your password. Check your current password and try again.'); return }
      form.reset()
      setSuccess(true)
      setMessage('Password updated. Other sessions have been signed out.')
    } catch { setMessage('Could not change your password. Please try again.') }
    finally { setPending(false) }
  }

  return <section className="card learner-security" id="security"><div className="card-kicker">ACCOUNT SECURITY</div><h2>Change password</h2><p>Choose a strong, unique password. Other sessions will be signed out.</p><form className="security-form" onSubmit={changePassword}><label>Current password<input name="currentPassword" type="password" autoComplete="current-password" required maxLength={128}/></label><label>New password<input name="newPassword" type="password" autoComplete="new-password" required minLength={12} maxLength={128}/></label><label>Confirm new password<input name="confirmPassword" type="password" autoComplete="new-password" required minLength={12} maxLength={128}/></label><button type="submit" disabled={pending}>{pending ? 'Updating…' : 'Update password'}</button>{message && <p className={success ? 'security-success' : 'account-error'} role={success ? 'status' : 'alert'}>{message}</p>}</form></section>
}
