import type { SourceChunk } from '../types.ts'
import Icon from './Icon.tsx'

interface SourcesProps {
  messageId: string
  sources: SourceChunk[]
  usedContext?: boolean
}

export default function Sources({ messageId, sources, usedContext }: SourcesProps) {
  if (!usedContext || sources.length === 0) {
    return (
      <p className="context-note"><Icon name="info" size={16} /> No matching document passages.</p>
    )
  }

  return (
    <section className="answer-sources" aria-label="Document sources">
      <h3><Icon name="layers" size={16} /> Document sources <span>{sources.length}</span></h3>
      {sources.map((source, index) => {
        const location = ['page', 'slide', 'sheet']
          .map((key) => [key, source.metadata?.[key]])
          .find(([, value]) => value !== undefined)
        const number = index + 1

        return (
          <details key={source.chunk_id} id={`${messageId}-source-${number}`} className="source-detail">
            <summary>
              <span className="source-index" aria-label={`Source ${number}`}>{number}</span>
              <span className="source-description">
                <strong>{source.filename}</strong>
                <span className="source-location">{location
                  ? `${location[0]} ${location[1]}`
                  : `Chunk ${source.chunk_index}`}</span>
              </span>
              <span className="source-match" title="Semantic similarity">{Math.round(source.similarity * 100)}% match</span>
              <Icon name="next" size={15} />
            </summary>
            <blockquote>{source.content}</blockquote>
          </details>
        )
      })}
    </section>
  )
}
