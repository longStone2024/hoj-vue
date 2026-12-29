import jsep from 'jsep'
import { parseModelPath } from './values'

const BLOCKED_KEYS = new Set(['__proto__', 'prototype', 'constructor'])
const ALLOWED_BINARY = new Set(['+', '-', '*', '/', '%', '**', '==', '!=', '===', '!==', '<', '<=', '>', '>=', '&&', '||', '??'])
const ALLOWED_UNARY = new Set(['!', '+', '-', 'typeof'])

export function pascalCase(name) {
  return String(name || '').split(/[-_]/).filter(Boolean).map(part => part.charAt(0).toUpperCase() + part.slice(1)).join('')
}

export function resolveComponent(vm, name) {
  const registries = []
  if (vm && vm.$root && vm.$root.$options && vm.$root.$options.components) registries.push(vm.$root.$options.components)
  if (vm && vm.$options && vm.$options.components) registries.push(vm.$options.components)
  if (vm && vm.constructor && vm.constructor.options && vm.constructor.options.components) registries.push(vm.constructor.options.components)
  if (vm && vm.$root && vm.$root.constructor && vm.$root.constructor.options && vm.$root.constructor.options.components) registries.push(vm.$root.constructor.options.components)
  if (vm && vm.$options && vm.$options._base && vm.$options._base.options) registries.push(vm.$options._base.options.components)
  const pascal = pascalCase(name)
  for (const registry of registries) {
    if (registry[name]) return registry[name]
    if (registry[pascal]) return registry[pascal]
  }
  return null
}

function readOwnProperty(target, key) {
  const property = String(key)
  if (BLOCKED_KEYS.has(property)) throw new Error(`Access to "${property}" is not allowed.`)
  if (target == null) return undefined
  if (Array.isArray(target) && property === 'length') return target.length
  if (typeof target === 'string' && property === 'length') return target.length
  if (typeof target === 'string' && /^\d+$/.test(property)) return target[Number(property)]
  if (typeof target !== 'object' && typeof target !== 'function') return undefined
  return Object.prototype.hasOwnProperty.call(target, property) ? target[property] : undefined
}

function expressionLocals(context) {
  const scope = context.scope || {}
  const actions = context.actions || {}
  return {
    scope,
    actions,
    values: {
      ...actions,
      ...scope,
      $scope: scope,
      $actions: actions,
      $event: context.event,
      $args: context.args || [],
      $slot: context.slot
    }
  }
}

function memberPath(node) {
  if (!node) return null
  if (node.type === 'Identifier') return [node.name]
  if (node.type !== 'MemberExpression') return null
  const parent = memberPath(node.object)
  if (!parent) return null
  const property = node.computed
    ? node.property && node.property.type === 'Literal' ? node.property.value : null
    : node.property && node.property.name
  if (property == null || BLOCKED_KEYS.has(String(property))) return null
  return parent.concat(String(property))
}

function evaluateNode(node, context, locals) {
  if (!node) return undefined
  switch (node.type) {
    case 'Literal': return node.value
    case 'Identifier':
      if (!Object.prototype.hasOwnProperty.call(locals.values, node.name)) throw new Error(`Unknown identifier "${node.name}".`)
      return locals.values[node.name]
    case 'ArrayExpression': return node.elements.map(item => evaluateNode(item, context, locals))
    case 'ObjectExpression': {
      const result = Object.create(null)
      node.properties.forEach((property) => {
        if (property.type !== 'Property' || property.kind !== 'init' || property.method || property.computed) {
          throw new Error('Only plain object properties are allowed.')
        }
        const key = property.key.type === 'Identifier' ? property.key.name : property.key.value
        if (typeof key !== 'string' && typeof key !== 'number') throw new Error('Invalid object property name.')
        if (BLOCKED_KEYS.has(String(key))) throw new Error(`Property "${key}" is not allowed.`)
        result[key] = evaluateNode(property.value, context, locals)
      })
      return result
    }
    case 'MemberExpression': {
      const object = evaluateNode(node.object, context, locals)
      const property = node.computed ? evaluateNode(node.property, context, locals) : node.property.name
      return readOwnProperty(object, property)
    }
    case 'UnaryExpression': {
      if (!ALLOWED_UNARY.has(node.operator)) throw new Error(`Unary operator "${node.operator}" is not allowed.`)
      const value = evaluateNode(node.argument, context, locals)
      if (node.operator === '!') return !value
      if (node.operator === '+') return +value
      if (node.operator === '-') return -value
      return typeof value
    }
    case 'BinaryExpression': {
      if (!ALLOWED_BINARY.has(node.operator)) throw new Error(`Operator "${node.operator}" is not allowed.`)
      const left = evaluateNode(node.left, context, locals)
      if (node.operator === '&&') return left && evaluateNode(node.right, context, locals)
      if (node.operator === '||') return left || evaluateNode(node.right, context, locals)
      if (node.operator === '??') return left == null ? evaluateNode(node.right, context, locals) : left
      const right = evaluateNode(node.right, context, locals)
      switch (node.operator) {
        case '+': return left + right
        case '-': return left - right
        case '*': return left * right
        case '/': return left / right
        case '%': return left % right
        case '**': return left ** right
        case '==': return left == right // eslint-disable-line eqeqeq
        case '!=': return left != right // eslint-disable-line eqeqeq
        case '===': return left === right
        case '!==': return left !== right
        case '<': return left < right
        case '<=': return left <= right
        case '>': return left > right
        case '>=': return left >= right
        default: return undefined
      }
    }
    case 'LogicalExpression': {
      const left = evaluateNode(node.left, context, locals)
      if (node.operator === '&&') return left && evaluateNode(node.right, context, locals)
      if (node.operator === '||') return left || evaluateNode(node.right, context, locals)
      if (node.operator === '??') return left == null ? evaluateNode(node.right, context, locals) : left
      throw new Error(`Logical operator "${node.operator}" is not allowed.`)
    }
    case 'ConditionalExpression':
      return evaluateNode(node.test, context, locals)
        ? evaluateNode(node.consequent, context, locals)
        : evaluateNode(node.alternate, context, locals)
    case 'CallExpression': {
      const path = memberPath(node.callee)
      if (!path) throw new Error('Only explicitly provided action functions may be called.')
      const functionPath = ['actions', '$actions'].includes(path[0]) ? path.slice(1) : path
      const callable = readOwnProperty(context.actions || {}, functionPath.shift())
      const action = functionPath.reduce((value, key) => readOwnProperty(value, key), callable)
      if (typeof action !== 'function') throw new Error('The requested action is not callable.')
      const args = node.arguments.map(argument => evaluateNode(argument, context, locals))
      return action.apply(context.actions, args)
    }
    default:
      throw new Error(`Expression node "${node.type}" is not allowed.`)
  }
}

export function evaluateExpression(expression, context = {}) {
  const ast = jsep(String(expression || '').trim())
  const locals = expressionLocals(context)
  return evaluateNode(ast, context, locals)
}

export function getPath(object, path) {
  const parts = Array.isArray(path) ? path : parseModelPath(path)
  return parts.reduce((value, part) => value == null ? undefined : value[part], object)
}

export function setPath(vm, object, path, value) {
  const parts = Array.isArray(path) ? path : parseModelPath(path)
  if (!parts.length || parts.some(part => BLOCKED_KEYS.has(String(part)))) return false
  let target = object
  for (let index = 0; index < parts.length - 1; index += 1) {
    if (target == null) return false
    target = target[parts[index]]
  }
  if (target == null) return false
  const key = parts[parts.length - 1]
  if (vm && typeof vm.$set === 'function') vm.$set(target, key, value)
  else target[key] = value
  return true
}

export function forEntries(value) {
  if (Array.isArray(value)) return value.map((item, index) => ({ item, key: index, index }))
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    return Array.from({ length: Math.floor(value) }, (_, index) => ({ item: index + 1, key: index, index }))
  }
  if (value && typeof value === 'object') {
    return Object.keys(value).map((key, index) => ({ item: value[key], key, index }))
  }
  return []
}

export function isSimpleFunctionPath(expression) {
  return /^(?:\$actions\.)?[A-Za-z_$][\w$]*(?:(?:\.[A-Za-z_$][\w$]*)|(?:\[\d+\]))*$/.test(String(expression || '').trim())
}

export function getActionFunction(expression, actions) {
  const path = String(expression || '').trim().replace(/^\$actions\./, '')
  if (!isSimpleFunctionPath(path)) return null
  const parts = parseModelPath(path)
  if (parts.some(part => BLOCKED_KEYS.has(String(part)))) return null
  const action = parts.reduce((value, part) => readOwnProperty(value, part), actions || {})
  return typeof action === 'function' ? action : null
}

export function isSafeUrl(url) {
  const value = String(url || '').trim()
  if (!value) return true
  if (/^(?:https?:|mailto:|tel:)/i.test(value)) return true
  if (/^(?:\/|\.\/|\.\.\/|#|\?)/.test(value)) return true
  return !/^[a-z][a-z\d+.-]*:/i.test(value)
}

function schemaContainsSlot(node, seen) {
  if (node == null) return false
  if (typeof node === 'string') return /\{\{[\s\S]*?\$slot[\s\S]*?\}\}/.test(node)
  if (Array.isArray(node)) return node.some(item => schemaContainsSlot(item, seen))
  if (typeof node !== 'object') return false
  if (seen.has(node)) return false
  seen.add(node)
  if (node.type === 'el') {
    const dynamicValues = [node.if, node.show, node.for && node.for.expression]
      .concat(Object.values(node.bind || {}), (node.models || []).map(model => model.path), (node.events || []).map(event => event.expression))
    if (dynamicValues.some(value => typeof value === 'string' && value.includes('$slot'))) return true
  }
  if (Object.values(node).some(value => schemaContainsSlot(value, seen))) return true
  return false
}

export function slotNeedsScope(nodes) {
  return schemaContainsSlot(nodes, new Set())
}
