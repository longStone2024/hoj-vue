<template>
  <aside
    ref="outlineTools"
    class="smart-hoj-scoped"
    :class="['discussion-outline-tools', { 'is-mobile-floating': isNarrowContainer && quickJumpEnabled, 'is-dragging': isDragging }]"
    :style="floatingStyle"
  >
    <el-card
      v-if="quickJumpEnabled && previewVisible"
      ref="panelCard"
      class="discussion-outline-card"
      shadow="never"
    >
      <div
        slot="header"
        class="discussion-outline-heading draggable"
        @mousedown.stop="startDrag"
        @touchstart.stop="startDrag"
      >
        <span class="panel-title">{{ $t('m.Discussion_PreviewMenu') }}</span>
        <el-button
          v-if="isNarrowContainer"
          type="text"
          size="mini"
          :title="$t('m.Discussion_Minimize')"
          @click.stop="previewVisible = false"
        >{{ $t('m.Discussion_Minimize') }}</el-button>
      </div>
      <el-empty v-if="!headings.length" :description="$t('m.Discussion_NoHeadings')" :image-size="48"></el-empty>
      <ol v-else class="discussion-outline-list">
        <li v-for="heading in headings" :key="heading.id" :class="`outline-level-${heading.level}`">
          <el-button type="text" class="discussion-outline-link" @click="jumpToHeading(heading.id)" :title="heading.text">
            {{ heading.text }}
          </el-button>
        </li>
      </ol>
    </el-card>

    <el-button
      v-if="quickJumpEnabled && isNarrowContainer && !previewVisible"
      class="discussion-outline-restore"
      size="mini"
      type="primary"
      @click="previewVisible = true"
    >{{ $t('m.Discussion_Restore') }}</el-button>
  </aside>
</template>

<script>
import {
  DISCUSSION_QUICK_JUMP_EVENT,
  getDiscussionQuickJumpEnabled
} from '@/common/discussionQuickJump'

function headingSlug(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\u00c0-\u024f\u1100-\u11ff\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]+/gi, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48) || 'section'
}

export default {
  name: 'DiscussionOutline',
  props: {
    source: { type: String, default: '' },
    ojOrigin: { type: String, default: undefined },
    contentSelector: { type: String, required: true },
    idPrefix: { type: String, default: 'discussion-outline' }
  },
  data() {
    const quickJumpEnabled = getDiscussionQuickJumpEnabled(this.ojOrigin)
    return {
      quickJumpEnabled,
      previewVisible: quickJumpEnabled,
      headings: [],
      isNarrowContainer: false,
      isDragging: false,
      dragOffset: null,
      floatPosition: null,
      _outlineResizeObserver: null
    }
  },
  computed: {
    floatingStyle() {
      if (!this.quickJumpEnabled) return {}
      const style = {
        position: 'fixed',
        zIndex: 2200,
        width: '280px',
        maxWidth: 'calc(100vw - 24px)'
      }
      if (this.floatPosition) {
        style.left = `${this.floatPosition.left}px`
        style.top = `${this.floatPosition.top}px`
        style.right = 'auto'
        style.bottom = 'auto'
      }
      return style
    }
  },
  watch: {
    source() {
      this.$nextTick(this.refreshHeadings)
    }
  },
  mounted() {
    window.addEventListener(DISCUSSION_QUICK_JUMP_EVENT, this.onPreferenceChanged)
    window.addEventListener('resize', this.onViewportResize)
    this.$nextTick(() => {
      this.observeContentWidth()
      this.refreshHeadings()
    })
  },
  beforeDestroy() {
    window.removeEventListener(DISCUSSION_QUICK_JUMP_EVENT, this.onPreferenceChanged)
    window.removeEventListener('resize', this.onViewportResize)
    if (this._outlineResizeObserver) {
      this._outlineResizeObserver.disconnect()
      this._outlineResizeObserver = null
    }
    this.stopDrag()
  },
  methods: {
    onPreferenceChanged(event) {
      this.quickJumpEnabled = !!(event && event.detail)
      this.previewVisible = this.quickJumpEnabled
      if (this.quickJumpEnabled) this.$nextTick(this.refreshHeadings)
    },
    observeContentWidth() {
      const container = document.querySelector(this.contentSelector)
      if (!container) return
      this.updateResponsiveMode(container.getBoundingClientRect().width)
      if (typeof ResizeObserver === 'undefined') return
      if (this._outlineResizeObserver) this._outlineResizeObserver.disconnect()
      this._outlineResizeObserver = new ResizeObserver((entries) => {
        const entry = entries && entries[0]
        if (entry) this.updateResponsiveMode(entry.contentRect.width)
      })
      this._outlineResizeObserver.observe(container)
    },
    updateResponsiveMode(width) {
      const isMobile = width < 768
      if (isMobile === this.isNarrowContainer) return
      this.isNarrowContainer = isMobile
      this.floatPosition = null
      if (!isMobile) {
        this.previewVisible = this.quickJumpEnabled
        this.stopDrag()
      }
    },
    onViewportResize() {
      if (!this._outlineResizeObserver) {
        const container = document.querySelector(this.contentSelector)
        if (container) this.updateResponsiveMode(container.getBoundingClientRect().width)
      }
    },
    refreshHeadings() {
      const container = document.querySelector(this.contentSelector)
      if (!container) {
        this.headings = []
        return
      }
      const headings = []
      container.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach((heading, index) => {
        const text = (heading.innerText || heading.textContent || '').replace(/\s+/g, ' ').trim()
        if (!text) return
        if (!heading.id) {
          const baseId = `${this.idPrefix}-${headingSlug(text)}`
          let id = baseId
          let suffix = 2
          while (document.getElementById(id) && document.getElementById(id) !== heading) {
            id = `${baseId}-${suffix++}`
          }
          heading.id = id
        }
        headings.push({ id: heading.id, text, level: Number(heading.tagName.slice(1)), index })
      })
      this.headings = headings
    },
    jumpToHeading(id) {
      const container = document.querySelector(this.contentSelector)
      const heading = document.getElementById(id)
      if (!this.quickJumpEnabled || !container || !heading || !container.contains(heading)) return
      const top = Math.max(0, window.pageYOffset + heading.getBoundingClientRect().top - 84)
      window.scrollTo({ top, behavior: 'smooth' })
    },
    startDrag(event) {
      if (event.target && event.target.closest && event.target.closest('button')) return
      if (event.cancelable) event.preventDefault()
      const point = event.touches ? event.touches[0] : event
      const root = this.$refs.outlineTools
      const bounds = root.getBoundingClientRect()
      this.dragOffset = { x: point.clientX - bounds.left, y: point.clientY - bounds.top }
      this.isDragging = true
      window.addEventListener('mousemove', this.moveDrag)
      window.addEventListener('mouseup', this.stopDrag)
      window.addEventListener('touchmove', this.moveDrag, { passive: false })
      window.addEventListener('touchend', this.stopDrag)
    },
    moveDrag(event) {
      if (!this.isDragging || !this.dragOffset) return
      if (event.cancelable) event.preventDefault()
      const point = event.touches ? event.touches[0] : event
      const root = this.$refs.outlineTools
      const bounds = root.getBoundingClientRect()
      const maxLeft = Math.max(0, window.innerWidth - bounds.width)
      const maxTop = Math.max(0, window.innerHeight - bounds.height)
      this.floatPosition = {
        left: Math.max(0, Math.min(maxLeft, point.clientX - this.dragOffset.x)),
        top: Math.max(0, Math.min(maxTop, point.clientY - this.dragOffset.y))
      }
    },
    stopDrag() {
      this.isDragging = false
      this.dragOffset = null
      window.removeEventListener('mousemove', this.moveDrag)
      window.removeEventListener('mouseup', this.stopDrag)
      window.removeEventListener('touchmove', this.moveDrag)
      window.removeEventListener('touchend', this.stopDrag)
    }
  }
}
</script>

<style scoped>
.discussion-outline-tools { position: fixed; z-index: 2200; top: 94px; right: 12px; width: 280px; max-width: calc(100vw - 24px); min-width: 0; }
.discussion-outline-card { position: static; max-height: calc(100vh - 112px); margin-top: 0; border-color: var(--hoj-border, #e4eaf1); background: var(--hoj-surface, #fff); }
.discussion-outline-heading { display: flex; align-items: center; justify-content: space-between; gap: 8px; color: var(--hoj-text, #46576c); font-size: 13px; font-weight: 600; }
.discussion-outline-heading.draggable { cursor: move; user-select: none; touch-action: none; }
.discussion-outline-tools.is-dragging .discussion-outline-card { opacity: .94; }
.discussion-outline-card ::v-deep .el-card__body { max-height: calc(100vh - 165px); overflow: auto; }
.discussion-outline-list { max-height: calc(100vh - 190px); overflow: auto; margin: 0; padding: 0; list-style: none; }
.discussion-outline-list li { margin: 0; padding: 0; }
.discussion-outline-link { display: block; width: 100%; overflow: hidden; padding: 5px 4px; color: var(--hoj-text-secondary, #606f80); line-height: 1.45; text-align: left; text-overflow: ellipsis; white-space: nowrap; }
.discussion-outline-link:hover { color: var(--hoj-accent, #409eff); }
.outline-level-1 .discussion-outline-link { font-weight: 700; }
.outline-level-2 .discussion-outline-link { padding-left: 10px; font-weight: 600; }
.outline-level-3 .discussion-outline-link { padding-left: 20px; }
.outline-level-4 .discussion-outline-link { padding-left: 30px; }
.outline-level-5 .discussion-outline-link { padding-left: 40px; font-size: 12px; }
.outline-level-6 .discussion-outline-link { padding-left: 50px; font-size: 12px; }
.discussion-outline-tools.is-mobile-floating { position: fixed; z-index: 2200; top: auto; right: 12px; bottom: 12px; }
.discussion-outline-tools.is-mobile-floating .discussion-outline-card { position: static; max-height: calc(100vh - 24px); margin-top: 0; box-shadow: 0 8px 28px rgba(0, 0, 0, .24); }
.discussion-outline-tools.is-mobile-floating .discussion-outline-card ::v-deep .el-card__body { max-height: calc(100vh - 100px); overflow: auto; }
.discussion-outline-tools.is-mobile-floating .discussion-outline-list { max-height: calc(100vh - 190px); }
.discussion-outline-restore { float: right; box-shadow: 0 6px 20px rgba(0, 0, 0, .2); }
</style>
