import axios from 'axios'
import storage from '@/common/storage'

export const OJ_SELECTION_KEY = 'hoj:selectedOj'
export const OJ_LIST_KEY = 'hoj:ojList'

export function getSelectedOj() {
  return localStorage.getItem(OJ_SELECTION_KEY) || ''
}

export function normalizeOjDomain(value) {
  let input = String(value || '').trim()
  if (!input) throw new Error('m.OJ_EnterDomain')
  if (!/^https?:\/\//i.test(input)) input = `https://${input}`

  let parsed
  try {
    parsed = new URL(input)
  } catch (error) {
    throw new Error('m.OJ_InvalidAddress')
  }
  if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new Error('m.OJ_UrlRestrictions')
  }
  return parsed.origin + parsed.pathname.replace(/\/$/, '')
}

export function getOjAssetUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return value
  const base = getSelectedOj()
  if (!base) return value
  const path = value.trim()
  if (/^(data:|blob:|javascript:)/i.test(path)) return value
  if (/^https?:\/\//i.test(path)) {
    try {
      const parsed = new URL(path)
      // Backend responses sometimes contain their internal hostname. Keep the path,
      // but route it through the selected public OJ domain.
      return `${base}${parsed.pathname}${parsed.search}${parsed.hash}`
    } catch (error) {
      return value
    }
  }
  if (path.startsWith('//')) return `${base}${path.slice(path.indexOf('/', 2)) || '/'}`
  if (path.startsWith('/')) return `${base}${path}`
  return `${base}/${path.replace(/^\.\//, '')}`
}

function rewriteHtmlUrls(value) {
  const base = getSelectedOj()
  if (!base || typeof value !== 'string') return value
  return value
    .replace(/(\b(?:src|href|poster)\s*=\s*["'])\/(?!\/)/gi, `$1${base}/`)
    .replace(/(url\(\s*["']?)\/(?!\/)/gi, `$1${base}/`)
    .replace(/(!?\[[^\]]*\]\()\/(?!\/)/g, `$1${base}/`)
}

function rewriteResponseData(value, key = '') {
  if (typeof value === 'string') {
    if (/(?:html|content|description|markdown|statement|text)/i.test(key)) return rewriteHtmlUrls(value)
    if (/(?:url|avatar|image|logo|file|cover|picture|poster|src|icon)/i.test(key)) return getOjAssetUrl(value)
    return value
  }
  if (Array.isArray(value)) return value.map(item => rewriteResponseData(item, key))
  if (value && typeof value === 'object') {
    Object.keys(value).forEach(name => {
      value[name] = rewriteResponseData(value[name], name)
    })
  }
  return value
}

export function rewriteOjResponse(response) {
  if (response && response.data) response.data = rewriteResponseData(response.data)
  return response
}

export async function fetchOjWebsiteConfig(domain) {
  const origin = normalizeOjDomain(domain)
  const response = await axios.get(`${origin}/api/get-website-config`, {
    timeout: 12000,
    headers: { 'Url-Type': 'general' }
  })
  const body = response && response.data
  const config = body && body.data
  if (response.status !== 200 || !config || typeof config !== 'object' || Array.isArray(config)) {
    throw new Error('m.OJ_InvalidWebsiteConfig')
  }
  const name = config.name || config.shortName
  if (!name || typeof name !== 'string') throw new Error('m.OJ_MissingName')
  return { origin, config }
}

export function readOjList() {
  return storage.get(OJ_LIST_KEY) || []
}

export function saveOjList(list) {
  storage.set(OJ_LIST_KEY, list)
}
