import SMART_HOJ_THEMES from './smartHojThemes'
import { getSmartHojDefaultBackground, getSmartHojDefaultLength } from './smartHojDefaultColors'
import { getOjProfileField, setOjProfileField } from './ojProfiles'
import axios from 'axios'
import { getSelectedOj } from './oj'

export const SMART_HOJ_STORAGE_PREFIX = 'hoj:smart-hoj-style:'
export const SMART_HOJ_STYLE_ID = 'smart-hoj-usercss-style'
export const SMART_HOJ_STYLES_CHANGED_EVENT = 'hoj-smart-hoj-styles-changed'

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
  ShowVersion: true
}

const DYNAMIC_WALLPAPERS = {
  Mojave: [
    { hour: 0, min: 0, path: 'file/c446f4fc9daa45a18a76bb70583d2acd.png' },
    { hour: 3, min: 0, path: 'file/75c716a6259f454fadb5113de2231df6.png' },
    { hour: 6, min: 0, path: 'file/c0355dd4d9f24a7c9ae15d86d19bd858.png' },
    { hour: 7, min: 30, path: 'file/c5bbf31e96fb483ea14cee6434ef33f5.png' },
    { hour: 9, min: 0, path: 'file/4643de510a614ff09ff41c555c2e0731.png' },
    { hour: 10, min: 30, path: 'file/fb6514b9839e4de0beb118f4657791c7.png' },
    { hour: 12, min: 0, path: 'file/2598082745c642bab9dfa9226c216ec6.png' },
    { hour: 13, min: 30, path: 'file/8116d00e29aa4e268ffa7685ac8794b0.png' },
    { hour: 15, min: 0, path: 'file/e141e7fa980f40f99d5308b1f844d51a.png' },
    { hour: 16, min: 30, path: 'file/3e48ea2dffa4420390011fdbc799c6bc.png' },
    { hour: 17, min: 30, path: 'file/ae0e489f2d894a44a4ddef4f6b751c91.png' },
    { hour: 19, min: 0, path: 'file/8aff674ec1dc4ea7847e02a804c6e153.png' },
    { hour: 20, min: 0, path: 'file/c40c0516fd224e1cb9415af1fcad247f.png' },
    { hour: 21, min: 0, path: 'file/0a86e082d70f488e9b67356b836c1d8d.png' },
    { hour: 22, min: 30, path: 'file/c446f4fc9daa45a18a76bb70583d2acd.png' }
  ],
  Catalina: [
    { hour: 0, min: 0, path: 'img/513736725fb0405fada79c92cc2b0170.png' },
    { hour: 6, min: 0, path: 'file/ac1e623769a94a409b3db8f84b693af5.png' },
    { hour: 9, min: 0, path: 'img/88c83323ea0041008360b9dc68605d3f.png' },
    { hour: 12, min: 0, path: 'img/3763d6a8bc8c41f69bef4f38c242ae59.png' },
    { hour: 15, min: 0, path: 'img/0c7f7e82b6da4627b64ac69509fc834a.png' },
    { hour: 18, min: 0, path: 'img/1701dc40763549a6826626715f32cbbb.png' },
    { hour: 19, min: 30, path: 'file/06a10d43d30f42f68c74872f25b2f264.png' },
    { hour: 21, min: 0, path: 'img/eae9eb8961494e8e8b34a3cd83cad272.png' }
  ]
}
const DYNAMIC_IMAGE_SOURCES = {
  Source1: 'http://ssf.hdoi.cn/api/public/',
  Source2: 'http://172.16.21.199/api/public/'
}
const SOURCE4_IMAGES = {
  Tahoe: 'cba3fb124a324f52bcda7a2348349412.jpg',
  Sequoia: 'f4527d5db707410c861b335dd920d33f.png',
  Sonoma: '511eb4af7e97491c87e2a381d5ec2f93.jpg',
  Ventura: '1688b284ab9f4188ad4a553ce262506e.jpeg',
  Monterey: '6dd829c1c6544c14be95a230ef12d9a8.jpeg',
  BigSur: '21680da2400544b48772d7420b36813b.jpg'
}
const DYNAMIC_WALLPAPER_NAMES = Object.keys(DYNAMIC_WALLPAPERS)
let dynamicWallpaperTimer = null
let smartHojScopeObserver = null

function isDynamicWallpaper(name) {
  return Object.prototype.hasOwnProperty.call(DYNAMIC_WALLPAPERS, name)
}

function getDynamicWallpaperPath(name, date = new Date()) {
  const schedule = DYNAMIC_WALLPAPERS[name]
  if (!schedule || !schedule.length) return ''
  const currentMinutes = date.getHours() * 60 + date.getMinutes()
  let selected = schedule[0]
  schedule.forEach((entry) => {
    if (entry.hour * 60 + entry.min <= currentMinutes) selected = entry
  })
  return selected.path
}

function getNextDynamicWallpaperDelay(name, date = new Date()) {
  const schedule = DYNAMIC_WALLPAPERS[name]
  if (!schedule || !schedule.length) return 0
  const currentMinutes = date.getHours() * 60 + date.getMinutes()
  const next = schedule.find((entry) => entry.hour * 60 + entry.min > currentMinutes)
  const nextMinutes = next ? next.hour * 60 + next.min : schedule[0].hour * 60 + schedule[0].min + 24 * 60
  return Math.max(1000, (nextMinutes - currentMinutes) * 60 * 1000 - date.getSeconds() * 1000 - date.getMilliseconds())
}

function getDynamicWallpaperUrl(config) {
  const base = DYNAMIC_IMAGE_SOURCES[config.imageSource]
  const path = getDynamicWallpaperPath(config.builtinBackground)
  return base && path ? `${base}${path}` : ''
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
  ['HideNewHOJ', 'SmartHoj_Opt_HideNewHOJ'],
  ['BetterScrollbar', 'SmartHoj_Opt_BetterScrollbar'],
  ['BetterIDE', 'SmartHoj_Opt_BetterIDE'],
  ['BetterNotFound', 'SmartHoj_Opt_BetterNotFound'],
  ['MemorizingFont', 'SmartHoj_Opt_MemorizingFont'],
  ['UnderlineAnimation', 'SmartHoj_Opt_UnderlineAnimation'],
  ['SmoothScroll', 'SmartHoj_Opt_SmoothScroll'],
  ['SmoothSwitch', 'SmartHoj_Opt_SmoothSwitch'],
  ['GPURendering', 'SmartHoj_Opt_GPURendering'],
  ['SmoothCorner', 'SmartHoj_Opt_SmoothCorner'],
  ['LiquidGlassUI', 'SmartHoj_Opt_LiquidGlassUI'],
  ['HighPerformanceMode', 'SmartHoj_Opt_HighPerformanceMode'],
  ['ShowVersion', 'SmartHoj_Opt_ShowVersion']
]

export const SMART_HOJ_COLOR_GROUPS = [
  {
    titleKey: 'SmartHoj_Group_Cards',
    fields: [
      ['CardBackground', 'SmartHoj_Color_CardBackground', 'color'],
      ['CardBlurRadius', 'SmartHoj_Color_CardBlurRadius', 'length'],
      ['CardRadius', 'SmartHoj_Color_CardRadius', 'length'],
      ['ListBackground', 'SmartHoj_Color_ListBackground', 'color'],
      ['ListBackgroundGreen', 'SmartHoj_Color_ListBackgroundGreen', 'color'],
      ['ListBackgroundHover', 'SmartHoj_Color_ListBackgroundHover', 'color']
    ]
  },
  {
    titleKey: 'SmartHoj_Group_CodeInputs',
    fields: [
      ['CodeBlockBackground', 'SmartHoj_Color_CodeBlockBackground', 'color'],
      ['CodeBlockRadius', 'SmartHoj_Color_CodeBlockRadius', 'length'],
      ['InputAreaBackground', 'SmartHoj_Color_InputAreaBackground', 'color'],
      ['InputAreaRadius', 'SmartHoj_Color_InputAreaRadius', 'length']
    ]
  },
  {
    titleKey: 'SmartHoj_Group_ButtonsTagsTooltips',
    fields: [
      ['ButtonBackground', 'SmartHoj_Color_ButtonBackground', 'color'],
      ['ButtonBackgroundHover', 'SmartHoj_Color_ButtonBackgroundHover', 'color'],
      ['ButtonBackgroundActive', 'SmartHoj_Color_ButtonBackgroundActive', 'color'],
      ['ButtonRadius', 'SmartHoj_Color_ButtonRadius', 'length'],
      ['TagRadius', 'SmartHoj_Color_TagRadius', 'length'],
      ['TooltipBackground', 'SmartHoj_Color_TooltipBackground', 'color'],
      ['TooltipRadius', 'SmartHoj_Color_TooltipRadius', 'length'],
      ['JudgeDetailBlockRadius', 'SmartHoj_Color_JudgeDetailBlockRadius', 'length']
    ]
  },
  {
    titleKey: 'SmartHoj_Group_TextSelection',
    fields: [
      ['TextDark', 'SmartHoj_Color_TextDark', 'color'],
      ['TextDarkDisabled', 'SmartHoj_Color_TextDarkDisabled', 'color'],
      ['TextLight', 'SmartHoj_Color_TextLight', 'color'],
      ['TextBlue', 'SmartHoj_Color_TextBlue', 'color'],
      ['TextLink', 'SmartHoj_Color_TextLink', 'color'],
      ['SelectText', 'SmartHoj_Color_SelectText', 'color']
    ]
  }
]

// Surfaces whose source acrylic() calls explicitly use pseudo=true. Keep these
// targets separate from ordinary element selectors so mode overrides never move
// the pseudo-element's fill/filter/positioning onto its parent.
const PSEUDO_SURFACE_TARGETS = [
  { selector: '.mobile-nav,.mu-popover', background: 'CardBackground' },
  { selector: '.btn-prev,.btn-next', background: 'ButtonBackground', forced: true },
  { selector: '.el-popover', background: 'CardBackground' },
  { selector: '.el-message-box', background: 'CardBackground' },
  { selector: '.problem-resize', background: 'CardBackground', forced: true },
  { selector: '.el-select-dropdown', background: 'CardBackground' },
  { selector: '.vxe-table .vxe-table--fixed-left-wrapper.scrolling--middle,.vxe-table .vxe-table--fixed-right-wrapper.scrolling--middle', background: 'ListBackground' },
  { selector: '.smart-hoj-scoped .discussion-header,.smart-hoj-scoped .category-body', background: 'CardBackground' },
  { selector: '.smart-hoj-comment .container', background: 'CardBackground' },
  { selector: '.el-notification,.m-message', background: 'CardBackground' },
  { selector: '.el-dropdown-menu', background: 'CardBackground' },
  { selector: '.vue-tooltip-theme.tooltip .tooltip-inner', background: 'CardBackground' },
  { selector: '.el-upload-dragger', background: 'CardBackground' },
  { selector: '*[class*=\"bg-white\"]', background: 'CardBackground', newOnly: true }
]

const CSS_COLOR_SELECTORS = {
  CardBackground: '.el-card::before,.glass-card::before,.el-tabs--border-card::before,.el-dialog::before,.el-cascader__dropdown,.mobile-nav::before,.mu-popover::before,.smart-hoj-scoped .question-intr,.smart-hoj-scoped .discussion-header::before,.smart-hoj-scoped .category-body::before',
  ListBackground: '.vxe-table--header-wrapper,.vxe-body--row.row--stripe,.vxe-table .vxe-body--row',
  ListBackgroundGreen: '.el-tag[style*="rgb(230"],.vxe-body--row.row--stripe',
  ListBackgroundHover: '.vxe-table .vxe-body--row:hover td,.vxe-table .vxe-body--row.row--hover td,.el-cascader-node:not(.is-disabled):hover,.el-cascader-node:not(.is-disabled):focus,.el-cascader__suggestion-item:hover,.el-cascader__suggestion-item:focus',
  CodeBlockBackground: 'pre,.hljs,.CodeMirror,.CodeMirror-gutters',
  InputAreaBackground: 'input.el-input__inner,textarea,.el-textarea__inner,.CodeMirror',
  ButtonBackground: '.el-button:not(.el-button--primary),.el-pager>.number:not(.active),.btn-prev,.btn-next',
  ButtonBackgroundHover: '.el-button:not(.el-button--primary):hover,.btn-prev:hover,.btn-next:hover',
  ButtonBackgroundActive: '.el-button--primary,.el-pager>.number.active,.el-button:active',
  TooltipBackground: '.el-tooltip__popper,.vxe-table--tooltip-wrapper',
  TextDark: '.panel-title,.el-tooltip__popper,.vxe-table--tooltip-wrapper,.el-cascader__dropdown,.el-cascader-panel,.el-cascader-menu,.el-cascader-node,.mobile-nav,.mu-popover',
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
  const imageSource = ['Source1', 'Source2', 'Source3', 'Source4'].includes(input.imageSource) ? input.imageSource : 'Source1'
  return {
    enabled: Boolean(input.enabled),
    options: Object.keys(DEFAULT_OPTIONS).reduce((result, key) => {
      result[key] = options[key] === undefined ? DEFAULT_OPTIONS[key] : Boolean(options[key])
      return result
    }, {}),
    builtinStyle: ['Default', 'Classic', 'Material', 'Skeuomorphism'].includes(input.builtinStyle) ? input.builtinStyle : 'Default',
    imageSource,
    builtinBackground: (() => {
      const backgrounds = ['Custom', 'Classic', 'BigSur', 'Monterey', 'Ventura', 'Sonoma', 'Sequoia', 'Tahoe', 'GoldenGate', 'Twilight', 'Sunset', ...DYNAMIC_WALLPAPER_NAMES]
      if (!backgrounds.includes(input.builtinBackground)) return 'Custom'
      if (isDynamicWallpaper(input.builtinBackground) && !DYNAMIC_IMAGE_SOURCES[imageSource]) return 'Custom'
      if (imageSource === 'Source4' && input.builtinBackground !== 'Custom' && !SOURCE4_IMAGES[input.builtinBackground]) return 'Custom'
      return input.builtinBackground
    })(),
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
  if (!origin) throw new Error('m.SelectOjBeforeSavingSmartHoj')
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

function pseudoElementSelectors(selectors, pseudo = '::before') {
  const input = String(selectors)
  const parts = []
  let start = 0
  let parentheses = 0
  let brackets = 0
  let quote = ''
  let escaped = false
  for (let index = 0; index < input.length; index += 1) {
    const character = input[index]
    if (escaped) {
      escaped = false
      continue
    }
    if (character === '\\') {
      escaped = true
      continue
    }
    if (quote) {
      if (character === quote) quote = ''
      continue
    }
    if (character === '\"' || character === "'") {
      quote = character
      continue
    }
    if (character === '(') parentheses += 1
    else if (character === ')') parentheses = Math.max(0, parentheses - 1)
    else if (character === '[') brackets += 1
    else if (character === ']') brackets = Math.max(0, brackets - 1)
    else if (character === ',' && parentheses === 0 && brackets === 0) {
      parts.push(input.slice(start, index).trim())
      start = index + 1
    }
  }
  parts.push(input.slice(start).trim())
  return parts.filter(Boolean).map(selector => `${selector}${pseudo}`).join(',')
}

function colorOverrides(colors, surfaceModes = {}) {
  const rules = []
  const liquidGlassCards = Boolean(surfaceModes.liquidGlass)
  const highPerformance = Boolean(surfaceModes.highPerformance)
  Object.keys(CSS_COLOR_SELECTORS).forEach((key) => {
    const color = safeColor(colors[key])
    if (!color) return
    const property = ['TextDark', 'TextDarkDisabled', 'TextLight', 'TextBlue', 'TextLink'].includes(key) ? 'color' : 'background-color'
    const dynamicSurfaceSelectors = [
      '.el-card::before', '.glass-card::before', '.el-tabs--border-card::before', '.el-dialog::before',
      '.mobile-nav::before', '.mu-popover::before',
      '.smart-hoj-scoped .discussion-header::before', '.smart-hoj-scoped .category-body::before'
    ]
    const selectors = key === 'CardBackground' && (liquidGlassCards || highPerformance)
      ? CSS_COLOR_SELECTORS[key].split(',').filter(selector => !dynamicSurfaceSelectors.includes(selector)).join(',')
      : CSS_COLOR_SELECTORS[key]
    rules.push(`${selectors}{${property}:${color}!important}`)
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
  if (cardRadius) rules.push(`.el-card,.glass-card,.el-tabs--border-card,.el-dialog,.el-card::before,.glass-card::before,.el-tabs--border-card::before,.el-dialog::before,.smart-hoj-scoped .question-intr,.smart-hoj-scoped .discussion-header,.smart-hoj-scoped .discussion-header::before,.smart-hoj-scoped .category-body,.smart-hoj-scoped .category-body::before{border-radius:${cardRadius}!important}`)
  if (buttonRadius) rules.push(`.el-button,.btn-prev,.btn-next,button#pick-one{border-radius:${buttonRadius}!important}`)
  if (tagRadius) rules.push(`.el-tag,span.rank-tag{border-radius:${tagRadius}!important}`)
  if (tooltipRadius) rules.push(`.el-tooltip__popper,.vxe-table--tooltip-wrapper{border-radius:${tooltipRadius}!important}`)
  if (inputRadius) rules.push(`input.el-input__inner,textarea,.el-textarea__inner{border-radius:${inputRadius}!important}`)
  if (codeRadius) rules.push(`pre,.hljs,.CodeMirror{border-radius:${codeRadius}!important}`)
  if (details) rules.push(`.judge-result,.judge-detail-block,.submission-detail .el-tag{border-radius:${details}!important}`)
  if (cardBlur) rules.push(`.el-card::before,.glass-card::before,.el-tabs--border-card::before,.el-dialog::before,.smart-hoj-scoped .discussion-header::before,.smart-hoj-scoped .category-body::before{backdrop-filter:blur(${cardBlur})!important}`)
  return rules.join('\n')
}

function optionOverrides(options) {
  const rules = []
  if (!options.HideNewHOJ) rules.push('.hoj-navbar .hoj-navbar__new-entry{display:list-item!important}')
  if (!options.BetterScrollbar) rules.push('::-webkit-scrollbar{width:initial!important;height:initial!important}::-webkit-scrollbar-thumb{background:initial!important;border:initial!important}')
  if (!options.UnderlineAnimation) rules.push('a[href^="http"]::before,a[href^="/"]::before,a.entry::before,.el-menu-item::before{display:none!important}')
  if (!options.SmoothScroll) rules.push('html,body{scroll-behavior:auto!important}')
  if (!options.SmoothSwitch) rules.push('html::view-transition-group(*){animation-duration:0s!important}')
  if (!options.GPURendering) rules.push('.el-card::before,.glass-card::before,.el-tabs--border-card::before,.el-dialog::before{transform:none!important}')
  if (!options.SmoothCorner) rules.push('.el-card,.glass-card,.el-tabs--border-card,.el-dialog{corner-shape:unset!important}')
  else rules.push('.el-card,.glass-card,.el-tabs--border-card,.el-dialog{corner-shape:squircle}')
  if (options.HighPerformanceMode) rules.push('.el-card::before,.glass-card::before,.el-tabs--border-card::before,.el-dialog::before{backdrop-filter:none!important;background:rgba(255,255,255,.93)!important}')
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
  if (isDynamicWallpaper(config.builtinBackground)) {
    const dynamicUrl = getDynamicWallpaperUrl(config)
    return dynamicUrl ? `body{background-image:url("${dynamicUrl}")!important}` : ''
  }
  const sourcePrefix = {
    Source1: 'http://ssf.hdoi.cn/api/public/img',
    Source2: 'http://172.16.21.199/api/public/img',
    Source3: 'https://page.xo.je/OIerZhang/Smart_HOJ_Background',
    Source4: 'https://deeplearning.org.cn/api/public/img'
  }[config.imageSource]
  if (config.imageSource === 'Source4') {
    const file = SOURCE4_IMAGES[config.builtinBackground]
    return file ? `body{background-image:url("${sourcePrefix}/${file}")!important}` : ''
  }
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

export function liquidGlassCss(selector, background, pseudo, forced, gpuRendering = true) {
  const target = selector || '.el-card,.glass-card,.el-tabs--border-card'
  const glassShadow = '0 8px 16px #20268833,inset 0px 0px 8px #FFFFFF13,inset -3px 3px 3px #FFFFFF0A,inset -1px 1px 0px #FFFFFF60,inset 1px -1px 0px #FFFFFF30'
  const fill = background || 'rgba(255,255,255,.16)'
  const importantFill = forced ? '!important' : ''
  if (pseudo !== false) {
    // Mirror Smart HOJ's liquidglass(pseudo=true): the card is positioned in a
    // cascade layer and the translucent surface is painted by a non-interactive
    // ::before behind the card contents. Do not isolate/transform every card.
    const positionLayer = `@layer{${target}{position:relative}}`
    const transform = gpuRendering ? 'transform:translate3d(0,0,0);' : ''
    const surface = `${target}{background:none!important;backdrop-filter:none!important;box-shadow:${glassShadow}!important}`
    const before = `${pseudoElementSelectors(target)}{${transform}background:${fill}${importantFill};backdrop-filter:blur(10px) saturate(1.35)!important;content:"";position:absolute;pointer-events:none;z-index:-1;top:0;left:0;right:0;bottom:0}`
    return `${surface}\n${positionLayer}\n${before}`
  }
  const transformLayer = gpuRendering ? `@layer{${target}{transform:translateZ(0)}}\n` : ''
  return `${transformLayer}${target}{background:${fill}${importantFill};backdrop-filter:blur(10px) saturate(1.35)!important;box-shadow:${glassShadow}!important}`
}
export function acrylicCss(selector, background, blurRadius, saturation, pseudo, forced, highPerformance, gpuRendering = true) {
  const target = selector || '.el-card,.glass-card,.el-tabs--border-card'
  const fill = highPerformance ? (background || '#FFFFFFEE') : (background || 'transparent')
  const blur = highPerformance ? '' : (safeLength(blurRadius) || '')
  const saturate = typeof saturation === 'number' && saturation !== 1 ? ` saturate(${saturation})` : ''
  const backdrop = !highPerformance && (blur || saturate) ? `backdrop-filter:${blur ? `blur(${blur})` : ''}${saturate}!important;` : ''
  const important = forced ? '!important' : ''
  if (pseudo === false) {
    const transformLayer = gpuRendering ? `@layer{${target}{transform:translateZ(0)}}\n` : ''
    return `${transformLayer}${target}{background:${fill}${important};${backdrop}}`
  }
  const positionLayer = `@layer{${target}{position:relative}}`
  const transform = gpuRendering ? 'transform:translate3d(0,0,0);' : ''
  const before = pseudoElementSelectors(target)
  return `${target}{background:none${important};backdrop-filter:none!important}\n${positionLayer}\n${before}{${transform}background:${fill}${important};${backdrop}content:"";position:absolute;pointer-events:none;z-index:-1;inset:0}`
}

export function setCornerCss(selector, radius, smooth, forced) {
  const target = selector || '.el-card,.glass-card,.el-tabs--border-card'
  const value = safeLength(radius)
  if (!value) return ''
  const important = forced ? '!important' : ''
  const parentRadius = smooth ? value.replace(/^(\d+(?:\.\d+)?)(px|rem|em|%)$/i, (_, amount, unit) => `${Number(amount) * 2}${unit}`) : value
  const parentCorner = smooth ? ';corner-shape:squircle' : ''
  const pseudoTargets = pseudoElementSelectors(target)
  return `${target}{border-radius:${parentRadius}${important}${parentCorner}}\n${pseudoTargets}{border-radius:${value}${important};corner-shape:unset}`
}
export function buildSmartHojCss(input, _hostname, pathname) {
  const config = normalizeSmartHojConfig(input)
  if (!config.enabled) return ''
  // Smart HOJ deliberately stays in its light theme. The app-level dark preference
  // is restored automatically when Smart HOJ is disabled.
  const themeKey = `${config.builtinStyle.toLowerCase()}Light`
  const theme = SMART_HOJ_THEMES[themeKey] || SMART_HOJ_THEMES.defaultLight
  const currentPath = pathname || (typeof window !== 'undefined' ? window.location.pathname : '/')
  // Keep attachment data-v hashes intact. Those selectors belong to the source
  // components and must not be broadened into global rules that affect every
  // matching Element/VXE node in the current Vue app.
  const pageStyles = [theme.main]
  if (currentPath === '/admin' || currentPath.indexOf('/admin/') === 0) pageStyles.push(theme.admin)
  if (currentPath === '/new' || currentPath.indexOf('/new/') === 0) pageStyles.push(theme.new)
  // The translated Stylus helpers return CSS text, which is appended alongside the original compiled rules.
  const cardSelector = 'div.el-card,.el-tabs--border-card,.glass-card'
  const dialogSelector = '.el-dialog'
  const glassBackground = '#FFFFFF2A'
  const performanceBackground = '#FFFFFFEE'
  const cardBackground = safeColor(config.colors.CardBackground) || getSmartHojDefaultBackground(config.builtinStyle) || '#FFFFFFC0'
  const cardBlurRadius = safeLength(config.colors.CardBlurRadius) || getSmartHojDefaultLength('CardBlurRadius', config.builtinStyle) || '20px'
  const cardRadius = safeLength(config.colors.CardRadius) || getSmartHojDefaultLength('CardRadius', config.builtinStyle) || '15px'
  const cascaderBackground = safeColor(config.colors.CardBackground) || getSmartHojDefaultBackground(config.builtinStyle) || '#FFFFFF'
  const cascaderText = safeColor(config.colors.TextDark) || '#303133'
  const cascaderHover = safeColor(config.colors.ListBackgroundHover) || 'rgba(64, 158, 255, .12)'
  const cascaderAccent = safeColor(config.colors.TextBlue) || safeColor(config.colors.TextLink) || '#409EFF'
  const cascaderEffects = `.el-cascader__dropdown{color:${cascaderText}!important;background:${cascaderBackground}!important;border:1px solid rgba(128,140,155,.28)!important;border-radius:${cardRadius}!important;box-shadow:0 10px 28px rgba(25,35,50,.2)!important;overflow:hidden}
.el-cascader-panel,.el-cascader-menu{color:${cascaderText}!important}
.el-cascader-panel.is-bordered,.el-cascader-menu{border-color:rgba(128,140,155,.25)!important}
.el-cascader-node:not(.is-disabled):focus,.el-cascader-node:not(.is-disabled):hover,.el-cascader__suggestion-item:focus,.el-cascader__suggestion-item:hover{background:${cascaderHover}!important}
.el-cascader-node.in-active-path,.el-cascader-node.is-active,.el-cascader-node.is-selectable.in-checked-path,.el-cascader__suggestion-item.is-checked{color:${cascaderAccent}!important}`
  const liquidGlassEnabled = config.options.LiquidGlassUI && !config.options.HighPerformanceMode
  const dialogSurface = liquidGlassEnabled
    ? liquidGlassCss(dialogSelector, glassBackground, true, false, config.options.GPURendering)
    : acrylicCss(dialogSelector, config.options.HighPerformanceMode ? performanceBackground : cardBackground, cardBlurRadius, 1.6, true, config.options.HighPerformanceMode, config.options.HighPerformanceMode, config.options.GPURendering)
  const surfaceTargets = PSEUDO_SURFACE_TARGETS.filter((surface) => (
    !surface.newOnly || currentPath === '/new' || currentPath.indexOf('/new/') === 0
  ))
  const navigationSurfaceEffects = liquidGlassEnabled
    ? liquidGlassCss('.el-menu.el-menu--horizontal,.el-menu.el-menu--popup.el-menu--popup-bottom-start,.el-menu--horizontal,.el-zoom-in-top-enter-active,.el-zoom-in-top-leave-active', glassBackground, false, true, config.options.GPURendering)
    : ''
  const secondarySurfaceEffects = surfaceTargets.flatMap((surface) => {
    const target = surface.selector
    const radius = config.options.SmoothCorner
      ? setCornerCss(target, cardRadius, true, true)
      : ''
    const gpuReset = config.options.GPURendering
      ? ''
      : `${pseudoElementSelectors(target)}{transform:none!important}`
    const modeSurface = liquidGlassEnabled
      ? liquidGlassCss(target, glassBackground, true, true, config.options.GPURendering)
      : config.options.HighPerformanceMode
        ? `${acrylicCss(target, performanceBackground, '', 1, true, true, true, config.options.GPURendering)}\n${pseudoElementSelectors(target)}{backdrop-filter:none!important}`
        : ''
    return [modeSurface, radius, gpuReset].filter(Boolean)
  }).join('\n')
  const customEffects = [
    liquidGlassEnabled
      ? liquidGlassCss(cardSelector, glassBackground, true, false, config.options.GPURendering)
      : '',
    config.options.HighPerformanceMode
      ? acrylicCss(cardSelector, performanceBackground, '', 1, true, true, true, config.options.GPURendering)
      : '',
    dialogSurface,
    // The compiled pseudo=false dialog rules still contain a layered GPU transform on the parent.
    // The replacement surface belongs to ::before, so only that pseudo-element may be transformed.
    `${dialogSelector}{transform:none!important}`,
    config.options.SmoothCorner
      ? setCornerCss(cardSelector, cardRadius, true, false)
      : '',
    config.options.SmoothCorner
      ? setCornerCss(dialogSelector, cardRadius, true, true)
      : '',
    secondarySurfaceEffects,
    navigationSurfaceEffects,
    cascaderEffects
  ].filter(Boolean).join('\n')
  const navigationHoverOverrides = [
    '.hoj-navbar .el-menu-item:hover,.hoj-navbar .el-menu-item.is-active,.hoj-navbar .el-submenu__title:hover,.hoj-navbar .el-submenu.is-active>.el-submenu__title{background:transparent!important;background-image:none!important}',
    '.hoj-navbar-dropdown .el-menu-item:hover,.hoj-navbar-dropdown .el-menu-item.is-active,.hoj-navbar-dropdown .el-dropdown-menu__item:hover{background:transparent!important;background-image:none!important}'
  ].join('\n')
  const liquidGlassCards = config.options.LiquidGlassUI && !config.options.HighPerformanceMode
  return pageStyles.concat([colorOverrides(config.colors, { liquidGlass: liquidGlassCards, highPerformance: config.options.HighPerformanceMode }), optionOverrides(config.options), backgroundOverride(config), customEffects, navigationHoverOverrides]).filter(Boolean).join('\n')
}

function setSmartHojScopeTheme(root, themeKey) {
  if (!root || root.nodeType !== 1) return
  if (root.matches('.smart-hoj-scoped')) root.setAttribute('data-smart-hoj-style', themeKey)
  if (root.querySelectorAll) {
    root.querySelectorAll('.smart-hoj-scoped').forEach((element) => {
      element.setAttribute('data-smart-hoj-style', themeKey)
    })
  }
}

export function removeSmartHojStyles() {
  if (typeof document === 'undefined') return
  const existing = document.getElementById(SMART_HOJ_STYLE_ID)
  if (existing) existing.remove()
  document.documentElement.removeAttribute('data-smart-hoj-style')
  if (smartHojScopeObserver) {
    smartHojScopeObserver.disconnect()
    smartHojScopeObserver = null
  }
  document.querySelectorAll('.smart-hoj-scoped').forEach((element) => {
    element.removeAttribute('data-smart-hoj-style')
  })
}

export function refreshSmartHojStyles(origin) {
  if (typeof document === 'undefined') return
  if (dynamicWallpaperTimer) {
    clearTimeout(dynamicWallpaperTimer)
    dynamicWallpaperTimer = null
  }
  removeSmartHojStyles()
  const config = getSmartHojConfig(origin)
  if (config.enabled) {
    const themeKey = `${config.builtinStyle.toLowerCase()}Light`
    document.documentElement.setAttribute('data-smart-hoj-style', themeKey)
    setSmartHojScopeTheme(document.body, themeKey)
    if (typeof MutationObserver !== 'undefined' && document.body) {
      smartHojScopeObserver = new MutationObserver((records) => {
        records.forEach((record) => {
          record.addedNodes.forEach((node) => setSmartHojScopeTheme(node, themeKey))
        })
      })
      smartHojScopeObserver.observe(document.body, { childList: true, subtree: true })
    }
  }
  const css = buildSmartHojCss(config)
  if (css) {
    const style = document.createElement('style')
    style.id = SMART_HOJ_STYLE_ID
    style.type = 'text/css'
    style.appendChild(document.createTextNode(css))
    document.head.appendChild(style)
  }
  if (config.enabled && isDynamicWallpaper(config.builtinBackground)) {
    const delay = getNextDynamicWallpaperDelay(config.builtinBackground)
    if (delay > 0) dynamicWallpaperTimer = setTimeout(() => refreshSmartHojStyles(origin), delay)
  }
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(SMART_HOJ_STYLES_CHANGED_EVENT))
}
