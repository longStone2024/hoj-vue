import api from '@/common/api'
import { getSelectedOj } from '@/common/oj'
import { isOjSpecialFeatureEnabled } from '@/common/ojSpecialFeatures'

const REVISION_PREFIX = 'hoj:oiwiki:revisions:'
export const OIWIKI_INITIALIZED_EVENT = 'hoj-oiwiki-initialized'
let memoryCache = { oj: '', token: '', articles: null, promise: null }

export function isOiwikiEnabled() {
  const oj = getSelectedOj()
  return !!oj && isOjSpecialFeatureEnabled(oj, 'algorithmLearning')
}

export function isWikiAuthenticated() {
  return typeof localStorage !== 'undefined' && !!localStorage.getItem('token')
}

function extractList(response) {
  const data = response && response.data ? response.data.data : null
  if (Array.isArray(data)) return data
  if (data && Array.isArray(data.list)) return data.list
  if (data && Array.isArray(data.records)) return data.records
  if (data && Array.isArray(data.articles)) return data.articles
  return []
}

export function normalizeWikiArticle(article) {
  const source = article || {}
  const id = String(source.id || '')
  const parts = id.split('/')
  const stage = source.stage || parts.slice(0, -1).join('/') || ''
  const articleId = parts.length > 1 ? parts[parts.length - 1] : id
  return Object.assign({}, source, {
    id,
    stage,
    articleId,
    routeKey: stage ? `${stage}/${articleId}` : id,
    chapter: source.chapter || stage || '',
    title: source.title || id,
    problems: Array.isArray(source.problems) ? source.problems : []
  })
}

function readRevisionMap(oj) {
  try {
    const value = JSON.parse(localStorage.getItem(REVISION_PREFIX + encodeURIComponent(oj)) || '{}')
    return value && typeof value === 'object' ? value : {}
  } catch (error) {
    return {}
  }
}

function persistRevisionMap(oj, articles) {
  const oldVersions = readRevisionMap(oj)
  const versions = {}
  let hasNewerRevision = false
  articles.forEach((article) => {
    const revision = Number(article.revision) || 0
    const initializedRevision = Number(oldVersions[article.id]) || 0
    if (revision > initializedRevision) hasNewerRevision = true
    versions[article.id] = Math.max(revision, initializedRevision)
  })
  try { localStorage.setItem(REVISION_PREFIX + encodeURIComponent(oj), JSON.stringify(versions)) } catch (error) { /* Version tracking is optional. */ }
  return hasNewerRevision
}

/**
 * Initialize the per-OJ wiki list from the authenticated API. The in-memory result
 * is intentionally never restored from localStorage: a reload/login always checks
 * the server for new articles and newer revisions before rendering the wiki.
 */
export function getWikiArticles(force = false) {
  if (!isOiwikiEnabled() || !isWikiAuthenticated()) return Promise.resolve(null)
  const oj = getSelectedOj()
  const token = localStorage.getItem('token') || ''
  if (!force && memoryCache.oj === oj && memoryCache.token === token && memoryCache.articles) {
    return Promise.resolve(memoryCache.articles)
  }
  if (!force && memoryCache.oj === oj && memoryCache.token === token && memoryCache.promise) {
    return memoryCache.promise
  }

  const promise = api.getWikiList().then((response) => {
    if (!isOiwikiEnabled() || !isWikiAuthenticated() || getSelectedOj() !== oj || localStorage.getItem('token') !== token) return null
    const articles = extractList(response)
      .filter(article => article.published !== false && article.published !== 0 && article.published !== 'false')
      .map(normalizeWikiArticle)
    // Keep the API's ordering intact: sortNo is scoped to a chapter and may repeat.
    const hasNewerRevision = persistRevisionMap(oj, articles)
    memoryCache = { oj, token, articles, promise: null }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(OIWIKI_INITIALIZED_EVENT, {
        detail: { oj, articles, hasNewerRevision }
      }))
    }
    return articles
  }).catch((error) => {
    memoryCache = { oj: '', token: '', articles: null, promise: null }
    throw error
  })
  memoryCache = { oj, token, articles: null, promise }
  return promise
}

export function clearWikiInitialization() {
  memoryCache = { oj: '', token: '', articles: null, promise: null }
}

export function getWikiArticleHref(article) {
  return `/oiwiki/${encodeURIComponent(article.stage)}/${encodeURIComponent(article.articleId)}`
}

export function getWikiArticleId(article) {
  return String(article && article.id || '')
}
