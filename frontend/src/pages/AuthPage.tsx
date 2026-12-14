import { useState, type FormEvent } from 'react'

import { registerAccount, signIn } from '../api.ts'
import Brand from '../components/Brand.tsx'
import Icon from '../components/Icon.tsx'
import { DocumentIllustration } from '../components/Welcome.tsx'
import type { UserProfile } from '../types.ts'

interface AuthPageProps {
  onSignIn: (user: UserProfile) => void
  notice?: string
}

export default function AuthPage({ onSignIn, notice }: AuthPageProps) {
  const [registering, setRegistering] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [accountCreated, setAccountCreated] = useState(false)

  const title = registering ? 'Create an account' : 'Sign in'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return

    const fields = new FormData(event.currentTarget)
    const email = String(fields.get('email')).trim()
    const password = String(fields.get('password'))
    const signal = AbortSignal.timeout(15_000)
    setBusy(true)
    setError('')

    try {
      if (registering) {
        await registerAccount(email, password, signal)
        setAccountCreated(true)
        setRegistering(false)
      }
      onSignIn(await signIn(email, password, signal))
    } catch (error) {
      if (signal.aborted) {
        setError(registering
          ? 'Signup timed out. Try signing in with the same email and password first.'
          : 'Sign-in timed out. Try again.')
      } else {
        setError(error instanceof Error ? error.message : 'The request failed. Try again.')
      }
    } finally {
      setBusy(false)
    }
  }

  function toggleMode() {
    setRegistering((current) => !current)
    setError('')
    setAccountCreated(false)
  }

  return (
    <main className="auth-layout">
      <div className="auth-main">
        <Brand />
        <section aria-labelledby="auth-title" className="auth-form-panel">
          <h1 id="auth-title">{title}</h1>
          <p className="auth-description">
            {registering ? 'Create your account to start asking questions.' : 'Sign in to your document workspace.'}
          </p>

          {(accountCreated || notice) && (
            <p role="status" className="form-notice">
              {accountCreated ? 'Account created. Sign in to continue.' : notice}
            </p>
          )}

          <form onSubmit={handleSubmit} aria-busy={busy} className="auth-form">
            <label htmlFor="email">
              Email
              <input id="email" name="email" type="email" autoComplete="username" placeholder="you@example.com" required />
            </label>
            <label htmlFor="password">
              Password
              <input
                key={String(registering)}
                id="password"
                name="password"
                type="password"
                autoComplete={registering ? 'new-password' : 'current-password'}
                minLength={registering ? 12 : undefined}
                maxLength={registering ? 128 : undefined}
                aria-describedby={registering ? 'password-help' : undefined}
                required
              />
              {registering && <small id="password-help">Use 12 to 128 characters.</small>}
            </label>
            {error && <p role="alert" className="form-error">{error}</p>}
            <button className="primary-button auth-submit" type="submit" disabled={busy}>
              {busy ? (registering ? 'Creating account…' : 'Signing in…') : title}
              {!busy && <Icon name="arrow" size={18} />}
            </button>
          </form>

          <p className="auth-toggle">
            {registering ? 'Already have an account?' : 'New to Marginalia?'}{' '}
            <button type="button" onClick={toggleMode} disabled={busy}>
              {registering ? 'Sign in' : 'Create an account'}
            </button>
          </p>
        </section>
      </div>
      <div className="auth-side">
        <DocumentIllustration />
        <p>Ask your documents.</p>
        <span>Ask a question, get an answer, and see the passages it came from.</span>
      </div>
    </main>
  )
}
