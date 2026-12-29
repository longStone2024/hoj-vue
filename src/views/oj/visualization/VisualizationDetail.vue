<template>
  <section class="visualization-page visualization-detail-page">
    <el-card shadow="never" class="visualization-detail-card" v-loading="loading">
      <el-alert
        v-if="loadFailed"
        :title="$t('m.Visualization_LoadFailed')"
        type="error"
        :closable="false"
        show-icon
      ></el-alert>
      <template v-else-if="detail">
        <div class="visualization-detail-header">
          <div class="visualization-detail-title-wrap">
            <el-button size="small" icon="el-icon-back" @click="backToList">{{ $t('m.Visualization_BackToList') }}</el-button>
            <h1>{{ detail.title }}</h1>
            <p v-if="detail.english" class="visualization-english-title">{{ detail.english }}</p>
            <p v-if="detail.summary" class="visualization-summary">{{ detail.summary }}</p>
            <div class="visualization-badges">
              <el-tag v-if="categoryName" size="small" effect="plain">{{ categoryName }}</el-tag>
              <el-tag v-if="detail.topic" size="small" type="info" effect="plain">{{ detail.topic }}</el-tag>
              <el-tag v-if="detail.difficulty !== null && detail.difficulty !== undefined" size="small" type="warning" effect="plain">
                {{ $t('m.Visualization_Difficulty') }} {{ detail.difficulty }}
              </el-tag>
              <el-tag v-if="Number(detail.favorite) === 1" size="small" type="danger" effect="plain"><i class="el-icon-star-on"></i> {{ $t('m.Visualization_Favorite') }}</el-tag>
              <el-tag v-if="Number(detail.done) === 1" size="small" type="success" effect="plain"><i class="el-icon-check"></i> {{ $t('m.Visualization_Done') }}</el-tag>
              <el-tag v-if="detail.state" size="small" :type="detail.state === 'PUBLISHED' ? 'success' : 'info'" effect="plain">
                {{ detail.state === 'PUBLISHED' ? $t('m.Visualization_Published') : $t('m.Visualization_Draft') }}
              </el-tag>
            </div>
          </div>
          <div class="visualization-detail-actions">
            <el-tag v-if="isTeacher" size="mini" type="success">{{ $t('m.Visualization_TeacherMode') }}</el-tag>
            <el-tag v-if="isRoot" size="mini" type="warning">{{ $t('m.Visualization_RootMode') }}</el-tag>
            <el-button
              v-if="detail.html"
              size="small"
              icon="el-icon-full-screen"
              @click="expanded = true"
            >{{ $t('m.Visualization_OpenFullscreen') }}</el-button>
          </div>
        </div>

        <el-row :gutter="12" class="visualization-metadata">
          <el-col v-if="detail.updatedAt" :xs="24" :sm="12" :md="8">
            <span class="metadata-label"><i class="el-icon-time"></i> {{ $t('m.Visualization_UpdatedAt') }}</span>
            <span>{{ detail.updatedAt }}</span>
          </el-col>
          <el-col v-if="detail.secondsRequired" :xs="24" :sm="12" :md="8">
            <span class="metadata-label"><i class="el-icon-alarm-clock"></i> {{ $t('m.Visualization_SecondsRequired') }}</span>
            <span>{{ detail.secondsRequired }}s</span>
          </el-col>
          <el-col v-if="detail.revision !== null && detail.revision !== undefined" :xs="24" :sm="12" :md="8">
            <span class="metadata-label"><i class="el-icon-refresh"></i> {{ $t('m.Visualization_Revision') }}</span>
            <span>{{ detail.revision }}</span>
          </el-col>
          <el-col v-if="detail.timeCost" :xs="24" :sm="12" :md="8">
            <span class="metadata-label"><i class="el-icon-odometer"></i> {{ $t('m.Visualization_TimeCost') }}</span>
            <span>{{ detail.timeCost }}</span>
          </el-col>
          <el-col v-if="detail.spaceCost" :xs="24" :sm="12" :md="8">
            <span class="metadata-label"><i class="el-icon-cpu"></i> {{ $t('m.Visualization_SpaceCost') }}</span>
            <span>{{ detail.spaceCost }}</span>
          </el-col>
        </el-row>

        <el-card v-if="detail.html" shadow="never" class="visualization-player-card">
          <div slot="header" class="visualization-player-header">
            <span class="panel-title"><i class="el-icon-video-play"></i> {{ $t('m.Visualization_Content') }}</span>
            <span class="visualization-player-note">{{ $t('m.Visualization_SandboxNotice') }}</span>
          </div>
          <iframe
            v-if="!expanded"
            :key="`${detail.id}-${detail.revision || 0}`"
            class="visualization-frame"
            :srcdoc="detail.html"
            sandbox="allow-scripts allow-forms allow-presentation"
            allowfullscreen
            :title="detail.title"
          ></iframe>
        </el-card>
        <el-empty v-else-if="!detail.html" :description="$t('m.Visualization_NoContent')" :image-size="96"></el-empty>

        <el-dialog
          :visible.sync="expanded"
          append-to-body
          fullscreen
          :show-close="false"
          :close-on-click-modal="false"
          custom-class="visualization-fullscreen-dialog"
        >
          <div slot="title" class="visualization-expanded-header">
            <span>{{ detail.title }}</span>
            <el-button size="small" icon="el-icon-close" @click="expanded = false">{{ $t('m.Visualization_CloseFullscreen') }}</el-button>
          </div>
          <iframe
            v-if="expanded && detail.html"
            :key="`${detail.id}-${detail.revision || 0}-expanded`"
            class="visualization-frame visualization-frame-expanded"
            :srcdoc="detail.html"
            sandbox="allow-scripts allow-forms allow-presentation"
            allowfullscreen
            :title="detail.title"
          ></iframe>
        </el-dialog>

        <el-row v-if="detail.explanation || detail.sampleCode" :gutter="14" class="visualization-extra-content">
          <el-col v-if="detail.explanation" :xs="24" :md="detail.sampleCode ? 12 : 24">
            <el-card shadow="never" class="visualization-info-card">
              <div slot="header" class="panel-title"><i class="el-icon-document"></i> {{ $t('m.Visualization_Explanation') }}</div>
              <div class="visualization-text-content">{{ detail.explanation }}</div>
            </el-card>
          </el-col>
          <el-col v-if="detail.sampleCode" :xs="24" :md="detail.explanation ? 12 : 24">
            <el-card shadow="never" class="visualization-info-card">
              <div slot="header" class="panel-title"><i class="el-icon-tickets"></i> {{ $t('m.Visualization_SampleCode') }}</div>
              <pre class="visualization-code"><code>{{ detail.sampleCode }}</code></pre>
            </el-card>
          </el-col>
        </el-row>
      </template>
    </el-card>
  </section>
</template>

<script>
import api from '@/common/api'
import { getVisualizationPayload } from '@/common/visualization'
import { mapActions } from 'vuex'

export default {
  name: 'VisualizationDetail',
  data() {
    return {
      loading: false,
      loadFailed: false,
      detail: null,
      categories: [],
      isTeacher: false,
      isRoot: false,
      expanded: false,
      requestId: 0
    }
  },
  computed: {
    categoryName() {
      if (!this.detail) return ''
      const category = this.categories.find(item => String(item.id) === String(this.detail.categoryId))
      return category ? category.name : ''
    }
  },
  created() {
    this.loadDetail()
  },
  watch: {
    '$route.params.id'() {
      this.loadDetail()
    }
  },
  beforeDestroy() {
    this.requestId += 1
    this.expanded = false
  },
  methods: {
    ...mapActions(['changeDomTitle']),
    backToList() {
      this.$router.push('/visualization')
    },
    async loadDetail() {
      const requestId = ++this.requestId
      this.loading = true
      this.loadFailed = false
      this.detail = null
      this.expanded = false
      try {
        const payload = getVisualizationPayload(await api.getVisualization(this.$route.params.id))
        if (requestId !== this.requestId) return
        if (!payload || typeof payload !== 'object') throw new Error('Visualization payload is empty')
        this.detail = payload
        this.changeDomTitle({ title: payload.title || this.$t('m.Feature_AlgorithmVisualization') })
      } catch (error) {
        if (requestId === this.requestId) this.loadFailed = true
      } finally {
        if (requestId === this.requestId) this.loading = false
      }
      if (requestId !== this.requestId) return
      try {
        const listPayload = getVisualizationPayload(await api.getVisualizationList()) || {}
        if (requestId !== this.requestId) return
        this.categories = Array.isArray(listPayload.categories) ? listPayload.categories : []
        this.isTeacher = listPayload.teacher === true
        this.isRoot = listPayload.root === true
      } catch (error) {
        // Category labels and role badges are supplementary; the detail remains usable.
      }
    }
  }
}
</script>

<style scoped>
.visualization-page { padding: 12px; color: var(--hoj-text, #303133); }
.visualization-detail-card { overflow: visible; }
.visualization-detail-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; margin-bottom: 18px; }
.visualization-detail-title-wrap { min-width: 0; }
.visualization-detail-title-wrap > .el-button { margin-bottom: 12px; }
.visualization-detail-title-wrap h1 { margin: 0; color: var(--hoj-text, #303133); font-size: clamp(22px, 3vw, 32px); line-height: 1.3; overflow-wrap: anywhere; }
.visualization-english-title { margin: 5px 0 0; color: var(--hoj-text-secondary, #8492a6); font-size: 14px; }
.visualization-summary { margin: 10px 0 0; color: var(--hoj-text-secondary, #606f80); font-size: 15px; }
.visualization-badges { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 12px; }
.visualization-detail-actions { display: flex; flex: 0 0 auto; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 8px; }
.visualization-metadata { margin: 0 0 16px; padding: 12px 14px; border: 1px solid var(--hoj-border, #e4eaf1); border-radius: 8px; background: var(--hoj-surface-muted, rgba(127, 127, 127, .06)); }
.visualization-metadata .el-col { display: flex; flex-wrap: wrap; gap: 7px; padding-top: 4px; padding-bottom: 4px; color: var(--hoj-text, #303133); overflow-wrap: anywhere; }
.metadata-label { color: var(--hoj-text-secondary, #8492a6); }
.metadata-label i { margin-right: 3px; }
.visualization-player-card { margin-bottom: 14px; }
.visualization-player-header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
.visualization-player-header i { margin-right: 5px; color: var(--hoj-accent, #409eff); }
.visualization-player-note { color: var(--hoj-text-secondary, #8492a6); font-size: 12px; }
.visualization-frame { display: block; width: 100%; height: 72vh; min-height: 520px; border: 1px solid var(--hoj-border, #e4eaf1); border-radius: 6px; background: var(--hoj-surface, #fff); }
.visualization-expanded-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.visualization-fullscreen-dialog ::v-deep .el-dialog__body { overflow: auto; padding: 12px; }
.visualization-frame-expanded { height: calc(100vh - 135px); min-height: 0; }
.visualization-extra-content { margin-top: 2px; }
.visualization-info-card { height: 100%; }
.visualization-text-content { color: var(--hoj-text, #303133); white-space: pre-wrap; overflow-wrap: anywhere; }
.visualization-code { max-height: 420px; overflow: auto; margin: 0; padding: 12px; border-radius: 6px; background: var(--hoj-code-bg, rgba(127, 127, 127, .08)); color: var(--hoj-text, #303133); white-space: pre-wrap; overflow-wrap: anywhere; }
@media (max-width: 767px) {
  .visualization-page { padding: 8px; }
  .visualization-detail-header { flex-direction: column; gap: 12px; }
  .visualization-detail-actions { justify-content: flex-start; }
  .visualization-frame { height: 68vh; min-height: 400px; }
  .visualization-frame-expanded { height: calc(100vh - 115px); }
}
</style>
