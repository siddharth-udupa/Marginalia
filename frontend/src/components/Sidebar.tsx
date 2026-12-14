import { useLayoutEffect, useRef } from 'react'

import type { ApiRequest } from '../api.ts'
import Brand from './Brand.tsx'
import Icon from './Icon.tsx'
import UploadPanel from './UploadPanel.tsx'

interface SidebarProps {
  request: ApiRequest
  expanded: boolean
  busy: boolean
  hasConversation: boolean
  onClose: () => void
  onNewChat: () => void
}

export default function Sidebar({ request, expanded, busy, hasConversation, onClose, onNewChat }: SidebarProps) {
  const closeButton = useRef<HTMLButtonElement>(null)

  useLayoutEffect(() => {
    if (expanded) closeButton.current?.focus()
  }, [expanded])

  return (
    <aside id="workspace-documents" className={`sidebar${expanded ? ' sidebar-expanded' : ''}`}
      aria-label="Workspace documents" onKeyDown={(event) => {
        if (event.key === 'Escape' && closeButton.current?.getClientRects().length) onClose()
      }}>
      <div className="sidebar-brand">
        <Brand />
        <button ref={closeButton} className="icon-button mobile-close" type="button" aria-label="Close documents" onClick={onClose}>
          <Icon name="close" />
        </button>
      </div>
      <button className="new-chat" type="button" onClick={onNewChat} disabled={busy || !hasConversation}>
        <Icon name="plus" /> New chat
      </button>
      <UploadPanel request={request} />
      <p className="sidebar-footnote"><Icon name="info" size={16} /> Uploaded files are shared with signed-in users.</p>
    </aside>
  )
}
