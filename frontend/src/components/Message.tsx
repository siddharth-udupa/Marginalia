import type { PhrasingContent, Root, Text } from 'mdast'
import Markdown from 'react-markdown'
import { SKIP, visit } from 'unist-util-visit'

import type { ChatMessage } from '../types.ts'
import Icon from './Icon.tsx'
import Sources from './Sources.tsx'

interface MessageProps {
  message: ChatMessage
  status: string
}

function documentCitations(messageId: string, sourceCount: number) {
  return function transform(tree: Root) {
    visit(tree, (node, index, parent) => {
      if (node.type === 'link' || node.type === 'linkReference') return SKIP
      if (node.type !== 'text' || index === undefined || !parent) return
      if (parent.type !== 'paragraph' && parent.type !== 'heading' &&
        parent.type !== 'emphasis' && parent.type !== 'strong' && parent.type !== 'delete' &&
        parent.type !== 'tableCell') return

      const segments = node.value.split(/(\[Source [1-9]\d*\])/g)
      if (segments.length === 1) return

      const children = segments.flatMap<PhrasingContent>((value, part) => {
        if (!value) return []
        const text: Text = { type: 'text', value }
        const number = part % 2 === 1 ? Number(value.slice(8, -1)) : 0
        if (number < 1 || number > sourceCount) return [text]
        return [{ type: 'link' as const, url: `#${messageId}-source-${number}`, children: [text] }]
      })

      parent.children.splice(index, 1, ...children)
      return index + children.length
    })
  }
}

export default function Message({ message, status }: MessageProps) {
  if (message.role === 'user') {
    return <article className="question-message" aria-label="Your question">{message.content}</article>
  }

  const sources = message.sources
  const sourceCount = message.usedContext ? sources?.length ?? 0 : 0

  return (
    <article className="answer-message">
      <div className="answer-mark"><Icon name="layers" size={19} /></div>
      <div className="answer-body">
        <h2>Marginalia</h2>
        {message.thinking ? (
          <p className="answer-progress"><span className="spinner" aria-hidden="true" /> {status}</p>
        ) : message.error ? (
          <p className="form-error" role="alert">{message.content}</p>
        ) : (
          <div className="answer-text">
            <Markdown
              skipHtml
              disallowedElements={['img']}
              remarkPlugins={sourceCount ? [() => documentCitations(message.id, sourceCount)] : []}
              components={{
                a({ href, children }) {
                  if (href?.startsWith(`#${message.id}-source-`)) {
                    return <a className="citation-link" href={href} onClick={(event) => {
                      const detail = document.getElementById(href.slice(1))
                      if (!(detail instanceof HTMLDetailsElement)) return
                      event.preventDefault()
                      detail.open = true
                      detail.querySelector('summary')?.focus()
                      detail.scrollIntoView({ block: 'nearest' })
                    }}>{children}</a>
                  }
                  return <a href={href} target="_blank" rel="noreferrer">{children}</a>
                },
              }}
            >
              {message.content}
            </Markdown>
          </div>
        )}

        {!message.thinking && !message.error && sources && (
          <Sources messageId={message.id} sources={sources} usedContext={message.usedContext} />
        )}
      </div>
    </article>
  )
}
