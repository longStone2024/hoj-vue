import axios from 'axios'
import storage from '@/common/storage'

export const OJ_SELECTION_KEY = 'hoj:selectedOj'
export const OJ_LIST_KEY = 'hoj:ojList'
export const VUE_FRONTEND_VERSION_KEY = 'hoj:vue-frontend-version'
export const VUE_FRONTEND_VERSION = '2026-12-27'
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
      '配置导入与导出改为跟随当前 OJ，支持树形选择外观主题、题目工具、编辑器、通知、讨论显示及页面修复设置；OJ 名称仅写入文件名。',
      '折叠导航按钮使用下方 Element UI 提示；Rank 与 About 保留为下拉菜单，不再添加提示。',
      '讨论与 Wiki 标题预览改为固定、可拖动的悬浮卡片，滚动页面时仍可操作且不占正文布局。',
      'AI Guide、伪代码和 AI Debug 在 PENDING 状态时自动轮询，直到状态更新；暗色导航背景统一使用主题表面变量。'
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
      '設定匯入與匯出改為跟隨目前 OJ，支援樹狀選擇外觀主題、題目工具、編輯器、通知、討論顯示及頁面修復設定；OJ 名稱僅寫入檔名。',
      '摺疊導覽按鈕使用下方 Element UI 提示；Rank 與 About 保留為下拉選單，不再添加提示。',
      '討論與 Wiki 標題預覽改為固定、可拖曳的浮動卡片，捲動頁面時仍可操作且不佔正文版面。',
      'AI Guide、偽程式碼和 AI Debug 在 PENDING 狀態時自動輪詢直到狀態更新；暗色導覽背景統一使用主題表面變數。'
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
      'Configuration import/export now follows the current OJ. Its tree covers appearance, tools, editor, notifications, discussion display, and page utilities; the OJ name appears only in the filename.',
      'Collapsed navigation actions use bottom-positioned Element UI tooltips; Rank and About remain dropdowns without tooltips.',
      'Discussion and Wiki heading previews are fixed, draggable cards that stay usable while scrolling without reserving article layout space.',
      'AI Guide, pseudocode, and AI Debug states now poll while PENDING; dark navigation surfaces use the shared theme surface variable.'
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
      '設定のインポートとエクスポートが現在の OJ に連動し、外観、ツール、エディター、通知、ディスカッション表示、ページ修正の項目をツリーから選択できます。OJ 名はファイル名にのみ含まれます。',
      '折りたたみナビゲーションのボタンに下側表示の Element UI ツールチップを追加し、Rank と About はツールチップなしのドロップダウンにしました。',
      'ディスカッションと Wiki の見出しプレビューを固定・ドラッグ可能なカードにし、スクロール中も操作でき、本文レイアウトの領域を取りません。',
      'AI Guide、疑似コード、AI Debug は PENDING 中に状態を自動ポーリングします。ダークナビゲーションの背景には共通の surface 変数を使用します。'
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
      '설정 가져오기와 내보내기가 현재 OJ를 따르며 모양, 도구, 편집기, 알림, 토론 표시 및 페이지 유틸리티를 트리에서 선택할 수 있습니다. OJ 이름은 파일명에만 포함됩니다.',
      '접힌 탐색 버튼에는 아래쪽 Element UI 툴팁을 표시하고 Rank와 About은 툴팁 없는 드롭다운으로 유지합니다.',
      '토론 및 Wiki 제목 미리보기를 고정·드래그 가능한 카드로 바꿔 스크롤 중에도 사용할 수 있으며 본문 레이아웃 공간을 차지하지 않습니다.',
      'AI Guide, 의사 코드 및 AI Debug가 PENDING 상태인 동안 상태를 자동으로 폴링합니다. 다크 탐색 배경은 공통 표면 변수를 사용합니다.'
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
