import { parseClasses, parseForExpression, parseModelPath, parseStaticValue, parseStyle, isValidModelPath } from './values'

function report(diagnostics, code, level, text, position) {
  const line = position && position.start && position.start.line
  const message = `[${code}] ${text}${line ? ` (line ${line})` : ''}`
  if (!diagnostics.some(item => item.message === message)) diagnostics.push({ level, message })
}

function location(node) {
  return node && node.position ? node.position : null
}

function camelize(name) {
  return String(name || '').replace(/-([a-z])/g, (match, letter) => letter.toUpperCase())
}

function convertGeneric(node, diagnostics, state, inContainer) {
  if (!node) return null
  if (node.type === 'containerDirective' || node.type === 'leafDirective' || node.type === 'textDirective') {
    if (node.name === 'slot') {
      if (!inContainer) {
        report(diagnostics, 'EM009', 'The slot directive must appear inside a component container; it was discarded.', location(node))
        return null
      }
      return {
        type: 'slot-directive',
        name: parseStaticValue(node.attributes && node.attributes.name) || 'default',
        children: convertChildren(node.children || [], diagnostics, state, true),
        position: location(node)
      }
    }
    return convertDirective(node, diagnostics, state)
  }
  const converted = { ...node }
  if (Array.isArray(node.children)) {
    converted.children = convertChildren(node.children, diagnostics, state, inContainer)
  }
  return converted
}

function childNodesForDirective(node, diagnostics, state) {
  const source = Array.isArray(node.children) ? node.children : []
  const children = []
  source.forEach((child) => {
    if (child && child.data && child.data.directiveLabel && Array.isArray(child.children)) {
      child.children.forEach((labelNode) => {
        const converted = convertGeneric(labelNode, diagnostics, state, true)
        if (converted) children.push(converted)
      })
      return
    }
    const converted = convertGeneric(child, diagnostics, state, true)
    if (converted) children.push(converted)
  })
  return children
}

function convertDirective(node, diagnostics, state) {
  if (node.name === 'vue-op') {
    if (state.depth > 0) {
      report(diagnostics, 'EM012', 'The vue-op directive must be declared at the document root; nested declarations are ignored.', location(node))
      return null
    }
    const sourceLines = String(state.source || '').split(/\r?\n/)
    const startLine = node.position && node.position.start ? node.position.start.line : 0
    const endLine = node.position && node.position.end ? node.position.end.line : 0
    return {
      type: 'vue-op',
      code: startLine && endLine > startLine ? sourceLines.slice(startLine, endLine - 1).join('\n') : '',
      emKey: state.nextKey++,
      position: location(node)
    }
  }
  const attributes = node.attributes || {}
  const schema = {
    type: 'el',
    name: node.name,
    emKey: state.nextKey++,
    props: {},
    bind: {},
    models: [],
    events: [],
    directives: [],
    if: null,
    show: null,
    for: null,
    forInvalid: false,
    classes: [],
    style: {},
    attrs: {},
    slots: { default: [] },
    warnings: [],
    position: location(node)
  }

  Object.keys(attributes).forEach((attributeName) => {
    const rawValue = attributes[attributeName]
    const value = rawValue == null || rawValue === '' ? true : rawValue

    if (attributeName === 'id') {
      schema.attrs.id = String(parseStaticValue(value))
      return
    }
    if (attributeName === 'class') {
      schema.classes = schema.classes.concat(parseClasses(parseStaticValue(value)))
      return
    }
    if (attributeName === 'style') {
      schema.style = { ...schema.style, ...parseStyle(parseStaticValue(value)) }
      return
    }
    if (attributeName.startsWith('v-bind:')) {
      schema.bind[camelize(attributeName.slice(7))] = String(value === true ? '' : value)
      return
    }
    if (attributeName === 'v-model' || attributeName.startsWith('v-model:')) {
      const arg = attributeName === 'v-model' ? 'value' : attributeName.slice(8)
      const path = String(value === true ? '' : value)
      if (!isValidModelPath(path)) {
        report(diagnostics, 'EM008', `v-model target must be a writable dot path; received "${path}".`, location(node))
        return
      }
      schema.models.push({ path, parts: parseModelPath(path), arg })
      return
    }
    if (attributeName === 'if' || attributeName === 'v-if') {
      schema.if = String(value === true ? '' : value)
      return
    }
    if (attributeName === 'show' || attributeName === 'v-show') {
      schema.show = String(value === true ? '' : value)
      return
    }
    if (attributeName === 'for' || attributeName === 'v-for') {
      schema.for = parseForExpression(String(value === true ? '' : value))
      if (!schema.for) {
        schema.forInvalid = true
        report(diagnostics, 'EM010', `Could not parse v-for expression "${value}"; the directive will not render.`, location(node))
      }
      return
    }
    const eventMatch = attributeName.match(/^on-(.+?)(\.native)?$/)
    if (eventMatch) {
      schema.events.push({ name: eventMatch[1], native: Boolean(eventMatch[2]), expression: String(value === true ? '' : value) })
      return
    }
    if (attributeName === 'v-loading' || attributeName === 'v-infinite-scroll') {
      const directiveValue = String(value === true ? 'true' : value)
      schema.directives.push({
        name: attributeName === 'v-loading' ? 'loading' : 'infinite-scroll',
        expression: directiveValue
      })
      return
    }
    if (attributeName.startsWith('v-')) {
      report(diagnostics, 'EM007', `Unsupported directive "${attributeName}" was ignored.`, location(node))
      return
    }
    schema.props[camelize(attributeName)] = parseStaticValue(value)
  })

  state.depth += 1
  const convertedChildren = childNodesForDirective(node, diagnostics, state)
  state.depth -= 1
  convertedChildren.forEach((child) => {
    if (child && child.type === 'slot-directive') {
      const slotName = String(child.name || 'default')
      if (!schema.slots[slotName]) schema.slots[slotName] = []
      schema.slots[slotName].push(...child.children)
      return
    }
    schema.slots.default.push(child)
  })
  return schema
}

function convertChildren(children, diagnostics, state, inContainer) {
  return (children || []).map(child => convertGeneric(child, diagnostics, state, inContainer)).filter(Boolean)
}

/** unified plugin: remark-directive nodes -> the framework-neutral Element UI schema. */
export function remarkElement(options = {}) {
  return (tree) => {
    const diagnostics = options.diagnostics || []
    const state = { nextKey: 1, depth: 0, source: options.source || '' }
    tree.children = convertChildren(tree.children || [], diagnostics, state, false)
    return tree
  }
}

export default remarkElement
