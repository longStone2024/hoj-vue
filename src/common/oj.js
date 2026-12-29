import axios from 'axios'
import storage from '@/common/storage'

export const OJ_SELECTION_KEY = 'hoj:selectedOj'
export const OJ_LIST_KEY = 'hoj:ojList'
export const VUE_FRONTEND_VERSION_KEY = 'hoj:vue-frontend-version'
export const VUE_FRONTEND_VERSION = '2026-12-29'
export const VUE_FRONTEND_RELEASE_NOTES_ZH_CN_TRANSLATIONS = {
  'zh-TW': {
    title: 'Vue 前端更新說明',
    versionLabel: '版本日期',
    intro: '本次更新帶來以下改進：',
    dismissText: '我知道了',
    items: [
      '新增演算法視覺化功能，進一步復現 Zzzsh OJ 功能。該功能與演算法視覺化同時啟用時，會進行摺疊',
      '新增 Element Markdown 編輯器與使用指南，並調整編輯器和 Markdown 渲染相關功能',
      '新增討論與 Wiki 頁面中的目錄跳轉邏輯，改善定位表現。',
      '支援評測資料下載，支援一鍵評測所有資料，支援雲端剪貼簿',
      '進一步統一了設計理念，保持 OJ 一體化'
    ]
  },
  'en-US': {
    title: 'Vue Frontend Update',
    versionLabel: 'Release date',
    intro: 'This update includes the following improvements:',
    dismissText: 'Got it',
    items: [
      'Added algorithm visualization to further replicate Zzzsh OJ features; collapses when enabled alongside algorithm visualization',
      'Added the Element Markdown editor and user guide, and refined editor and Markdown rendering features',
      'Added table-of-contents navigation logic in Discussion and Wiki pages, improving anchor positioning.',
      'Added support for downloading test data, judging all test data with one click, and cloud clipboard',
      'Further unified the design philosophy to keep the OJ cohesive'
    ]
  },
  'ja-JP': {
    title: 'Vue フロントエンド更新情報',
    versionLabel: '更新日',
    intro: '今回の更新では、次の改善を行いました。',
    dismissText: '確認しました',
    items: [
      'アルゴリズム可視化機能を追加し、Zzzsh OJ の機能をさらに再現しました。アルゴリズム可視化と同時に有効にした場合は折りたたまれます',
      'Element Markdown エディターと利用ガイドを追加し、エディターおよび Markdown レンダリング関連機能を調整しました',
      'ディスカッションおよび Wiki ページの目次ジャンプロジックを追加し、位置合わせの挙動を改善しました。',
      'テストデータのダウンロード、ワンクリックでの全データ一括ジャッジ、クラウドクリップボードに対応しました',
      'デザイン理念をさらに統一し、OJ 全体の一体感を引き上げました'
    ]
  },
  'ko-KR': {
    title: 'Vue 프런트엔드 업데이트 안내',
    versionLabel: '업데이트 날짜',
    intro: '이번 업데이트에는 다음 개선 사항이 포함되어 있습니다.',
    dismissText: '확인',
    items: [
      '알고리즘 시각화 기능을 추가해 Zzzsh OJ 기능을 한층 더 구현했습니다. 알고리즘 시각화와 함께 활성화하면 접힙니다',
      'Element Markdown 에디터와 사용 가이드를 추가하고, 에디터 및 Markdown 렌더링 관련 기능을 조정했습니다',
      '토론 및 Wiki 페이지의 목차 이동 로직을 추가해 위치 지정 동작을 개선했습니다.',
      '채점 데이터 다운로드, 원클릭 전체 데이터 채점, 클라우드 클립보드를 지원합니다',
      '디자인 철학을 한층 더 통일해 OJ의 일체감을 유지했습니다'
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
