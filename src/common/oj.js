import axios from 'axios'
import storage from '@/common/storage'

export const OJ_SELECTION_KEY = 'hoj:selectedOj'
export const OJ_LIST_KEY = 'hoj:ojList'
export const VUE_FRONTEND_VERSION_KEY = 'hoj:vue-frontend-version'
export const VUE_FRONTEND_VERSION = '2026-12-31'
export const VUE_FRONTEND_RELEASE_NOTES_ZH_CN_TRANSLATIONS = {
  'zh-CN': {
    title: 'Next Smart HOJ Vue 更新说明',
    versionLabel: '版本日期',
    intro: '本次更新带来以下改进：',
    dismissText: '太棒了！',
    items: [
      '欢迎使用 Smart HOJ Vue，这是我们发布的第一个正式版，尽情享受吧',
      '遇到相关问题请向 longStone 反馈'
    ]
  },
  'zh-TW': {
    title: 'Next Smart HOJ Vue 更新說明',
    versionLabel: '版本日期',
    intro: '本次更新帶來以下改進：',
    dismissText: '太棒了！',
    items: [
      '歡迎使用 Smart HOJ Vue，這是我們發布的第一個正式版，盡情享受吧',
      '遇到相關問題請向 longStone 回報'
    ]
  },
  'en-US': {
    title: 'Next Smart HOJ Vue Release Notes',
    versionLabel: 'Release date',
    intro: 'This update includes the following improvements:',
    dismissText: 'Awesome!',
    items: [
      'Welcome to Smart HOJ Vue—this is our first official release, enjoy!',
      'Please report any related issues to longStone'
    ]
  },
  'ja-JP': {
    title: 'Next Smart HOJ Vue アップデート情報',
    versionLabel: 'リリース日',
    intro: '今回のアップデートでは、次の改善を行いました。',
    dismissText: '素晴らしい！',
    items: [
      'Smart HOJ Vue へようこそ。初の正式リリース版です。ぜひお楽しみください',
      '関連する不具合やご意見は longStone までお知らせください'
    ]
  },
  'ko-KR': {
    title: 'Next Smart HOJ Vue 업데이트 안내',
    versionLabel: '릴리스 날짜',
    intro: '이번 업데이트에는 다음 개선 사항이 포함되어 있습니다.',
    dismissText: '멋져요!',
    items: [
      'Smart HOJ Vue에 오신 것을 환영합니다. 첫 정식 릴리스 버전입니다. 마음껏 즐겨보세요',
      '관련 문의나 문제는 longStone에게 알려주세요'
    ]
  }
}

export function getVueFrontendReleaseNotes(language) {
  return VUE_FRONTEND_RELEASE_NOTES[language] || VUE_FRONTEND_RELEASE_NOTES['en-US']
}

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
