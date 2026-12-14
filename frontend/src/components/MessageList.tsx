import { useLayoutEffect, useRef } from 'react'

import type { ChatMessage } from '../types.ts'
import Message from './Message.tsx'

export default function MessageList({ messages, status }: { messages: ChatMessage[]; status: string }) {
  const listRef = useRef<HTMLDivElement>(null)
  const follow = useRef(true)
  const previousCount = useRef(0)

  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    if (messages.length !== previousCount.current) follow.current = true
    previousCount.current = messages.length
    if (follow.current) list.scrollTop = list.scrollHeight
  }, [messages, status])

  return (
    <div className="message-scroll" ref={listRef} onScroll={(event) => {
      const list = event.currentTarget
      follow.current = list.scrollHeight - list.scrollTop - list.clientHeight < 64
    }}>
      <div className="message-list">
        {messages.map((message) => (
          <Message key={message.id} message={message} status={status} />
        ))}
      </div>
    </div>
  )
}
