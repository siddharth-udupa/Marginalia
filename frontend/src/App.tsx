import { useRef, useState } from 'react'

import { streamQuestion, type ApiRequest } from './api.ts'
import ChatHeader from './components/ChatHeader.tsx'
import Composer from './components/Composer.tsx'
import MessageList from './components/MessageList.tsx'
import Sidebar from './components/Sidebar.tsx'
import Welcome from './components/Welcome.tsx'
import type { ChatMessage, MetadataFilters } from './types.ts'

// crypto.randomUUID() only exists in secure contexts, so a plain counter keeps
// message IDs working when the app is served over plain HTTP on a LAN.
let nextMessageId = 0

function createMessageId(): string {
  nextMessageId += 1
  return `message-${nextMessageId}`
}

interface AppProps {
  email: string
  request: ApiRequest
  onSignOut: () => Promise<void>
}

export default function App({ email, request, onSignOut }: AppProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [documentsOpen, setDocumentsOpen] = useState(false)
  const [chatVersion, setChatVersion] = useState(0)
  const documentsButton = useRef<HTMLButtonElement>(null)
  const hasConversation = messages.length > 0

  function closeDocuments() {
    setDocumentsOpen(false)
    documentsButton.current?.focus()
  }

  function newChat() {
    setMessages([])
    setStatus('')
    setChatVersion((version) => version + 1)
    if (documentsOpen) closeDocuments()
  }

  function patchMessage(id: string, patch: Partial<ChatMessage>) {
    setMessages((current) =>
      current.map((message) => (message.id === id ? { ...message, ...patch } : message)),
    )
  }

  function appendToken(id: string, text: string) {
    setMessages((current) =>
      current.map((message) => {
        if (message.id !== id) return message
        return {
          ...message,
          content: (message.thinking ? '' : message.content) + text,
          thinking: false,
        }
      }),
    )
  }

  async function handleAsk(question: string, metadataFilters: MetadataFilters) {
    if (!question || busy) return

    setBusy(true)
    setStatus('Searching documents…')

    const replyId = createMessageId()
    setMessages((current) => [
      ...current,
      { id: createMessageId(), role: 'user', content: question },
      { id: replyId, role: 'assistant', content: '', thinking: true },
    ])

    try {
      let receivedAnswer = false
      let completed = false
      for await (const event of streamQuestion(request, question, { metadataFilters })) {
        if (event.name === 'sources') {
          setStatus('Writing your answer…')
          patchMessage(replyId, {
            sources: event.data.sources,
            usedContext: event.data.used_context,
          })
        } else if (event.name === 'token' && event.data.text) {
          receivedAnswer = true
          appendToken(replyId, event.data.text)
        } else if (event.name === 'done') {
          completed = true
        }
      }
      if (!completed) throw new Error('The answer was interrupted. Try asking again.')
      if (!receivedAnswer) throw new Error('No answer was returned. Try asking again.')
      setStatus('Answer ready.')
    } catch (error) {
      patchMessage(replyId, {
        content: error instanceof Error ? error.message : 'The request failed.',
        thinking: false,
        error: true,
      })
      setStatus('')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="workspace">
      <Sidebar request={request} expanded={documentsOpen} busy={busy} hasConversation={hasConversation}
        onClose={closeDocuments} onNewChat={newChat} />
      <main className="workspace-main" aria-label="Document chat">
        <ChatHeader email={email} documentsButton={documentsButton} documentsOpen={documentsOpen}
          onToggleDocuments={() => setDocumentsOpen((open) => !open)} onSignOut={onSignOut} />
        <span className="sr-only" role="status">{status}</span>
        <div className={`workspace-body${hasConversation ? '' : ' workspace-empty'}`}>
          {hasConversation ? <MessageList messages={messages} status={status} /> : <Welcome />}
          <Composer key={chatVersion} busy={busy} showStarters={!hasConversation} focusOnMount={chatVersion > 0}
            onAsk={handleAsk} />
        </div>
      </main>
    </div>
  )
}
