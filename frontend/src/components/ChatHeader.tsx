import { useState, type Ref } from 'react'
import Icon from './Icon.tsx'

interface ChatHeaderProps {
  email: string
  documentsButton: Ref<HTMLButtonElement>
  documentsOpen: boolean
  onToggleDocuments: () => void
  onSignOut: () => Promise<void>
}

export default function ChatHeader({ email, documentsButton, documentsOpen, onToggleDocuments, onSignOut }: ChatHeaderProps) {
  const [signingOut, setSigningOut] = useState(false)
  const [error, setError] = useState('')

  async function handleSignOut() {
    if (signingOut) return
    setSigningOut(true)
    setError('')
    try {
      await onSignOut()
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not sign out. Try again.')
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <header className="workspace-header">
      <div className="workspace-bar">
        <div className="workspace-location">
          <button ref={documentsButton} className="mobile-documents icon-button" type="button" aria-expanded={documentsOpen}
            aria-controls="workspace-documents" aria-label="Documents" onClick={onToggleDocuments}>
            <Icon name="layers" /> <span>Documents</span>
          </button>
          <span className="workspace-label">Workspace</span>
          <span className="workspace-divider"><Icon name="next" size={13} /></span>
          <span className="workspace-current"><Icon name="chat" size={17} /> Chat</span>
        </div>
        <div className="account">
          <span className="account-avatar" aria-hidden="true">{email.charAt(0).toUpperCase()}</span>
          <span className="account-email" title={email}>{email}</span>
          <button className="signout-button" type="button" disabled={signingOut} onClick={handleSignOut}
            aria-label={signingOut ? 'Signing out' : 'Sign out'} title="Sign out">
            <Icon name="signout" size={17} />
            <span>{signingOut ? 'Signing out…' : 'Sign out'}</span>
          </button>
        </div>
      </div>
      {error && <p role="alert" className="header-error">{error}</p>}
    </header>
  )
}
