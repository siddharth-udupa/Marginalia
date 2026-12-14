import Icon from './Icon.tsx'

export function DocumentIllustration() {
  return (
    <div className="document-art" aria-hidden="true">
      <div className="document-art-orbit" />
      <div className="document-art-sheet document-art-back" />
      <div className="document-art-sheet document-art-front">
        <span className="document-art-heading" />
        <span />
        <span className="document-art-highlight" />
        <span />
        <span />
      </div>
      <span className="document-art-search"><Icon name="search" size={24} /></span>
    </div>
  )
}

export default function Welcome() {
  return (
    <div className="welcome">
      <DocumentIllustration />
      <h1>Ask your documents.</h1>
      <p>Find answers in your files and trace them back to the original passages.</p>
    </div>
  )
}
