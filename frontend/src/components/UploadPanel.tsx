import { useRef, useState, type DragEvent } from 'react'

import { uploadDocument, type ApiRequest } from '../api.ts'
import type { UploadResponse } from '../types.ts'
import Icon from './Icon.tsx'

const ACCEPTED_FILES = '.pdf,.docx,.pptx,.xlsx,.txt,.md,.markdown,.csv,.tsv,.json,.yaml,.yml,.xml,.log,.html,.htm'

export default function UploadPanel({ request }: { request: ApiRequest }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  const [uploads, setUploads] = useState<UploadResponse[]>([])

  function selectFile(next: File | null) {
    if (uploading) return
    setError('')
    setFile(next)
  }

  function handleDrop(event: DragEvent<HTMLButtonElement>) {
    event.preventDefault()
    setDragging(false)
    if (uploading) return

    const { files } = event.dataTransfer
    if (files.length !== 1) {
      setError('Drop one file at a time.')
      return
    }
    selectFile(files[0])
  }

  async function handleUpload() {
    if (!file || uploading) return

    setUploading(true)
    setError('')
    try {
      const data = await uploadDocument(request, file)
      setUploads((current) => [data, ...current.filter((upload) => upload.document_id !== data.document_id)])
      setFile(null)
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Upload failed.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <section className="uploads" aria-labelledby="documents-heading">
      <h2 id="documents-heading">Documents</h2>
      <input ref={inputRef} type="file" accept={ACCEPTED_FILES} hidden
        onChange={(event) => {
          const input = event.currentTarget
          if (input.files?.[0]) selectFile(input.files[0])
          input.value = ''
        }} />
      <button className={`upload-drop${dragging ? ' is-dragging' : ''}`} type="button" disabled={uploading}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault()
          if (!uploading) setDragging(true)
        }}
        onDragLeave={(event) => {
          if (!event.relatedTarget || !event.currentTarget.contains(event.relatedTarget as Node)) setDragging(false)
        }}
        onDrop={handleDrop}
        aria-describedby="upload-help">
        <span className="upload-drop-icon"><Icon name="upload" /></span>
        <strong>Choose a file</strong>
        <span>or drag and drop it here</span>
      </button>
      <p className="upload-help" id="upload-help">PDF, Word, PowerPoint, Excel, text, Markdown, HTML and more</p>
      {file && (
        <div className="upload-selection">
          <div className="uploaded-file">
            <Icon name="file" size={17} />
            <span title={file.name}>{file.name}</span>
            <button className="icon-button" type="button" disabled={uploading} aria-label="Remove selected file"
              onClick={() => selectFile(null)}><Icon name="close" size={15} /></button>
          </div>
          <button className="primary-button" type="button" disabled={uploading} onClick={handleUpload}>
            {uploading ? 'Indexing…' : 'Upload & index'}
          </button>
        </div>
      )}
      <div className="upload-status" role="status">
        {uploading ? 'Reading and indexing the file…' : uploads[0] && !file && `Indexed ${uploads[0].filename}.`}
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="upload-history">
        <h3>Uploaded this session</h3>
        {uploads.length === 0 ? (
          <p className="upload-empty"><Icon name="file" size={17} /> No uploads yet</p>
        ) : (
          <ul>
            {uploads.map((upload) => (
              <li key={upload.document_id} className="uploaded-file">
                <Icon name="file" size={17} />
                <span title={upload.filename}>{upload.filename}</span>
                <span className="upload-check" role="img" aria-label="Indexed"><Icon name="check" size={15} /></span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
