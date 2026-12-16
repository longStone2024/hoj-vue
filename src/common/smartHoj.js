import SMART_HOJ_THEMES from './smartHojThemes'
import { getOjProfileField, setOjProfileField } from './ojProfiles'

export const SMART_HOJ_STORAGE_PREFIX = 'hoj:smart-hoj-style:'
export const SMART_HOJ_STYLE_ID = 'smart-hoj-usercss-style'

const DEFAULT_OPTIONS = {
  HideNewHOJ: true,
  BetterScrollbar: true,
  BetterIDE: true,
  BetterNotFound: true,
  MemorizingFont: false,
  UnderlineAnimation: true,
  SmoothScroll: true,
  SmoothSwitch: true,
  GPURendering: true,
  SmoothCorner: false,
  LiquidGlassUI: false,
  HighPerformanceMode: false,
  DarkMode: false,
  ShowVersion: true
}

const DEFAULT_COLORS = {
  CardBackground: 'Default',
  CardBlurRadius: 'Default',
  CardRadius: 'Default',
  ListBackground: 'Default',
  ListBackgroundGreen: 'Default',
  ListBackgroundHover: 'Default',
  CodeBlockBackground: 'Default',
  CodeBlockRadius: 'Default',
  InputAreaBackground: 'Default',
  InputAreaRadius: 'Default',
  ButtonBackground: 'Default',
  ButtonBackgroundHover: 'Default',
  ButtonBackgroundActive: 'Default',
  ButtonRadius: 'Default',
  TagRadius: 'Default',
  TooltipBackground: 'Default',
  TooltipRadius: 'Default',
  JudgeDetailBlockRadius: 'Default',
  TextDark: 'Default',
  TextDarkDisabled: 'Default',
  TextLight: 'Default',
  TextBlue: 'Default',
  TextLink: 'Default',
  SelectText: 'Default'
}

export const SMART_HOJ_DEFAULT_CONFIG = {
  enabled: false,
  options: { ...DEFAULT_OPTIONS },
  builtinStyle: 'Default',
  imageSource: 'Source1',
  builtinBackground: 'Custom',
  customBackground: '',
  colors: { ...DEFAULT_COLORS }
}

export const SMART_HOJ_OPTION_LABELS = [
  ['HideNewHOJ', '隐藏“体验新版”按钮'],
  ['BetterScrollbar', '更好的滚动条'],
  ['BetterIDE', '更好的 IDE'],
  ['BetterNotFound', '更好的 404 页面'],
  ['MemorizingFont', '易于记忆的字体（实验性）'],
  ['UnderlineAnimation', '下划线动画'],
  ['SmoothScroll', '平滑滚动'],
  ['SmoothSwitch', '平滑的页面过渡'],
  ['GPURendering', '使用 GPU 加速渲染'],
  ['SmoothCorner', '平滑圆角（实验性，性能开销较高）'],
  ['LiquidGlassUI', '液态玻璃 UI'],
  ['HighPerformanceMode', '高性能模式'],
  ['DarkMode', '深色模式（实验性）'],
  ['ShowVersion', '显示版本标识']
]

export const SMART_HOJ_COLOR_GROUPS = [
  {
    title: '卡片与列表',
    fields: [
      ['CardBackground', '卡片背景颜色', 'color'],
      ['CardBlurRadius', '卡片亚克力模糊半径', 'length'],
      ['CardRadius', '卡片圆角大小', 'length'],
      ['ListBackground', '列表背景颜色', 'color'],
      ['ListBackgroundGreen', '列表绿色背景', 'color'],
      ['ListBackgroundHover', '列表悬停背景颜色', 'color']
    ]
  },
  {
    title: '代码与输入区域',
    fields: [
      ['CodeBlockBackground', '代码块背景颜色', 'color'],
      ['CodeBlockRadius', '代码块圆角大小', 'length'],
      ['InputAreaBackground', '输入框背景颜色', 'color'],
      ['InputAreaRadius', '输入框圆角大小', 'length']
    ]
  },
  {
    title: '按钮、标签与提示框',
    fields: [
      ['ButtonBackground', '按钮背景颜色', 'color'],
      ['ButtonBackgroundHover', '按钮悬停背景颜色', 'color'],
      ['ButtonBackgroundActive', '按钮按下背景颜色', 'color'],
      ['ButtonRadius', '按钮圆角大小', 'length'],
      ['TagRadius', '标签圆角大小', 'length'],
      ['TooltipBackground', '提示框背景颜色', 'color'],
      ['TooltipRadius', '提示框圆角大小', 'length'],
      ['JudgeDetailBlockRadius', '评测详情色块圆角', 'length']
    ]
  },
  {
    title: '文字与选区',
    fields: [
      ['TextDark', '深色文字颜色', 'color'],
      ['TextDarkDisabled', '禁用文字颜色', 'color'],
      ['TextLight', '浅色文字颜色', 'color'],
      ['TextBlue', '蓝色文字颜色', 'color'],
      ['TextLink', '链接颜色', 'color'],
      ['SelectText', '选中文字背景色', 'color']
    ]
  }
]

const SUPPORTED_HOSTS = new Set([
  'ssf.hdoi.cn',
  'oi.cnuschool.org.cn',
  '172.16.21.199',
  'deeplearning.org.cn'
])

const CSS_COLOR_SELECTORS = {
  CardBackground: '.el-card::before,.glass-card::before,.el-tabs--border-card::before,.mobile-nav::before,.mu-popover::before',
  ListBackground: '.vxe-table--header-wrapper,.vxe-body--row.row--stripe,.vxe-table .vxe-body--row',
  ListBackgroundGreen: '.el-tag[style*="rgb(230"],.vxe-body--row.row--stripe',
  ListBackgroundHover: '.vxe-table .vxe-body--row:hover td,.vxe-table .vxe-body--row.row--hover td',
  CodeBlockBackground: 'pre,.hljs,.CodeMirror,.CodeMirror-gutters',
  InputAreaBackground: 'input.el-input__inner,textarea,.el-textarea__inner,.CodeMirror',
  ButtonBackground: '.el-button:not(.el-button--primary),.el-pager>.number:not(.active),.btn-prev,.btn-next',
  ButtonBackgroundHover: '.el-button:not(.el-button--primary):hover,.btn-prev:hover,.btn-next:hover',
  ButtonBackgroundActive: '.el-button--primary,.el-pager>.number.active,.el-button:active',
  TooltipBackground: '.el-tooltip__popper,.vxe-table--tooltip-wrapper',
  TextDark: '.panel-title,.el-tooltip__popper,.vxe-table--tooltip-wrapper,.mobile-nav,.mu-popover',
  TextDarkDisabled: '.btn-prev[disabled],.btn-next[disabled],.is-disabled',
  TextLight: '.el-pagination__total,.el-pagination__jump',
  TextBlue: '.el-dropdown-menu__item:hover,.el-menu--horizontal>.el-menu-item.is-active',
  TextLink: 'a[href^="http"],a[href^="/"],a.entry',
  SelectText: '::selection'
}

export function getSmartHojStorageKey(origin) {
  return `${SMART_HOJ_STORAGE_PREFIX}${encodeURIComponent(origin || 'default')}`
}

export function normalizeSmartHojConfig(config) {
  const input = config && typeof config === 'object' ? config : {}
  const options = input.options && typeof input.options === 'object' ? input.options : {}
  const colors = input.colors && typeof input.colors === 'object' ? input.colors : {}
  return {
    enabled: Boolean(input.enabled),
    options: Object.keys(DEFAULT_OPTIONS).reduce((result, key) => {
      result[key] = options[key] === undefined ? DEFAULT_OPTIONS[key] : Boolean(options[key])
      return result
    }, {}),
    builtinStyle: ['Default', 'Classic', 'Material', 'Skeuomorphism'].includes(input.builtinStyle) ? input.builtinStyle : 'Default',
    imageSource: ['Source1', 'Source2', 'Source3'].includes(input.imageSource) ? input.imageSource : 'Source1',
    builtinBackground: ['Custom', 'Classic', 'BigSur', 'Monterey', 'Ventura', 'Sonoma', 'Sequoia', 'Tahoe', 'GoldenGate', 'Twilight', 'Sunset'].includes(input.builtinBackground) ? input.builtinBackground : 'Custom',
    customBackground: typeof input.customBackground === 'string' ? input.customBackground.slice(0, 1000) : '',
    colors: Object.keys(DEFAULT_COLORS).reduce((result, key) => {
      result[key] = typeof colors[key] === 'string' ? colors[key] : DEFAULT_COLORS[key]
      return result
    }, {})
  }
}

export function getSmartHojConfig(origin) {
  try {
    const saved = getOjProfileField(origin, 'smartHojConfig', null)
    return normalizeSmartHojConfig(saved || SMART_HOJ_DEFAULT_CONFIG)
  } catch (error) {
    return normalizeSmartHojConfig(SMART_HOJ_DEFAULT_CONFIG)
  }
}

export function saveSmartHojConfig(origin, config) {
  if (!origin) throw new Error('请先选择 OJ 站点后再保存 Smart HOJ 设置')
  const normalized = normalizeSmartHojConfig(config)
  setOjProfileField(origin, 'smartHojConfig', normalized)
  return normalized
}

function safeColor(value) {
  if (typeof value !== 'string') return ''
  const candidate = value.trim()
  if (/^#[\da-f]{3,8}$/i.test(candidate)) return candidate
  if (/^(rgba?|hsla?)\([\d.%\s,+/-]+\)$/i.test(candidate)) return candidate
  return ''
}

function safeLength(value) {
  if (typeof value !== 'string') return ''
  const candidate = value.trim()
  return /^(?:0|\d+(?:\.\d+)?)(?:px|rem|em|%)$/i.test(candidate) ? candidate : ''
}

function colorOverrides(colors) {
  const rules = []
  Object.keys(CSS_COLOR_SELECTORS).forEach((key) => {
    const color = safeColor(colors[key])
    if (!color) return
    const property = ['TextDark', 'TextDarkDisabled', 'TextLight', 'TextBlue', 'TextLink'].includes(key) ? 'color' : 'background-color'
    rules.push(`${CSS_COLOR_SELECTORS[key]}{${property}:${color}!important}`)
  })
  const text = safeColor(colors.TextDark)
  const link = safeColor(colors.TextLink)
  const linkHover = safeColor(colors.TextBlue)
  const details = safeLength(colors.JudgeDetailBlockRadius)
  const cardRadius = safeLength(colors.CardRadius)
  const buttonRadius = safeLength(colors.ButtonRadius)
  const tagRadius = safeLength(colors.TagRadius)
  const tooltipRadius = safeLength(colors.TooltipRadius)
  const inputRadius = safeLength(colors.InputAreaRadius)
  const codeRadius = safeLength(colors.CodeBlockRadius)
  const cardBlur = safeLength(colors.CardBlurRadius)
  if (text) rules.push(`.panel-title,.el-tooltip__popper,.vxe-table--tooltip-wrapper,.mobile-nav,.mu-popover{color:${text}!important}`)
  if (link) rules.push(`a[href^="http"],a[href^="/"],a.entry{color:${link}!important}`)
  if (linkHover) rules.push(`a[href^="http"]:hover,a[href^="/"]:hover,a.entry:hover{color:${linkHover}!important}`)
  if (cardRadius) rules.push(`.el-card,.glass-card,.el-tabs--border-card,.el-card::before,.glass-card::before{border-radius:${cardRadius}!important}`)
  if (buttonRadius) rules.push(`.el-button,.btn-prev,.btn-next,button#pick-one{border-radius:${buttonRadius}!important}`)
  if (tagRadius) rules.push(`.el-tag,span.rank-tag{border-radius:${tagRadius}!important}`)
  if (tooltipRadius) rules.push(`.el-tooltip__popper,.vxe-table--tooltip-wrapper{border-radius:${tooltipRadius}!important}`)
  if (inputRadius) rules.push(`input.el-input__inner,textarea,.el-textarea__inner{border-radius:${inputRadius}!important}`)
  if (codeRadius) rules.push(`pre,.hljs,.CodeMirror{border-radius:${codeRadius}!important}`)
  if (details) rules.push(`.judge-result,.judge-detail-block,.submission-detail .el-tag{border-radius:${details}!important}`)
  if (cardBlur) rules.push(`.el-card::before,.glass-card::before,.el-tabs--border-card::before{backdrop-filter:blur(${cardBlur})!important}`)
  return rules.join('\n')
}

function optionOverrides(options) {
  const rules = []
  if (!options.HideNewHOJ) rules.push('.el-menu.el-menu--horizontal .el-menu-item[data-v-35116184]:not(:has(~ .el-menu-item[data-v-35116184])){display:list-item!important}')
  if (!options.BetterScrollbar) rules.push('::-webkit-scrollbar{width:initial!important;height:initial!important}::-webkit-scrollbar-thumb{background:initial!important;border:initial!important}')
  if (!options.UnderlineAnimation) rules.push('a[href^="http"]::before,a[href^="/"]::before,a.entry::before,.el-menu-item::before{display:none!important}')
  if (!options.SmoothScroll) rules.push('html,body{scroll-behavior:auto!important}')
  if (!options.SmoothSwitch) rules.push('html::view-transition-group(*){animation-duration:0s!important}')
  if (!options.GPURendering) rules.push('.el-card::before,.glass-card::before,.el-tabs--border-card::before{transform:none!important}')
  if (!options.SmoothCorner) rules.push('.el-card,.glass-card,.el-tabs--border-card{corner-shape:unset!important}')
  else rules.push('.el-card,.glass-card,.el-tabs--border-card{corner-shape:squircle}')
  if (options.LiquidGlassUI && !options.HighPerformanceMode) rules.push('.el-card::before,.glass-card::before,.el-tabs--border-card::before{background:rgba(255,255,255,.18)!important;backdrop-filter:blur(14px) saturate(1.35)!important;box-shadow:0 8px 16px rgba(32,38,136,.2),inset 0 0 8px rgba(255,255,255,.08)!important}')
  if (options.HighPerformanceMode) rules.push('.el-card::before,.glass-card::before,.el-tabs--border-card::before{backdrop-filter:none!important;background:rgba(255,255,255,.93)!important}')
  if (options.MemorizingFont) rules.push('body,*:not(pre,pre *,code,code *,textarea,.CodeMirror *){font-family:"Sans Forgetica Regular","Noto Sans SC",sans-serif!important}')
  if (!options.BetterIDE) rules.push('.CodeMirror,.CodeMirror *{font-family:monospace!important;box-shadow:none!important}')
  if (!options.BetterNotFound) rules.push('.not-found,.not-found-page{background:transparent!important;filter:none!important}')
  if (!options.ShowVersion) rules.push('body::after{display:none!important}')
  return rules.join('\n')
}

function backgroundOverride(config) {
  if (config.customBackground && config.customBackground.trim() && config.customBackground.trim() !== 'None') {
    const value = config.customBackground.trim()
    if (/^(https?:\/\/|\/)/i.test(value) && !/["'<>\\]/.test(value)) {
      return `body{background-image:url("${value}")!important}`
    }
  }
  if (config.builtinBackground === 'Custom') return ''
  const sourcePrefix = {
    Source1: 'http://ssf.hdoi.cn/api/public/img',
    Source2: 'http://172.16.21.199/api/public/img',
    Source3: 'https://page.xo.je/OIerZhang/Smart_HOJ_Background'
  }[config.imageSource]
  const imageIds = {
    Classic: '23bb9995eafe4e85972f2695afbc5b31', BigSur: '481e1fd621f642a0a300fda663a9d054',
    Monterey: '3ef260075f344ce4b9b64d82b7c04606', Ventura: '4bd963a39eb34576b243a81df4d501d5',
    Sonoma: '66db65fa1ac243b288ef5f57a2cbdf74', Sequoia: '0df8535fcdab46a08eb27c16f070b264',
    Tahoe: '7d707af0d5fe49c4965828583b5ed20f', GoldenGate: '31aa5f0cc0ab41438f65c3f2a5b4c3d0',
    Twilight: '280da21ac62448a8bd82a2b3e1e4b091', Sunset: '2e94e3a61cd04ca3a0eb1a3911b847e6'
  }
  const image = config.imageSource === 'Source3'
    ? `${config.builtinBackground}.${config.builtinBackground === 'Classic' ? 'jpeg' : 'jpg'}`
    : `${imageIds[config.builtinBackground]}.${config.builtinBackground === 'Classic' ? 'jpeg' : 'jpg'}`
  return image ? `body{background-image:url("${sourcePrefix}/${image}")!important}` : ''
}

export function liquidGlassCss(selector, background, pseudo, forced) {
  const target = selector || '.el-card,.glass-card,.el-tabs--border-card'
  const base = `${target}{box-shadow:0 8px 16px rgba(32,38,136,.2),inset 0 0 8px rgba(255,255,255,.08),inset -3px 3px 3px rgba(255,255,255,.04),inset -1px 1px 0 rgba(255,255,255,.38),inset 1px -1px 0 rgba(255,255,255,.18)!important}`
  const pseudoRule = `${target}::before{transform:translate3d(0,0,0);background:${background || 'rgba(255,255,255,.16)'}${forced ? '!important' : ''};backdrop-filter:blur(10px) saturate(1.35)!important;content:"";position:absolute;pointer-events:none;z-index:-1;inset:0}`
  return pseudo === false ? `${target}{background:${background || 'rgba(255,255,255,.16)'}${forced ? '!important' : ''};backdrop-filter:blur(10px) saturate(1.35)!important}\n${base}` : `${target}{background:none!important}\n${base}\n${pseudoRule}`
}

export function acrylicCss(selector, background, blurRadius, saturation, pseudo, forced, highPerformance) {
  const target = selector || '.el-card,.glass-card,.el-tabs--border-card'
  const fill = highPerformance ? (background || '#FFFFFFEE') : (background || 'transparent')
  const blur = highPerformance ? '' : (safeLength(blurRadius) || '')
  const saturate = typeof saturation === 'number' && saturation !== 1 ? ` saturate(${saturation})` : ''
  const backdrop = blur || saturate ? `backdrop-filter:${blur ? `blur(${blur})` : ''}${saturate}!important;` : ''
  const important = forced ? '!important' : ''
  if (pseudo === false) return `${target}{background:${fill}${important};${backdrop}}`
  return `${target}{background:none${important};position:relative}\n${target}::before{transform:translate3d(0,0,0);background:${fill}${important};${backdrop}content:"";position:absolute;pointer-events:none;z-index:-1;inset:0}`
}

export function setCornerCss(selector, radius, smooth, forced) {
  const target = selector || '.el-card,.glass-card,.el-tabs--border-card'
  const value = safeLength(radius)
  if (!value) return ''
  const important = forced ? '!important' : ''
  const corner = smooth ? ';corner-shape:squircle' : ''
  return `${target}{border-radius:${value}${important}${corner}}\n${target}::before{border-radius:${value}${important}${corner}}`
}

export function buildSmartHojCss(input, hostname, pathname) {
  const config = normalizeSmartHojConfig(input)
  const host = (hostname || (typeof window !== 'undefined' ? window.location.hostname : '')).toLowerCase()
  if (!config.enabled || !Array.from(SUPPORTED_HOSTS).some((domain) => host === domain || host.endsWith(`.${domain}`))) return ''
  const themeKey = `${config.builtinStyle.toLowerCase()}${config.options.DarkMode ? 'Dark' : 'Light'}`
  const theme = SMART_HOJ_THEMES[themeKey] || SMART_HOJ_THEMES.defaultLight
  const currentPath = pathname || (typeof window !== 'undefined' ? window.location.pathname : '/')
  const pageStyles = [theme.main]
  if (currentPath === '/admin' || currentPath.indexOf('/admin/') === 0) pageStyles.push(theme.admin)
  if (currentPath === '/new' || currentPath.indexOf('/new/') === 0) pageStyles.push(theme.new)
  // The translated Stylus helpers return CSS text, which is appended alongside the original compiled rules.
  const cardSelector = '.el-card,.glass-card,.el-tabs--border-card'
  const cardBackground = safeColor(config.colors.CardBackground) || (config.options.DarkMode ? '#37373FB0' : '#FFFFFFB0')
  const glassBackground = config.options.DarkMode ? '#37373F2A' : '#FFFFFF2A'
  const performanceBackground = config.options.DarkMode ? '#373747EE' : '#FFFFFFEE'
  const customEffects = [
    config.options.LiquidGlassUI && !config.options.HighPerformanceMode
      ? liquidGlassCss(cardSelector, glassBackground, true, true)
      : '',
    config.options.HighPerformanceMode
      ? acrylicCss(cardSelector, performanceBackground, '', 1, true, true, true)
      : '',
    config.options.SmoothCorner
      ? setCornerCss(cardSelector, safeLength(config.colors.CardRadius) || '15px', true, false)
      : ''
  ].filter(Boolean).join('\n')
  return pageStyles.concat([colorOverrides(config.colors), optionOverrides(config.options), backgroundOverride(config), customEffects]).filter(Boolean).join('\n')
}

export function removeSmartHojStyles() {
  if (typeof document === 'undefined') return
  const existing = document.getElementById(SMART_HOJ_STYLE_ID)
  if (existing) existing.remove()
}

export function refreshSmartHojStyles(origin) {
  if (typeof document === 'undefined') return
  removeSmartHojStyles()
  const config = getSmartHojConfig(origin)
  const css = buildSmartHojCss(config)
  if (!css) return
  const style = document.createElement('style')
  style.id = SMART_HOJ_STYLE_ID
  style.type = 'text/css'
  style.appendChild(document.createTextNode(css))
  document.head.appendChild(style)
}
