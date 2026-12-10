interface CodeBlockProps {
  title: string
  language: string
  code: string
}

export function CodeBlock({ title, language, code }: CodeBlockProps) {
  return (
    <section className="code-panel">
      <header className="code-panel__head">
        <h2>{title}</h2>
        <span>{language}</span>
      </header>
      <pre>
        <code>{code.trim()}</code>
      </pre>
    </section>
  )
}
