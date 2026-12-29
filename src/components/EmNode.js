import { evaluateExpression, forEntries, getActionFunction, getPath, isSafeUrl, resolveComponent, setPath, slotNeedsScope } from '../core/runtime'
import { isFormComponent } from '../core/catalog'
import { parseStaticValue } from '../core/values'

const EmResult = {
  name: 'ElResult',
  props: {
    icon: { type: String, default: 'info' },
    title: { type: String, default: '' },
    subTitle: { type: String, default: '' }
  },
  render(h) {
    return h('div', { class: 'em-result' }, [
      h('i', { class: ['el-icon-' + this.icon, 'em-result__icon'] }),
      h('div', { class: 'em-result__title' }, [this.title]),
      h('div', { class: 'em-result__subtitle' }, [this.subTitle]),
      this.$slots.extra ? h('div', { class: 'em-result__extra' }, this.$slots.extra) : null
    ].filter(Boolean))
  }
}

const EmDescriptionsItem = {
  name: 'ElDescriptionsItem',
  props: {
    label: { type: String, default: '' }
  },
  render(h) {
    return h('div', { class: 'em-descriptions-item' }, [
      h('div', { class: 'em-descriptions-item__label' }, [this.label]),
      h('div', { class: 'em-descriptions-item__content' }, this.$slots.default || [])
    ])
  }
}

const EmDescriptions = {
  name: 'ElDescriptions',
  props: {
    title: { type: String, default: '' },
    border: { type: Boolean, default: false },
    column: { type: Number, default: 3 }
  },
  render(h) {
    return h('section', { class: ['em-descriptions', { 'is-bordered': this.border }] }, [
      this.title ? h('div', { class: 'em-descriptions__title' }, [this.title]) : null,
      h('div', { class: 'em-descriptions__body', style: { gridTemplateColumns: `repeat(${Math.max(1, this.column)}, minmax(0, 1fr))` } }, this.$slots.default || [])
    ].filter(Boolean))
  }
}

const EmStatistic = {
  name: 'ElStatistic',
  props: {
    title: { type: String, default: '' },
    value: { type: [Number, String], default: 0 },
    precision: { type: Number, default: 0 },
    groupSeparator: { type: String, default: ',' },
    prefix: { type: String, default: '' },
    suffix: { type: String, default: '' }
  },
  render(h) {
    const numericValue = Number(this.value)
    const formatted = Number.isFinite(numericValue)
      ? numericValue.toLocaleString(undefined, { minimumFractionDigits: this.precision, maximumFractionDigits: this.precision }).replace(/,/g, this.groupSeparator)
      : String(this.value)
    return h('div', { class: 'el-statistic' }, [
      h('div', { class: 'el-statistic__head' }, [this.title]),
      h('div', { class: 'el-statistic__content' }, [
        this.prefix ? h('span', { class: 'el-statistic__prefix' }, [this.prefix]) : null,
        h('span', { class: 'el-statistic__number' }, [formatted]),
        this.suffix ? h('span', { class: 'el-statistic__suffix' }, [this.suffix]) : null
      ].filter(Boolean))
    ])
  }
}

function reportError(report, code, text, position) {
  const line = position && position.start && position.start.line
  report({ level: 'error', message: `[${code}] ${text}${line ? ` (line ${line})` : ''}` })
}

function evaluate(expression, environment, report, node, fallback) {
  try {
    return evaluateExpression(expression, environment)
  } catch (error) {
    reportError(report, 'EM002', `Expression could not be evaluated: ${String(expression)}.`, node.position)
    return fallback
  }
}

export function renderMarkdownNodes(vm, nodes, environment, suffix) {
  const children = []
  ;(nodes || []).forEach((node) => {
    const rendered = renderMarkdownNode(vm, node, environment, suffix)
    if (rendered == null || rendered === false) return
    if (Array.isArray(rendered)) children.push(...rendered)
    else children.push(rendered)
  })
  return children
}

function withSlot(vm, vnode, slotName, key) {
  if (typeof vnode === 'string' || typeof vnode === 'number') {
    return vm.$createElement('span', { slot: slotName, key }, [String(vnode)])
  }
  if (vnode && vnode.data) vnode.data.slot = slotName
  return vnode
}

function componentNotFound(vm, node, environment, suffix) {
  const fallbackChildren = renderMarkdownNodes(vm, node.slots && node.slots.default, environment, suffix)
  return vm.$createElement('div', {
    key: `${node.emKey}${suffix || ''}`,
    class: 'em-component-error',
    attrs: { role: 'alert' }
  }, [
    vm.$createElement('strong', `[EM001] Unknown component: ${node.name}`),
    ...fallbackChildren
  ])
}

function renderElement(vm, node, environment, suffix) {
  const options = environment.options || {}
  const allowExpressions = options.allowExpressions === true
  const report = environment.report

  if (node.forInvalid) return null
  if (options.safeMode !== false && isFormComponent(node.name)) {
    reportError(report, 'EM011', `Form component "${node.name}" is disabled by safety mode.`, node.position)
    return vm.$createElement('div', {
      key: `${node.emKey}${suffix || ''}`,
      class: 'em-component-warning',
      attrs: { role: 'note' }
    }, [vm.$createElement('strong', `[EM011] ${node.name} is disabled in safety mode.`)])
  }
  if (node.if && allowExpressions) {
    const visible = evaluate(node.if, environment, report, node, true)
    if (visible === false || visible === null || visible === undefined) return null
  }

  const component = resolveComponent(vm, node.name)
  if (!component) return componentNotFound(vm, node, environment, suffix)

  const props = { ...(node.props || {}) }
  if (options.safeMode !== false && (node.events || []).some(event => !getActionFunction(event.expression, environment.actions))) {
    props.disabled = true
  }
  const attrs = { ...(node.attrs || {}) }
  const style = { ...(node.style || {}) }
  if (allowExpressions) {
    Object.keys(node.bind || {}).forEach((name) => {
      const value = evaluate(node.bind[name], environment, report, node, undefined)
      if (value !== undefined) props[name] = value
    })
  } else {
    Object.keys(node.bind || {}).forEach((name) => { props[name] = node.bind[name] })
  }

  const listeners = {}
  const nativeListeners = {}
  if (allowExpressions) {
    (node.models || []).forEach((model) => {
      props[model.arg] = getPath(environment.scope || {}, model.parts)
      const eventName = model.arg === 'value' ? 'input' : `update:${model.arg}`
      listeners[eventName] = value => setPath(vm, environment.scope || {}, model.parts, value)
    })
    ;(node.events || []).forEach((event) => {
      const target = event.native ? nativeListeners : listeners
      target[event.name] = (...args) => {
        const eventEnvironment = { ...environment, event: args[0], args }
        const result = evaluate(event.expression, eventEnvironment, report, node, undefined)
        const action = getActionFunction(event.expression, environment.actions)
        if (typeof result === 'function' && action) return action.apply(environment.actions, args)
        return result
      }
    })
  } else {
    (node.models || []).forEach((model) => { props[model.arg] = model.path })
  }

  if (node.show && allowExpressions) {
    const visible = evaluate(node.show, environment, report, node, true)
    if (visible === false || visible === null || visible === undefined) style.display = 'none'
  }

  const key = `${node.emKey}${suffix || ''}`
  const directives = (node.directives || []).map((directive) => {
    if (directive.name === 'infinite-scroll') {
      return {
        name: directive.name,
        value: (...args) => {
          const result = evaluate(directive.expression, environment, report, node, undefined)
          const action = getActionFunction(directive.expression, environment.actions)
          if (typeof result === 'function' && action) return action.apply(environment.actions, args)
          return undefined
        }
      }
    }
    return {
      name: directive.name,
      value: allowExpressions
        ? evaluate(directive.expression, environment, report, node, false)
        : parseStaticValue(directive.expression)
    }
  })
  const data = {
    key,
    props,
    attrs,
    class: (node.classes || []).join(' '),
    style,
    directives,
    on: listeners,
    nativeOn: nativeListeners,
    scopedSlots: {}
  }
  const slots = node.slots || { default: [] }
  const defaultNodes = slots.default || []
  const defaultHasScope = slotNeedsScope(defaultNodes)
  const renderSlot = (nodes, slotData, slotSuffix) => renderMarkdownNodes(vm, nodes, { ...environment, slot: slotData }, slotSuffix)

  if (defaultHasScope) {
    data.scopedSlots.default = slotData => renderSlot(defaultNodes, slotData, suffix)
  }
  const children = defaultHasScope ? [] : renderSlot(defaultNodes, environment.slot, suffix)

  Object.keys(slots).filter(name => name !== 'default').forEach((name) => {
    const slotNodes = slots[name] || []
    const needsScope = slotNeedsScope(slotNodes)
    data.scopedSlots[name] = slotData => renderSlot(slotNodes, slotData, `${suffix || ''}-${name}`)
    if (!needsScope) {
      renderSlot(slotNodes, environment.slot, `${suffix || ''}-${name}`).forEach((vnode, index) => {
        children.push(withSlot(vm, vnode, name, `${key}-${name}-${index}`))
      })
    }
  })

  return vm.$createElement(component, data, children)
}

function renderTable(vm, node, environment, suffix) {
  const alignments = node.align || []
  const children = []
  ;(node.children || []).forEach((child) => {
    if (child.type === 'tableRow') {
      const cells = (child.children || []).map((cell, index) => {
        const tag = child.position && child.position.start && node.children[0] === child ? 'th' : 'td'
        const align = alignments[index]
        return vm.$createElement(tag, { style: align ? { textAlign: align } : {} }, renderMarkdownNodes(vm, cell.children, environment, suffix))
      })
      children.push(vm.$createElement('tr', {}, cells))
    }
  })
  const headCount = node.children && node.children[0] && node.children[0].type === 'tableRow' ? 1 : 0
  const head = headCount ? children.slice(0, 1) : []
  const body = headCount ? children.slice(1) : children
  return vm.$createElement('table', { key: `md-table-${suffix || 'root'}`, class: 'em-markdown-table' }, [
    ...(head.length ? [vm.$createElement('thead', {}, head)] : []),
    vm.$createElement('tbody', {}, body)
  ])
}

export function renderMarkdownNode(vm, node, environment = {}, suffix = '') {
  if (node == null) return null
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return renderMarkdownNodes(vm, node, environment, suffix)
  if (node.type === 'vue-op') {
    if (environment.options && environment.options.safeMode === false) return null
    const message = vm.$t ? vm.$t('m.Editor_ElementMarkdownVueOpDisabled') : 'vue-op execution is disabled in safety mode.'
    return vm.$createElement('div', {
      key: `vue-op-${node.emKey || suffix}`,
      class: 'em-vue-op-disabled',
      attrs: { role: 'note' }
    }, [String(message)])
  }
  if (node.type === 'el') {
    if (node.forInvalid) return null
    if (node.for && environment.options && environment.options.allowExpressions === true) {
      const collection = evaluate(node.for.expression, environment, environment.report, node, null)
      const repeated = []
      forEntries(collection).forEach((entry) => {
        const loopScope = { ...(environment.scope || {}) }
        loopScope[node.for.item] = entry.item
        if (node.for.index) loopScope[node.for.index] = node.for.key ? entry.index : entry.key
        if (node.for.key) loopScope[node.for.key] = entry.key
        const repeatedNode = { ...node, for: null }
        const repeatedNodeView = renderMarkdownNode(vm, repeatedNode, { ...environment, scope: loopScope }, `${suffix || ''}-${String(entry.key)}`)
        if (Array.isArray(repeatedNodeView)) repeated.push(...repeatedNodeView)
        else if (repeatedNodeView != null) repeated.push(repeatedNodeView)
      })
      return repeated
    }
    return vm.$createElement(EmNode, {
      key: `${node.emKey}${suffix || ''}`,
      props: {
        node,
        scope: environment.scope || {},
        actions: environment.actions || {},
        options: environment.options || {},
        slotScope: environment.slot,
        report: environment.report
      }
    })
  }

  if (node.type === 'table') return renderTable(vm, node, environment, suffix)
  if (node.type === 'text') return renderInterpolatedText(node.value || '', environment, vm, node)
  if (node.type === 'html') return node.value || ''
  const children = renderMarkdownNodes(vm, node.children || [], environment, suffix)
  switch (node.type) {
    case 'root': return children
    case 'paragraph': return vm.$createElement('p', { key: `p-${suffix}-${node.position && node.position.start ? node.position.start.offset : ''}` }, children)
    case 'heading': return vm.$createElement(`h${node.depth || 1}`, {}, children)
    case 'blockquote': return vm.$createElement('blockquote', {}, children)
    case 'list': return vm.$createElement(node.ordered ? 'ol' : 'ul', {
      attrs: node.ordered && node.start && node.start !== 1 ? { start: node.start } : {}
    }, children)
    case 'listItem': {
      const itemChildren = children.slice()
      if (node.checked !== null && node.checked !== undefined) {
        itemChildren.unshift(vm.$createElement('input', { attrs: { type: 'checkbox', disabled: true, checked: Boolean(node.checked) } }))
        return vm.$createElement('li', { class: 'task-list-item' }, itemChildren)
      }
      return vm.$createElement('li', {}, itemChildren)
    }
    case 'emphasis': return vm.$createElement('em', {}, children)
    case 'strong': return vm.$createElement('strong', {}, children)
    case 'delete': return vm.$createElement('del', {}, children)
    case 'inlineCode': return vm.$createElement('code', {}, [node.value || ''])
    case 'code': return vm.$createElement('pre', {}, [vm.$createElement('code', {
      class: node.lang ? [`language-${node.lang}`] : []
    }, [node.value || ''])])
    case 'break': return vm.$createElement('br')
    case 'thematicBreak': return vm.$createElement('hr')
    case 'link': {
      const href = isSafeUrl(node.url) ? node.url : '#'
      return vm.$createElement('a', {
        attrs: { href, title: node.title || undefined, target: /^https?:/i.test(href) ? '_blank' : undefined, rel: /^https?:/i.test(href) ? 'noopener noreferrer' : undefined }
      }, children)
    }
    case 'image': {
      const src = isSafeUrl(node.url) ? node.url : '#'
      return vm.$createElement('img', { attrs: { src, alt: node.alt || '', title: node.title || undefined } })
    }
    case 'table': return renderTable(vm, node, environment, suffix)
    case 'tableRow': return vm.$createElement('tr', {}, children)
    case 'tableCell': return vm.$createElement('td', {}, children)
    case 'text': return renderInterpolatedText(node.value || '', environment, vm, node)
    case 'html': return node.value || ''
    case 'linkReference': return vm.$createElement('span', {}, children)
    case 'definition': return null
    default:
      if (node.value !== undefined && !node.children) return String(node.value)
      return children
  }
}

function renderInterpolatedText(value, environment, vm, node) {
  if (!environment.options || environment.options.allowExpressions !== true) return value
  const parts = []
  const pattern = /\{\{([\s\S]*?)\}\}/g
  let lastIndex = 0
  let match
  while ((match = pattern.exec(value))) {
    if (match.index > lastIndex) parts.push(value.slice(lastIndex, match.index))
    try {
      const result = evaluateExpression(match[1].trim(), environment)
      parts.push(result == null ? '' : String(result))
    } catch (error) {
      reportError(environment.report, 'EM002', `Text interpolation could not be evaluated: ${match[1].trim()}.`, node.position)
    }
    lastIndex = pattern.lastIndex
  }
  if (lastIndex < value.length) parts.push(value.slice(lastIndex))
  return parts
}

const EmNode = {
  name: 'EmNode',
  components: {
    ElStatistic: EmStatistic,
    ElResult: EmResult,
    ElDescriptions: EmDescriptions,
    ElDescriptionsItem: EmDescriptionsItem
  },
  props: {
    node: { type: Object, required: true },
    scope: { type: Object, default: () => ({}) },
    actions: { type: Object, default: () => ({}) },
    options: { type: Object, default: () => ({}) },
    slotScope: { type: Object, default: null },
    report: { type: Function, default: () => {} }
  },
  render(h) {
    const environment = {
      scope: this.scope,
      actions: this.actions,
      options: this.options,
      slot: this.slotScope,
      report: this.report
    }
    return renderElement(this, this.node, environment, '')
  }
}

export default EmNode
