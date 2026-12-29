<template>
  <section class="element-markdown-guide-page">
    <el-card shadow="never" class="element-markdown-guide-card">
      <div slot="header" class="guide-page-header">
        <div class="guide-page-title">
          <span class="panel-title home-title"><i class="el-icon-info"></i> {{ $t('m.Editor_ElementMarkdownGuideTitle') }}</span>
          <p>{{ $t('m.Editor_ElementMarkdownDesc') }}</p>
        </div>
        <div class="guide-page-actions">
          <el-tooltip :content="$t('m.Editor_ElementMarkdownSafeModeDesc')" placement="bottom">
            <span class="safe-mode-label">{{ $t('m.Editor_ElementMarkdownSafeModeTitle') }}</span>
          </el-tooltip>
          <el-switch v-model="safeMode" :disabled="!selectedOj" :aria-label="$t('m.Editor_ElementMarkdownSafeModeTitle')"></el-switch>
          <el-button size="small" icon="el-icon-setting" @click="$router.push('/configuration')">
            {{ $t('m.NavBar_Configuration') }}
          </el-button>
        </div>
      </div>
      <div class="guide-layout">
      <aside class="guide-quick-jump">
        <div class="quick-jump-heading"><i class="el-icon-s-operation"></i> {{ $t('m.Editor_ElementMarkdownQuickJump') }}</div>
        <el-input
          v-model.trim="filterText"
          size="small"
          clearable
          prefix-icon="el-icon-search"
          :placeholder="$t('m.Editor_ElementMarkdownSearch')"
        ></el-input>
        <nav class="quick-jump-list">
          <el-button type="text" class="quick-jump-link" @click="jumpTo('guide-rules')">
            {{ $t('m.Editor_ElementMarkdownRules') }}
          </el-button>
          <div v-for="group in filteredGroups" :key="group.id" class="quick-jump-group">
            <el-button type="text" class="quick-jump-link group-link" @click="jumpTo(`guide-group-${group.id}`)">
              {{ group.title }}
            </el-button>
            <el-button
              v-for="item in group.items"
              :key="item.id"
              type="text"
              class="quick-jump-link item-link"
              @click="jumpTo(item.id)"
            >{{ item.title }}</el-button>
          </div>
        </nav>
      </aside>

      <main ref="guideContent" class="guide-content">
        <section id="guide-rules" class="guide-section rules-section">
          <h2>{{ $t('m.Editor_ElementMarkdownRules') }}</h2>
          <el-alert
            :title="safeMode ? $t('m.Editor_ElementMarkdownSafeOnNotice') : $t('m.Editor_ElementMarkdownSafeOffNotice')"
            :type="safeMode ? 'warning' : 'error'"
            :closable="false"
            show-icon
          ></el-alert>
          <ul class="syntax-rules-list">
            <li><code>:::el-button{type=primary}文字:::</code> 容器组件可嵌套，结束围栏单独占一行。</li>
            <li><code>::el-input{placeholder="输入内容"}</code> 叶子组件；<code>:el-tag[成功]{type=success}</code> 是行内组件。</li>
            <li>普通属性写成 <code>name=value</code>；带空格的值加引号。<code>.class</code>、<code>#id</code> 可简写 class 和 id。</li>
            <li><code>v-bind:prop="表达式"</code> 绑定数据，<code>v-model="form.name"</code> 双向绑定，<code>on-click="submit"</code> 绑定显式 actions。</li>
            <li><code>if="表达式"</code>、<code>show="表达式"</code>、<code>v-for="item in items"</code> 控制条件、显示和循环；表达式只允许安全子集。</li>
            <li><code>:::slot{name=header}标题:::</code> 指定具名插槽；表格列作用域可访问 <code>$slot.row</code>。</li>
            <li><code>:::vue-op ... :::</code> 可声明 <code>$scope</code> 数据和 <code>$actions</code> 函数；只在关闭安全模式后执行，代码可访问页面运行环境。</li>
            <li><code>v-loading="loading"</code> 和 <code>v-infinite-scroll="loadMore"</code> 分别适配 Element UI 加载及无限滚动指令；自定义函数须在示例里的 <code>vue-op</code> 块声明。</li>
          </ul>
          <div class="guide-example-grid">
            <div class="guide-example-source">
              <h3>{{ $t('m.Editor_ElementMarkdownExample') }}</h3>
              <pre><code>{{ syntaxRules }}</code></pre>
            </div>
            <div class="guide-example-result">
              <h3>{{ $t('m.Editor_ElementMarkdownRenderedResult') }}</h3>
              <EmMarkdown :source="syntaxRules" :scope="demoScope" :options="renderOptions"></EmMarkdown>
            </div>
          </div>
        </section>

        <section
          v-for="group in filteredGroups"
          :id="`guide-group-${group.id}`"
          :key="group.id"
          class="guide-section"
        >
          <h2>{{ group.title }}</h2>
          <article v-for="item in group.items" :id="item.id" :key="item.id" class="guide-component">
            <header class="guide-component-heading">
              <h3>{{ item.title }} <code>{{ item.name }}</code></h3>
              <a :href="item.url" target="_blank" rel="noopener noreferrer">
                {{ $t('m.Editor_ElementMarkdownOfficialDocs') }} <i class="el-icon-top-right"></i>
              </a>
            </header>
            <p v-if="item.noteKey" class="guide-component-note">{{ $t(`m.${item.noteKey}`) }}</p>
            <div class="guide-example-grid">
              <div class="guide-example-source" :class="{ 'source-only': item.name === 'el-dialog' }">
                <h4>{{ $t('m.Editor_ElementMarkdownExample') }}</h4>
                <pre><code>{{ item.snippet }}</code></pre>
              </div>
              <div v-if="item.name !== 'el-dialog'" class="guide-example-result">
                <h4>{{ $t('m.Editor_ElementMarkdownRenderedResult') }}</h4>
                <EmMarkdown
                  :source="item.snippet"
                  :scope="demoScope"
                  :options="renderOptions"
                ></EmMarkdown>
              </div>
            </div>
          </article>
        </section>
        <el-empty v-if="!filteredGroups.length" :description="$t('m.Editor_ElementMarkdownNoResults')" :image-size="64"></el-empty>
      </main>
      </div>
    </el-card>
  </section>
</template>

<script>
import EmMarkdown from '@/components/EmMarkdown.vue'
import galleryOne from '@/assets/home1.jpeg'
import galleryTwo from '@/assets/acm.jpg'
import galleryThree from '@/assets/oi.jpg'
import { SYNTAX_GUIDE, SYNTAX_RULES } from '@/core/syntax-guide'
import { getSelectedOj } from '@/common/oj'
import { getEditorSettings, saveEditorSettings } from '@/common/editorSettings'

export default {
  name: 'ElementMarkdownGuide',
  components: { EmMarkdown },
  data() {
    const selectedOj = getSelectedOj()
    return {
      selectedOj,
      editorSettings: getEditorSettings(selectedOj),
      filterText: '',
      syntaxRules: SYNTAX_RULES,
      demoScope: {
        form: {
          radio: 1,
          checks: ['写作'],
          name: 'Ada',
          count: 3,
          city: 'hk',
          region: [],
          enabled: true,
          progress: 62,
          time: '10:30:00',
          date: new Date(2026, 11, 16),
          datetime: new Date(2026, 11, 16, 10, 30),
          rating: 4,
          color: '#409eff',
          transfer: [],
          dialog: false,
          drawer: false,
          loading: false,
          collapse: ['first']
        },
        regions: [
          { value: 'hk', label: '香港' },
          { value: 'tw', label: '台灣' }
        ],
        transferOptions: [
          { key: 1, label: '選項一' },
          { key: 2, label: '選項二' },
          { key: 3, label: '選項三' }
        ],
        rows: [
          { name: 'Ada', active: true },
          { name: 'Grace', active: false }
        ],
        progress: 72,
        treeData: [
          { label: '根節點', children: [{ label: '子節點' }] }
        ],
        moreRows: ['第一項', '第二項'],
        infiniteCounter: 2,
        carouselImages: [galleryOne, galleryTwo, galleryThree]
      }
    }
  },
  computed: {
    safeMode: {
      get() { return this.editorSettings.elementMarkdownSafeMode },
      set(value) {
        this.editorSettings = saveEditorSettings(getSelectedOj(), {
          ...this.editorSettings,
          elementMarkdownSafeMode: value
        })
      }
    },
    renderOptions() {
      return { allowExpressions: true, safeMode: this.safeMode }
    },
    filteredGroups() {
      const query = this.filterText.toLocaleLowerCase()
      return SYNTAX_GUIDE.map(group => ({
        ...group,
        items: group.items
          .map((item, index) => ({ ...item, id: `guide-${group.id}-${index}` }))
          .filter(item => !query || `${item.name} ${item.title} ${group.title}`.toLocaleLowerCase().includes(query))
      })).filter(group => !query || group.items.length)
    }
  },
  methods: {
    jumpTo(id) {
      const target = document.getElementById(id)
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }
}
</script>

<style>
.element-markdown-guide-page { padding: 12px; box-sizing: border-box; color: var(--hoj-text, #303133); }
.guide-page-header { display: flex; align-items: center; justify-content: space-between; gap: 20px; }
.guide-page-title { min-width: 0; }
.guide-page-title .panel-title { display: block; }
.guide-page-title p { margin: 7px 0 0; color: var(--hoj-text-secondary, #606f80); font-size: 13px; }
.guide-page-actions { display: flex; flex: 0 0 auto; align-items: center; gap: 12px; }
.safe-mode-label { color: var(--hoj-text-secondary, #606f80); font-size: 13px; }
.guide-layout { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 3fr); align-items: start; gap: 18px; }
.guide-layout > * { min-width: 0; }
.guide-quick-jump { position: sticky; top: 16px; align-self: start; display: flex; flex-direction: column; max-height: calc(100vh - 150px); padding: 12px; border: 1px solid var(--hoj-border, #e4eaf1); border-radius: 8px; background: var(--hoj-surface, #fff); }
.quick-jump-heading { margin-bottom: 10px; color: var(--hoj-text, #46576c); font-weight: 600; }
.quick-jump-list { overflow: auto; margin-top: 8px; }
.quick-jump-link { display: block; padding: 5px 4px; overflow: hidden; color: var(--hoj-text-secondary, #606f80); line-height: 1.35; text-align: left; text-overflow: ellipsis; white-space: nowrap; }
.quick-jump-link:hover { color: var(--hoj-accent, #409eff); }
.quick-jump-group { margin-top: 5px; }
.quick-jump-link.group-link { font-weight: 700; }
.quick-jump-link.item-link { padding-left: 14px; font-size: 12px; }
.guide-content { min-width: 0; padding-bottom: 20px; }
.guide-section { scroll-margin-top: 18px; }
.guide-section h2 { margin: 4px 0 14px; color: var(--hoj-text, #303133); font-size: 19px; }
.syntax-rules-list { padding-left: 20px; line-height: 1.8; color: var(--hoj-text-secondary, #606f80); }
.syntax-rules-list code, .guide-component-heading code { padding: 2px 4px; border-radius: 3px; background: var(--hoj-surface-muted, #f3f6fa); font-family: monospace; }
.guide-component { margin: 16px 0 22px; padding-bottom: 18px; border-bottom: 1px solid var(--hoj-border, #e4eaf1); scroll-margin-top: 18px; }
.guide-component-heading { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.guide-component-heading h3 { margin: 0; color: var(--hoj-text, #344256); font-size: 15px; }
.guide-component-heading a { flex: 0 0 auto; font-size: 12px; }
.guide-component-note { margin: 8px 0; color: #b88230; font-size: 12px; }
.guide-example-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 10px; margin-top: 10px; }
.guide-example-source, .guide-example-result { min-width: 0; padding: 10px; border: 1px solid var(--hoj-border, #e4eaf1); border-radius: 6px; background: var(--hoj-surface, #fff); }
.guide-example-source.source-only { grid-column: 1 / -1; }
.guide-example-grid h3, .guide-example-grid h4 { margin: 0 0 8px; color: var(--hoj-text-secondary, #606f80); font-size: 12px; }
.guide-example-source pre { max-height: 180px; overflow: auto; margin: 0; white-space: pre-wrap; word-break: break-word; }
.guide-example-source code { color: var(--hoj-text, #303133); font: 12px/1.6 ui-monospace, SFMono-Regular, Menlo, monospace; }
.guide-example-result { min-height: 92px; overflow: visible; }
@media (max-width: 900px) {
  .element-markdown-guide-page { padding: 14px 12px 28px; }
  .guide-layout { grid-template-columns: minmax(0, 1fr); gap: 12px; }
  .guide-quick-jump { position: static; max-height: none; }
  .quick-jump-list { max-height: 155px; }
}
@media (max-width: 767px) {
  .guide-page-header { align-items: flex-start; flex-direction: column; }
  .guide-page-actions { align-self: stretch; flex-wrap: wrap; justify-content: space-between; }
  .guide-example-grid { grid-template-columns: minmax(0, 1fr); }
  .guide-component-heading { align-items: flex-start; flex-direction: column; }
}
</style>
