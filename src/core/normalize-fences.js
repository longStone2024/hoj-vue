function addDiagnostic(diagnostics, code, text, line) {
  const lineSuffix = line ? ` (line ${line})` : ''
  const message = `[${code}] ${text}${lineSuffix}`
  if (!diagnostics.some(item => item.message === message)) diagnostics.push({ level: 'warn', message })
}

function normalizeContainerLabel(line) {
  return line.replace(/^(\s*:{3,}[A-Za-z][A-Za-z0-9-]*)(\{[^{}]*\})[ \t]+(.+?)\s*$/, (match, head, attributes, label) => {
    const escapedLabel = label.replace(/([\\\[\]])/g, '\\$1')
    return `${head}[${escapedLabel}]${attributes}`
  })
}

/** Normalize equal-length author fences into parser-safe nested fences. */
export function normalizeFences(source) {
  const diagnostics = []
  const lines = String(source == null ? '' : source).split(/\r?\n/).map(normalizeContainerLabel)
  const stack = []
  const frames = []
  const closers = new Map()
  let maxDepth = 0
  let codeFence = null

  lines.forEach((line, index) => {
    const fence = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/)
    if (codeFence) {
      if (fence && fence[1][0] === codeFence.char && fence[1].length >= codeFence.length && /^\s*$/.test(fence[2])) {
        codeFence = null
      }
      return
    }
    if (fence) {
      codeFence = { char: fence[1][0], length: fence[1].length }
      return
    }

    const closeMatch = line.match(/^(\s*)(:{3,})\s*$/)
    if (closeMatch) {
      const frame = stack.pop()
      if (frame) {
        frame.closeLine = index
        closers.set(index, frame)
      } else {
        addDiagnostic(diagnostics, 'EM005', 'Extra container closing fence was left as text.', index + 1)
      }
      return
    }

    const openMatch = line.match(/^(\s*)(:{3,})([A-Za-z][A-Za-z0-9-]*)(.*)$/)
    if (!openMatch) return
    const frame = {
      line: index,
      depth: stack.length + 1,
      prefix: openMatch[1],
      originalLength: openMatch[2].length,
      suffix: `${openMatch[3]}${openMatch[4]}`
    }
    frames.push(frame)
    stack.push(frame)
    maxDepth = Math.max(maxDepth, stack.length)
  })

  stack.forEach(frame => addDiagnostic(diagnostics, 'EM004', 'Container directive is not closed; add a matching ::: fence.', frame.line + 1))

  frames.forEach((frame) => {
    const normalizedLength = 3 + (maxDepth - frame.depth)
    lines[frame.line] = `${frame.prefix}${':'.repeat(normalizedLength)}${frame.suffix}`
    if (frame.closeLine !== undefined) {
      const close = lines[frame.closeLine].match(/^(\s*):{3,}(\s*)$/)
      if (close) lines[frame.closeLine] = `${close[1]}${':'.repeat(normalizedLength)}${close[2]}`
    }
  })

  return { value: lines.join('\n'), diagnostics }
}

export default normalizeFences
