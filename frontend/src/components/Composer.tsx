import { useLayoutEffect, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'

import type { MetadataFilters } from '../types.ts'
import Icon from './Icon.tsx'

const starters = [
  { icon: 'list', label: 'Summarize', prompt: 'Summarize the key points in my documents.' },
  { icon: 'search', label: 'Find details', prompt: 'Which dates, deadlines, or milestones are mentioned in my documents?' },
  { icon: 'compare', label: 'Compare themes', prompt: 'Compare the main themes across my documents.' },
] as const

const filterFields = [
  { name: 'source', label: 'Filename', placeholder: 'notes.pdf' },
  { name: 'file_type', label: 'File type', placeholder: 'pdf' },
  { name: 'page', label: 'Page', type: 'number' },
  { name: 'slide', label: 'Slide', type: 'number' },
  { name: 'sheet', label: 'Sheet' },
] as const

interface ComposerProps {
  busy: boolean
  showStarters: boolean
  focusOnMount: boolean
  onAsk: (question: string, metadataFilters: MetadataFilters) => void
}

export default function Composer({ busy, showStarters, focusOnMount, onAsk }: ComposerProps) {
  const [question, setQuestion] = useState('')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [filters, setFilters] = useState<Partial<Record<(typeof filterFields)[number]['name'], string>>>({})
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const filterButton = useRef<HTMLButtonElement>(null)
  const sourceField = useRef<HTMLInputElement>(null)
  const filterCount = Object.values(filters).filter(Boolean).length

  useLayoutEffect(() => {
    if (focusOnMount) textareaRef.current?.focus()
  }, [focusOnMount])

  useLayoutEffect(() => {
    if (filtersOpen) sourceField.current?.focus()
  }, [filtersOpen])

  useLayoutEffect(() => {
    const textarea = textareaRef.current
    if (!textarea) return
    textarea.style.height = 'auto'
    textarea.style.height = `${Math.min(textarea.scrollHeight, 144)}px`
  }, [question])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = question.trim()
    if (!trimmed || busy) return

    onAsk(trimmed, {
      source: filters.source || undefined,
      file_type: filters.file_type?.trim().toLowerCase() || undefined,
      page: Number(filters.page) || undefined,
      slide: Number(filters.slide) || undefined,
      sheet: filters.sheet || undefined,
    })
    setQuestion('')
    setFiltersOpen(false)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      event.currentTarget.form?.requestSubmit()
    }
  }

  return (
    <div className="composer-dock">
      <form className="composer" onSubmit={handleSubmit}>
        <textarea ref={textareaRef} rows={1} maxLength={2000} value={question}
          onChange={(event) => setQuestion(event.target.value)} onKeyDown={handleKeyDown}
          placeholder="Ask a question about your documents…" aria-label="Your question" />
        <div id="source-filters" className="source-filters" hidden={!filtersOpen}
          onInvalid={() => setFiltersOpen(true)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              setFiltersOpen(false)
              filterButton.current?.focus()
            }
          }}>
          {filterFields.map((field) => (
            <label key={field.name}>
              {field.label}
              <input ref={field.name === 'source' ? sourceField : undefined} name={field.name}
                type={'type' in field ? field.type : 'text'} min={'type' in field ? 1 : undefined}
                placeholder={'placeholder' in field ? field.placeholder : undefined}
                value={filters[field.name] ?? ''}
                onChange={(event) => setFilters({ ...filters, [field.name]: event.target.value })} />
            </label>
          ))}
          {filterCount > 0 && <button className="clear-filters" type="button" onClick={() => setFilters({})}>Clear filters</button>}
        </div>
        <div className="composer-actions">
          <button ref={filterButton} className="filter-button" type="button" aria-expanded={filtersOpen} aria-controls="source-filters"
            onClick={() => setFiltersOpen((current) => !current)}>
            <Icon name="filter" size={17} /> Filter sources
            {filterCount > 0 && <span className="filter-count" aria-label={`${filterCount} active`}>{filterCount}</span>}
          </button>
          <div className="composer-submit">
            <span className="keyboard-hint">Shift+Enter for a new line</span>
            <button className="send-button" type="submit" aria-label="Send question" title="Send question"
              disabled={busy || !question.trim()}>
              <Icon name="send" size={21} />
            </button>
          </div>
        </div>
      </form>
      {showStarters && (
        <div className="starters" aria-label="Suggested prompts">
          {starters.map(({ icon, label, prompt }) => (
            <button key={label} className="starter" type="button" onClick={() => {
              setQuestion(prompt)
              textareaRef.current?.focus()
            }}>
              <Icon name={icon} size={18} /> <span>{label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
