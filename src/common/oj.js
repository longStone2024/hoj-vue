import axios from 'axios'
import storage from '@/common/storage'

export const OJ_SELECTION_KEY = 'hoj:selectedOj'
export const OJ_LIST_KEY = 'hoj:ojList'
export const VUE_FRONTEND_VERSION_KEY = 'hoj:vue-frontend-version'
export const VUE_FRONTEND_VERSION = '2026-12-16'
export const VUE_FRONTEND_RELEASE_NOTES = {
  'zh-CN': {
    title: 'Vue 前端更新说明',
    versionLabel: '版本日期',
    intro: '本次更新带来了以下改进：',
    dismissText: '我知道了',
    items: [
      '题目页新增分步 AI 引导，并支持解锁和查看伪代码。',
      '新增成长勋章管理，可选择多个已获得的勋章展示；用户主页会显示等级和勋章。',
      '改进导航栏自适应宽度计算，加入切换缓冲，减少登录后导航栏反复折叠。',
      '评测结果通知现在支持 Submitted Failed 提交的重测结果。',
      '完善按 OJ 实例区分的设置与主题适配。'
    ]
  },
  'zh-TW': {
    title: 'Vue 前端更新說明',
    versionLabel: '版本日期',
    intro: '本次更新帶來以下改進：',
    dismissText: '我知道了',
    items: [
      '題目頁新增分步 AI 引導，並支援解鎖和查看偽程式碼。',
      '新增成長勳章管理，可選擇多枚已獲得的勳章展示；使用者首頁會顯示等級和勳章。',
      '改進導覽列自動適配寬度計算，加入切換緩衝，減少登入後導覽列反覆折疊。',
      '評測結果通知現在支援 Submitted Failed 提交的重測結果。',
      '完善依 OJ 實例區分的設定與主題適配。'
    ]
  },
  'en-US': {
    title: 'Vue Frontend Update',
    versionLabel: 'Release date',
    intro: 'This update includes the following improvements:',
    dismissText: 'Got it',
    items: [
      'Added step-by-step AI problem guidance, including unlockable pseudocode.',
      'Added growth badge management with multi-select profile showcases; user pages now display level and badges.',
      'Improved adaptive navbar width measurement and added switching hysteresis to prevent logged-in layout flicker.',
      'Judge-result notifications now cover resubmissions of Submitted Failed submissions.',
      'Refined per-OJ settings and theme integration.'
    ]
  },
  'ja-JP': {
    title: 'Vue フロントエンド更新情報',
    versionLabel: '更新日',
    intro: '今回の更新では、次の改善を行いました。',
    dismissText: '確認しました',
    items: [
      '問題ページに段階的な AI ガイドを追加し、ロック解除式の疑似コードにも対応しました。',
      '成長バッジ管理を追加し、獲得済みバッジを複数選んでプロフィールに表示できます。ユーザーページにはレベルとバッジが表示されます。',
      'ナビゲーションバーの幅計算を改善し、切り替えの余裕幅を設けてログイン後の折りたたみのちらつきを抑えました。',
      'Submitted Failed の再提出結果も判定結果通知の対象になりました。',
      'OJ ごとの設定とテーマ連携を改善しました。'
    ]
  },
  'ko-KR': {
    title: 'Vue 프런트엔드 업데이트 안내',
    versionLabel: '업데이트 날짜',
    intro: '이번 업데이트에는 다음 개선 사항이 포함되어 있습니다.',
    dismissText: '확인',
    items: [
      '문제 페이지에 단계별 AI 가이드를 추가하고 잠금 해제형 의사 코드도 지원합니다.',
      '성장 배지 관리 기능을 추가해 획득한 배지를 여러 개 선택하여 프로필에 표시할 수 있으며, 사용자 페이지에 레벨과 배지가 표시됩니다.',
      '내비게이션 바 너비 계산을 개선하고 전환 여유 폭을 추가해 로그인 후 반복 접힘 현상을 줄였습니다.',
      'Submitted Failed 제출의 재제출 결과도 채점 결과 알림에 포함됩니다.',
      'OJ별 설정 및 테마 연동을 개선했습니다.'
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
