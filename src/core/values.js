const NUMBER_PATTERN = /^-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i

export function parseStaticValue(value) {
  if (value === null || value === undefined || value === '') return true
  const stringValue = String(value)
  if (stringValue === 'true') return true
  if (stringValue === 'false') return false
  if (stringValue === 'null') return null
  if (NUMBER_PATTERN.test(stringValue)) return Number(stringValue)
  if ((stringValue[0] === '[' && stringValue[stringValue.length - 1] === ']') ||
      (stringValue[0] === '{' && stringValue[stringValue.length - 1] === '}')) {
    try {
      return JSON.parse(stringValue)
    } catch (error) {
      return stringValue
    }
  }
  return stringValue
}

function toCamelCase(property) {
  return property.replace(/-([a-z])/g, (match, letter) => letter.toUpperCase())
}

export function parseStyle(value) {
  if (!value) return {}
  if (typeof value === 'object' && !Array.isArray(value)) return value
  const source = String(value).trim()
  if (source[0] === '{') {
    try {
      const parsed = JSON.parse(source)
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed
    } catch (error) {
      // Fall back to CSS declarations.
    }
  }
  return source.split(';').reduce((style, declaration) => {
    const colon = declaration.indexOf(':')
    if (colon < 1) return style
    const name = declaration.slice(0, colon).trim()
    const entry = declaration.slice(colon + 1).trim()
    if (name && entry) style[toCamelCase(name)] = entry
    return style
  }, {})
}

export function parseForExpression(expression) {
  const match = String(expression || '').trim().match(/^\s*(?:\(\s*([\w$]+)(?:\s*,\s*([\w$]+))?(?:\s*,\s*([\w$]+))?\s*\)|([\w$]+))\s+(?:in|of)\s+([\s\S]+)$/)
  if (!match) return null
  const variables = match[1] ? [match[1], match[2], match[3]].filter(Boolean) : [match[4]]
  return {
    item: variables[0],
    key: variables.length === 3 ? variables[1] : null,
    index: variables.length >= 2 ? variables[variables.length - 1] : null,
    expression: match[5].trim()
  }
}

export function isValidModelPath(path) {
  const value = String(path || '').trim()
  if (!/^[A-Za-z_$][\w$]*(?:(?:\.[A-Za-z_$][\w$]*)|(?:\[(?:\d+|"[^"\\]*"|'[^'\\]*')\]))+$/.test(value)) return false
  return true
}

export function parseModelPath(path) {
  return String(path || '').replace(/\[(\d+)\]/g, '.$1').replace(/\[(["'])(.*?)\1\]/g, '.$2').split('.').filter(Boolean)
}

export function parseClasses(value) {
  if (Array.isArray(value)) return value.reduce((all, item) => all.concat(parseClasses(item)), [])
  return String(value || '').split(/\s+/).filter(Boolean)
}
