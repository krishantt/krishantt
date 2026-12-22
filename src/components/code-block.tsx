import { isValidElement, type ReactNode } from "react"

// Minimal regex-based tokenizer for YAML, JS/TS, Go, bash.
// Falls back to plain text for unknown languages.

type Token = { text: string; cls?: string }

const RULES: Record<string, Array<[RegExp, string]>> = {
  yaml: [
    [/^#[^\n]*/, "cm"],
    [/^"(?:[^"\\]|\\.)*"|^'(?:[^'\\]|\\.)*'/, "str"],
    [/^\b(?:true|false|null|yes|no)\b/, "kw"],
    [/^\b\d+(?:\.\d+)?\b/, "num"],
    [/^[\w-]+(?=\s*:)/, "key"],
  ],
  javascript: [
    [/^\/\/[^\n]*|^\/\*[\s\S]*?\*\//, "cm"],
    [/^"(?:[^"\\]|\\.)*"|^'(?:[^'\\]|\\.)*'|^`(?:[^`\\]|\\.)*`/, "str"],
    [/^\b(?:import|export|const|let|var|function|return|class|if|else|for|while|async|await|type|interface|extends|new|this|typeof|from|default|void|null|undefined|true|false)\b/, "kw"],
    [/^\b\d+(?:\.\d+)?\b/, "num"],
  ],
  typescript: [
    [/^\/\/[^\n]*|^\/\*[\s\S]*?\*\//, "cm"],
    [/^"(?:[^"\\]|\\.)*"|^'(?:[^'\\]|\\.)*'|^`(?:[^`\\]|\\.)*`/, "str"],
    [/^\b(?:import|export|const|let|var|function|return|class|if|else|for|while|async|await|type|interface|extends|implements|new|this|typeof|keyof|from|default|void|null|undefined|true|false|readonly|enum|namespace|declare|as|infer|never)\b/, "kw"],
    [/^\b\d+(?:\.\d+)?\b/, "num"],
  ],
  go: [
    [/^\/\/[^\n]*|^\/\*[\s\S]*?\*\//, "cm"],
    [/^"(?:[^"\\]|\\.)*"|^`[^`]*`/, "str"],
    [/^\b(?:package|import|func|var|const|type|struct|interface|return|if|else|for|range|switch|case|default|go|chan|select|defer|map|make|new|nil|true|false|error|string|int|int64|bool|byte|any)\b/, "kw"],
    [/^\b\d+(?:\.\d+)?\b/, "num"],
  ],
  bash: [
    [/^#[^\n]*/, "cm"],
    [/^"(?:[^"\\]|\\.)*"|^'[^']*'/, "str"],
    [/^\$[\w{][^}\s]*}?/, "num"],
  ],
}
RULES.ts = RULES.typescript
RULES.js = RULES.javascript
RULES.sh = RULES.bash

function tokenize(code: string, lang: string): Token[] {
  const rules = RULES[lang]
  if (!rules) return [{ text: code }]

  const tokens: Token[] = []
  let rem = code

  while (rem.length > 0) {
    let matched = false
    for (const [re, cls] of rules) {
      const m = re.exec(rem)
      if (m) {
        tokens.push({ text: m[0], cls })
        rem = rem.slice(m[0].length)
        matched = true
        break
      }
    }
    if (!matched) {
      const last = tokens[tokens.length - 1]
      if (last && !last.cls) last.text += rem[0]
      else tokens.push({ text: rem[0] })
      rem = rem.slice(1)
    }
  }
  return tokens
}

function getCodeProps(children: ReactNode) {
  if (!isValidElement<{ className?: string; metastring?: string; children?: ReactNode }>(children)) {
    return { lang: "", filename: "", code: "" }
  }
  const { className = "", metastring = "", children: raw } = children.props
  const lang = className.replace(/^language-/, "")
  const filename =
    metastring.match(/title="([^"]+)"/)?.[1] ??
    metastring.match(/title='([^']+)'/)?.[1] ??
    ""
  const code = typeof raw === "string" ? raw : ""
  return { lang, filename, code }
}

function copyToClipboard(text: string, btn: HTMLButtonElement) {
  void navigator.clipboard?.writeText(text).then(() => {
    btn.textContent = "Copied"
    setTimeout(() => { btn.textContent = "Copy" }, 1500)
  }).catch(()=>{btn.textContent="Select code to copy"})
}

export function CodeBlock({ children }: { children?: ReactNode }) {
  const { lang, filename, code } = getCodeProps(children)
  const tokens = code ? tokenize(code, lang) : []

  return (
    <div className="code-wrapper">
      {(filename || lang) ? (
        <div className="code-header">
          {filename ? (
            <span className="code-filename">{filename}</span>
          ) : (
            <span className="code-lang">{lang}</span>
          )}
          <button
            type="button"
            className="code-copy"
            onClick={(e) => copyToClipboard(code, e.currentTarget)}
            aria-label="Copy code"
          >
            Copy
          </button>
        </div>
      ) : null}
      <pre className={lang ? `language-${lang}` : undefined}>
        <code>
          {tokens.length > 0
            ? tokens.map((t, i) =>
                t.cls ? (
                  <span key={i} className={`token-${t.cls}`}>
                    {t.text}
                  </span>
                ) : (
                  t.text
                )
              )
            : code}
        </code>
      </pre>
    </div>
  )
}
