import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import remarkDirective from 'remark-directive'
import { normalizeFences } from './normalize-fences'
import { remarkElement } from './remark-element'

function addDiagnostic(diagnostics, code, text, line) {
  const message = `[${code}] ${text}${line ? ` (line ${line})` : ''}`
  if (!diagnostics.some(item => item.message === message)) diagnostics.push({ level: 'warn', message })
}

function inspectSource(source, diagnostics) {
  const lines = String(source || '').split(/\r?\n/)
  let codeFence = null
  lines.forEach((line, index) => {
    const fence = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/)
    if (codeFence) {
      if (fence && fence[1][0] === codeFence.char && fence[1].length >= codeFence.length && /^\s*$/.test(fence[2])) codeFence = null
      return
    }
    if (fence) {
      codeFence = { char: fence[1][0], length: fence[1].length }
      return
    }
    const shorthand = /(?:^|\s)(?::[A-Za-z_$][\w$-]*|@[A-Za-z_$][\w$:-]*)\s*=/g
    let match
    while ((match = shorthand.exec(line))) {
      addDiagnostic(diagnostics, 'EM003', 'Use v-bind:prop or on-event instead of Vue :prop or @event shorthand.', index + 1)
    }
    const directiveStart = line.match(/^\s*:{3,}(.*)$/)
    if (directiveStart && directiveStart[1].trim() && !/^[A-Za-z][A-Za-z0-9-]*(?:\s|\[|\{|$)/.test(directiveStart[1].trim())) {
      addDiagnostic(diagnostics, 'EM006', 'Container directive syntax was not recognized; the original text was preserved.', index + 1)
    }
  })
}

export function parseElementMarkdown(source, options = {}) {
  const diagnostics = []
  const rawSource = String(source == null ? '' : source)
  inspectSource(rawSource, diagnostics)
  const normalized = normalizeFences(rawSource)
  normalized.diagnostics.forEach(item => {
    if (!diagnostics.some(existing => existing.message === item.message)) diagnostics.push(item)
  })
  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkDirective)
    .use(remarkElement, { diagnostics, source: normalized.value })
  const parsed = processor.parse(normalized.value)
  const tree = processor.runSync(parsed)
  return {
    value: normalized.value,
    schema: tree.children || [],
    diagnostics,
    options: options || {}
  }
}

export default parseElementMarkdown
