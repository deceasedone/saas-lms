import ReactMarkdown, { type Components } from "react-markdown"

const styles: Components = {
  h1: ({ children }) => <h2 className="text-2xl font-bold text-ink mt-6 mb-3">{children}</h2>,
  h2: ({ children }) => <h3 className="text-xl font-semibold text-ink mt-5 mb-2">{children}</h3>,
  h3: ({ children }) => <h4 className="text-lg font-medium text-ink mt-4 mb-2">{children}</h4>,
  p: ({ children }) => <p className="text-ink/80 mb-3">{children}</p>,
  ul: ({ children }) => <ul className="ml-6 mb-3 list-disc space-y-1 text-ink/90">{children}</ul>,
  ol: ({ children }) => <ol className="ml-6 mb-3 list-decimal space-y-1 text-ink/90">{children}</ol>,
  strong: ({ children }) => <strong className="font-semibold text-ink">{children}</strong>,
  code: ({ children }) => <code className="rounded bg-blush/20 px-1 font-mono text-sm">{children}</code>,
  pre: ({ children }) => <pre className="mb-3 whitespace-pre-wrap rounded-lg bg-ink/5 p-3">{children}</pre>,
  hr: () => <hr className="my-5 border-blush/40" />,
}

/** The AI sometimes writes headings as "## # Title". Code blocks are left alone. */
const cleanHeadings = (notes: string) =>
  notes
    .split(/(```[\s\S]*?```)/)
    .map((part, i) => (i % 2 ? part : part.replace(/^(#{1,6}) +(?:#+ +)+/gm, "$1 ")))
    .join("")

const NotesContent = ({ notes }: { notes: string }) => (
  <ReactMarkdown components={styles}>{cleanHeadings(notes)}</ReactMarkdown>
)

export default NotesContent
